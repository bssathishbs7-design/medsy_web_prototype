import { getAuth } from 'firebase/auth';
import { initializeApp } from 'firebase/app';

// const firebaseConfig = {
//   apiKey: 'AIzaSyAYUMvrsGtyyi3SvBwUVF2OzyBCHsV14nA',
//   authDomain: 'medsy-47f11.firebaseapp.com',
//   projectId: 'medsy-47f11',
//   storageBucket: 'medsy-47f11.firebasestorage.app',
//   messagingSenderId: '672685580393',
//   appId: '1:672685580393:web:67a22e118a2468304302f8',
//   measurementId: 'G-KWQRE13KN8',
// };
const firebaseConfig = {
  apiKey: "AIzaSyA5d58SW192q0d6i7OzG-oPY75K1jDHx5A",
  authDomain: "medsyai.firebaseapp.com",
  projectId: "medsyai",
  storageBucket: "medsyai.firebasestorage.app",
  messagingSenderId: "597947567694",
  appId: "1:597947567694:web:25e51b332ca4b99276fd1f",
  measurementId: "G-MZYTK8P95G"
};


const app = initializeApp(firebaseConfig);
export const firebaseauth = getAuth(app);
