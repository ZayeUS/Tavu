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
export const sendGuestMessage = async (chatId, messageData, roomLanguages = []) => {
  try {
    const messagesRef = collection(db, 'chats', chatId, 'messages');
    
    // Use the languages from the room database instead of trying to determine from messages
    const participantLanguages = roomLanguages.length > 0 ? roomLanguages : [messageData.originalLanguage || 'en'];
    
    // Add current sender's language if not already present
    if (messageData.originalLanguage && !participantLanguages.includes(messageData.originalLanguage)) {
      participantLanguages.push(messageData.originalLanguage);
    }
    
    // Get target languages for translation (all languages except sender's)
    const targetLanguages = getTargetLanguages(messageData.originalLanguage, participantLanguages);
    
    // Translate the message if needed
    let translations = {};
    if (targetLanguages.length > 0) {
      try {
        translations = await translateMessage(messageData.content, messageData.originalLanguage, targetLanguages);
      } catch (translationError) {
        console.error('Translation failed:', translationError);
        translations = {};
      }
    }
    
    // Store message with translations
    const messageToStore = {
      ...messageData,
      translations: translations,
      createdAt: serverTimestamp()
    };
    
    const docRef = await addDoc(messagesRef, messageToStore);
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

export const getChatParticipantCount = async (chatId) => {
  try {
    const chatRef = doc(db, 'chats', chatId);
    const chatDoc = await getDoc(chatRef);
    
    if (chatDoc.exists()) {
      const currentData = chatDoc.data();
      const currentGuestUids = currentData.guestUids || [];
      return currentGuestUids.length + 1; // +1 for host
    }
    return 0;
  } catch (error) {
    console.error('Error getting chat participant count:', error);
    return 0;
  }
};

export const subscribeToChatParticipantCount = (chatId, callback) => {
  const chatRef = doc(db, 'chats', chatId);
  
  return onSnapshot(chatRef, (doc) => {
    if (doc.exists()) {
      const data = doc.data();
      const currentGuestUids = data.guestUids || [];
      const participantCount = currentGuestUids.length + 1; // +1 for host
      callback(participantCount);
    } else {
      callback(0);
    }
  }, (error) => {
    console.error('Error subscribing to participant count:', error);
    callback(0);
  });
};

export const addGuestToChat = async (chatId, guestUid) => {
  try {
    const chatRef = doc(db, 'chats', chatId);
    const chatDoc = await getDoc(chatRef);
    
    if (chatDoc.exists()) {
      const currentData = chatDoc.data();
      const currentGuestUids = currentData.guestUids || [];
      
      // Check if guest is already in the chat
      if (currentGuestUids.includes(guestUid)) {
        console.log('Guest already in chat:', guestUid);
        return { success: true, alreadyJoined: true };
      }
      
      // Check participant limit (4 participants max including host)
      const totalParticipants = currentGuestUids.length + 1; // +1 for host
      if (totalParticipants >= 4) {
        console.log('Chat is full - maximum 4 participants allowed');
        throw new Error('Chat is full. Maximum 4 participants allowed.');
      }
      
      const updatedGuestUids = [...currentGuestUids, guestUid];
      
      await updateDoc(chatRef, {
        guestUids: updatedGuestUids
      });
      console.log('Added guest to chat:', guestUid);
      return { success: true, participantCount: updatedGuestUids.length + 1 };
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
      return { success: true, participantCount: 2 }; // host + 1 guest
    }
  } catch (error) {
    console.error('Error adding guest to chat:', error);
    throw error; // Re-throw to allow proper error handling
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
// Send a message to a group chat with automatic translation
export const sendGroupMessage = async (groupId, senderId, content, senderLanguage = 'en', groupMembers = []) => {
  try {
    const messagesRef = collection(db, 'group-chats', groupId, 'messages');
    
    // Get all unique preferred languages from group members (excluding sender)
    const targetLanguages = new Set();
    groupMembers.forEach(member => {
      if (member.id !== senderId && member.preferred_language && member.preferred_language !== senderLanguage) {
        targetLanguages.add(member.preferred_language);
      }
    });
    
    // Convert to array for translation API
    const targetLanguagesArray = Array.from(targetLanguages);
    
    // Translate the message if there are target languages
    let translations = {};
    if (targetLanguagesArray.length > 0) {
      console.log('Translating group message to languages:', targetLanguagesArray);
      translations = await translateMessage(content, senderLanguage, targetLanguagesArray);
      console.log('Group message translation result:', translations);
    }
    
    const messageData = {
      senderId: senderId,
      content: content,
      originalLanguage: senderLanguage,
      translations: translations,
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