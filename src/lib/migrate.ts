// To run this script, use the following command from your project root:
// npx tsx src/lib/migrate.ts

import { collection, getDocs, doc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import { config } from 'dotenv';

// Load environment variables from .env file
config();

interface Chat {
  id: string;
  createdAt: any;
  updatedAt?: any;
}

const migrateChats = async () => {
  console.log("Starting chat migration...");

  // Ensure Firebase environment variables are loaded
  const requiredEnv = [
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_FIREBASE_APP_ID',
    'NEXT_PUBLIC_FIREBASE_API_KEY',
    'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN'
  ];

  const missingEnv = requiredEnv.filter(key => !process.env[key]);

  if (missingEnv.length > 0) {
    console.error("Migration failed. The following Firebase environment variables are not set in your .env file:");
    missingEnv.forEach(key => console.error(`- ${key}`));
    console.error("\nPlease ensure your .env file is correctly configured before running the migration.");
    return;
  }


  const chatsCollection = collection(db, "chats");
  const querySnapshot = await getDocs(chatsCollection);
  const chatsToUpdate: Chat[] = [];

  querySnapshot.forEach((doc) => {
    const data = doc.data();
    // Check if updatedAt field is missing
    if (!data.updatedAt) {
      chatsToUpdate.push({ id: doc.id, ...data } as Chat);
    }
  });

  if (chatsToUpdate.length === 0) {
    console.log("All chat documents are already up-to-date. No migration needed.");
    return;
  }

  console.log(`Found ${chatsToUpdate.length} chats to migrate.`);

  // Use a batch to update all documents in a single operation
  const batch = writeBatch(db);

  chatsToUpdate.forEach((chat) => {
    const chatDocRef = doc(db, "chats", chat.id);
    // Set updatedAt to the value of createdAt
    batch.update(chatDocRef, { updatedAt: chat.createdAt });
  });

  try {
    await batch.commit();
    console.log(`Successfully migrated ${chatsToUpdate.length} chat documents.`);
  } catch (error) {
    console.error("An error occurred during migration:", error);
  }
};

// Execute the migration
migrateChats().then(() => {
    // The process will hang without explicitly exiting.
    process.exit(0);
}).catch(error => {
    console.error("Migration script failed:", error);
    process.exit(1);
});
