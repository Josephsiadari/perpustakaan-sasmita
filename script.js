// ============================================
// PERPUSTAKAAN SMK SASFMITA JAYA 1 - WATERFALL
// Joseph Siadari (231011400963)
// ============================================

class PerpustakaanSasmita {
    constructor() {
        this.data = {
            buku: [
                {id:1, kode:'BK001', judul:'Matematika Kelas X', penulis:'Tim Sasmita', kategori:'Buku Pelajaran', rak:'Rak A1', status:'Tersedia'},
                {id:2, kode:'BK002', judul:'Laskar Pelangi', penulis:'Andrea Hirata', kategori:'Novel', rak:'Rak B2', status:'Tersedia'},
                {id:3, kode:'BK003', judul:'Fisika Kelas XI', penulis:'Dr. Hadi', kategori:'Buku Pelajaran', rak:'Rak A2', status:'Dipinjam'}
            ],
            siswa: [
                {nis:'231011400963', nama:'Joseph Siadari', kelas:'XII TKJ 1', telp:'08123456789'},
                {nis:'231011400964', nama:'John Doe', kelas:'XII TKJ 2', telp:'08123456788'}
            ],
            peminjaman: [
                {id:1, nis:'231011400964', buku:'BK003', tglPinjam:'2024-01-15', jatuhTempo:'2024-01-22', kembali:null, status:'Dipinjam', denda:0}
            ]
        };
        this.init();
    }

    init() {
        this.loadData();
        this.bindEvents();
        this.updateUI();
    }

    loadData() {
        const saved = localStorage.getItem('perpustakaan_sasmita');
        if (saved) this.data = JSON.parse(saved);
    }

    saveData() {
        localStorage.setItem('perpustakaan_sasmita', JSON.stringify(this.data));
    }

    // ========== DASHBOARD ==========
    updateStats() {
        const stats = {
            totalBuku: this.data.buku.length,
            totalSiswa: this.data.siswa.length,
            peminjamanAktif: this.data.peminjaman.filter(p=>p.status==='Dipinjam').length,
            totalDenda: this.data.peminjaman.reduce((sum,p)=>sum + p.denda, 0)
        };

        ['totalBuku','totalSiswa','peminjamanAktif'].forEach(id => {
            const el = document.getElementById(id) || document.getElementById(id+'Dash');
            if (el) el.textContent = stats[id];
        });

        const dendaEl = document.getElementById('dendaTotal');
        if (dendaEl) dendaEl.textContent = `Rp ${stats.totalDenda.toLocaleString()}`;
    }

    // ========== BUKU ==========
    renderBuku(filter = {}) {
        const tbody = document.getElementById('tableBuku');
        if (!tbody) return;

        let bukus = this.data.buku;
        if (filter.kategori) bukus = bukus.filter(b=>b.kategori===filter.kategori);
        if (filter.status) bukus = bukus.filter(b=>b.status===filter.status);

        tbody.innerHTML = bukus.map(buku => `
            <tr>
                <td>${buku.kode}</td>
                <td>${buku.judul}</td>
                <td>${buku.penulis}</td>
                <td><span class="status-badge">${buku.kategori}</span></td>
                <td>${buku.rak}</td>
                <td><span class="status-badge status-${buku.status.toLowerCase()}">${buku.status}</span></td>
                <td>
                    <button onclick="perpustakaan.editBuku(${buku.id})" class="btn-sm btn-edit">Edit</button>
                    ${buku.status === 'Dipinjam' ? 
                        `<button onclick="perpustakaan.kembalikanBuku('${buku.kode}')" class="btn-sm btn-success">Kembalikan</button>` : 
                        `<button onclick="perpustakaan.pinjamBuku('${buku.kode}')" class="btn-sm btn-primary">Pinjam</button>`
                    }
                </td>
            </tr>
        `).join('');
    }

    tambahBuku(formData) {
        const baru = {
            id: Date.now(),
            kode: 'BK'+Date.now().toString().slice(-4),
            ...formData,
            status: 'Tersedia'
        };
        this.data.buku.unshift(baru);
        this.saveData();
        this.renderBuku();
        this.updateStats();
        alert('✅ Buku berhasil ditambahkan!');
    }

    // ========== SISWA ==========
    renderSiswa() {
        const selectSiswa = document.getElementById('selectSiswa');
        if (selectSiswa) {
            selectSiswa.innerHTML = '<option value="">-- Pilih Siswa --</option>' + 
                this.data.siswa.map(s => `<option value="${s.nis}">${s.nama} (${s.kelas})</option>`).join('');
        }
    }

