// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "studio-3427582399-e2401",
  "appId": "1:505397079072:web:54d9babf3b523cea08a045",
  "apiKey": "AIzaSyAvya6JRZZzQE5QmLBD4YepHvNHXBdK8BA",
  "authDomain": "studio-3427582399-e2401.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "505397079072"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

export const db = getFirestore(app);
