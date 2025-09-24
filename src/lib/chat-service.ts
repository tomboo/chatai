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
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface Chat {
  id: string;
  projectId: string;
  title: string;
  messages: Message[];
  createdAt: any;
  updatedAt: any;
}

export interface Project {
  id: string;
  name: string;
  createdAt: any;
  updatedAt: any;
}

const projectsCollection = collection(db, "projects");
const chatsCollection = collection(db, "chats");

// Get all projects sorted by update date
export const getAllProjects = async (): Promise<Project[]> => {
  const q = query(projectsCollection, orderBy("updatedAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Project[];
};

// Create a new project
export const createNewProject = async (name: string): Promise<Project> => {
  const now = serverTimestamp();
  const newProject = {
    name,
    createdAt: now,
    updatedAt: now,
  };
  const docRef = await addDoc(projectsCollection, newProject);
  return {
    id: docRef.id,
    ...newProject,
  };
};

// Rename a project
export const renameProject = async (
  projectId: string,
  newName: string
): Promise<void> => {
  const projectDoc = doc(db, "projects", projectId);
  await updateDoc(projectDoc, {
    name: newName,
    updatedAt: serverTimestamp(),
  });
};

// Delete a project and all its chats
export const deleteProject = async (projectId: string): Promise<void> => {
  const batch = writeBatch(db);

  // Delete the project
  const projectDoc = doc(db, "projects", projectId);
  batch.delete(projectDoc);

  // Delete all chats within the project
  const q = query(chatsCollection, where("projectId", "==", projectId));
  const chatsSnapshot = await getDocs(q);
  chatsSnapshot.forEach((chatDoc) => {
    batch.delete(chatDoc.ref);
  });

  await batch.commit();
};


// Get all chats for a project sorted by update date
export const getChatsForProject = async (projectId: string): Promise<Chat[]> => {
  const q = query(chatsCollection, where("projectId", "==", projectId), orderBy("updatedAt", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Chat[];
};

// Create a new chat in a project
export const createNewChat = async (projectId: string, title: string): Promise<Chat> => {
  const now = serverTimestamp();
  const newChat = {
    projectId,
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