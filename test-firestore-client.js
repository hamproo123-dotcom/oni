import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, limit, query } from 'firebase/firestore';
import fs from 'fs';

async function test() {
  const configContent = fs.readFileSync('./firebase-applet-config.json', 'utf-8');
  const firebaseConfig = JSON.parse(configContent);
  const app = initializeApp(firebaseConfig);
  const firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  
  try {
    const q = query(collection(firestoreDb, 'users'), limit(1));
    const snap = await getDocs(q);
    console.log("Success! Found docs:", snap.size);
    process.exit(0);
  } catch(e) {
    console.error("Firestore test failed!");
    console.error("Code:", e.code);
    console.error("Message:", e.message);
    process.exit(1);
  }
}

test();
