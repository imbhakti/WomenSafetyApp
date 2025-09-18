// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC3nffIuGtX5oGae4HNqGeJ-bmYUOCef5Y",
  authDomain: "womensafetyapp-8b5b3.firebaseapp.com",
  projectId: "womensafetyapp-8b5b3",
  storageBucket: "womensafetyapp-8b5b3.appspot.com",
  messagingSenderId: "1643627540",
  appId: "1:1643627540:web:b8b1106ed4c9f9c15e1301"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