    tambahSiswa(formData) {
        this.data.siswa.push(formData);
        this.saveData();
        alert('✅ Siswa berhasil ditambahkan!');
    }

    // ========== PEMINJAMAN ==========
    renderPeminjaman() {
        const tbody = document.getElementById('tablePeminjaman') || document.getElementById('tableRiwayat');
        if (!tbody) return;

        tbody.innerHTML = this.data.peminjaman.map(p => {
            const siswa = this.data.siswa.find(s=>s.nis===p.nis);
            const buku = this.data.buku.find(b=>b.kode===p.buku);
            const hariTelat = this.hitungDenda(p);
            return `
                <tr>
                    <td>${p.nis}</td>
                    <td>${siswa ? siswa.nama : 'Unknown'}</td>
                    <td>${buku ? buku.judul : 'Unknown'}</td>
                    <td>${new Date(p.tglPinjam).toLocaleDateString('id-ID')}</td>
                    <td>${new Date(p.jatuhTempo).toLocaleDateString('id-ID')}</td>
                    <td>${p.kembali ? new Date(p.kembali).toLocaleDateString('id-ID') : '-'}</td>
                    <td>Rp ${hariTelat * 1000}</td>
                    <td><span class="status-badge status-${p.status.toLowerCase()}">${p.status}</span></td>
                    <td>
                        ${p.status === 'Dipinjam' ? 
                            `<button onclick="perpustakaan.kembalikanPeminjaman(${p.id})" class="btn-sm btn-success">Kembalikan</button>` : 
                            'Selesai'
                        }
                    </td>
                </tr>
            `;
        }).join('');
    }

    renderBukuTersedia() {
        const selectBuku = document.getElementById('selectBuku');
        if (selectBuku) {
            const tersedia = this.data.buku.filter(b=>b.status==='Tersedia');
            selectBuku.innerHTML = '<option value="">-- Pilih Buku Tersedia --</option>' + 
                tersedia.map(b => `<option value="${b.kode}">${b.judul} (${b.rak})</option>`).join('');
        }
    }

    pinjamBuku(nis, kodeBuku) {
        const siswa = this.data.siswa.find(s=>s.nis===nis);
        const buku = this.data.buku.find(b=>b.kode===kodeBuku);
        
        if (!siswa || !buku || buku.status !== 'Tersedia') {
            alert('❌ Data tidak valid!');
            return;
        }

        // Cek sudah pinjam belum (1 buku/siswa)
        const sudahPinjam = this.data.peminjaman.find(p=>p.nis===nis && p.status==='Dipinjam');
        if (sudahPinjam) {
            alert('⚠️ Siswa sudah meminjam buku!');
            return;
        }

        const peminjaman = {
            id: Date.now(),
            nis, buku: kodeBuku,
            tglPinjam: new Date().toISOString().split('T')[0],
            jatuhTempo: new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
            kembali: null,
            status: 'Dipinjam',
            denda: 0
        };

        this.data.peminjaman.unshift(peminjaman);
        buku.status = 'Dipinjam';
        
        this.saveData();
        this.updateStats();
        this.renderPeminjaman();
        this.renderBukuTersedia();
        
        // Simulasi WhatsApp
        this.kirimWhatsApp(siswa.telp, buku.judul);
        alert('✅ Peminjaman berhasil! WhatsApp terkirim.');
    }

    kembalikanPeminjaman(id) {
        const peminjaman = this.data.peminjaman.find(p=>p.id===id);
        if (!peminjaman) return;

        const sekarang = new Date();
        const jatuhTempo = new Date(peminjaman.jatuhTempo);
        let hariTelat = 0;

        if (sekarang > jatuhTempo) {
            const diffTime = Math.abs(sekarang - jatuhTempo);
            hariTelat = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }

        peminjaman.denda = hariTelat * 1000;
        peminjaman.kembali = sekarang.toISOString().split('T')[0];
        peminjaman.status = 'Dikembalikan';

        // Update status buku
        const buku = this.data.buku.find(b=>b.kode===peminjaman.buku);
        if (buku) buku.status = 'Tersedia';

        this.saveData();
        this.updateStats();
        this.renderPeminjaman();
        this.renderBukuTersedia();
        alert(`✅ Buku dikembalikan!\nDenda: Rp ${peminjaman.denda.toLocaleString()}`);
    }

