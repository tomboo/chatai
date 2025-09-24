// To run this script, use the following command from your project root:
// npx tsx src/lib/migrate.ts

import {
  collection,
  getDocs,
  doc,
  writeBatch,
  addDoc,
  serverTimestamp,
  query,
  limit,
} from "firebase/firestore";
import { db } from "./firebase";
import { config } from "dotenv";

// Load environment variables from .env file
config();

interface Chat {
  id: string;
  createdAt: any;
  updatedAt?: any;
  projectId?: string;
}

interface Project {
  id: string;
  name: string;
}

const ensureFirebaseConfig = () => {
  const requiredEnv = [
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID",
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  ];

  const missingEnv = requiredEnv.filter((key) => !process.env[key]);

  if (missingEnv.length > 0) {
    console.error(
      "Migration failed. The following Firebase environment variables are not set in your .env file:"
    );
    missingEnv.forEach((key) => console.error(`- ${key}`));
    console.error(
      "\nPlease ensure your .env file is correctly configured before running the migration."
    );
    return false;
  }
  return true;
};

const getOrCreateDefaultProject = async (): Promise<Project> => {
  const projectsCollection = collection(db, "projects");
  const q = query(projectsCollection, limit(1));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const projectDoc = querySnapshot.docs[0];
    console.log(`Found existing project: "${projectDoc.data().name}". Will use it as default.`);
    return { id: projectDoc.id, ...projectDoc.data() } as Project;
  } else {
    console.log("No projects found. Creating a new 'Default Project'.");
    const now = serverTimestamp();
    const newProject = {
      name: "Default Project",
      createdAt: now,
      updatedAt: now,
    };
    const docRef = await addDoc(projectsCollection, newProject);
    return {
      id: docRef.id,
      name: newProject.name,
    };
  }
};

const migrateData = async () => {
  console.log("Starting data migration...");

  if (!ensureFirebaseConfig()) {
    return;
  }

  const defaultProject = await getOrCreateDefaultProject();

  const chatsCollection = collection(db, "chats");
  const chatsSnapshot = await getDocs(chatsCollection);
  const chatsToUpdate: { id: string; updates: any }[] = [];

  chatsSnapshot.forEach((doc) => {
    const data = doc.data() as Chat;
    const updates: any = {};

    // Check if updatedAt field is missing
    if (!data.updatedAt) {
      updates.updatedAt = data.createdAt; // Use createdAt as the initial value
    }

    // Check if projectId field is missing
    if (!data.projectId) {
      updates.projectId = defaultProject.id;
    }
    
    if (Object.keys(updates).length > 0) {
        chatsToUpdate.push({ id: doc.id, updates });
    }
  });

  if (chatsToUpdate.length === 0) {
    console.log("All documents are already up-to-date. No migration needed.");
    return;
  }

  console.log(`Found ${chatsToUpdate.length} chats to migrate.`);

  // Use a batch to update all documents
  const batch = writeBatch(db);

  chatsToUpdate.forEach((chat) => {
    const chatDocRef = doc(db, "chats", chat.id);
    batch.update(chatDocRef, chat.updates);
  });

  try {
    await batch.commit();
    console.log(`Successfully migrated ${chatsToUpdate.length} documents.`);
  } catch (error) {
    console.error("An error occurred during migration:", error);
  }
};

// Execute the migration
migrateData()
  .then(() => {
    // The process will hang without explicitly exiting.
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration script failed:", error);
    process.exit(1);
  });
