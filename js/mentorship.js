import { db } from "./firebase-config.js";
import { 
    collection, 
    query, 
    where, 
    onSnapshot, 
    doc, 
    updateDoc, 
    addDoc, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const mentorTable = document.querySelector("#mentorTable tbody");

const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true
});

// --- 1. LİSTELEME (Tabloyu Sadeleştirdik) ---
const q = query(
    collection(db, "users"), 
    where("mentorRequest", "==", true), 
    where("mentorApproved", "==", false)
);

onSnapshot(q, (snapshot) => {
    mentorTable.innerHTML = "";
    
    if (snapshot.empty) {
        mentorTable.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:40px; color:#94a3b8;">Bekleyen başvuru yok.</td></tr>';
        return;
    }

    snapshot.forEach((docSnap) => {
        const user = docSnap.data();
        const row = `
    <tr>
        <td>
            <div style="display:flex; flex-direction:column;">
                <strong style="font-size:14px;">${user.name || "İsimsiz"}</strong>
                <small style="color:#64748b; font-size:11px;">${user.userType || "Mezun"}</small>
            </div>
        </td>
        <td style="font-size: 13px; color: #475569;">${user.email}</td>
        <td style="font-size: 13px; font-weight:500;">${user.title || "Belirtilmemiş"}</td>
        <td><span class="badge-warning">İncelemede</span></td>
        <td>
            <div class="action-buttons">
                <button class="btn-icon btn-view" title="Detayları Gör" onclick="viewDetails('${user.name}', '${user.title}', '${user.about}', '${user.email}', '${user.education || "Belirtilmemiş"}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn-icon btn-check" title="Onayla" onclick="approveMentor('${docSnap.id}', '${user.name}')">
                    <i class="fas fa-check"></i>
                </button>
                <button class="btn-icon btn-x" title="Reddet" onclick="rejectMentor('${docSnap.id}')">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </td>
    </tr>`;
        mentorTable.insertAdjacentHTML('beforeend', row);
    });
});

// --- 2. DETAYLARI GÖSTER (Şık Pop-up) ---
window.viewDetails = (name, title, bio, email, edu) => {
    Swal.fire({
        title: `<strong>Kullanıcı Detayları</strong>`,
        icon: 'info',
        html: `
            <div style="text-align: left; font-size: 14px; line-height: 1.6;">
                <p><strong>Ad Soyad:</strong> ${name}</p>
                <p><strong>E-posta:</strong> ${email}</p>
                <p><strong>Eğitim:</strong> ${edu}</p>
                <p><strong>Unvan:</strong> ${title || "Belirtilmemiş"}</p>
                <hr style="margin: 15px 0; border: 0; border-top: 1px solid #eee;">
                <p><strong>Hakkımda:</strong></p>
                <div style="background: #f8fafc; padding: 10px; border-radius: 8px; border: 1px solid #e2e8f0; color: #475569;">
                    ${bio || "Henüz bir açıklama girilmemiş."}
                </div>
            </div>
        `,
        showCloseButton: true,
        confirmButtonText: 'Kapat',
        confirmButtonColor: '#3b82f6'
    });
};

// --- 3. ONAYLAMA ---
window.approveMentor = async (userId, userName) => {
    const result = await Swal.fire({
        title: 'Onaylıyor musunuz?',
        text: `${userName} artık bir mentör olacak.`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#10b981',
        confirmButtonText: 'Evet, Onayla'
    });

    if (result.isConfirmed) {
        try {
            await updateDoc(doc(db, "users", userId), {
                mentorApproved: true,
                userType: "Mentor"
            });
            
            // Bildirim gönder
            await addDoc(collection(db, "notifications", userId, "items"), {
                title: "Tebrikler! Mentörlük başvurunuz onaylandı. 🎉",
                icon: "🎓",
                type: "mentor_approval",
                isRead: false,
                timestamp: serverTimestamp(),
                relatedId: userId
            });

            Toast.fire({ icon: 'success', title: 'Başarıyla onaylandı!' });
        } catch (e) { Toast.fire({ icon: 'error', title: 'Hata oluştu.' }); }
    }
};

// --- 4. REDDETME ---
window.rejectMentor = async (userId) => {
    const result = await Swal.fire({
        title: 'Başvuruyu Reddet?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'Evet, Reddet'
    });

    if (result.isConfirmed) {
        try {
            await updateDoc(doc(db, "users", userId), { mentorRequest: false });
            Toast.fire({ icon: 'info', title: 'Başvuru reddedildi.' });
        } catch (e) { Toast.fire({ icon: 'error', title: 'Hata oluştu.' }); }
    }
};