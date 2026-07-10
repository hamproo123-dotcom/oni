import { GoogleAuth } from 'google-auth-library';
import { initializeApp, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';

async function test() {
  const configContent = fs.readFileSync('./firebase-applet-config.json', 'utf-8');
  const firebaseConfig = JSON.parse(configContent);
  const envProjectId = await new GoogleAuth().getProjectId();
  console.log("Using Project ID:", envProjectId);
  const options = {
    credential: applicationDefault()
  };
  initializeApp(options);
  const app = getApps()[0];
  const dbId = firebaseConfig.firestoreDatabaseId;
  const firestoreDb = getFirestore(app, dbId);
  
  try {
    const snap1 = await firestoreDb.collection('users').limit(1).get();
    console.log("Users success:", snap1.size);
  } catch(e) {
    console.error("Users failed:", e.message);
  }
  
  try {
    const snap2 = await firestoreDb.collection('deposits').limit(1).get();
    console.log("Deposits success:", snap2.size);
  } catch(e) {
    console.error("Deposits failed:", e.message);
  }
}

test();
