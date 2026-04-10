import { db } from "./firebase-config.js";
import { 
    collection, onSnapshot, doc, deleteDoc, query 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const usersTable = document.querySelector("#usersTable tbody");
const totalUsersBadge = document.getElementById("totalUsersBadge");

// --- 1. KULLANICILARI LİSTELE ---
function loadUsers() {
    console.log("Firestore bağlantısı kuruluyor...");

    const q = query(collection(db, "users"));

    onSnapshot(q, (snapshot) => {
        console.log("Anlık veri alındı! Döküman sayısı:", snapshot.size);
        usersTable.innerHTML = "";
        totalUsersBadge.innerText = `${snapshot.size} Toplam`;

        if (snapshot.empty) {
            console.warn("Koleksiyon boş!");
            usersTable.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:20px;">Sistemde kayıtlı kullanıcı bulunamadı.</td></tr>';
            return;
        }

        snapshot.forEach((docSnap) => {
            const user = docSnap.data();
            const id = docSnap.id;
            
            let date = "-";
            if (user.createdAt && user.createdAt.seconds) {
                date = new Date(user.createdAt.seconds * 1000).toLocaleDateString('tr-TR');
            }

            let typeLabel = user.userType || "Öğrenci";
            let typeColor = "#3498db"; 
            if (typeLabel === "Mentor") typeColor = "#A65DD4";
            if (typeLabel === "Mezun") typeColor = "#7AD0B0";

            const row = `
                <tr>
                    <td>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <div style="width:35px; height:35px; border-radius:50%; background:${typeColor}22; color:${typeColor}; display:flex; align-items:center; justify-content:center; font-weight:bold; border: 1px solid ${typeColor}44;">
                                ${user.name ? user.name[0].toUpperCase() : "?"}
                            </div>
                            <div style="display:flex; flex-direction:column;">
                                <strong style="color:#2d3436;">${user.name || "İsimsiz"}</strong>
                                <small style="color:#94a3b8; font-size:10px;">ID: ${id.substring(0,8)}</small>
                            </div>
                        </div>
                    </td>
                    <td style="color:#636e72; font-size:13px;">${user.email || "E-posta yok"}</td>
                    <td>
                        <span style="background:${typeColor}15; color:${typeColor}; padding:5px 12px; border-radius:20px; font-size:11px; font-weight:700; border: 1px solid ${typeColor}33;">
                            ${typeLabel.toUpperCase()}
                        </span>
                    </td>
                    <td style="color:#b2bec3; font-size:13px;">${date}</td>
                    <td>
                        <button class="btn-icon" onclick="deleteUser('${id}', '${user.name || 'Kullanıcı'}')" style="background:#fff1f0; color:#ff4d4f; border:1px solid #ffa39e; padding:6px; border-radius:8px; cursor:pointer;">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </td>
                </tr>`;
            usersTable.insertAdjacentHTML('beforeend', row);
        });
    }, (error) => {
        console.error("FİRESTORE HATASI:", error.code, error.message);
        usersTable.innerHTML = `<tr><td colspan="5" style="color:red; text-align:center;">Veri çekme hatası! Konsolu kontrol et.</td></tr>`;
    });
}

// --- 2. KULLANICI SİLME ---
window.deleteUser = async (id, name) => {
    const result = await Swal.fire({
        title: 'Kullanıcıyı Sil?',
        text: `${name} silinecek, emin misiniz?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ff4d4f',
        confirmButtonText: 'Evet, Sil'
    });

    if (result.isConfirmed) {
        try {
            await deleteDoc(doc(db, "users", id));
            Swal.fire('Silindi!', '', 'success');
        } catch (e) {
            console.error(e);
        }
    }
};

// --- 3. ARAMA FONKSİYONU (Eksik olan kısım buydu balım) ---
window.searchUsers = () => {
    const input = document.getElementById("userSearch").value.toLowerCase();
    const rows = document.querySelectorAll("#usersTable tbody tr");

    rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(input) ? "" : "none";
    });
};

loadUsers();