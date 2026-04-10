import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// LÜTFEN BU DOSYANIN ADINI 'firebase-config.js' OLARAK DEĞİŞTİRİN VE KENDİ FIREBASE BİLGİLERİNİZİ GİRİN
const firebaseConfig = {
    apiKey: "SİZİN_API_KEYİNİZ",
    authDomain: "SİZİN_PROJECT_ID.firebaseapp.com",
    projectId: "SİZİN_PROJECT_ID",
    storageBucket: "SİZİN_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "SİZİN_MESSAGING_SENDER_ID",
    appId: "SİZİN_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Bunları diğer dosyaların kullanabilmesi için dışarı açıyoruz
export { db, auth };