    hitungDenda(peminjaman) {
        if (peminjaman.status !== 'Dipinjam') return 0;
        const sekarang = new Date();
        const jatuhTempo = new Date(peminjaman.jatuhTempo);
        if (sekarang <= jatuhTempo) return 0;
        const diffTime = Math.abs(sekarang - jatuhTempo);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    kirimWhatsApp(telp, judul) {
        const pesan = `📚 *PERPUSTAKAAN SMK SASFMITA*\n\nBuku *${judul}* berhasil dipinjam!\n⏰ Jatuh Tempo: 7 hari\n💰 Denda: Rp1.000/hari`;
        console.log(`📱 WhatsApp ke ${telp}:\n${pesan}`);
        // Real: window.open(`https://wa.me/${telp}?text=${encodeURIComponent(pesan)}`);
    }

    // ========== UI BINDING ==========
    bindEvents() {
        // Search real-time
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.searchBuku(e.target.value));
        }

        // Form tambah buku
        const formBuku = document.getElementById('formBuku') || document.getElementById('formTambahBuku');
        if (formBuku) {
            formBuku.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    judul: document.getElementById('inputJudul')?.value || document.getElementById('judulBuku').value,
                    penulis: document.getElementById('inputPenulis')?.value || document.getElementById('penulisBuku').value,
                    kategori: document.getElementById('inputKategori')?.value || document.getElementById('kategoriBuku').value,
                    rak: document.getElementById('inputRak')?.value || document.getElementById('rakBuku').value
                };
                this.tambahBuku(formData);
                formBuku.reset();
                this.toggleModal();
            });
        }

        // Form tambah siswa
        const formSiswa = document.getElementById('formTambahSiswa');
        if (formSiswa) {
            formSiswa.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = {
                    nis: document.getElementById('nisSiswa').value,
                    nama: document.getElementById('namaSiswa').value,
                    kelas: document.getElementById('kelasSiswa').value,
                    telp: document.getElementById('telpSiswa').value
                };
                this.tambahSiswa(formData);
                formSiswa.reset();
            });
        }

        // Form peminjaman
        const formPeminjaman = document.getElementById('formPeminjaman');
        if (formPeminjaman) {
            formPeminjaman.addEventListener('submit', (e) => {
                e.preventDefault();
                const nis = document.getElementById('selectSiswa').value;
                const kodeBuku = document.getElementById('selectBuku').value;
                this.pinjamBuku(nis, kodeBuku);
                formPeminjaman.reset();
            });
        }
    }

    searchBuku(query) {
        const results = this.data.buku.filter(buku => 
            buku.judul.toLowerCase().includes(query.toLowerCase()) ||
            buku.penulis.toLowerCase().includes(query.toLowerCase()) ||
            buku.rak.toLowerCase().includes(query.toLowerCase())
        );

        const resultsDiv = document.getElementById('searchResults');
        if (resultsDiv) {
            if (!query) {
                resultsDiv.innerHTML = '';
                return;
            }
            resultsDiv.innerHTML = results.map(buku => `
                <div class="search-item">
                    <strong>${buku.judul}</strong><br>
                    <small>${buku.penulis} | ${buku.rak} | ${buku.status}</small>
                </div>
            `).join('');
        }
    }

    updateUI() {
        this.updateStats();
        this.renderBuku();
        this.renderPeminjaman();
        this.renderSiswa();
        this.renderBukuTersedia();
    }

    // UI Helpers
    toggleModal() {
        const modal = document.getElementById('modalBuku');
        if (modal) modal.style.display = modal.style.display === 'block' ? 'none' : 'block';
    }
}

// ========== GLOBAL FUNCTIONS ==========
let perpustakaan;

// Init aplikasi
document.addEventListener('DOMContentLoaded', () => {
    perpustakaan = new PerpustakaanSasmita();
    
    // Loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('loadingScreen').style.display = 'none';
        }, 500);
    }, 2500);
});

// Export global functions
window.perpustakaan = perpustakaan;
window.cariBuku = () => perpustakaan.searchBuku(document.getElementById('searchInput').value);
window.filterBuku = () => {
    const filter = {
        kategori: document.getElementById('filterKategori')?.value,
        status: document.getElementById('filterStatus')?.value
    };
    perpustakaan.renderBuku(filter);
};
window.tampilkanSemua = () => perpustakaan.renderBuku();
window.toggleFormBuku = () => perpustakaan.toggleModal();