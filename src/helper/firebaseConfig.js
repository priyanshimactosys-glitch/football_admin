import firebase from "firebase/app";
import "firebase/auth";
import "firebase/analytics";

const {
  REACT_APP_APIKEY,
  REACT_APP_AUTHDOMAIN,
  REACT_APP_DATABASEURL,
  REACT_APP_PROJECTID,
  REACT_APP_STORAGEBUCKET,
  REACT_APP_APPID,
  REACT_APP_MESSAGINGSENDERID,
  REACT_APP_MEASUREMENTID,
} = process.env;

if (!REACT_APP_APIKEY || !REACT_APP_AUTHDOMAIN || !REACT_APP_PROJECTID || !REACT_APP_APPID) {
  console.error("Missing required Firebase env vars");
}

const firebaseConfig = {
  apiKey: REACT_APP_APIKEY,
  authDomain: REACT_APP_AUTHDOMAIN,
  projectId: REACT_APP_PROJECTID,
  appId: REACT_APP_APPID,
  storageBucket: REACT_APP_STORAGEBUCKET,
  databaseURL: REACT_APP_DATABASEURL,
  messagingSenderId: REACT_APP_MESSAGINGSENDERID,
  measurementId: REACT_APP_MEASUREMENTID,
};

const firebaseApp = !firebase.apps.length
  ? firebase.initializeApp(firebaseConfig)
  : firebase.app();

  console.log('==>firebaseconfig',firebaseConfig)

export { firebase, firebaseApp };