// Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyA58Dy2MMrJKJTW79Q0rkySm8ArCxYvW-E",
  authDomain: "venkel-app-64ac1.firebaseapp.com",
  projectId: "venkel-app-64ac1",
  storageBucket: "venkel-app-64ac1.firebasestorage.app",
  messagingSenderId: "784502295630",
  appId: "1:784502295630:web:ad69e3cdd66a6039ac871f",
  measurementId: "G-5PB4G4SHQ1"
};

// Initialiser Firebase
firebase.initializeApp(firebaseConfig);

// Références aux services
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// Configuration de sécurité
auth.useDeviceLanguage();
