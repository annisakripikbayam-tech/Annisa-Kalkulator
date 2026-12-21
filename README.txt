KALKULATOR HPP ANNISA KRIPIK BAYAM

CARA MENJALANKAN
1. Ekstrak ZIP.
2. Buka folder annisa-kalkulator-sederhana di VS Code (File > Open Folder).
3. Install ekstensi Live Server jika belum ada.
4. Klik kanan index.html > Open with Live Server.

CARA PAKAI
1. Isi jumlah kemasan dan berat per kemasan.
2. Isi nama bahan baku dan total biaya untuk satu kali produksi.
3. Isi biaya tambahan produksi.
4. Atur target keuntungan dan biaya/potongan tiap jalur penjualan.
5. Klik Hitung Harga.
6. Gunakan Cetak/Simpan PDF atau Unduh Excel.
7. Tombol Simpan perhitungan menyimpan riwayat di browser/perangkat yang sedang digunakan.

CATATAN DATABASE ONLINE
Versi ini langsung dapat dipakai secara lokal tanpa akun. Agar riwayat yang sama muncul di perangkat lain, diperlukan Supabase.
Isi SUPABASE_URL dan SUPABASE_ANON_KEY di js/config.js dan siapkan tabel memakai supabase/schema.sql.
Skema SQL contoh ini memberi akses baca/tulis publik tanpa login. Siapa pun yang mengetahui alamat aplikasi berpotensi membaca/menambah data. Jangan gunakan mode publik untuk data usaha yang bersifat rahasia. Untuk keamanan, sebaiknya gunakan login admin atau API server dengan kontrol akses.

Ekspor Excel memakai SheetJS dan membutuhkan koneksi internet saat pertama kali memuat pustaka CDN. PDF memakai fitur Print browser: pilih Save as PDF.
