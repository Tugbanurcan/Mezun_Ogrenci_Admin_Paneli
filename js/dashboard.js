import { db, auth } from "./firebase-config.js";
import { 
    collection, query, where, onSnapshot 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

function loadDashboardStats() {
    // 1. Bekleyen İlanlar (job_postings)
    onSnapshot(query(collection(db, "job_postings"), where("status", "==", "pending")), (snap) => {
        document.getElementById('pendingJobsCount').innerText = snap.size;
        renderRecentTable(snap); 
    });

    // 2. Yeni Mentörlük Başvuruları (mentorRequest: true ve mentorApproved: false olanlar)
    onSnapshot(query(collection(db, "users"), where("mentorRequest", "==", true), where("mentorApproved", "==", false)), (snap) => {
        document.getElementById('mentorshipCount').innerText = snap.size;
    });

    // 3. Aktif Etkinlikler (etkinlikler koleksiyonu)
    onSnapshot(collection(db, "etkinlikler"), (snap) => {
        document.getElementById('activeEventsCount').innerText = snap.size;
    });

    // 4. Toplam Üye (users koleksiyonu)
    onSnapshot(collection(db, "users"), (snap) => {
        document.getElementById('totalUsersCount').innerText = snap.size;
    });
}

function renderRecentTable(snapshot) {
    const tableBody = document.querySelector('#recentJobsTable tbody');
    tableBody.innerHTML = "";
    
    if (snapshot.empty) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 20px; color: #999;">Bekleyen ilan yok. ✨</td></tr>`;
        return;
    }

    snapshot.docs.slice(0, 5).forEach(doc => {
        const data = doc.data();
        const date = data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleDateString('tr-TR') : "Yeni";
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><b style="color: #2d3436;">${data.title || 'Başlıksız'}</b></td>
            <td><span style="color: #A65DD4; font-weight: 600;">${data.userName || 'Bilinmiyor'}</span></td>
            <td>${date}</td>
            <td><span class="badge-warning" style="background:#fff3cd; color:#856404; padding:4px 10px; border-radius:15px; font-size:11px; font-weight:600;">İncelemede</span></td>
            <td><a href="jobs.html" style="color: #A65DD4;"><i class="fas fa-external-link-alt"></i></a></td>
        `;
        tableBody.appendChild(tr);
    });
}

loadDashboardStats();