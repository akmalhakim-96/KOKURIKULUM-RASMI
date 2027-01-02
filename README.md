# Kokurikulum 2027 (web guru)

Alamat: https://kokurikulum.sekolahtinta.my/ . PAJSK ialah salah satu bahagian dalam sistem ini.
Repo ini dahulunya bernama `PAJSK2027new`.

- `docs/` web yang dihos oleh GitHub Pages (hasil binaan, jangan sunting kecuali `config.js`)
- `web/` kod sumber web (React + Vite). Bina: `cd web && npm install && npm run build`
- `apps-script/Kod.gs` penghubung ke Google Sheet
- `apps-script/Pemuat.gs` satu-satunya kod yang ditampal dalam Apps Script; ia memuatkan Kod.gs dari GitHub
- `ujian/` simulator Apps Script untuk ujian tempatan. Jalankan: `deno run -A ujian/telegram.cjs` (termasuk ujian rekod)

Tanpa Node: `cd web && deno install --node-modules-dir=auto && deno run -A npm:vite@6 build`

Nilai `API_URL` dan `CLIENT_ID` diisi dalam `web/public/config.js`, kemudian bina semula.
Kata laluan admin disimpan dalam Script properties Apps Script, bukan dalam repo ini.
Repo ini tidak mengandungi data murid atau guru.

## Peringatan guru: notifikasi telefon dan emel

Guru diingatkan 2 hari sebelum aktiviti dan pada hari aktiviti, berdasarkan takwim dan senarai guru.
Notifikasi guna Web Push: berbunyi walaupun web ditutup, selepas guru membenarkannya (popup selepas log masuk).

1. Salin `apps-script/Pemuat.gs` dan `apps-script/appsscript.json` ke projek Apps Script, kemudian simpan.
2. Jalankan `cubaPeringatan` dan benarkan akses. Satu contoh dihantar kepada admin sahaja.
3. Jalankan `pasangPeringatan` untuk menghidupkan (setiap hari, 7 hingga 8 pagi). Kunci notifikasi dijana di sini. `hentiPeringatan` untuk mematikan.
4. Deploy > Manage deployments > Edit > New version > Deploy. Jangan guna New deployment kerana URL akan berubah.

Kunci `VAPID_PRIVATE` dan `VAPID_PUBLIC` kekal dalam Script properties sahaja. Jika ditukar, semua guru perlu memasang semula.
Tab dalam DATABASE: EMEL (rekod penghantaran) dan LANGGANAN (telefon guru). Ujian: `node ujian/peringatan.cjs`

## Sijil ibu bapa

Ibu bapa menghantar sijil di `kokurikulumpajsk.sekolahtinta.my` (repo berasingan, Apps Script berasingan). Admin menyemaknya di sini:
Rekod PAJSK > Sijil Ibu Bapa. Data dan keputusan kekal dalam tab PENCAPAIAN, sheet PANGKALAN DATA KOKURIKULUM 2027 (`IBUBAPA_ID` dalam Kod.gs).
Ujian: `node ujian/ibubapa.cjs`

## Laporan PDF

Rekod PAJSK > Laporan PDF. Admin nampak semua kelas. HRT nampak kelas dalam lajur `KELAS HRT` pada senarai guru
(koma jika lebih daripada satu; "4 Motivator", "Year 4 Motivator" dan "4 MOTI" dikira sama). Ujian: `node ujian/laporan.cjs`

## Daftar murid dan rumah sukan

