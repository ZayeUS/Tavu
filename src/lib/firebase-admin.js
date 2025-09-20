import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });
}

const authAdmin = admin.auth();
const dbAdmin = admin.firestore();

// Server-side function to create chat document
export const createChatDocumentAdmin = async (chatId, hostUid, chatName) => {
  try {
    const chatRef = dbAdmin.collection('chats').doc(chatId);
    await chatRef.set({
      hostUid: hostUid,
      guestUids: [], // Will be populated when guests join
      name: chatName,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      isActive: true
    });
    console.log('Chat document created successfully:', chatId);
  } catch (error) {
    console.error('Error creating chat document:', error);
    throw error;
  }
};

export { authAdmin, dbAdmin };
export default admin;
