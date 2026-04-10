import { db } from "./firebase-config.js";
import { collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc, Timestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// --- Şık Bildirim Yapılandırması (Toast) ---
const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true
});

const eventsTable = document.querySelector("#eventsTable tbody");
const eventModal = document.getElementById("eventModal");
const addEventForm = document.getElementById("addEventForm");
const openModalBtn = document.getElementById("openModalBtn");
let editModeId = null;

// --- 1. VERİLERİ LİSTELE (Real-time) ---
onSnapshot(collection(db, "etkinlikler"), (snapshot) => {
    if (eventsTable) {
        eventsTable.innerHTML = "";
        snapshot.forEach((docSnap) => {
            const ev = docSnap.data();
            const dateStr = ev.tarih ? new Date(ev.tarih.seconds * 1000).toLocaleString('tr-TR') : "-";
            const rawSeconds = ev.tarih ? ev.tarih.seconds : null;
            
            const row = `
                <tr>
                    <td><img src="${ev.imageUrl}" width="60" style="cursor:zoom-in; border-radius:5px;" onclick="viewImage('${ev.imageUrl}')"></td>
                    <td><strong>${ev.baslik}</strong></td>
                    <td><small>${ev.aciklama ? ev.aciklama.substring(0, 40) : ""}...</small></td>
                    <td>${dateStr}</td>
                    <td>
                        <button class="btn-edit" onclick="openEditModal('${docSnap.id}', '${ev.baslik}', '${ev.aciklama}', '${ev.imageUrl}', ${rawSeconds})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" onclick="confirmDelete('${docSnap.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>`;
            eventsTable.insertAdjacentHTML('beforeend', row);
        });
    }
});

// --- 2. GÖRSELİ BÜYÜT ---
window.viewImage = (url) => {
    const imgModal = document.getElementById('imageModal');
    document.getElementById('fullImage').src = url;
    imgModal.style.display = "block";
};

// --- 3. DÜZENLEME MODUNU AÇ (Tarih Düzeltilmiş Hali) ---
window.openEditModal = (id, title, desc, url, seconds) => {
    editModeId = id;
    document.getElementById('modalTitle').innerText = "Etkinlik Detaylarını Düzenle";
    document.getElementById('eventTitle').value = title;
    document.getElementById('eventDesc').value = desc;
    document.getElementById('eventImageUrl').value = url;

    // Tarihi datetime-local input'un anlayacağı (YYYY-MM-DDTHH:mm) formatına çeviriyoruz
    if (seconds) {
        const date = new Date(seconds * 1000);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        const formattedDate = `${year}-${month}-${day}T${hours}:${minutes}`;
        document.getElementById('eventDate').value = formattedDate;
    }

    document.getElementById('submitBtn').innerText = "Değişiklikleri Güncelle";
    eventModal.style.display = "block";
};

// --- 4. KAYDET VEYA GÜNCELLE ---
addEventForm.onsubmit = async (e) => {
    e.preventDefault();
    
    const eventData = {
        baslik: document.getElementById('eventTitle').value,
        aciklama: document.getElementById('eventDesc').value,
        imageUrl: document.getElementById('eventImageUrl').value,
        tarih: Timestamp.fromDate(new Date(document.getElementById('eventDate').value))
    };

    try {
        if (editModeId) {
            // GÜNCELLEME İŞLEMİ
            await updateDoc(doc(db, "etkinlikler", editModeId), eventData);
            Toast.fire({ icon: 'success', title: 'Etkinlik başarıyla güncellendi!' });
        } else {
            // YENİ KAYIT İŞLEMİ
            await addDoc(collection(db, "etkinlikler"), eventData);
            Toast.fire({ icon: 'success', title: 'Yeni etkinlik başarıyla eklendi! 🚀' });
        }
        closeModalFunc();
    } catch (error) {
        console.error("Hata:", error);
        Toast.fire({ icon: 'error', title: 'İşlem sırasında bir hata oluştu!' });
    }
};

// --- 5. ŞIK SİLME ONAYI ---
window.confirmDelete = (id) => {
    Swal.fire({
        title: 'Emin misiniz?',
        text: "Bu etkinlik kalıcı olarak silinecektir!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Evet, sil!',
        cancelButtonText: 'İptal'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await deleteDoc(doc(db, "etkinlikler", id));
                Toast.fire({ icon: 'success', title: 'Etkinlik silindi.' });
            } catch (error) {
                Toast.fire({ icon: 'error', title: 'Silme işlemi başarısız!' });
            }
        }
    });
};

// --- MODAL KONTROLLERİ ---
const closeModalFunc = () => {
    eventModal.style.display = "none";
    addEventForm.reset();
    editModeId = null;
    document.getElementById('modalTitle').innerText = "Yeni Etkinlik Oluştur";
    document.getElementById('submitBtn').innerText = "Firebase'e Kaydet";
};

// Yeni Etkinlik Ekle butonuna basıldığında formu temizle ve aç
if (openModalBtn) {
    openModalBtn.onclick = () => {
        editModeId = null;
        addEventForm.reset();
        document.getElementById('modalTitle').innerText = "Yeni Etkinlik Oluştur";
        document.getElementById('submitBtn').innerText = "Firebase'e Kaydet";
        eventModal.style.display = "block";
    };
}

document.querySelector(".close").onclick = closeModalFunc;

// Modal dışına tıklandığında kapat
window.onclick = (event) => {
    if (event.target == eventModal) {
        closeModalFunc();
    }
};