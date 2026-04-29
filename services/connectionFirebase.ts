import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyD6TYCKvDjIGejYu6ugc2xt7We_-HH2kY8",
  authDomain: "bzm-motors-aaf1a.firebaseapp.com",
  databaseURL: "https://bzm-motors-aaf1a-default-rtdb.firebaseio.com",
  projectId: "bzm-motors-aaf1a",
  storageBucket: "bzm-motors-aaf1a.firebasestorage.app",
  messagingSenderId: "43750750256",
  appId: "1:43750750256:web:3877c9e03dfbacf9fc55f5",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
