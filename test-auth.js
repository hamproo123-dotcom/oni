import { initializeApp, getApps, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';

async function test() {
  const configContent = fs.readFileSync('./firebase-applet-config.json', 'utf-8');
  const firebaseConfig = JSON.parse(configContent);
  const options = {
    credential: applicationDefault(),
    projectId: firebaseConfig.projectId
  };
  initializeApp(options);
  
  try {
    const token = await getAuth().createCustomToken('server-backend', { admin: true });
    console.log("Success! Token:", token);
  } catch(e) {
    console.error("Failed:", e.message);
  }
}

test();