- Daftar Murid > Ikut kelas: HRT (lajur `KELAS HRT`) untuk kelasnya, admin untuk semua. Unit, sukan dan kelab dipilih sekali.
- Daftar Murid > Ikut kumpulan: guru penasihat untuk kumpulannya sendiri.
- Nama dan kelas: `CLASS LIST 2027.xlsx` (`KELAS_ID`), tab yang kelihatan bernama "<kelas> 2027", Tahun 4 ke atas, lajur nama sahaja. `tiapMasa_` menyalinnya ke tab SENARAI KELAS (DATABASE) bila fail berubah. Fail yang rosak, kelas yang hilang atau susut lebih 15% ditolak: salinan lama kekal dan admin dimaklumkan. Jangan taip dalam SENARAI KELAS. Ujian: `node ujian/kelas.cjs [fail.xlsx]`
- Rumah: sheet RUMAH SUKAN 2027 milik Hari Sukan (`RUMAH_ID`), baca sahaja, dipadan ikut nama. Ejaan yang berbeza sedikit dalam kelas yang sama masih dipadankan. Sebelum SENARAI KELAS wujud, sheet ini turut memberi nama dan kelas.
- Tiada ID murid digunakan. Murid dikenal melalui nama penuh dan kelas (BIN/BINTI, titik dan jarak tidak penting; "4 Motivator" = "Year 4 Motivator"). Kelas menentukan jika ada dua murid senama. Lajur ID MURID dalam sheet kumpulan tidak dibaca atau diisi, dan boleh dibuang.
- Murid yang belum ada dalam sheet Hari Sukan: HRT atau admin tambah dalam Daftar Murid > Ikut kelas. Disimpan dalam tab MURID TAMBAHAN di DATABASE; rekod Hari Sukan digunakan bila nama itu muncul di sana.
- Rumah Sukan: ketua rumah (jadual RUMAH / KETUA dalam sheet Hari Sukan, atau lajur `KETUA RUMAH SUKAN` dalam senarai guru) dan admin. Rumah ikut tab MERAH, BIRU, KUNING, HIJAU dalam sheet Hari Sukan; murid baharu di situ terus masuk. Kehadiran disimpan dalam tab KEHADIRAN RUMAH (DATABASE) dan ditulis dalam tab sukan murid sebaik dia didaftarkan atau bertukar sukan.
- Ujian: `node ujian/daftar.cjs`

## Kemas kini automatik

Setiap 10 minit `semakKemasKini` membaca Kod.gs dari branch `main`. Kod baharu diuji dengan data sebenar (`ujiKod_`, baca sahaja), kemudian disimpan dalam Script properties dan terus digunakan. Kod yang gagal tidak dipasang; selepas tiga kegagalan admin dimaklumkan melalui Telegram. Untuk undur, kembalikan Kod.gs lama di `main`. Versi yang sedang digunakan: buka `/exec`, lihat `versi` (10 aksara pertama SHA-256 Kod.gs).

- **Sesiapa yang boleh menulis ke `main` mengawal sistem ini.** Hadkan akses GitHub dan guna 2FA.
- Pemuat.gs perlu ditampal semula hanya jika Kod.gs memerlukan servis Google, jadual masa atau fungsi editor baharu. `ujian/pemuat.cjs` akan gagal jika servis atau jadual masa tertinggal.

## Keluar masuk guru

Sumber: DATA RASMI GURU 2027 (`GURU_RASMI_ID`). Lajur No. IC tidak pernah dibaca. `semakGuru_` membandingkannya dengan LIST GURU koko setiap 10 minit dan memaklumkan koordinator selepas perubahan stabil pada dua semakan. **Tiada perubahan berlaku sendiri**: data rasmi datang daripada borang dan murid juga ada emel sekolah, jadi koordinator menerima setiap satu di Admin > Guru. Rekod dalam tab LOG GURU (DATABASE). Cikgu dalam tab BERKECUALI tidak dikira dan tidak boleh log masuk sebagai guru koko. Ujian: `node ujian/guru.cjs`

`tulisPenasihat_` menulis `GURU PENASIHAT: ...` di baris 3 setiap tab Unit, Sukan dan Kelab setiap 10 minit (hanya jika baris itu kosong atau memang baris tersebut).

## Mod penyelenggaraan

