// Data dummy barang hilang
let lostItems = [
    { name: "Dompet Hitam", location: "Stasiun Gambir", description: "Dompet kulit, ada logo LV di depan.", image: "wallet.png", kontak: "6281234567890" },
    { name: "Kunci Rumah", location: "Jalan Sudirman", description: "Kunci gantungan biru, ada tulisan 'Rumahku'", image: "key.png", kontak: "6281234567891" },
    { name: "Handphone Samsung", location: "Mall Kelapa Gading", description: "Warna hitam, casing pink, ada stiker kucing di belakang.", image: "phone.png", kontak: "6281234567892" },
    { name: "Tas Ransel Biru", location: "Kampus UI Depok", description: "Tas ransel Nike, ada laptop di dalamnya.", image: "backpack.png", kontak: "6281234567893" }
];

// Fungsi keamanan: hindari XSS
function escapeHtml(text) {
    if (typeof text !== 'string') return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "<")
        .replace(/>/g, ">")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function escapeHtmlAttr(str) {
    if (typeof str !== 'string') return str;
    return str.replace(/"/g, "&quot;");
}

// Fungsi untuk menyimpan data barang ke localStorage
function saveItem(type, data) {
    const items = JSON.parse(localStorage.getItem(type)) || [];
    items.push(data);
    localStorage.setItem(type, JSON.stringify(items));
}

// Fungsi untuk mengambil semua barang
function getAllItems() {
    const items = [...lostItems];
    const foundItems = JSON.parse(localStorage.getItem("foundItems")) || [];
    const lostFromForm = JSON.parse(localStorage.getItem("lostItems")) || [];

    // Tambahkan properti untuk membedakan tipe barang
    foundItems.forEach(item => item.type = "temuan");
    lostFromForm.forEach(item => item.type = "hilang");
    items.forEach(item => item.type = "hilang");

    return [...items, ...foundItems, ...lostFromForm];
}

// Fungsi untuk menampilkan barang di halaman pencarian
function renderItems(items = getAllItems()) {
    const container = document.getElementById('itemsContainer');
    if (!container) return; // Keamanan: pastikan elemen ada

    container.innerHTML = '';

    if (items.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 20px; color: #666;">Tidak ada barang yang ditemukan.</p>';
        return;
    }

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'item-card';

        // Gunakan innerHTML dengan aman
        let imageHTML = '';
        if (item.image) {
            imageHTML = `<img src="${escapeHtmlAttr(item.image)}" alt="${escapeHtmlAttr(item.name)}" style="width:100%; height:100%; object-fit:cover; border-radius:8px;">`;
        } else {
            imageHTML = '🖼️';
        }

        card.innerHTML = `
            <h3>${escapeHtml(item.name)}</h3>
            <p><strong>Lokasi:</strong> ${escapeHtml(item.location)}</p>
            <p><strong>Deskripsi:</strong> ${escapeHtml(item.description)}</p>
            <div class="item-image">${imageHTML}</div>
        `;
        
        card.onclick = () => showItemDetail(item);
        container.appendChild(card);
    });
}

// Fungsi untuk menampilkan detail barang
function showItemDetail(item) {
    const detailContent = document.getElementById("detailContent");

    detailContent.innerHTML = `
        <h3>${item.name}</h3>
        <p><strong>Tipe:</strong> ${item.type === "hilang" ? "Barang Hilang" : "Barang Ditemukan"}</p>
        <p><strong>Lokasi:</strong> ${item.location || "-"}</p>
        <p><strong>Deskripsi:</strong> ${item.description || "-"}</p>
        <div class="contact-info">
            <p><strong>Kontak:</strong></p>
            <a href="https://wa.me/${item.kontak}" target="_blank">📱 Hubungi via WhatsApp: ${item.kontak}</a>
        </div>
    `;

    // Ganti halaman ke detail
    document.querySelectorAll(".page").forEach(page => page.classList.remove("active"));
    document.getElementById("itemDetail").classList.add("active");
}

