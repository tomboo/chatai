import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  serverTimestamp,
  orderBy,
  query,
} from "firebase/firestore";
import { db } from "./firebase";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: any;
  updatedAt: any;
}

const chatsCollection = collection(db, "chats");

// Get all chats sorted by update date
export const getAllChats = async (): Promise<Chat[]> => {
  const q = query(chatsCollection, orderBy("updatedAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Chat[];
};

// Create a new chat
export const createNewChat = async (title: string): Promise<Chat> => {
  const now = serverTimestamp();
  const newChat = {
    title,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
  const docRef = await addDoc(chatsCollection, newChat);
  return {
    id: docRef.id,
    ...newChat,
  };
};

// Add a message to a chat
export const addMessage = async (
  chatId: string,
  message: Message
): Promise<void> => {
  const chatDoc = doc(db, "chats", chatId);
  await updateDoc(chatDoc, {
    messages: arrayUnion(message),
    updatedAt: serverTimestamp(),
  });
};

// Rename a chat
export const renameChat = async (
  chatId: string,
  newTitle: string
): Promise<void> => {
  const chatDoc = doc(db, "chats", chatId);
  await updateDoc(chatDoc, {
    title: newTitle,
    updatedAt: serverTimestamp(),
  });
};

// Delete a chat
export const deleteChat = async (chatId: string): Promise<void> => {
  const chatDoc = doc(db, "chats", chatId);
  await deleteDoc(chatDoc);
};
