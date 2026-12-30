# Panduan Database Supabase — Portal Kelas LEVANTRA

Folder ini berisi kumpulan skrip SQL untuk menyiapkan database **Portal Kelas LEVANTRA** di Supabase. Semua file sudah diatur agar bisa dijalankan langsung lewat menu **SQL Editor** di dashboard Supabase tanpa perlu konfigurasi rumit.

## Isi Folder Ini

| File                            | Fungsi Singkat                                                                                                                                 |
| :------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| `sql/01_schema.sql`             | Membuat seluruh tabel utama (11 tabel), aturan validasi data, dan indeks pencarian.                                                            |
| `sql/02_functions_triggers.sql` | Menyiapkan otomatisasi database, seperti membuat profil otomatis saat user mendaftar, menghitung jumlah _like_, dan mengunci kolom sensitif.   |
| `sql/03_rls_policies.sql`       | Mengatur aturan privasi dan hak akses (_Row Level Security_) agar data sensitif hanya bisa dibuka oleh pihak yang berhak.                      |
| `sql/04_public_rpc.sql`         | Menambahkan fungsi siap pakai untuk ringkasan total uang kas publik, profil publik penulis ulasan/komentar, serta pengaturan akses oleh admin. |
| `seed.sql`                      | Contoh template query untuk mengisi data awal secara manual (wali kelas, siswa, admin pertama, dan pemetaan akun siswa).                       |

> **Catatan:** Isi `seed.sql` sengaja dibuat dalam bentuk komentar agar tidak ada data pribadi yang ikut tersimpan di GitHub.

---

## Yang Perlu Disiapkan

1. Akun dan proyek aktif di [Supabase](https://supabase.com/).
2. Buka dashboard proyek Anda, lalu masuk ke menu **SQL Editor**.

---

## Cara Menyiapkan Database (Langkah demi Langkah)

Jalankan keempat file di dalam folder `supabase/sql/` **secara berurutan**. Jangan melompati urutan karena file berikutnya bergantung pada file sebelumnya.

1. **Jalankan `sql/01_schema.sql`**  
   Salin seluruh isinya ke SQL Editor lalu klik **Run**.  
   _Hasil:_ membuat struktur tabel untuk profil pengguna, data 37 siswa, wali kelas, ulasan website, jadwal pelajaran, aset gambar jadwal, uang kas mingguan (4 minggu/bulan), pengeluaran kas, galeri momen, _like_, dan komentar.

2. **Jalankan `sql/02_functions_triggers.sql`**  
   Salin isinya ke tab query baru lalu klik **Run**.  
   _Hasil:_ mengaktifkan proses otomatis di server—profil otomatis dibuat setiap ada akun baru (dengan akses standar), perubahan email ikut tersinkron, kolom `role` dan `student_id` terkunci dari perubahan user biasa, serta angka `likes_count` pada postingan momen selalu otomatis terhitung ulang.

3. **Jalankan `sql/03_rls_policies.sql`**  
   Salin isinya ke tab query baru lalu klik **Run**.  
   _Hasil:_ seluruh aturan keamanan dan hak akses aktif di semua tabel (ringkasannya bisa dilihat pada bagian **Siapa Bisa Mengakses Apa?** di bawah).

4. **Jalankan `sql/04_public_rpc.sql`**  
   Salin isinya ke tab query baru lalu klik **Run**.  
   _Hasil:_ tersedia fungsi khusus di server agar:
   - Pengunjung umum tetap bisa melihat **Total Pemasukan**, **Total Pengeluaran**, dan **Saldo** tanpa membuka daftar bayar per siswa (`get_cash_summary`).
   - Nama dan foto profil penulis ulasan atau komentar bisa tampil ke publik tanpa membocorkan alamat email (`get_public_profiles`).
   - Admin bisa mengatur `role` atau menghubungkan akun dengan data siswa (`admin_update_profile_access`).

> Keempat skrip di atas aman dijalankan ulang jika Anda perlu memperbarui konfigurasi yang sama.

---

## Mengisi Data Awal & Mengatur Admin Pertama

1. **Daftarkan akun pertama** lewat website portal atau menu **Authentication** di dashboard Supabase. Sistem akan otomatis membuat baris profil baru dengan `role = 'user'` dan `student_id = NULL`.
2. **Buka file `seed.sql`**, salin bagian query yang Anda butuhkan ke SQL Editor, hapus tanda `--` di depan barisnya, lalu isi dengan data resmi Anda:
   - Mengisi data wali kelas (pastikan file fotonya di proyek bernama `public/images/wali-kelas.avif`).
   - Mengisi daftar siswa dan jabatan pengurus kelas.
   - Mengangkat akun pertama menjadi **Admin Kelas** (`role = 'admin'`).
   - Menghubungkan akun siswa ke nomor absennya (`student_id`) supaya akun tersebut bisa membaca tabel pemasukan kas mingguan.
3. **Jalankan query langsung di SQL Editor** tanpa perlu menyimpan data asli kembali ke `seed.sql` di GitHub.

---

## Siapa Bisa Mengakses Apa?

| Jenis Pengguna                    | Hak Akses Utama                                                                                                                                                         |
| :-------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pengunjung umum (belum login)** | Membaca info kelas, siswa, jadwal, pengeluaran kas, ringkasan total saldo kas, ulasan website, galeri momen, _like_, dan komentar.                                      |
| **Pengguna login umum**           | Semua akses pengunjung umum, ditambah mengirim ulasan, memberi/membatalkan _like_, mengirim komentar, serta melihat dan mengubah nama/avatar profil sendiri.            |
| **Siswa LEVANTRA terverifikasi**  | Semua akses pengguna login umum, ditambah membaca rincian tabel pemasukan kas mingguan (Minggu 1–4).                                                                    |
| **Admin Kelas**                   | Mengelola seluruh data kelas (siswa, wali kelas, jadwal, kas, momen), menghapus ulasan/komentar, melihat semua profil, dan mengatur akses akun (`role` / `student_id`). |

---

## Troubleshooting Singkat

- **User sudah login tapi tabel kas mingguan tetap tidak muncul?**  
  Pastikan kolom `student_id` pada profil user tersebut di `public.profiles` sudah dihubungkan ke data siswa (lihat contoh di `seed.sql`).
- **Foto wali kelas tidak tampil di halaman utama?**  
  Pastikan nama file lokalnya `public/images/wali-kelas.avif` (format `.avif`, bukan `.png`), atau sesuaikan kolom `photo_filename` di tabel `homeroom_teacher`.
- **Gagal mengubah `role` atau `student_id` langsung dari browser/aplikasi?**  
  Itu memang perilaku yang disengaja. Gunakan SQL Editor atau fungsi `admin_update_profile_access` dengan akun admin untuk mengubah kedua kolom tersebut.

---

## Aturan Keamanan Wajib

- **Jangan pernah** mengunggah `service_role` key, password database, atau file `.env.local` ke GitHub. Di frontend, gunakan hanya `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (key publik).
- **Jangan pernah** menuliskan email pribadi, nomor telepon, alamat rumah, atau data pribadi siswa lainnya di `seed.sql` apabila repositori bersifat publik.
- Setelah mengubah struktur tabel atau fungsi RPC di Supabase, pastikan tipe TypeScript di `src/types/database.types.ts` ikut diperbarui agar tetap sinkron dengan kode aplikasi.
