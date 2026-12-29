// Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹) 의 firebaseConfig 값으로 교체하세요.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  appId: "YOUR_APP_ID"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);


// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBiJKGCwkFcXBzkz1ZLJ7IFzZYx1BWWlvA",
  authDomain: "vesper-web-58f52.firebaseapp.com",
  projectId: "vesper-web-58f52",
  storageBucket: "vesper-web-58f52.firebasestorage.app",
  messagingSenderId: "634997315580",
  appId: "1:634997315580:web:829b7c1d7c2e3daea94479",
  measurementId: "G-JQ25V3B8KT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);