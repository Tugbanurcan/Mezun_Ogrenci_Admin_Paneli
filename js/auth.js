// Merkezi config dosyasından auth nesnesini çekiyoruz
import { auth } from "./firebase-config.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// HTML Elemanlarını seçelim
const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('errorMessage');
const loginBtn = document.getElementById('loginBtn');
const loader = document.getElementById('loader');
const btnText = document.querySelector('.btn-text');

// Form Gönderildiğinde Çalışacak Fonksiyon
loginForm.addEventListener('submit', (e) => {
    e.preventDefault(); 

    const email = emailInput.value;
    const password = passwordInput.value;

    // Arayüzde "Yükleniyor" durumunu göster
    errorMessage.style.display = 'none';
    btnText.style.display = 'none';
    loader.style.display = 'block';
    loginBtn.disabled = true;

    // Firebase Auth ile Giriş Yap (Merkezi auth nesnesini kullanıyoruz)
    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            console.log("Login successful:", userCredential.user);
            window.location.href = "dashboard.html"; 
        })
        .catch((error) => {
            loader.style.display = 'none';
            btnText.style.display = 'block';
            loginBtn.disabled = false;
            
            errorMessage.style.display = 'block';
            errorMessage.textContent = "Error: Invalid email or password!";
            console.error("Login error:", error.message);
        });
});