Admin > Tetapan > Mod penyelenggaraan (Script property `SELENGGARA`). Hanya admin boleh masuk; web cikgu dan web ibu bapa memaparkan halaman "sedang dikemas kini" dan menyemak semula setiap minit. Peringatan emel tidak terjejas. Halaman itu ada pintu Google (admin sahaja) dan pintu kata laluan webmaster (hanya semasa mod hidup; dikunci 15 minit selepas 5 cubaan salah).

## Jawatan dan serah tugas

Admin > Jawatan (selepas kata laluan webmaster). Rekod dan tandatangan dalam tab SERAH TUGAS, pemegang dalam tab JAWATAN (DATABASE). Ujian: `node ujian/jawatan.cjs`

- **Koordinator Koko** = emel pertama dalam `ADMIN_EMEL` (Script properties). Koordinator menandatangani > penerima log masuk, menerima dan menetapkan kata laluan sendiri > pengetua dimaklumkan. Kata laluan disimpan sebagai `ADMIN_HASH`; `ADMIN_PASSWORD` dan `TELEGRAM_CHAT` lama dibuang.
- **Pengetua** = baris PENGETUA dalam tab JAWATAN. Lihat semua, tidak boleh mengubah. Koordinator menandatangani > pengetua lama mengesahkan > pengetua baharu dimaklumkan dan menerima. Tiada jawapan 3 hari (`HARI_GANTI`): koordinator boleh mengesahkan bagi pihaknya, dengan sebab dan tandatangan.
- Penerima mesti ada dalam LIST GURU. Kata laluan tidak pernah dihantar melalui emel.
- Lupa kata laluan admin: padam `ADMIN_HASH`, isi semula `ADMIN_PASSWORD` dalam Script properties.
- Ringkasan bulanan kepada pengetua: awal bulan, mod rasmi sahaja.
- **Apps Script, Google Sheet dan Google Cloud masih milik akaun yang memasang sistem ini.** Serah tugas dalam web tidak memindahkan pemilikan itu.

## Panduan dalam web

`web/src/panduan.jsx`: langkah setiap halaman ikut peranan, keluar sekali bagi setiap guru pada setiap peranti, dan boleh dibuka semula dengan butang tanda soal. Sasaran ditanda `data-tur` atau `aria-label`; langkah yang sasarannya tiada dilangkau. Jika butang atau halaman berubah, kemas kini langkahnya.

## Mod ujian dan rasmi

Admin > Mod sistem (selepas kata laluan webmaster), atau `gunaRasmi` / `gunaUjian` dalam Apps Script. Mod ujian membenarkan tarikh akan datang ditanda.

## Simpanan sementara

Senarai guru 2 minit; Penasihat & Murid dan Senarai Kokurikulum 20 minit, disegarkan oleh `tiapMasa_` setiap 10 minit (6 pagi hingga 10 malam) dan dikosongkan apabila pendaftaran berubah melalui web.

Dalam web, `useData` (gerak.jsx) menunjukkan salinan terakhir dahulu dan menyegarkannya. Salinan berada dalam memori; data halaman utama dalam sessionStorage; semuanya dibuang apabila log keluar. **Butang yang menyimpan data mesti dikunci sehingga `segar`**, supaya data lama tidak menimpa kerja guru lain.

## Senarai Kokurikulum

Kategori > kumpulan > murid. Semua guru nampak nama; kehadiran hanya untuk penasihat kumpulan itu dan admin. Tema rumah sukan (4 Jewels) sama seperti web Hari Sukan.

## Penasihat & Murid

Semua guru yang log masuk boleh lihat (paparan sahaja): guru penasihat setiap kumpulan, dan nama, kelas, rumah serta koko semua murid. Tiada emel, telefon, ID, kehadiran atau markah.

## Sijil dari web Hari Sukan

Aksi `sijilSukan`, pelayan ke pelayan. Tidak aktif sehingga `pasangSukan()` dijalankan (mencipta `SUKAN_RAHSIA`). Format dalam komen `sijilSukan_`. Ujian: `node ujian/sukan.cjs`
