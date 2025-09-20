// lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, getDoc, updateDoc, setDoc, getDocs, limit } from "firebase/firestore";
import { getDatabase, ref, set, onValue, onDisconnect, serverTimestamp as rtdbServerTimestamp } from "firebase/database";
import { translateMessage, getParticipantLanguages, getTargetLanguages } from './translation';

// Your web app's Firebase configuration, loaded from environment variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);

// Utility function for anonymous sign-in (for guest users)
export const signInAsGuest = async () => {
  try {
    const userCredential = await signInAnonymously(auth);
    return userCredential.user;
  } catch (error) {
    throw error;
  }
};

// Guest Chat Functions
export const sendGuestMessage = async (chatId, messageData) => {
  try {
    // First, get existing messages to determine participant languages
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    const existingMessages = await getDocs(query(messagesRef, orderBy('createdAt', 'desc'), limit(50)));
    
    const messages = existingMessages.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    // Get all participant languages
    const participantLanguages = getParticipantLanguages(messages);
    
    // Add current sender's language if not already present
    if (messageData.originalLanguage && !participantLanguages.includes(messageData.originalLanguage)) {
      participantLanguages.push(messageData.originalLanguage);
    }
    
    console.log('All participant languages (including current sender):', participantLanguages);
    
    // Get target languages for translation
    const targetLanguages = getTargetLanguages(messageData.originalLanguage, participantLanguages);
    console.log('Target languages for translation:', targetLanguages);
    
    // Translate the message if needed
    let translations = {};
    if (targetLanguages.length > 0) {
      console.log('Translating message to languages:', targetLanguages);
      translations = await translateMessage(messageData.content, messageData.originalLanguage, targetLanguages);
      console.log('Translation result:', translations);
    } else {
      console.log('No translation needed - no target languages');
    }
    
    // Store message with translations
    const messageToStore = {
      ...messageData,
      translations: translations,
      createdAt: serverTimestamp()
    };
    
    console.log('Storing message with translations:', messageToStore);
    const docRef = await addDoc(messagesRef, messageToStore);
    console.log('Message stored with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

export const subscribeToGuestMessages = (chatId, callback) => {
  const messagesRef = collection(db, 'chats', chatId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));
  
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(messages);
  });
};

export const createChatDocument = async (chatId, hostUid, chatName) => {
  try {
    const chatRef = doc(db, 'chats', chatId);
    await setDoc(chatRef, {
      hostUid: hostUid,
      guestUids: [], // Will be populated when guests join
      name: chatName,
      createdAt: serverTimestamp(),
      isActive: true
    });
  } catch (error) {
    console.error('Error creating chat document:', error);
    throw error;
  }
};

export const addGuestToChat = async (chatId, guestUid) => {
  try {
    const chatRef = doc(db, 'chats', chatId);
    const chatDoc = await getDoc(chatRef);
    
    if (chatDoc.exists()) {
      const currentData = chatDoc.data();
      const currentGuestUids = currentData.guestUids || [];
      
      // Only add if not already in the list
      if (!currentGuestUids.includes(guestUid)) {
        const updatedGuestUids = [...currentGuestUids, guestUid];
        
        await updateDoc(chatRef, {
          guestUids: updatedGuestUids
        });
        console.log('Added guest to chat:', guestUid);
      } else {
        console.log('Guest already in chat:', guestUid);
      }
    } else {
      // If the chat document doesn't exist, create it
      // This can happen if the host's Firestore document creation failed
      console.warn('Chat document does not exist, creating it...');
      await setDoc(chatRef, {
        hostUid: 'unknown', // We don't know the host UID at this point
        guestUids: [guestUid],
        name: 'Guest Chat',
        createdAt: serverTimestamp(),
        isActive: true
      });
      console.log('Created new chat document for guest:', guestUid);
    }
  } catch (error) {
    console.error('Error adding guest to chat:', error);
    // Don't throw the error - let the guest continue to the chat
    console.warn('Continuing to chat despite error adding guest to list');
  }
};

// --- PRESENCE MANAGEMENT FUNCTIONS ---
// 
// Firebase Realtime Database is used for presence management because it's optimized
// for high-frequency, low-latency state updates. This is separate from Firestore
// which is used for the main application data.
//
// This function manages the user's online/offline status in the Realtime Database
export const manageUserPresence = (userId) => {
  const userStatusRef = ref(rtdb, `/status/${userId}`);

  const isOfflineForRTDB = {
    state: 'offline',
    last_changed: rtdbServerTimestamp(),
  };

  const isOnlineForRTDB = {
    state: 'online',
    last_changed: rtdbServerTimestamp(),
  };

  // Use the .info/connected reference to monitor connection state
  onValue(ref(rtdb, '.info/connected'), (snapshot) => {
    if (snapshot.val() === false) {
      // If the client loses connection, do nothing here. 
      // onDisconnect will handle setting the status to offline.
      return;
    }

    // When connection is established, set the onDisconnect handler.
    // This is the magic part: it tells Firebase servers to update the status
    // to offline if the client suddenly disconnects.
    onDisconnect(userStatusRef)
      .set(isOfflineForRTDB)
      .then(() => {
        // Once the onDisconnect is set, we can safely set the current status to online.
        set(userStatusRef, isOnlineForRTDB);
      });
  });
};

// A simple function to listen to a user's status
export const onUserStatusChanged = (userId, callback) => {
  const userStatusRef = ref(rtdb, `/status/${userId}`);
  return onValue(userStatusRef, (snapshot) => {
    const status = snapshot.val();
    callback(status);
  });
};

// --- GROUP MESSAGE FUNCTIONS ---
// Send a message to a group chat
export const sendGroupMessage = async (groupId, senderId, content) => {
  try {
    const messagesRef = collection(db, 'group-chats', groupId, 'messages');
    const messageData = {
      senderId: senderId,
      content: content,
      createdAt: serverTimestamp()
    };
    
    const docRef = await addDoc(messagesRef, messageData);
    return docRef.id;
  } catch (error) {
    console.error('Error sending group message:', error);
    throw error;
  }
};

// Listen for real-time updates on group messages
export const onGroupMessagesSnapshot = (groupId, callback) => {
  const messagesRef = collection(db, 'group-chats', groupId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));
  
  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(messages);
  });
};