// Fungsi pencarian
function searchItems() {
    const input = document.getElementById('searchInput');
    if (!input) return;

    const query = input.value.toLowerCase().trim();
    const allItems = getAllItems();
    const filtered = allItems.filter(item => 
        item.name.toLowerCase().includes(query) || 
        item.location.toLowerCase().includes(query) || 
        item.description.toLowerCase().includes(query)
    );
    renderItems(filtered);
}

// Fungsi navigasi halaman
function navigateTo(pageId) {
    // Sembunyikan semua halaman
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Update menu aktif
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    const activeMenuItem = document.querySelector(`[data-page="${pageId}"]`);
    if (activeMenuItem) {
        activeMenuItem.classList.add('active');
    }

    // Scroll ke atas
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Jika halaman chat aktif, tampilkan pesan
    if (pageId === "chat") {
        displayMessages();
    }
}

// Event listener untuk menu sidebar kiri
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function() {
            const pageId = this.getAttribute('data-page');
            if (pageId) navigateTo(pageId);
        });
    });

    // Event listener untuk form laporan
    const form = document.getElementById('lostItemForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nameInput = form.querySelector('input[placeholder*="Nama"], input[type="text"]:nth-of-type(1)');
            const locationInput = form.querySelector('input[placeholder*="Lokasi"], input[type="text"]:nth-of-type(2)');
            const descriptionInput = form.querySelector('textarea');
            
            const name = nameInput ? nameInput.value.trim() : '';
            const location = locationInput ? locationInput.value.trim() : '';
            const description = descriptionInput ? descriptionInput.value.trim() : '';
            const kontak = prompt("Masukkan nomor WhatsApp Anda untuk dihubungi jika barang ditemukan:");

            if (!kontak) {
                alert("Nomor kontak diperlukan untuk melanjutkan.");
                return;
            }

            if (name && location) {
                const newItem = {
                    name,
                    location,
                    description,
                    kontak,
                    image: "placeholder.png"
                };
                saveItem("lostItems", newItem);
                
                // Reset form
                form.reset();
                
                // Tampilkan pesan sukses
                const successMsg = document.getElementById('successMessage');
                if (successMsg) {
                    successMsg.style.display = 'block';
                    setTimeout(() => {
                        successMsg.style.display = 'none';
                        navigateTo('search');
                    }, 2000);
                }
            } else {
                alert('Mohon isi nama dan lokasi barang!');
            }
        });
    }

    // Inisialisasi tampilan
    renderItems();
    navigateTo('home'); // Aktifkan halaman beranda

    // Efek hover pada menu item
    document.querySelectorAll('.menu-item, .nav-item').forEach(item => {
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'scale(1.05)';
        });
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'scale(1)';
        });
    });

    // Klik logo → home
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('click', () => navigateTo('home'));
    }
});

// === CHAT FUNCTIONS ===
// Fungsi untuk menampilkan pesan
function displayMessages() {
    const messageList = document.getElementById("messageList");
    const messages = JSON.parse(localStorage.getItem("chatMessages")) || [];

    messageList.innerHTML = "";

    messages.forEach(msg => {
        const div = document.createElement("div");
        div.classList.add("message");
        if (msg.own) div.classList.add("own");
        div.textContent = msg.text;
        messageList.appendChild(div);
    });

    messageList.scrollTop = messageList.scrollHeight; // Scroll ke bawah
}

// Fungsi untuk mengirim pesan
function sendMessage() {
    const input = document.getElementById("messageInput");
    const text = input.value.trim();

    if (text) {
        const messages = JSON.parse(localStorage.getItem("chatMessages")) || [];

        messages.push({
            text: text,
            own: true, // Pesan dari pengguna saat ini
            timestamp: new Date().getTime()
        });

        localStorage.setItem("chatMessages", JSON.stringify(messages));
        input.value = "";
        displayMessages();
    }
}