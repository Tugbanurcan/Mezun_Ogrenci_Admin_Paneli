import { db } from "./firebase-config.js";
import { 
    collection, query, where, onSnapshot, updateDoc, doc, deleteDoc, addDoc, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const tableBody = document.getElementById('jobsTableBody');
const badge = document.getElementById('pendingCountBadge');

// 🔹 Firestore Dinleyici Başlat
function initJobsPanel() {
    const q = query(collection(db, "job_postings"), where("status", "==", "pending"));

    onSnapshot(q, async (snapshot) => {
        badge.innerText = `${snapshot.size} İlan Bekliyor`;
        tableBody.innerHTML = "";

        if (snapshot.empty) {
            tableBody.innerHTML = `<tr><td colspan="5" class="empty-row">Şu an onay bekleyen ilan bulunmuyor. ✨</td></tr>`;
            return;
        }

        snapshot.forEach((jobDoc) => {
            const job = jobDoc.data();
            const id = jobDoc.id;
            
            // Tarih ve İsim Formatlama
            const timestamp = job.createdAt ? job.createdAt.toDate() : new Date();
            const date = timestamp.toLocaleDateString('tr-TR');
            const senderName = job.userName || "Bilinmeyen Kullanıcı";

            // Renkli Etiket Mantığı
            const typeClass = job.type === 'Staj' ? 'type-intern' : 
                              job.type === 'Remote' ? 'type-remote' : 'type-full';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="company-cell">
                        <div class="company-logo-circle">${job.company ? job.company[0].toUpperCase() : "?"}</div>
                        <span class="company-name">${job.company}</span>
                    </div>
                </td>
                <td>
                    <div class="job-title-text">${job.title}</div>
                    <div class="sender-tag"><i class="fas fa-user-circle"></i> ${senderName}</div>
                </td>
                <td>
                    <span class="type-badge ${typeClass}">${job.type}</span>
                    <div class="location-tag"><i class="fas fa-map-marker-alt"></i> ${job.location}</div>
                </td>
                <td class="date-cell">${date}</td>
                <td style="text-align: right;">
                    <div class="action-group">
                        <button class="btn-circle btn-view" 
                                data-id="${id}" 
                                data-title="${job.title}" 
                                data-desc="${job.description}">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-circle btn-approve" 
                                data-id="${id}" 
                                data-userid="${job.userId}" 
                                data-title="${job.title}">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn-circle btn-reject" data-id="${id}">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });

        // Buton Olaylarını Dinamik Bağla
        attachListeners();
    });
}

function attachListeners() {
    // 1. Detay Görüntüle
    document.querySelectorAll('.btn-view').forEach(btn => {
        btn.onclick = () => {
            Swal.fire({
                title: `<span style="color: #A65DD4;">${btn.dataset.title}</span>`,
                html: `<div style="text-align:left; background:#f9f9f9; padding:15px; border-radius:10px; color:#555;">${btn.dataset.desc || "Açıklama yok."}</div>`,
                icon: 'info',
                confirmButtonColor: '#A65DD4'
            });
        };
    });

    // 2. Onayla ve Bildirim Gönder 🚀
    document.querySelectorAll('.btn-approve').forEach(btn => {
        btn.onclick = async () => {
            const res = await Swal.fire({
                title: 'Onaylıyor musunuz?',
                text: "İlan yayına alınacak ve kullanıcıya bildirim gönderilecek.",
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#2ecc71',
                confirmButtonText: 'Evet, Onayla'
            });

            if (res.isConfirmed) {
                try {
                    const jobId = btn.dataset.id;
                    const userId = btn.dataset.userid;
                    const jobTitle = btn.dataset.title;

                    // A. İlanı Firestore'da onayla
                    await updateDoc(doc(db, "job_postings", jobId), { status: "approved" });

                    // B. Kullanıcıya bildirim gönder
                    if (userId) {
                        await addDoc(collection(db, "notifications"), {
                            userId: userId,
                            title: "İlanın Onaylandı! 🎉",
                            message: `'${jobTitle}' başlıklı ilanınız yönetici tarafından onaylandı ve yayına alındı.`,
                            isRead: false,
                            createdAt: serverTimestamp()
                        });
                    }

                    Swal.fire('Başarılı', 'İlan yayında ve bildirim gönderildi!', 'success');
                } catch (error) {
                    console.error("Onaylama hatası:", error);
                    Swal.fire('Hata', 'İşlem sırasında bir sorun oluştu.', 'error');
                }
            }
        };
    });

    // 3. Sil/Reddet
    document.querySelectorAll('.btn-reject').forEach(btn => {
        btn.onclick = async () => {
            const res = await Swal.fire({
                title: 'Silinsin mi?',
                text: "Bu ilan reddedilecek ve silinecek.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#e74c3c',
                confirmButtonText: 'Evet, Sil'
            });

            if (res.isConfirmed) {
                try {
                    await deleteDoc(doc(db, "job_postings", btn.dataset.id));
                    Swal.fire('Silindi', 'İlan kaldırıldı.', 'success');
                } catch (error) {
                    console.error("Silme hatası:", error);
                }
            }
        };
    });
}

// Paneli Başlat
initJobsPanel();