/**
 * PAJSK 2027 - Sekolah Tinta (web guru)
 * Penghubung antara web (GitHub Pages) dengan Google Sheet.
 *
 * Project Settings > Script properties:
 *   CLIENT_ID       ID klien Google (berakhir .apps.googleusercontent.com)
 *   ADMIN_EMEL      emel admin, pisahkan dengan koma jika lebih daripada satu
 *   ADMIN_PASSWORD  kata laluan webmaster (jangan tulis dalam kod ini)
 *   TELEGRAM_TOKEN  token bot daripada @BotFather (jangan tulis dalam kod ini)
 * Kemudian jalankan fungsi pasang() sekali.
 *
 * Fail ini TIDAK ditampal dalam Apps Script. Pemuat.gs membacanya dari branch main setiap 10 minit, mengujinya dan memasangnya sendiri.
 */
var RASMI = {
  'Unit Beruniform': '12LzWySWQpxm0UENpwhAVO3DY1t7a6DzyGnXo09dtSWM',
  'Sukan & Permainan': '1iDoHZ-GSucI1XaThqFUZz-KFt1U-ieNiJMtEdhgWdY4',
  'Kelab & Persatuan': '12YH_0iA-ulQfyaiLdlyE8mPZdTQoz5FWXZYfvSm-_Kw'
};
var TAKWIM_ID = '1-XYs2T8NJGxcAZDhicCbtZCvKW3WG4ho0nrXNw40cFE';
var GURU_ID = '1NMPBEuAscOzzsoc_UaHflJZyATlDOSGq3KwhZSH1cvA';
var DOMAIN = 'sekolahtinta.edu.my';
var ZON = 'Asia/Kuala_Lumpur';
var HADIR = '/', TIDAK = 'X';
var LAJUR_GURU = { 'Unit Beruniform': 'UNIT BERUNIFORM', 'Sukan & Permainan': 'SUKAN & PERMAINAN', 'Kelab & Persatuan': 'KELAB & PERSATUAN' };
var ALIAS = { KADETREMAJASEKOLAH: 'KRSMUSLEH', KRS: 'KRSMUSLEH', BULANSABITMERAHMALAYSIA: 'BSMM' };
var NAMA_RUMAH = ['MERAH', 'BIRU', 'KUNING', 'HIJAU'];
var KUNCI_TETAPAN = ['logo', 'nama', 'kod', 'tahun', 'moto', 'cogan', 'gambar'];

/* ---------- pintu masuk ---------- */
function doGet() { return jawab_({ ok: true, sistem: 'PAJSK 2027' }); }

function doPost(e) {
  if (e.parameter && e.parameter.tg !== undefined) {
    // HtmlService membalas 200 terus. ContentService membalas 302, dan Telegram akan menghantar semula tanpa henti.
    try { if (sifat_('TELEGRAM_RAHSIA') && e.parameter.tg === sifat_('TELEGRAM_RAHSIA')) terimaTg_(JSON.parse(e.postData.contents)); } catch (x) { console.error(String(x && x.message || x)); }
    return HtmlService.createHtmlOutput('ok');
  }
  try {
    var b = JSON.parse(e.postData.contents);
    var d = b.data || {};
    if (b.aksi === 'status') return jawab_({ ok: true, data: { selenggara: selenggara_(), warna: sifat_('SELENGGARA_WARNA') } });
    if (b.aksi === 'tetapan') return jawab_({ ok: true, data: bacaTetapan_() });
    if (b.aksi === 'notis') return jawab_({ ok: true, data: notis_(d.endpoint) });
    if (b.aksi === 'maklumIbuBapa') return jawab_({ ok: true, data: maklumIbuBapa_(d.id) });
    if (b.aksi === 'sijilSukan') return jawab_({ ok: true, data: sijilSukan_(d) });
    if (b.aksi === 'masukAdmin') return jawab_({ ok: true, data: masukAdmin_(d.kataLaluan, d.semak === true) });
    if (b.aksi === 'masuk') return jawab_({ ok: true, data: masuk_(d.token) });
    var guru = sesi_(b.sesi);
    semakSelenggara_(guru.emel);
    var aksi = { mula: mula_, simpan: simpan_, padam: padam_, admin: admin_, simpanTetapan: simpanTetapan_, keluar: keluar_, semakFail: semakFail_, muatDokumen: muatDokumen_, hantar: hantar_, rekod: rekod_, dokumen: dokumen_, putus: putus_, langgan: langgan_, hentiLanggan: hentiLanggan_, ujiNotis: ujiNotis_, ibuBapa: ibuBapa_, dokumenIbuBapa: dokumenIbuBapa_, putusIbuBapa: putusIbuBapa_, laporan: laporan_, senaraiDaftar: senaraiDaftar_, daftarMurid: daftarMurid_, buangMurid: buangMurid_, rumahSukan: rumahSukan_, simpanRumah: simpanRumah_, kelasKoko: kelasKoko_, simpanKoko: simpanKoko_, tambahMurid: tambahMurid_, buangTambahan: buangTambahan_, direktori: direktori_, kokurikulum: kokurikulum_, tukarMod: tukarMod_, jawatan: jawatan_, cariPenerima: cariPenerima_, serahJawatan: serahJawatan_, batalSerah: batalSerah_, emelSerah: emelSerah_, sahSerah: sahSerah_, sahGanti: sahGanti_, terimaSerah: terimaSerah_, sambungTelegram: sambungTelegram_, peringatan: peringatan_, ulangPeringatan: ulangPeringatan_, guruRasmi: guruRasmi_, terimaGuru: terimaGuru_, tukarSelenggara: tukarSelenggara_, kecualiGuru: kecualiGuru_ };
    if (!Object.prototype.hasOwnProperty.call(aksi, b.aksi)) throw ralat_('Permintaan tidak dikenali.');
    return jawab_({ ok: true, data: aksi[b.aksi](guru, d, b.sesi) });
  } catch (x) {
    if (!x.awam) console.error(x && x.stack || x);
    return jawab_({ ok: false, kod: x.kod || 'RALAT', mesej: x.awam ? x.message : 'Sistem ada masalah. Cuba sekali lagi.' });
  }
}
function jawab_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function ralat_(mesej, kod) { var x = new Error(mesej); x.awam = true; x.kod = kod || 'RALAT'; return x; }
function sifat_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }

/* ---------- mod penyelenggaraan ---------- */
/** Bila hidup, hanya admin boleh masuk. Web memaparkan halaman "sedang dikemas kini". */
function selenggara_() { return sifat_('SELENGGARA') === '1'; }
function semakSelenggara_(emel) { if (selenggara_() && !adakahAdmin_(emel)) throw ralat_('Website sedang dikemas kini. Cuba sebentar lagi.', 'SELENGGARA'); }
function tukarSelenggara_(guru, d, s) {
  buka_(guru, s);
  var p = PropertiesService.getScriptProperties();
  // {hidup} = buka atau tutup; {warna} = warna latar halaman itu ('' = asal)
  if (d.warna !== undefined) {
    if (d.warna !== '' && !/^#[0-9a-f]{6}$/i.test(String(d.warna))) throw ralat_('Warna tidak sah.');
    if (d.warna) p.setProperty('SELENGGARA_WARNA', String(d.warna).toLowerCase()); else p.deleteProperty('SELENGGARA_WARNA');
  }
  if (d.hidup !== undefined) { if (d.hidup === true) p.setProperty('SELENGGARA', '1'); else p.deleteProperty('SELENGGARA'); }
  return { selenggara: selenggara_(), warna: sifat_('SELENGGARA_WARNA') };
}

/**
 * Pintu kecemasan di halaman penyelenggaraan: kata laluan webmaster, tanpa Google. Hanya berfungsi semasa mod itu hidup,
 * dan dikunci 15 minit selepas 5 cubaan salah (dikira bersama, kerana pemanggil belum dikenali).
 */
function masukAdmin_(kata, semak) {
  if (!selenggara_()) throw ralat_('Log masuk kata laluan hanya semasa penyelenggaraan.');
  var c = CacheService.getScriptCache();
  berkunci_(function () {
    var n = Number(c.get('cuba:pintu') || 0);
    if (n >= 5) throw ralat_('Terlalu banyak cubaan. Tunggu 15 minit, atau guna akaun Google.');
    if (!kataBetul_(kata)) { c.put('cuba:pintu', String(n + 1), 900); throw ralat_('Kata laluan salah.'); }
    c.remove('cuba:pintu');
  });
  if (semak) return true; // web ibu bapa hanya perlu tahu kata laluan betul; tiada sesi dibuat
  var guru = cariGuru_(sifat_('ADMIN_EMEL').split(',')[0].trim().toLowerCase());
  var sesi = Utilities.getUuid() + Utilities.getUuid();
  c.put('sesi:' + sesi, guru.emel, 21600); c.put('admin:' + sesi, '1', 3600);
  guru.admin = true; var awal = null; try { awal = mula_(guru); } catch (x) { console.error('Data awal: ' + String(x && x.message || x)); }
  return { sesi: sesi, mula: awal };
}

/* ---------- log masuk ---------- */
function masuk_(token) {
  if (!token || typeof token !== 'string') throw ralat_('Log masuk Google tidak lengkap.');
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw ralat_('Log masuk Google tidak sah. Cuba sekali lagi.');
  var t = JSON.parse(r.getContentText());
  var iss = t.iss === 'accounts.google.com' || t.iss === 'https://accounts.google.com';
  if (!sifat_('CLIENT_ID') || t.aud !== sifat_('CLIENT_ID') || !iss || Number(t.exp) * 1000 < Date.now()) throw ralat_('Log masuk Google tidak sah. Cuba sekali lagi.');
  if (String(t.email_verified) !== 'true' || t.hd !== DOMAIN) throw ralat_('Guna akaun Google sekolah (@' + DOMAIN + ').');
  var guru = cariGuru_(t.email);
  semakSelenggara_(guru.emel);
  var sesi = Utilities.getUuid() + Utilities.getUuid();
  CacheService.getScriptCache().put('sesi:' + sesi, guru.emel, 21600);
  // Terus sertakan data halaman utama supaya guru tidak menunggu permintaan kedua
  var awal = null; guru.admin = adakahAdmin_(guru.emel); try { awal = mula_(guru); } catch (x) { console.error('Data awal: ' + String(x && x.message || x)); }
  return { sesi: sesi, mula: awal };
}
function sesi_(s) {
  var emel = s && typeof s === 'string' ? CacheService.getScriptCache().get('sesi:' + s) : null;
  if (!emel) throw ralat_('Sesi tamat. Sila log masuk semula.', 'SESI');
  return cariGuru_(emel);
}
function keluar_(guru, d, s) { CacheService.getScriptCache().removeAll(['sesi:' + s, 'admin:' + s]); return true; }

/** Setiap permintaan menyemak senarai guru. Disimpan 2 minit supaya semua halaman lebih pantas. */
function senaraiGuru_(segar) {
  var c = CacheService.getScriptCache(), t = segar ? null : c.get('guru4'); if (t) return JSON.parse(t);
  var kecuali = []; try { kecuali = kecuali_(); } catch (x) { console.error('Berkecuali: ' + String(x && x.message || x)); }
  // Koordinator tidak boleh terkunci di luar walaupun namanya tersilap dimasukkan
  var hasil = bacaGuru_().filter(function (g) { return adakahAdmin_(g.emel) || !kecuali.some(function (k) { return samaOrang_(k, { emel: g.emel, penuh: g.penuh }); }); }), teks = JSON.stringify(hasil); if (teks.length < 95000) c.put('guru4', teks, 120);
  return hasil;
}
function bacaGuru_() {
  var v = SpreadsheetApp.openById(GURU_ID).getSheets()[0].getDataRange().getDisplayValues();
  var h = v[0].map(kemas_);
  // Hanya lajur yang diperlukan. Telefon dan kad pengenalan tidak dibaca keluar.
  var i = { nama: h.indexOf('NAMA GURU'), emel: h.indexOf('EMEL'), hrt: h.indexOf('KELAS HRT'), rumah: h.indexOf('KETUA RUMAH SUKAN'), penuh: h.indexOf('NAMA PENUH GURU'), jawatan: h.indexOf('JAWATAN / PERANAN') };
  if (i.nama < 0 || i.emel < 0) throw ralat_('Senarai guru tiada lajur NAMA GURU atau EMEL.');
  return v.slice(1).filter(function (r) { return r[i.emel].trim(); }).map(function (r) {
    var unit = {};
    Object.keys(LAJUR_GURU).forEach(function (k) { var c = h.indexOf(LAJUR_GURU[k]); unit[k] = c < 0 ? '' : r[c].trim(); });
    return { nama: r[i.nama].trim(), penuh: i.penuh < 0 ? '' : r[i.penuh].trim(), jawatan: i.jawatan < 0 ? '' : r[i.jawatan].trim(), emel: r[i.emel].trim().toLowerCase(), unit: unit, hrt: i.hrt < 0 ? '' : r[i.hrt].trim(), rumah: i.rumah < 0 ? [] : NAMA_RUMAH.filter(function (n) { return kemas_(r[i.rumah]).split(/[^A-Z]+/).indexOf(n) >= 0; }) };
  });
}
function adakahAdmin_(emel) {
  return sifat_('ADMIN_EMEL').toLowerCase().split(',').map(function (x) { return x.trim(); }).indexOf(emel) >= 0;
}
/** Pengenalan guru ialah emel sekolah yang disahkan oleh Google. ID GURU tidak diperlukan. */
function lihatSemua_(guru) { return guru.admin || guru.pengetua; }
function cariGuru_(emel) {
  emel = String(emel).trim().toLowerCase();
  var cari = function (segar) { return senaraiGuru_(segar).filter(function (x) { return x.emel === emel; })[0]; }, g = cari(false);
  if (!g) g = cari(true); // mungkin baru ditambah
  var t = pengetua_();
  if (!g && t && t.emel === emel) { g = { nama: t.nama, penuh: '', jawatan: 'PENGETUA', emel: emel, unit: {}, hrt: '', rumah: [] }; Object.keys(LAJUR_GURU).forEach(function (x) { g.unit[x] = ''; }); }
  if (!g) throw ralat_('Emel ini tiada dalam senarai guru penasihat. Hubungi penyelaras kokurikulum.', 'SESI');
  g.admin = adakahAdmin_(emel); g.pengetua = !g.admin && !!t && t.emel === emel; // pengetua: lihat semua, tidak boleh mengubah
  return g;
}

/* ---------- padanan nama kumpulan ---------- */
function kemas_(s) { return String(s === null || s === undefined ? '' : s).trim().toUpperCase().replace(/\s+/g, ' '); }
function kunci_(s) { var k = kemas_(s).replace(/[^A-Z0-9]/g, ''); return ALIAS[k] || k; }
/** Nama dalam senarai guru -> tab. "BOLING PADANG" memadankan (L) dan (P). */
function padan_(teks, tab) {
  var hasil = [];
  String(teks || '').split(/[,;\/\n]/).forEach(function (n) {
    var k = kunci_(n); if (!k) return;
    var kena = tab.filter(function (t) { return kunci_(t) === k; });
    if (!kena.length) kena = tab.filter(function (t) { var j = kunci_(t); return j.indexOf(k) === 0 || k.indexOf(j) === 0; });
    kena.forEach(function (t) { if (hasil.indexOf(t) < 0) hasil.push(t); });
  });
  return hasil;
}

/* ---------- sheet pendaftaran ---------- */
function mod_() { return sifat_('MOD') === 'RASMI' ? 'RASMI' : 'UJIAN'; }
function idSheet_(kategori) {
  if (!Object.prototype.hasOwnProperty.call(RASMI, kategori)) throw ralat_('Kategori tidak dikenali.');
  return RASMI[kategori];
}
function tabKumpulan_(ss) { return ss.getSheets().filter(function (s) { return !s.isSheetHidden(); }); }
function susunAtur_(v) {
  for (var r = 0; r < Math.min(v.length, 15); r++) {
    var h = v[r].map(kemas_);
    if (h.indexOf('NAMA') >= 0 && h.indexOf('KELAS') >= 0) {
      var m = []; for (var w = 1; w <= 12; w++) m.push(h.indexOf(String(w)));
      if (m.indexOf(-1) >= 0) return null;
      return { baris: r, id: h.indexOf('ID MURID'), nama: h.indexOf('NAMA'), kelas: h.indexOf('KELAS'), minggu: m, jumlah: h.indexOf('JUMLAH HADIR'), peratus: h.indexOf('% KEHADIRAN') };
    }
  }
  return null;
}
function tanda_(x) {
  var s = kemas_(x);
  if (['/', '1', 'H', 'HADIR', '✓', '✔', 'TRUE'].indexOf(s) >= 0) return true;
  if (['X', '0', 'T', 'TH', 'TIDAK HADIR', 'FALSE', '-'].indexOf(s) >= 0) return false;
  return null;
}
function bacaMurid_(sh) {
  var v = sh.getDataRange().getDisplayValues(), a = susunAtur_(v);
  if (!a) throw ralat_('Tab "' + sh.getName() + '" tiada baris tajuk NAMA, KELAS dan minggu 1 hingga 12.');
  var murid = [];
  for (var r = a.baris + 1; r < v.length; r++) {
    var nama = v[r][a.nama].trim(); if (!nama) continue;
    murid.push({ baris: r + 1, id: a.id < 0 ? '' : v[r][a.id].trim(), nama: nama, kelas: v[r][a.kelas].trim(), hadir: a.minggu.map(function (c) { return tanda_(v[r][c]); }) });
  }
  return { atur: a, murid: murid };
}
function kumpulanGuru_(guru, kategori, tab) {
  return guru.admin ? tab : padan_(guru.unit[kategori], tab);
}

/* ---------- takwim ---------- */
var BULAN = { JAN: 0, FEB: 1, MAR: 2, MAC: 2, APR: 3, MAY: 4, MEI: 4, JUN: 5, JUL: 6, AUG: 7, OGO: 7, OGOS: 7, SEP: 8, OCT: 9, OKT: 9, NOV: 10, DEC: 11, DIS: 11 };
function tarikhIso_(nilai, papar, zon) {
  if (nilai instanceof Date) return Utilities.formatDate(nilai, zon, 'yyyy-MM-dd');
  var m = String(papar).trim().toUpperCase().match(/^(\d{1,2})[\s\-\/]+([A-Z]+)[\s\-\/]+(\d{4})$/);
  if (!m || BULAN[m[2]] === undefined && BULAN[m[2].slice(0, 3)] === undefined) return '';
  var b = BULAN[m[2]] !== undefined ? BULAN[m[2]] : BULAN[m[2].slice(0, 3)];
  return m[3] + '-' + ('0' + (b + 1)).slice(-2) + '-' + ('0' + m[1]).slice(-2);
}
/** [{kategori, minggu, tarikh, jenis:'S'|'R', unit, tempat}]; baris tanpa nombor MINGGU tidak dikira. */
function bacaTakwim_() {
  var cache = CacheService.getScriptCache(), simpan = cache.get('takwim');
  if (simpan) return JSON.parse(simpan);
  var ss = SpreadsheetApp.openById(TAKWIM_ID), zon = ss.getSpreadsheetTimeZone(), hasil = [];
  ss.getSheets().forEach(function (sh) {
    var j = sh.getDataRange(), n = j.getValues(), p = j.getDisplayValues(), h = p[0].map(kemas_);
    var c = { m: h.indexOf('MINGGU'), t: h.indexOf('TARIKH'), k: h.indexOf('KATEGORI KOKURIKULUM'), u: h.indexOf('NAMA UNIT KOKURIKULUM'), l: h.indexOf('TEMPAT') };
    if (c.m < 0 || c.t < 0 || c.k < 0 || c.u < 0) return;
    for (var r = 1; r < p.length; r++) {
      var minggu = Number(p[r][c.m]), tarikh = tarikhIso_(n[r][c.t], p[r][c.t], zon), kat = kemas_(p[r][c.k]);
      if (!(minggu >= 1 && minggu <= 12) || !tarikh) continue;
      var rumah = kat.indexOf('RUMAH SUKAN') === 0;
      var kategori = rumah || kat.indexOf('SUKAN') === 0 ? 'Sukan & Permainan' : kat.indexOf('UNIT') === 0 ? 'Unit Beruniform' : kat.indexOf('KELAB') === 0 ? 'Kelab & Persatuan' : '';
      if (!kategori) continue;
      hasil.push({ kategori: kategori, minggu: minggu, tarikh: tarikh, jenis: rumah ? 'R' : 'S', unit: p[r][c.u].trim(), rumah: rumah ? kat.replace('RUMAH SUKAN', '').trim() : '', tempat: c.l < 0 ? '' : p[r][c.l].trim() });
    }
  });
  var teks = JSON.stringify(hasil);
  if (teks.length < 95000) cache.put('takwim', teks, 300);
  return hasil;
}
function jadual_(takwim, kategori, tab) {
  var minggu = {};
  takwim.forEach(function (t) {
    if (t.kategori !== kategori) return;
    if (t.jenis === 'S' && tab && kunci_(t.unit) !== kunci_(tab)) return;
    var m = minggu[t.minggu];
    if (!m) m = minggu[t.minggu] = { minggu: t.minggu, tarikh: t.tarikh, jenis: t.jenis, aktiviti: t.jenis === 'R' ? t.unit : '', tempat: [] };
    if (tab || t.jenis === 'R') { if (t.tempat && m.tempat.indexOf(t.tempat) < 0) m.tempat.push(t.tempat); }
  });
  return Object.keys(minggu).map(Number).sort(function (a, b) { return a - b; }).map(function (k) { var m = minggu[k]; m.tempat = m.tempat.join(' · '); return m; });
}
function hariIni_() { return Utilities.formatDate(new Date(), ZON, 'yyyy-MM-dd'); }

/* ---------- data dan kehadiran ---------- */
function mula_(guru) {
  var takwim = bacaTakwim_(), kumpulan = [], semua = {}, kenal = kenal_();
  Object.keys(RASMI).forEach(function (kat) {
    semua[kat] = jadual_(takwim, kat, '');
    if (!lihatSemua_(guru) && !guru.unit[kat]) return;
    var tab = tabKumpulan_(SpreadsheetApp.openById(idSheet_(kat)));
    var nama = tab.map(function (s) { return s.getName(); }), milik = kumpulanGuru_(guru, kat, nama), boleh = lihatSemua_(guru) ? nama : milik;
    tab.forEach(function (sh) {
      if (boleh.indexOf(sh.getName()) < 0) return;
      kumpulan.push({ kategori: kat, nama: sh.getName(), baca: milik.indexOf(sh.getName()) < 0, jadual: jadual_(takwim, kat, sh.getName()), murid: bacaMurid_(sh).murid.map(function (m) { m.id = kenal(m.nama, m.kelas); return m; }) });
    });
  });
  return { guru: { nama: guru.nama, emel: guru.emel, admin: guru.admin, pengetua: guru.pengetua, hrt: guru.hrt, rumah: rumahGuru_(guru) }, serah: serahUntuk_(guru.emel), selenggara: selenggara_(), jawatan: true, guruRasmi: true, daftar: true, direktori: true, kokurikulum: true, tukarMod: true, notis: sifat_('VAPID_PUBLIC'), mod: mod_(), hariIni: hariIni_(), takwim: semua, kumpulan: kumpulan };
}
function sasaran_(guru, d) {
  var ss = SpreadsheetApp.openById(idSheet_(d.kategori)), minggu = Number(d.minggu);
  var sh = tabKumpulan_(ss).filter(function (s) { return s.getName() === d.kumpulan; })[0];
  if (!sh || kumpulanGuru_(guru, d.kategori, [sh.getName()]).indexOf(sh.getName()) < 0) throw ralat_('Anda tiada akses kepada kumpulan ini.');
  var j = jadual_(bacaTakwim_(), d.kategori, sh.getName()).filter(function (x) { return x.minggu === minggu; })[0];
  if (!j) throw ralat_('Minggu ini tiada dalam takwim.');
  if (j.jenis === 'R') throw ralat_('Minggu rumah sukan ditanda oleh ketua rumah sukan.');
  if (mod_() === 'RASMI' && j.tarikh > hariIni_()) throw ralat_('Perjumpaan ini belum berlaku.');
  return { sh: sh, minggu: minggu };
}
function berkunci_(kerja) {
  var k = LockService.getScriptLock();
  if (!k.tryLock(20000)) throw ralat_('Sistem sedang sibuk. Cuba sekali lagi.');
  try { return kerja(); } finally { SpreadsheetApp.flush(); k.releaseLock(); }
}
function huruf_(c) { var s = ''; for (c++; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + (c - 1) % 26) + s; return s; }

function tulisHadir_(sh, a, baris, minggu, nilai) {
  sh.getRange(baris, a.minggu[minggu - 1] + 1).setValue(nilai);
  if (a.jumlah >= 0) sh.getRange(baris, a.jumlah + 1).setFormula('=COUNTIF(' + huruf_(a.minggu[0]) + baris + ':' + huruf_(a.minggu[11]) + baris + ',"' + HADIR + '")');
  if (a.jumlah >= 0 && a.peratus >= 0) sh.getRange(baris, a.peratus + 1).setFormula('=' + huruf_(a.jumlah) + baris + '/12').setNumberFormat('0%');
}
function simpan_(guru, d) {
  if (!Array.isArray(d.rekod) || !d.rekod.length) throw ralat_('Tiada kehadiran untuk disimpan.');
  return berkunci_(function () {
    var s = sasaran_(guru, d), b = bacaMurid_(s.sh), a = b.atur;
    var ikutBaris = {}; b.murid.forEach(function (m) { ikutBaris[m.baris] = m; });
    var nilai = {};
    d.rekod.forEach(function (r) {
      var m = ikutBaris[r.baris];
      if (!m || m.nama !== r.nama) throw ralat_('Senarai murid dalam Google Sheet telah berubah. Muat semula halaman dan tanda semula.', 'BERUBAH');
      if (typeof r.hadir !== 'boolean') throw ralat_('Tanda semua murid dahulu.');
      nilai[m.baris] = r.hadir ? HADIR : TIDAK;
    });
    if (b.murid.some(function (m) { return !nilai[m.baris]; })) throw ralat_('Senarai murid dalam Google Sheet telah berubah. Muat semula halaman dan tanda semula.', 'BERUBAH');
    b.murid.forEach(function (m) { tulisHadir_(s.sh, a, m.baris, s.minggu, nilai[m.baris]); });
    return { murid: b.murid.length };
  });
}
function padam_(guru, d) {
  return berkunci_(function () {
    var s = sasaran_(guru, d), b = bacaMurid_(s.sh), lajur = b.atur.minggu[s.minggu - 1] + 1;
    b.murid.forEach(function (m) { s.sh.getRange(m.baris, lajur).clearContent(); });
    return { murid: b.murid.length };
  });
}

/* ---------- admin dan tetapan ---------- */
/** Kata laluan yang ditetapkan melalui serah tugas disimpan sebagai cap (ADMIN_HASH), tidak boleh dibaca semula. */
function capKata_(kata, garam) { var x = garam + '|' + kata; for (var i = 0; i < 300; i++) x = b64u_(u8_(Utilities.computeHmacSha256Signature(x, garam))); return x; }
function kataBetul_(kata) { var h = sifat_('ADMIN_HASH').split(':'), x = String(kata || ''); return !!x && (h.length === 2 ? capKata_(x, h[0]) === h[1] : x === sifat_('ADMIN_PASSWORD')); }
function buka_(guru, s) { if (!guru.admin || !CacheService.getScriptCache().get('admin:' + s)) throw ralat_('Masukkan kata laluan admin dahulu.', 'KUNCI'); }
function admin_(guru, d, s) {
  if (!guru.admin) throw ralat_('Akaun ini bukan admin.');
  var c = CacheService.getScriptCache(), k = 'cuba:' + guru.emel, n = Number(c.get(k) || 0);
  if (n >= 5) throw ralat_('Terlalu banyak cubaan. Tunggu 15 minit.');
  if (!sifat_('ADMIN_HASH') && !sifat_('ADMIN_PASSWORD')) throw ralat_('ADMIN_PASSWORD belum diisi dalam Script properties.');
  if (!kataBetul_(d.kataLaluan)) { c.put(k, String(n + 1), 900); throw ralat_('Kata laluan salah.'); }
  c.remove(k); c.put('admin:' + s, '1', 3600);
  return true;
}
function tabTetapan_() {
  var id = sifat_('DATABASE'); if (!id) return null;
  return SpreadsheetApp.openById(id).getSheetByName('TETAPAN');
}
function bacaTetapan_() {
  var sh = tabTetapan_(), o = {}; if (!sh || sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().forEach(function (r) { if (KUNCI_TETAPAN.indexOf(r[0]) >= 0) o[r[0]] = r.slice(1).join(''); });
  return o;
}
function simpanTetapan_(guru, d, s) {
  buka_(guru, s);
  var sh = tabTetapan_(); if (!sh) throw ralat_('Sistem belum dipasang. Jalankan fungsi pasang() dalam Apps Script.');
  var baris = KUNCI_TETAPAN.map(function (k) {
    var v = String(d[k] === undefined || d[k] === null ? '' : d[k]), gambar = k === 'logo' || k === 'gambar';
    if (gambar && v && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(v)) throw ralat_('Fail gambar tidak sah.');
    if (v.length > (gambar ? 700000 : 200)) throw ralat_(gambar ? 'Gambar terlalu besar.' : 'Teks terlalu panjang.');
    return [k].concat(v.match(/[\s\S]{1,45000}/g) || ['']);
  });
  var lebar = Math.max.apply(null, baris.map(function (r) { return r.length; }));
  baris.forEach(function (r) { while (r.length < lebar) r.push(''); });
  return berkunci_(function () {
    if (sh.getMaxColumns() < lebar) sh.insertColumnsAfter(sh.getMaxColumns(), lebar - sh.getMaxColumns());
    sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), sh.getMaxColumns()).clearContent();
    sh.getRange(2, 1, baris.length, lebar).setNumberFormat('@').setValues(baris);
    return true;
  });
}

/* ---------- rekod PAJSK ---------- */
var EKSTRA = 'Extra Curriculum', KUMPULAN_EKSTRA = ['Pengawas & PSS', 'Jawatan Lain', 'Program NILAM'], MSSD = 'MSSD';
var PERINGKAT = ['Sekolah', 'Daerah', 'Negeri', 'Kebangsaan', 'Antarabangsa'], PENCAPAIAN = ['Juara 1', 'Juara 2', 'Juara 3', 'Penyertaan'];
var BINTANG = ['1 Bintang', '2 Bintang', '3 Bintang', '4 Bintang', '5 Bintang'];
/** Garis panduan PAJSK, Jadual 13. Ketua Pengawas = Ketua Murid, Penolong Ketua Pengawas = Penolong Ketua Murid. */
var JAWATAN = {
  'Ketua Murid': 10, 'Ketua Pengawas': 10, 'Timbalan Ketua Murid': 8, 'Penolong Ketua Murid': 8, 'Penolong Ketua Pengawas': 8,
  'Ketua Asrama': 7, 'Ketua PRS': 7, 'Ketua BADAR': 7, 'Pengerusi Badan Perkhidmatan Sekolah': 7,
  'Penolong Ketua Asrama': 6, 'Pengawas PSS': 6, 'Pengawas Pusat Sumber': 6,
  'AJK Utama': 5, 'Bendahari': 5, 'Setiausaha': 5, 'Ketua Biro': 5, 'Pengawas Koperasi': 5, 'Ketua Kelas': 5, 'Ketua Tingkatan': 5,
  'AJK Kecil Biro': 3, 'Ketua Bilik': 3, 'Ketua Dorm': 3, 'Penolong Ketua Kelas': 3, 'Penolong Ketua Tingkatan': 3, 'Penolong Ketua Bilik': 3
};
/** Ayat Jadual 13 untuk jawatan ini boleh dibaca dua cara: dicadang sahaja, admin sahkan. */
var JAWATAN_CADANGAN = { 'Pengawas': 7 };
/** Jadual 17: [1..5 bintang]. null = tiada dalam jadual. */
var SKOR_NILAM = { 'Sekolah': [3, 4, 5, 6, 7], 'Daerah': [4, 5, 6, 7, 8], 'Negeri': [null, null, null, null, 9], 'Kebangsaan': [null, null, null, null, 10] };
var LAJUR_REKOD = ['ID HANTARAN', 'NO', 'STATUS', 'MASA HANTAR', 'GURU', 'EMEL GURU', 'KATEGORI', 'KUMPULAN', 'ID MURID', 'NAMA', 'KELAS', 'PROGRAM', 'TARIKH', 'TEMPAT', 'PENGANJUR', 'PERINGKAT', 'PENCAPAIAN', 'JAWATAN', 'SKOR', 'NOTA', 'DOKUMEN', 'SEBAB', 'DISEMAK OLEH', 'MASA SEMAK'];
var MEDAN = ['id', 'no', 'status', 'masa', 'guru', 'emel', 'kategori', 'kumpulan', 'idMurid', 'nama', 'kelas', 'program', 'tarikh', 'tempat', 'penganjur', 'peringkat', 'pencapaian', 'jawatan', 'skor', 'nota', 'dokumen', 'sebab', 'penyemak', 'masaSemak'];
var JENIS_DOKUMEN = ['Sijil penyertaan', 'Sijil pencapaian', 'Surat BSKK', 'Dokumen sokongan'];

/** Teks bebas daripada cikgu. Tanda formula di hadapan dibuang supaya Sheet tidak menjalankannya. */
function teks_(x, had) { return String(x === null || x === undefined ? '' : x).replace(/[\r\n\t|]+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, had || 150); }
function masa_() { return Utilities.formatDate(new Date(), ZON, 'yyyy-MM-dd HH:mm'); }
function senaraiPadan_(senarai, x) { return senarai.filter(function (s) { return kunci_(s) === kunci_(x); })[0] || ''; }

/** Semua murid dalam tiga sheet pendaftaran: [nama, kelas, id, kategori, kumpulan]. */
function semuaMurid_() {
  var c = CacheService.getScriptCache(), n = Number(c.get('murid:n') || 0), teks = '', i;
  for (i = 0; i < n; i++) { var p = c.get('murid:' + i); if (p === null) { teks = ''; break; } teks += p; }
  if (teks) try { return JSON.parse(teks); } catch (x) { /* cache bercampur: baca semula */ }
  var hasil = [];
  Object.keys(RASMI).forEach(function (kat) {
    tabKumpulan_(SpreadsheetApp.openById(RASMI[kat])).forEach(function (sh) {
      bacaMurid_(sh).murid.forEach(function (m) { hasil.push([m.nama, m.kelas, m.id, kat, sh.getName()]); });
    });
  });
  var b = JSON.stringify(hasil).match(/[\s\S]{1,30000}/g);
  b.forEach(function (x, k) { c.put('murid:' + k, x, 300); }); c.put('murid:n', String(b.length), 300);
  return hasil;
}
/** Panggil selepas pendaftaran berubah. Cap baharu menghalang senarai yang sedang dikira daripada disimpan dengan data lama. */
function lupaMurid_() { var c = CacheService.getScriptCache(); c.removeAll(['murid:n', 'dir:n']); c.put('dir:cap', Utilities.getUuid(), 1500); }
function kunciMurid_(nama, kelas) { return kunciNama_(nama) + '|' + pecahKelas_(kelas).join(''); }

function semakKumpulan_(guru, d) {
  if (d.kategori === EKSTRA) { if (KUMPULAN_EKSTRA.indexOf(d.kumpulan) < 0) throw ralat_('Kumpulan tidak dikenali.'); return; }
  var id = idSheet_(d.kategori);
  if (d.kategori === 'Sukan & Permainan' && d.kumpulan === MSSD) return;
  var tab = tabKumpulan_(SpreadsheetApp.openById(id)).map(function (s) { return s.getName(); });
  if (tab.indexOf(d.kumpulan) < 0 || kumpulanGuru_(guru, d.kategori, tab).indexOf(d.kumpulan) < 0) throw ralat_('Anda tiada akses kepada kumpulan ini.');
}
/** Setiap baris mendapat hasil: ok | semak (admin putuskan) | salah (betulkan dahulu). */
function semakBaris_(d) {
  if (!Array.isArray(d.baris) || !d.baris.length) throw ralat_('Tiada nama murid dalam fail ini.');
  if (d.baris.length > 200) throw ralat_('Had 200 baris untuk satu fail.');
  var ikut = {}, dahulu = {}, program = '';
  semuaMurid_().forEach(function (m) { var q = 'N ' + kunciNama_(m[0]); (ikut[q] = ikut[q] || []).push(m[1]); });
  return d.baris.map(function (r, i) {
    r = r || {};
    var o = { no: i + 1, nama: teks_(r.nama), kelas: teks_(r.kelas, 40), program: teks_(r.program), peringkat: teks_(r.peringkat, 40), pencapaian: teks_(r.pencapaian, 60), jawatan: teks_(r.jawatan, 80), idMurid: '', skor: '', hasil: 'ok', nota: '' };
    var salah = function (n) { o.hasil = 'salah'; o.nota = n; return o; }, semak = function (n) { o.hasil = 'semak'; o.nota = n; };
    if (!o.nama || !o.kelas) return salah('Nama atau kelas kosong.');
    var kelasNya = ikut['N ' + kunciNama_(o.nama)];
    if (!kelasNya) return salah('Nama tiada dalam Google Sheet pendaftaran.');
    kelasNya = kelasNya.filter(function (x) { return samaKelas_(x, o.kelas); })[0];
    if (!kelasNya) return salah('Nama ada, tetapi kelas tidak sama dengan Google Sheet.');
    o.kelas = kelasNya;
    if (d.kategori === EKSTRA) {
      o.program = d.kumpulan;
      if (d.kumpulan === 'Program NILAM') {
        o.jawatan = '';
        if (!o.peringkat || !o.pencapaian) return salah('Peringkat atau bintang kosong.');
        var p = senaraiPadan_(PERINGKAT, o.peringkat), b = senaraiPadan_(BINTANG, o.pencapaian), s = p && b && SKOR_NILAM[p] ? SKOR_NILAM[p][BINTANG.indexOf(b)] : null;
        o.peringkat = p || o.peringkat; o.pencapaian = b || o.pencapaian;
        if (s) o.skor = s; else semak('Gabungan peringkat dan bintang ini tiada dalam Jadual 17.');
      } else {
        o.peringkat = ''; o.pencapaian = '';
        if (!o.jawatan) return salah('Jawatan kosong.');
        var j = senaraiPadan_(Object.keys(JAWATAN), o.jawatan), c = senaraiPadan_(Object.keys(JAWATAN_CADANGAN), o.jawatan);
        if (j) { o.jawatan = j; o.skor = JAWATAN[j]; }
        else if (c) { o.jawatan = c; o.skor = JAWATAN_CADANGAN[c]; semak('Jawatan ini perlu disahkan admin.'); }
        else semak('Jawatan ini tiada dalam Jadual 13. Admin akan tentukan.');
      }
    } else {
      o.jawatan = '';
      if (!o.program || !o.peringkat || !o.pencapaian) return salah('Nama program, peringkat atau pencapaian kosong.');
      if (!program) program = o.program;
      if (kemas_(program) !== kemas_(o.program)) return salah('Satu fail untuk satu program sahaja. Asingkan "' + o.program + '".');
      o.program = program;
      var pr = senaraiPadan_(PERINGKAT, o.peringkat), pc = senaraiPadan_(PENCAPAIAN, o.pencapaian);
      if (pr) o.peringkat = pr; if (pc) o.pencapaian = pc;
      if (!pr || !pc) semak((pr ? 'Pencapaian' : 'Peringkat') + ' tiada dalam senarai. Admin akan semak.');
    }
    var k = kunciRekod_(d.kategori, d.kumpulan, o);
    if (dahulu[k]) return salah('Baris ini berulang dalam fail.');
    dahulu[k] = true;
    return o;
  });
}
function kunciRekod_(kategori, kumpulan, o) { return [kategori, kumpulan, kunciMurid_(o.nama, o.kelas), kemas_(o.program), kemas_(o.peringkat), kemas_(o.pencapaian), kemas_(o.jawatan)].join('~'); }
function perluBskk_(d, baris) { return d.kategori !== EKSTRA && d.kumpulan !== MSSD && baris.some(function (r) { return r.peringkat !== 'Sekolah'; }); }
function sudahHantar_(sh) { var s = {}; bacaRekod_(sh).forEach(function (r) { if (r.status !== 'DITOLAK') s[kunciRekod_(r.kategori, r.kumpulan, r)] = true; }); return s; }
function semakFail_(guru, d) {
  semakKumpulan_(guru, d); var b = semakBaris_(d), sedia = sudahHantar_(tabRekod_());
  b.forEach(function (r) { if (r.hasil !== 'salah' && sedia[kunciRekod_(d.kategori, d.kumpulan, r)]) { r.hasil = 'salah'; r.nota = 'Rekod ini sudah pernah dihantar.'; } });
  return { bskk: perluBskk_(d, b), baris: b.map(function (r) { return { no: r.no, nama: r.nama, kelas: r.kelas, program: r.program, peringkat: r.peringkat, pencapaian: r.pencapaian, jawatan: r.jawatan, hasil: r.hasil, nota: r.nota }; }) };
}

function tabRekod_() {
  var id = sifat_('DATABASE'), sh = id && SpreadsheetApp.openById(id).getSheetByName('REKOD');
  if (!sh) throw ralat_('Rekod PAJSK belum dipasang. Admin perlu jalankan pasang() dalam Apps Script.');
  return sh;
}
function bacaRekod_(sh) {
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, MEDAN.length).getDisplayValues().map(function (r, i) {
    var o = { baris: i + 2 }; MEDAN.forEach(function (m, k) { o[m] = r[k]; });
    o.dokumen = o.dokumen.split('\n').filter(Boolean).map(function (x) { var p = x.split(' | '); return { jenis: p[0], nama: p[1], id: (String(p[2]).match(/\/d\/([\w-]+)/) || [])[1], bersama: p[3] === 'bersama' }; });
    return o;
  }).filter(function (o) { return o.id; });
}
/** Bait awal fail mesti sepadan dengan jenisnya, bukan sekadar nama fail. */
function fail_(x) {
  if (!x || JENIS_DOKUMEN.indexOf(x.jenis) < 0 || typeof x.data !== 'string') throw ralat_('Dokumen tidak sah.');
  var bait; try { bait = Utilities.base64Decode(x.data); } catch (e) { throw ralat_('Dokumen rosak. Pilih semula fail itu.'); }
  var h = bait.slice(0, 4).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  var jenis = h === '25504446' ? ['application/pdf', '.pdf'] : h === '89504e47' ? ['image/png', '.png'] : h.indexOf('ffd8ff') === 0 ? ['image/jpeg', '.jpg'] : null;
  if (!jenis) throw ralat_('Dokumen mesti PDF, JPG atau PNG.');
  return { jenis: x.jenis, bait: bait, mime: jenis[0], nama: (teks_(x.nama, 80).replace(/\.[a-z0-9]{1,5}$/i, '') || 'dokumen') + jenis[1] };
}
/** Satu fail setiap panggilan, supaya 50 sijil tidak melebihi had saiz. Fail diikat kepada murid semasa hantar_. */
function muatDokumen_(guru, d) {
  if (String(d && d.data || '').length > 7 * 1024 * 1024) throw ralat_('Dokumen melebihi 5 MB.');
  var x = fail_(d), folder = sifat_('DOKUMEN');
  if (!folder) throw ralat_('Folder dokumen belum dipasang. Admin perlu jalankan pasang() dalam Apps Script.');
  var id = DriveApp.getFolderById(folder).createFile(Utilities.newBlob(x.bait, x.mime, [x.jenis, teks_(d.murid, 80), x.nama].filter(Boolean).join(' - '))).getId();
  CacheService.getScriptCache().put('muat:' + id, JSON.stringify({ emel: guru.emel, jenis: x.jenis, nama: x.nama }), 21600);
  return { id: id };
}
/** no 0 = surat untuk semua murid; selain itu nombor baris murid. Hanya fail yang dimuat naik oleh cikgu itu sendiri diterima. */
function ikatDokumen_(guru, dok, bil) {
  var c = CacheService.getScriptCache(), sudah = {};
  if (dok.length > 600) throw ralat_('Terlalu banyak dokumen.');
  return dok.map(function (x) {
    var no = x && x.no, m = x && typeof x.id === 'string' && !sudah[x.id] ? JSON.parse(c.get('muat:' + x.id) || 'null') : null;
    if (!m || m.emel !== guru.emel) throw ralat_('Dokumen perlu dimuat naik semula. Tekan Hantar sekali lagi.', 'DOKUMEN');
    if (typeof no !== 'number' || no % 1 || no < 0 || no > bil) throw ralat_('Dokumen tidak sah.');
    if (!no && m.jenis.indexOf('Sijil') === 0) throw ralat_('Sijil mesti dimuat naik untuk setiap murid.');
    sudah[x.id] = true;
    return { id: x.id, no: no, jenis: m.jenis, nama: m.nama };
  });
}
function hantar_(guru, d) {
  semakKumpulan_(guru, d);
  var baris = semakBaris_(d), dok = Array.isArray(d.dokumen) ? d.dokumen : [], ekstra = d.kategori === EKSTRA;
  if (baris.some(function (r) { return r.hasil === 'salah'; })) throw ralat_('Ada baris yang perlu dibetulkan. Muat naik semula fail Excel.');
  var tarikh = ekstra ? '' : String(d.tarikh || ''), tempat = ekstra ? '' : teks_(d.tempat), penganjur = ekstra ? '' : teks_(d.penganjur);
  if (!ekstra && (!/^\d{4}-\d{2}-\d{2}$/.test(tarikh) || !tempat || !penganjur)) throw ralat_('Isi tarikh, tempat dan penganjur.');
  var fail = ikatDokumen_(guru, dok, baris.length), ada = function (j, no) { return fail.some(function (f) { return f.jenis === j && f.no === no; }); };
  if (!ekstra) { var tiada = baris.filter(function (r) { return !ada('Sijil penyertaan', r.no); }); if (tiada.length) throw ralat_('Sijil penyertaan wajib untuk ' + tiada[0].nama + (tiada.length > 1 ? ' dan ' + (tiada.length - 1) + ' lagi' : '') + '.'); }
  if (perluBskk_(d, baris) && !ada('Surat BSKK', 0)) throw ralat_('Surat BSKK wajib untuk aktiviti luar.');
  var sh = tabRekod_(), id = 'H' + Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase();
  var baru = berkunci_(function () {
    var sedia = sudahHantar_(sh);
    var ulang = baris.filter(function (r) { return sedia[kunciRekod_(d.kategori, d.kumpulan, r)]; });
    if (ulang.length) throw ralat_('Sudah pernah dihantar: ' + ulang.slice(0, 5).map(function (r) { return r.nama; }).join(', ') + (ulang.length > 5 ? ' dan ' + (ulang.length - 5) + ' lagi' : '') + '. Buang baris itu dan cuba semula.');
    var pautan = function (no) { return fail.filter(function (x) { return x.no === no || !x.no; }).map(function (x) { return [x.jenis, x.nama, 'https://drive.google.com/file/d/' + x.id + '/view'].concat(x.no ? [] : ['bersama']).join(' | '); }).join('\n'); };
    var nilai = baris.map(function (r) {
      var o = { id: id, no: r.no, status: 'MENUNGGU', masa: masa_(), guru: teks_(guru.nama), emel: guru.emel, kategori: d.kategori, kumpulan: d.kumpulan, idMurid: teks_(r.idMurid), nama: r.nama, kelas: r.kelas, program: r.program, tarikh: tarikh, tempat: tempat, penganjur: penganjur, peringkat: r.peringkat, pencapaian: r.pencapaian, jawatan: r.jawatan, skor: r.skor, nota: r.nota, dokumen: pautan(r.no) };
      return MEDAN.map(function (m) { return o[m] === undefined ? '' : String(o[m]); });
    });
    var mula = sh.getLastRow() + 1, kurang = mula + nilai.length - 1 - sh.getMaxRows();
    if (kurang > 0) sh.insertRowsAfter(sh.getMaxRows(), kurang);
    sh.getRange(mula, 1, nilai.length, MEDAN.length).setNumberFormat('@').setValues(nilai);
    return nilai.length;
  });
  var c = CacheService.getScriptCache(); fail.forEach(function (x) { c.remove('muat:' + x.id); });
  maklumTg_(id);
  return { id: id, baris: baru };
}

/** Cikgu nampak hantaran sendiri dan rekod LULUS murid dalam kumpulannya. Admin nampak semua. */
function penapisRekod_(guru) {
  if (lihatSemua_(guru)) return function () { return true; };
  var tab = {}, murid = {}, semua = semuaMurid_(), kenal = kenal_();
  semua.forEach(function (m) { (tab[m[3]] = tab[m[3]] || {})[m[4]] = true; });
  Object.keys(tab).forEach(function (k) { tab[k] = kumpulanGuru_(guru, k, Object.keys(tab[k])); });
  semua.forEach(function (m) { if (tab[m[3]].indexOf(m[4]) >= 0) murid['N ' + kenal(m[0], m[1])] = true; });
  return function (r) { return r.emel === guru.emel || r.status === 'LULUS' && !!murid['N ' + kenal(r.nama, r.kelas)]; };
}
function rekod_(guru) {
  var kenal = kenal_();
  return bacaRekod_(tabRekod_()).concat(lulusIbuBapa_()).filter(penapisRekod_(guru)).map(function (r) {
    var o = { ibuBapa: !!r.ibuBapa }; MEDAN.forEach(function (m) { o[m] = r[m]; });
    o.idMurid = kenal(r.nama, r.kelas); o.no = Number(r.no); o.saya = r.emel === guru.emel; delete o.emel;
    if (!lihatSemua_(guru)) delete o.skor; else { var mk = markahRekod_(r); if (mk) { o.skorPenglibatan = mk.penglibatan; o.skor = mk.pencapaian; } }
    return o;
  });
}
function dokumen_(guru, d) {
  var boleh = penapisRekod_(guru), jumpa = null;
  bacaRekod_(tabRekod_()).concat(lulusIbuBapa_()).forEach(function (r) { if (!jumpa && r.dokumen.some(function (x) { return x.id && x.id === d.id; }) && boleh(r)) jumpa = r; });
  if (!jumpa) throw ralat_('Dokumen tidak dijumpai.');
  if (jumpa.ibuBapa) return failSelamat_(d.id);
  var b = DriveApp.getFileById(d.id).getBlob();
  return { mime: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) };
}
/** Satu pintu untuk lulus atau tolak, daripada web dan Telegram. */
function putus_(guru, d) {
  if (!guru.admin) throw ralat_('Akaun ini bukan admin.');
  if (!Array.isArray(d.keputusan) || !d.keputusan.length) throw ralat_('Tiada keputusan dipilih.');
  return berkunci_(function () {
    var sh = tabRekod_(), ikut = {}, tulis = [], sudah = {};
    bacaRekod_(sh).forEach(function (r) { if (r.id === d.id) ikut[r.no] = r; });
    d.keputusan.forEach(function (k) {
      var r = ikut[k.no], sebab = teks_(k.sebab, 200), skor = '';
      if (!r || r.status !== 'MENUNGGU' || sudah[k.no]) throw ralat_('Rekod ini sudah diputuskan. Muat semula senarai.', 'BERUBAH');
      if (typeof k.lulus !== 'boolean') throw ralat_('Keputusan tidak sah.');
      sudah[k.no] = true;
      if (!k.lulus && !sebab) throw ralat_('Isi sebab untuk ' + r.nama + '.');
      if (r.kategori === EKSTRA) {
        skor = k.skor === undefined || k.skor === '' ? r.skor : String(k.skor);
        if (k.lulus && !/^([1-9]|10)$/.test(skor)) throw ralat_('Pilih markah untuk ' + r.nama + '.');
      }
      tulis.push([r.baris, k.lulus ? 'LULUS' : 'DITOLAK', k.lulus ? skor : r.skor, k.lulus ? '' : sebab]);
    });
    var m = function (x) { return MEDAN.indexOf(x) + 1; };
    tulis.forEach(function (t) {
      sh.getRange(t[0], m('skor')).setValue(t[2]);
      sh.getRange(t[0], m('sebab'), 1, 3).setValues([[t[3], teks_(guru.nama), masa_()]]);
      sh.getRange(t[0], m('status')).setValue(t[1]);
    });
    return { diputus: tulis.length };
  });
}
/** Tab REKOD menyimpan semua. LULUS dan DITOLAK ialah paparan automatik daripadanya. */
function pasangRekod_(p) {
  var ss = SpreadsheetApp.openById(p.getProperty('DATABASE'));
  ['REKOD', 'LULUS', 'DITOLAK'].forEach(function (n) {
    if (ss.getSheetByName(n)) return;
    var sh = ss.insertSheet(n), kurang = LAJUR_REKOD.length - sh.getMaxColumns();
    if (kurang > 0) sh.insertColumnsAfter(sh.getMaxColumns(), kurang);
    sh.getRange(1, 1, 1, LAJUR_REKOD.length).setValues([LAJUR_REKOD]).setFontWeight('bold'); sh.setFrozenRows(1);
    if (n !== 'REKOD') sh.getRange(2, 1).setFormula('=IFERROR(FILTER(REKOD!A2:' + huruf_(LAJUR_REKOD.length - 1) + ',REKOD!C2:C="' + n + '"),"")');
  });
  if (!p.getProperty('DOKUMEN')) p.setProperty('DOKUMEN', DriveApp.createFolder('PAJSK 2027 - DOKUMEN').getId());
}

/* ---------- daftar murid dan rumah sukan ---------- */
/*
 * Nama, kelas 2027 dan rumah: sheet RUMAH SUKAN 2027 milik Hari Sukan. BACA SAHAJA, tiada apa-apa ditulis ke situ.
 * ID murid: tab MURID dalam PANGKALAN DATA, dipadan ikut nama. Kelas di situ kelas 2026, jadi tidak digunakan. No. KP tidak dibaca.
 */
var RUMAH_ID = '1SbzECr_Wxs4NuajJ2S3Nm7702mPiMrv6usM7wb_0mwo';
var RUMAH_SUKAN = 'Rumah Sukan', SUKAN = 'Sukan & Permainan';
/** "ALI B ABU" = "ALI BIN ABU". */
function kunciNama_(s) { return kemas_(s).split(' ').filter(function (x) { return !/^(BIN|BINTI|BT|BTE|B|BTE\.|BT\.|B\.)$/.test(x); }).join('').replace(/[^A-Z0-9]/g, ''); }
/**
 * Pengenal murid ialah nama penuh dan kelas; tiada nombor ID digunakan. Pulangkan fungsi (nama, kelas) -> kunci yang sama dengan id dalam induk_().
 * Nama yang hanya seorang memadai, jadi rekod tidak terputus bila murid bertukar kelas. Kelas menentukan jika ada dua murid senama.
 */
function kenal_() {
  var ikut = {}; induk_().forEach(function (m) { [m.nama, m.alias].filter(Boolean).forEach(function (n) { var q = 'N ' + kunciNama_(n); (ikut[q] = ikut[q] || []).push(m); }); });
  return function (nama, kelas) {
    var q = kunciNama_(nama), s = ikut['N ' + q] || []; if (s.length > 1) s = s.filter(function (m) { return samaKelas_(m.kelas, kelas); });
    return s.length === 1 ? s[0].id : q + '|' + pecahKelas_(kelas).join('');
  };
}
/* ---------- CLASS LIST 2027.xlsx: sumber nama dan kelas ---------- */
/*
 * Fail Excel milik pejabat, baca sahaja. SpreadsheetApp tidak boleh membuka .xlsx, jadi XML di dalamnya dibaca terus.
 * Fail itu ada No. KP, penjaga dan kesihatan: HANYA lajur nama diambil daripada tab yang kelihatan, "<kelas> 2027", Tahun 4 ke atas.
 * tiapMasa_() menyalinnya ke tab SENARAI KELAS (DATABASE) apabila fail berubah. Sistem membaca salinan itu.
 */
var KELAS_ID = '1iHRIH0PzWfuD72zoD_LcM9KOwWHLrAhk', TAHUN_KELAS = '2027';
function nyahXml_(s) { return String(s).replace(/&#x([0-9a-f]+);/gi, function (_, h) { return String.fromCharCode(parseInt(h, 16)); }).replace(/&#(\d+);/g, function (_, d) { return String.fromCharCode(Number(d)); }).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'); }
function teksXml_(x) { return nyahXml_((x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').match(/<t(?:\s[^>]*)?>[\s\S]*?<\/t>/g) || []).map(function (t) { return t.replace(/^<t[^>]*>|<\/t>$/g, ''); }).join('')); }
function atribut_(x, n) { var m = x.match(new RegExp('(?:^|\\s)' + n + '="([^"]*)"')); return m ? nyahXml_(m[1]) : ''; }
/** Kandungan fail -> [{nama, kelas, peringkat}] */
function bacaKelas_(blob) {
  var fail = {}; Utilities.unzip(blob.setContentType('application/zip')).forEach(function (b) { fail[b.getName()] = b; });
  var isi = function (n) { if (!fail[n]) throw new Error('Fail class list tidak lengkap.'); return fail[n].getDataAsString('UTF-8'); };
  var hub = {}; (isi('xl/_rels/workbook.xml.rels').match(/<Relationship [^>]*>/g) || []).forEach(function (x) { hub[atribut_(x, 'Id')] = atribut_(x, 'Target').replace(/^\/?(xl\/)?/, 'xl/'); });
  var kongsi = (isi('xl/sharedStrings.xml').match(/<si>[\s\S]*?<\/si>|<si\/>/g) || []), hasil = [], ada = {};
  (isi('xl/workbook.xml').match(/<sheet [^>]*>/g) || []).forEach(function (s) {
    var m = kemas_(atribut_(s, 'name')).match(new RegExp('^(F(?:ORM)?\\s*)?(\\d)\\s+([A-Z]+)\\s+' + TAHUN_KELAS + '\\b')), st = atribut_(s, 'state');
    if (!m || st && st !== 'visible' || !m[1] && Number(m[2]) < 4) return;
    var kelas = m[2] + ' ' + m[3], lajur = '', pengenal = '', baris = {}; if (ada[kelas]) throw new Error('Dua tab untuk kelas ' + kelas + ' kelihatan dalam class list. Sembunyikan yang lama.'); ada[kelas] = 0;
    var x, re = /<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, xml = isi(hub[atribut_(s, 'r:id')]);
    while ((x = re.exec(xml))) {
      if (!x[2]) continue;
      var a = atribut_(x[1], 'r').match(/^([A-Z]+)(\d+)$/), v = x[2].match(/<v>([\s\S]*?)<\/v>/), jenis = atribut_(x[1], 't'); if (!a) continue;
      if (lajur && a[1] !== lajur && a[1] !== pengenal) continue;
      var t = jenis === 's' && v ? teksXml_(kongsi[Number(v[1])] || '') : jenis === 'inlineStr' ? teksXml_(x[2]) : v ? nyahXml_(v[1]) : ''; t = kemas_(t);
      if (!lajur) { if (t === 'STUDENT ID') pengenal = a[1]; if (t === "STUDENT'S NAME" || t === 'STUDENT’S NAME') lajur = a[1]; continue; }
      if (!t) continue; (baris[a[2]] = baris[a[2]] || {})[a[1] === lajur ? 'nama' : 'id'] = t;
    }
    if (!lajur) throw new Error('Lajur STUDENT\'S NAME tiada dalam tab ' + kelas + '.');
    // Baris murid ada nama dan ID. Nota di bawah jadual (contoh NON-CITIZEN) tiada ID. ID tidak disimpan.
    Object.keys(baris).forEach(function (n) { var b = baris[n]; if (!b.nama || !b.id || b.nama.split(' ').length < 2) return; ada[kelas]++; hasil.push({ nama: teks_(b.nama, 100), kelas: kelas, peringkat: m[1] ? 'SEKOLAH MENENGAH' : 'SEKOLAH RENDAH' }); });
  });
  Object.keys(ada).forEach(function (n) { if (!ada[n]) throw new Error('Tab ' + n + ' dalam class list tiada nama murid.'); });
  if (hasil.length < 20) throw new Error('Class list hanya ada ' + hasil.length + ' murid Tahun 4 ke atas.');
  return hasil;
}
function tabKelas_(cipta) {
  var id = sifat_('DATABASE'); if (!id) return null;
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName('SENARAI KELAS');
  if (!sh && cipta) { sh = ss.insertSheet('SENARAI KELAS'); sh.setFrozenRows(1); }
  return sh;
}
function salinanKelas_() {
  var sh = tabKelas_(false); if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues().filter(function (x) { return x[0] && x[1]; }).map(function (x) { return { nama: x[0], kelas: x[1], peringkat: x[2] }; });
}
/** Salin class list jika failnya berubah. Fail yang rosak atau susut mendadak ditolak dan salinan lama dikekalkan. */
function kemasKelas_() {
  var p = PropertiesService.getScriptProperties(), f = DriveApp.getFileById(KELAS_ID), cap = String(f.getLastUpdated().getTime());
  if (p.getProperty('KELAS_CAP') === cap || p.getProperty('KELAS_GAGAL') === cap) return;
  try {
    var baru = bacaKelas_(f.getBlob()), lama = salinanKelas_(), kelas = {}; baru.forEach(function (m) { kelas[m.kelas] = true; });
    var hilang = lama.map(function (m) { return m.kelas; }).filter(function (x, i, s) { return !kelas[x] && s.indexOf(x) === i; });
    if (hilang.length) throw new Error('Kelas ' + hilang.join(', ') + ' tiada lagi dalam class list.');
    if (baru.length < lama.length * 0.85) throw new Error('Bilangan murid susut daripada ' + lama.length + ' kepada ' + baru.length + '.');
    berkunci_(function () {
      var sh = tabKelas_(true), v = [['NAMA', 'KELAS', 'PERINGKAT']].concat(baru.map(function (m) { return [m.nama, m.kelas, m.peringkat]; })), n = Math.max(sh.getLastRow(), v.length);
      if (n > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), n - sh.getMaxRows());
      while (v.length < n) v.push(['', '', '']); // satu tulisan sahaja, termasuk mengosongkan baris lama
      sh.getRange(1, 1, n, 3).setNumberFormat('@').setValues(v);
    });
    p.setProperty('KELAS_CAP', cap); p.deleteProperty('KELAS_GAGAL');
    var beza = function (a, b) { var o = {}; b.forEach(function (m) { o[kunciNama_(m.nama) + '|' + m.kelas] = true; }); return a.filter(function (m) { return !o[kunciNama_(m.nama) + '|' + m.kelas]; }).map(function (m) { return m.nama + ' (' + m.kelas + ')'; }); };
    var masuk = beza(baru, lama), keluar = beza(lama, baru);
    if (lama.length && masuk.length + keluar.length) maklumAdmin_('📋 Class list dikemas kini\n' + (masuk.length ? '\nBaharu: ' + masuk.slice(0, 15).join(', ') : '') + (keluar.length ? '\nTiada lagi: ' + keluar.slice(0, 15).join(', ') : ''));
  } catch (x) {
    p.setProperty('KELAS_GAGAL', cap); var m = String(x && x.message || x).slice(0, 200); console.error('Class list: ' + m);
    try { maklumAdmin_('⚠️ Class list yang baru diubah tidak dapat dibaca: ' + m + '\nSistem masih menggunakan senarai kelas sebelum ini.'); } catch (y) { console.error(String(y && y.message || y)); }
  }
}
function jarak_(a, b) {
  var d = [], i, j; for (j = 0; j <= b.length; j++) d[j] = j;
  for (i = 1; i <= a.length; i++) { var kiri = d[0]; d[0] = i; for (j = 1; j <= b.length; j++) { var t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, kiri + (a[i - 1] === b[j - 1] ? 0 : 1)); kiri = t; } }
  return d[b.length];
}
/** Nama dalam class list yang dieja lain sedikit daripada sheet rumah sukan: kelas mesti sama, dan hanya seorang yang sepadan. */
function serupa_(nama, calon) {
  var q = kunciNama_(nama), dua = kemas_(nama).split(' ').slice(0, 2).join(' ');
  var s = calon.filter(function (c) { return jarak_(q, c.q) <= 3 || kemas_(c.nama).split(' ').slice(0, 2).join(' ') === dua; });
  return s.length === 1 ? s[0] : null;
}

/** [{id: kunci daripada nama, nama, kelas, rumah, alias?}]. Nama dan kelas ikut class list; rumah ikut sheet Hari Sukan. */
function induk_() {
  var cache = CacheService.getScriptCache(), c = cache.get('induk5'); if (c) return JSON.parse(c);
  var sh = SpreadsheetApp.openById(RUMAH_ID).getSheetByName('SEMUA MURID'); if (!sh) throw ralat_('Tab SEMUA MURID tiada dalam sheet RUMAH SUKAN 2027.');
  var v = sh.getDataRange().getDisplayValues(), h = v[0].map(kemas_), cari = function (x) { return h.filter(function (t) { return t.indexOf(x) === 0; })[0]; };
  var i = { nama: h.indexOf('NAMA'), kelas: h.indexOf(cari('KELAS')), rumah: h.indexOf(cari('RUMAH 2027')), kategori: h.indexOf('KATEGORI') };
  if (i.nama < 0 || i.kelas < 0 || i.rumah < 0) throw ralat_('Sheet RUMAH SUKAN 2027 mesti ada lajur NAMA, KELAS (2027) dan RUMAH 2027.');
  var sudah = {}, hasil = [], tab = {}, jenisKelas = {}, baris = [];
  // Tab MERAH, BIRU, KUNING dan HIJAU menentukan rumah. Murid baharu di situ terus masuk walaupun belum ada dalam SEMUA MURID.
  NAMA_RUMAH.forEach(function (n) {
    var s = sh.getParent().getSheetByName(n), w = s ? s.getDataRange().getDisplayValues() : [], a = -1, b = -1, c = -1;
    w.forEach(function (x, y) {
      if (a < 0) { var t = x.map(kemas_), q = t.indexOf('NAMA'); if (q >= 0) { a = y; b = q; c = t.indexOf(t.filter(function (z) { return z.indexOf('KELAS') === 0; })[0]); } return; }
      if (c >= 0 && kunciNama_(x[b]) && kemas_(x[c])) { tab[kunciNama_(x[b])] = n; baris.push([x[b], x[c], n]); }
    });
  });
  v.slice(1).forEach(function (x) { if (i.kategori >= 0) jenisKelas[kunci_(x[i.kelas])] = kemas_(x[i.kategori]); });
  var dalamSemua = {}; v.slice(1).forEach(function (x) { dalamSemua[kunciNama_(x[i.nama])] = true; });
  baris.filter(function (x) { return !dalamSemua[kunciNama_(x[0])]; }).forEach(function (x) { var y = v[0].map(function () { return ''; }); y[i.nama] = x[0]; y[i.kelas] = x[1]; y[i.rumah] = x[2]; if (i.kategori >= 0) y[i.kategori] = jenisKelas[kunci_(x[1])] || ''; v.push(y); });
  v.slice(1).forEach(function (x) {
    var nama = kemas_(x[i.nama]), kelas = kemas_(x[i.kelas]), q = kunciNama_(nama), rumah = tab[q] || kemas_(x[i.rumah]), menengah = i.kategori >= 0 && /^SECONDARY/.test(kemas_(x[i.kategori])) || /^(FORM|TINGKATAN)/.test(kelas); if (!q || !kelas) return;
    // Koko bermula Tahun 4. LT hingga Tahun 3 tidak terlibat.
    if (!menengah && !(Number(pecahKelas_(kelas)[0]) >= 4)) return;
    var kunci = sudah[q] ? q + kunci_(kelas) : q; if (sudah[kunci]) return; sudah[kunci] = true;
    hasil.push({ id: kunci, nama: nama, kelas: kelas, rumah: NAMA_RUMAH.indexOf(rumah) >= 0 ? rumah : '', peringkat: menengah ? 'SEKOLAH MENENGAH' : 'SEKOLAH RENDAH' });
  });
  var kelasList = salinanKelas_();
  if (kelasList.length) {
    var asal = hasil.map(function (m) { return { q: kunciNama_(m.nama), nama: m.nama, kelas: m.kelas, rumah: m.rumah }; }), guna = {}, padan = [];
    kelasList.forEach(function (m, n) { var q = kunciNama_(m.nama), s = asal.filter(function (x) { return x.q === q && !guna[x.q + x.kelas]; }), t = s.length > 1 ? s.filter(function (x) { return samaKelas_(x.kelas, m.kelas); }) : s; if (t.length === 1) { padan[n] = t[0]; guna[t[0].q + t[0].kelas] = true; } });
    kelasList.forEach(function (m, n) { if (padan[n]) return; var x = serupa_(m.nama, asal.filter(function (y) { return !guna[y.q + y.kelas] && samaKelas_(y.kelas, m.kelas); })); if (x) { padan[n] = x; guna[x.q + x.kelas] = true; } });
    sudah = {}; hasil = [];
    kelasList.forEach(function (m, n) {
      var q = kunciNama_(m.nama), id = sudah[q] ? q + kunci_(m.kelas) : q, x = padan[n]; if (!q || sudah[id]) return; sudah[q] = sudah[id] = true;
      var o = { id: id, nama: m.nama, kelas: m.kelas, rumah: x ? x.rumah : '', peringkat: m.peringkat }; if (x && x.q !== q) o.alias = x.nama; hasil.push(o);
    });
  }
  // Ditambah oleh HRT. Jika nama itu kemudian muncul dalam senarai rasmi, rekod rasmi digunakan.
  var t = tabTambahan_(false);
  if (t && t.getLastRow() > 1) t.getRange(2, 1, t.getLastRow() - 1, 3).getDisplayValues().forEach(function (x) {
    var q = kunciNama_(x[1]); if (!q || sudah[q]) return; sudah[q] = true;
    hasil.push({ id: q, nama: kemas_(x[1]), kelas: kemas_(x[2]), rumah: '', tambahan: true, peringkat: (hasil.filter(function (m) { return m.kelas === kemas_(x[2]); })[0] || {}).peringkat || '' });
  });
  var teks = JSON.stringify(hasil); if (teks.length < 95000) cache.put('induk5', teks, 300);
  return hasil;
}
function tabTambahan_(cipta) {
  var id = sifat_('DATABASE'); if (!id) { if (cipta) throw ralat_('Admin perlu jalankan pasang() dalam Apps Script.'); return null; }
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName('MURID TAMBAHAN');
  if (!sh && cipta) { sh = ss.insertSheet('MURID TAMBAHAN'); sh.getRange(1, 1, 1, 5).setValues([['CATATAN', 'NAMA', 'KELAS', 'DITAMBAH OLEH', 'MASA']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
/** Murid baharu yang belum ada dalam sheet Hari Sukan. HRT untuk kelasnya, admin untuk semua. */
function tambahMurid_(guru, d) {
  var boleh = kelasBoleh_(guru), nama = kemas_(teks_(d.nama, 100)), q = kunciNama_(nama);
  if (nama.split(' ').length < 2 || q.length < 5 || !/^[A-Z .'`@\/-]+$/.test(nama)) throw ralat_('Isi nama penuh murid, huruf sahaja.');
  return berkunci_(function () {
    CacheService.getScriptCache().remove('induk5'); lupaMurid_();
    var induk = induk_(), sama = induk.filter(function (m) { return m.id === q; })[0];
    if (!boleh(d.kelas) || !induk.some(function (m) { return m.kelas === d.kelas; })) throw ralat_('Anda tiada akses kepada kelas ini.');
    if (sama) throw ralat_(sama.nama + ' sudah ada dalam kelas ' + sama.kelas + '.' + (sama.kelas === d.kelas ? '' : ' Jika murid ini bertukar kelas, minta pejabat kemas kini CLASS LIST 2027.'), 'BERUBAH');
    var sh = tabTambahan_(true), baris = sh.getLastRow() + 1;
    if (baris > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
    sh.getRange(baris, 1, 1, 5).setNumberFormat('@').setValues([['', nama, d.kelas, teks_(guru.nama), masa_()]]);
    CacheService.getScriptCache().remove('induk5'); lupaMurid_();
    return { nama: nama };
  });
}
/** Untuk membetulkan silap taip. Murid yang sudah ada koko mesti dikosongkan kokonya dahulu. */
function buangTambahan_(guru, d) {
  var boleh = kelasBoleh_(guru);
  return berkunci_(function () {
    CacheService.getScriptCache().remove('induk5'); lupaMurid_();
    var m = induk_().filter(function (x) { return x.id === d.id && x.tambahan; })[0], sh = tabTambahan_(false);
    if (!m || !sh || !boleh(m.kelas)) throw ralat_('Murid ini tidak boleh dibuang di sini.');
    if (Object.keys(RASMI).some(function (k) { return ahli_(tabKumpulan_(SpreadsheetApp.openById(RASMI[k])))(m); })) throw ralat_('Kosongkan unit, sukan dan kelab murid ini dahulu, kemudian simpan.');
    var v = sh.getDataRange().getDisplayValues(); for (var i = v.length - 1; i > 0; i--) if (kunciNama_(v[i][1]) === m.id) sh.deleteRow(i + 1);
    CacheService.getScriptCache().remove('induk5'); lupaMurid_();
    return true;
  });
}
/** Ketua rumah: lajur KETUA RUMAH SUKAN dalam senarai guru, atau jadual RUMAH / KETUA dalam sheet Hari Sukan. */
function rumahGuru_(guru) {
  if (guru.admin) return NAMA_RUMAH;
  if (guru.rumah.length) return guru.rumah;
  var ketua = ketuaRumah_();
  return NAMA_RUMAH.filter(function (n) { return ketua[n] && ketua[n] === kemas_(guru.nama); });
}
function ketuaRumah_() {
  var cache = CacheService.getScriptCache(), c = cache.get('ketua'), ketua = {};
  if (c) ketua = JSON.parse(c); else {
    try {
      var sh = SpreadsheetApp.openById(RUMAH_ID).getSheetByName('GURU RUMAH SUKAN 2027'), v = sh ? sh.getDataRange().getDisplayValues() : [], x = -1, y = -1;
      v.forEach(function (b, r) { b.forEach(function (t, j) { if (kemas_(t) === 'RUMAH' && kemas_(b[j + 1]) === 'KETUA') { x = j; y = r; } }); });
      if (x >= 0) for (var r = y + 1; r < Math.min(y + 5, v.length); r++) { var n = NAMA_RUMAH.filter(function (q) { return kemas_(v[r][x]).indexOf(q) === 0; })[0]; if (n) ketua[n] = kemas_(v[r][x + 1]); }
    } catch (e) { console.error('Ketua rumah: ' + String(e && e.message || e)); }
    cache.put('ketua', JSON.stringify(ketua), 600);
  }
  return ketua;
}
/** Guru setiap rumah dari sheet Hari Sukan: blok "MERAH (RUBY)" diikuti baris tajuk NO, NAMA. */
function guruRumah_() {
  var cache = CacheService.getScriptCache(), c = cache.get('gurumah'), o = {}; if (c) return JSON.parse(c);
  try {
    var sh = SpreadsheetApp.openById(RUMAH_ID).getSheetByName('GURU RUMAH SUKAN 2027'), v = sh ? sh.getDataRange().getDisplayValues() : [];
    v.forEach(function (b, r) {
      var n = NAMA_RUMAH.filter(function (x) { return kemas_(b[1]).indexOf(x) === 0; })[0], h = (v[r + 1] || []).map(kemas_);
      if (!n || o[n] || h[0] !== 'NO' || h[1] !== 'NAMA') return;
      o[n] = [];
      for (var i = r + 2; i < v.length && /^\d+$/.test(v[i][0].trim()); i++) { var g = v[i][1].trim(); if (g) o[n].push({ nama: teks_(g, 60), ketua: /^KETUA\s*(\/|$)/.test(kemas_(v[i][2])) }); }
    });
  } catch (e) { console.error('Guru rumah: ' + String(e && e.message || e)); }
  cache.put('gurumah', JSON.stringify(o), 300);
  return o;
}
function semakRumah_(guru, rumah) { if (NAMA_RUMAH.indexOf(rumah) < 0 || rumahGuru_(guru).indexOf(rumah) < 0) throw ralat_('Anda bukan ketua rumah sukan ini.'); }
function semakDaftar_(guru, d) {
  var tab = tabKumpulan_(SpreadsheetApp.openById(idSheet_(d.kategori))), nama = tab.map(function (s) { return s.getName(); });
  if (nama.indexOf(d.kumpulan) < 0 || kumpulanGuru_(guru, d.kategori, nama).indexOf(d.kumpulan) < 0) throw ralat_('Anda tiada akses kepada kumpulan ini.');
  return tab;
}
/** Minggu rumah sukan jika tab ini tab sukan. Kehadirannya disimpan berasingan, jadi murid masih boleh bertukar sukan. */
function mingguR_(tab) {
  var o = {}; if (!tab.length || tab[0].getParent().getId() !== RASMI[SUKAN]) return o;
  bacaTakwim_().forEach(function (t) { if (t.kategori === SUKAN && t.jenis === 'R') o[t.minggu] = true; });
  return o;
}
/** Kehadiran rumah sukan setiap murid: {kunci: {baris, hadir[12]}}. Kekal walaupun murid belum ada atau bertukar sukan. */
function tabHadirRumah_() {
  var id = sifat_('DATABASE'); if (!id) throw ralat_('Admin perlu jalankan pasang() dalam Apps Script.');
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName('KEHADIRAN RUMAH');
  if (!sh) { sh = ss.insertSheet('KEHADIRAN RUMAH'); sh.getRange(1, 1, 1, 15).setValues([['KUNCI', 'NAMA', 'RUMAH', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function hadirRumah_(sh) {
  var o = {}; if (sh.getLastRow() < 2) return o;
  sh.getRange(2, 1, sh.getLastRow() - 1, 15).getDisplayValues().forEach(function (x, i) { if (x[0]) o[x[0]] = { baris: i + 2, hadir: x.slice(3).map(tanda_) }; });
  return o;
}
/** Ahli semua tab satu kategori, dicari ikut nama dan kelas. Seorang murid satu kumpulan setiap kategori. */
function ahli_(tab) {
  var o = {}, kenal = kenal_(), r = mingguR_(tab), simpan = Object.keys(r).length ? hadirRumah_(tabHadirRumah_()) : {};
  tab.forEach(function (sh) { var b = bacaMurid_(sh); b.murid.forEach(function (m) {
    // Tanda rumah sukan yang tiada salinan dalam KEHADIRAN RUMAH (ditaip terus dalam Sheet) turut mengunci baris
    var q = kenal(m.nama, m.kelas), s = simpan[q];
    var a = { kumpulan: sh.getName(), ditanda: m.hadir.some(function (x, i) { return x !== null && !(r[i + 1] && s && s.hadir[i] === x); }), sh: sh, atur: b.atur, baris: m.baris, hadir: m.hadir };
    o['N ' + q] = a;
  }); });
  return function (m) { return o['N ' + m.id]; };
}
function senaraiDaftar_(guru, d) {
  var ada = ahli_(semakDaftar_(guru, d));
  return { murid: induk_().map(function (m) { var a = ada(m); return { id: m.id, nama: m.nama, kelas: m.kelas, kumpulan: a ? a.kumpulan : '', ditanda: !!(a && a.ditanda) }; }) };
}
function pilihanId_(d) {
  if (!Array.isArray(d.id) || !d.id.length || d.id.length > 200 || d.id.some(function (x) { return typeof x !== 'string'; })) throw ralat_('Pilih murid dahulu.');
  return d.id.filter(function (x, i, s) { return s.indexOf(x) === i; });
}
/** Isi baris kosong yang pertama. Baris yang masih ada tanda kehadiran tidak digunakan. */
function isiMurid_(sh, murid) {
  var v = sh.getDataRange().getDisplayValues(), a = susunAtur_(v), kosong = [];
  if (!a) throw ralat_('Tab "' + sh.getName() + '" tiada lajur NAMA atau KELAS.');
  for (var r = a.baris + 1; kosong.length < murid.length; r++) { var x = v[r]; if (!x || (a.id < 0 || !x[a.id].trim()) && !x[a.nama].trim() && !x[a.kelas].trim() && a.minggu.every(function (c) { return !x[c].trim(); })) kosong.push(r + 1); }
  var kurang = kosong[kosong.length - 1] - sh.getMaxRows(); if (kurang > 0) sh.insertRowsAfter(sh.getMaxRows(), kurang);
  var p = v[a.baris].map(kemas_).indexOf('PERINGKAT');
  var rumah = mingguR_([sh]), simpan = Object.keys(rumah).length ? hadirRumah_(tabHadirRumah_()) : {};
  murid.forEach(function (m, i) {
    Object.keys(rumah).forEach(function (w) { var h = simpan[m.id] && simpan[m.id].hadir[w - 1]; if (h === true || h === false) tulisHadir_(sh, a, kosong[i], Number(w), h ? HADIR : TIDAK); });
    if (p >= 0 && m.peringkat) sh.getRange(kosong[i], p + 1).setValue(m.peringkat);
    if (a.kelas === a.nama + 1) sh.getRange(kosong[i], a.nama + 1, 1, 2).setValues([[m.nama, m.kelas]]);
    else [[a.nama, m.nama], [a.kelas, m.kelas]].forEach(function (y) { sh.getRange(kosong[i], y[0] + 1).setValue(y[1]); });
  });
}
/** Yang tinggal dalam minggu hanyalah minggu rumah sukan; ia disimpan dalam KEHADIRAN RUMAH dan ditulis semula di sukan baharu. */
function kosongkan_(m) { [m.atur.id, m.atur.nama, m.atur.kelas].filter(function (c) { return c >= 0; }).concat(m.atur.minggu.filter(function (c, i) { return m.hadir[i] !== null; })).forEach(function (c) { m.sh.getRange(m.baris, c + 1).clearContent(); }); }
function daftarMurid_(guru, d) {
  var id = pilihanId_(d);
  return berkunci_(function () {
    var tab = semakDaftar_(guru, d), ikut = {}, ada = ahli_(tab);
    induk_().forEach(function (m) { ikut[m.id] = m; });
    id.forEach(function (x) {
      if (!ikut[x]) throw ralat_('Murid ini tiada dalam senarai sekolah. Muat semula.');
      var a = ada(ikut[x]); if (a) throw ralat_(ikut[x].nama + ' sudah berada dalam ' + a.kumpulan + '.', 'BERUBAH');
    });
    isiMurid_(tab.filter(function (s) { return s.getName() === d.kumpulan; })[0], id.map(function (x) { return ikut[x]; }));
    lupaMurid_();
    return { didaftar: id.length };
  });
}
/** Hanya untuk membetulkan silap pilih: murid yang sudah ada kehadiran tidak boleh dibuang di sini. */
function buangMurid_(guru, d) {
  var id = pilihanId_(d);
  return berkunci_(function () {
    var ada = ahli_(semakDaftar_(guru, d)), buang = induk_().filter(function (m) { return id.indexOf(m.id) >= 0; }).map(ada);
    if (buang.length !== id.length || buang.some(function (a) { return !a || a.kumpulan !== d.kumpulan; })) throw ralat_('Murid ini tiada dalam ' + d.kumpulan + '. Muat semula.', 'BERUBAH');
    if (buang.some(function (a) { return a.ditanda; })) throw ralat_('Murid ini sudah ada rekod kehadiran. Hubungi admin.');
    buang.forEach(kosongkan_);
    lupaMurid_();
    return true;
  });
}

/* Daftar ikut kelas: HRT untuk kelasnya, admin untuk semua. Unit, sukan dan kelab dalam satu skrin. Rumah sukan dipaparkan sahaja. */
function kelasBoleh_(guru) {
  var hrt = guru.hrt.split(/[,;\n]/).filter(kunci_);
  if (!guru.admin && !hrt.length) throw ralat_('Daftar ikut kelas hanya untuk HRT dan admin. Minta admin isi KELAS HRT anda dalam senarai guru.');
  return function (kelas) { return !!kunci_(kelas) && (guru.admin || hrt.some(function (h) { return samaKelas_(h, kelas); })); };
}
function kelasKoko_(guru, d) {
  var boleh = kelasBoleh_(guru), senarai = induk_().filter(function (m) { return boleh(m.kelas); });
  if (!d.kelas) return { kelas: senarai.map(function (m) { return m.kelas; }).filter(function (x, i, s) { return s.indexOf(x) === i; }).sort() };
  if (!boleh(d.kelas)) throw ralat_('Anda tiada akses kepada kelas ini.');
  var pilihan = {}, ada = {};
  Object.keys(RASMI).forEach(function (k) { var tab = tabKumpulan_(SpreadsheetApp.openById(RASMI[k])); pilihan[k] = tab.map(function (s) { return s.getName(); }); ada[k] = ahli_(tab); });
  return { kelas: d.kelas, pilihan: pilihan, murid: senarai.filter(function (m) { return m.kelas === kemas_(d.kelas); }).map(function (m) {
    var koko = {}, kunci = [];
    Object.keys(RASMI).forEach(function (k) { var a = ada[k](m); koko[k] = a ? a.kumpulan : ''; if (a && a.ditanda) kunci.push(k); });
    return { id: m.id, rumah: m.rumah, tambahan: !!m.tambahan, nama: m.nama, koko: koko, kunci: kunci };
  }) };
}
/** d.ubah = [{id, kategori, kumpulan}]; kumpulan kosong = buang. Semua disemak dahulu, kemudian baru ditulis. */
function simpanKoko_(guru, d) {
  var boleh = kelasBoleh_(guru);
  if (!Array.isArray(d.ubah) || !d.ubah.length || d.ubah.length > 400) throw ralat_('Tiada perubahan untuk disimpan.');
  return berkunci_(function () {
    var ikut = {}, ada = {}, tab = {}, baru = {}, buang = [], sudah = {};
    induk_().forEach(function (m) { ikut[m.id] = m; });
    d.ubah.forEach(function (u) {
      var id = u && typeof u.id === 'string' ? u.id : '', m = ikut[id], k = u && u.kategori, g = u && u.kumpulan;
      if (!m || typeof k !== 'string' || typeof g !== 'string' || sudah[id + '|' + k]) throw ralat_('Perubahan tidak sah. Muat semula senarai.', 'BERUBAH');
      if (!boleh(m.kelas)) throw ralat_('Anda tiada akses kepada kelas ini.');
      sudah[id + '|' + k] = true;
      var fail = idSheet_(k); if (!tab[k]) { tab[k] = tabKumpulan_(SpreadsheetApp.openById(fail)); ada[k] = ahli_(tab[k]); }
      var sh = g ? tab[k].filter(function (s) { return s.getName() === g; })[0] : null, lama = ada[k](m);
      if (g && !sh) throw ralat_('Kumpulan tidak dikenali.');
      if (lama && lama.kumpulan === g || !lama && !g) return;
      if (lama && lama.ditanda) throw ralat_(m.nama + ' sudah ada kehadiran dalam ' + lama.kumpulan + ' dan tidak boleh ditukar di sini. Hubungi admin.', 'BERUBAH');
      if (lama) buang.push(lama);
      if (sh) { var n = k + '|' + g; (baru[n] = baru[n] || { sh: sh, murid: [] }).murid.push(m); }
    });
    buang.forEach(kosongkan_);
    Object.keys(baru).forEach(function (n) { isiMurid_(baru[n].sh, baru[n].murid); });
    lupaMurid_();
    return { diubah: d.ubah.length };
  });
}

/** Minggu rumah sukan dikira dalam kehadiran sukan murid itu. */
function mingguRumah_(rumah) {
  return jadual_(bacaTakwim_().filter(function (t) { return t.kategori === SUKAN && (t.jenis === 'S' || t.rumah === rumah); }), SUKAN, '').filter(function (m) { return m.jenis === 'R'; });
}
function rumahSukan_(guru, d) {
  semakRumah_(guru, d.rumah);
  var ada = ahli_(tabKumpulan_(SpreadsheetApp.openById(RASMI[SUKAN]))), simpan = hadirRumah_(tabHadirRumah_());
  var senaraiGuru = (guruRumah_()[d.rumah] || []).slice();
  // Jadual KETUA dalam sheet yang sama mungkin lebih terkini daripada lajur jawatan
  if (!senaraiGuru.some(function (g) { return g.ketua; })) senaraiGuru.forEach(function (g) { g.ketua = kemas_(g.nama) === ketuaRumah_()[d.rumah]; });
  return { guru: senaraiGuru, rumah: d.rumah, minggu: mingguRumah_(d.rumah), murid: induk_().filter(function (m) { return m.rumah === d.rumah; }).map(function (m) { var a = ada(m); return { id: m.id, nama: m.nama, kelas: m.kelas, sukan: a ? a.kumpulan : '', hadir: Array.from({ length: 12 }, function (_, i) { var h = simpan[m.id] ? simpan[m.id].hadir[i] : null; return h === null && a ? a.hadir[i] : h; }) }; }) };
}
function simpanRumah_(guru, d) {
  semakRumah_(guru, d.rumah);
  var minggu = Number(d.minggu), j = mingguRumah_(d.rumah).filter(function (m) { return m.minggu === minggu; })[0];
  if (!j) throw ralat_('Minggu ini bukan minggu rumah sukan.');
  if (mod_() === 'RASMI' && j.tarikh > hariIni_()) throw ralat_('Aktiviti ini belum berlaku.');
  if (!Array.isArray(d.rekod) || !d.rekod.length || d.rekod.length > 500 || d.rekod.some(function (r) { return !r || typeof r.id !== 'string' || typeof r.hadir !== 'boolean'; })) throw ralat_('Tanda semua murid dahulu.');
  return berkunci_(function () {
    var ada = ahli_(tabKumpulan_(SpreadsheetApp.openById(RASMI[SUKAN]))), milik = {}, sh = tabHadirRumah_(), simpan = hadirRumah_(sh), akhir = sh.getLastRow(), sudah = {};
    induk_().forEach(function (m) { if (m.rumah === d.rumah) milik[m.id] = m; });
    d.rekod.forEach(function (r) { if (!Object.prototype.hasOwnProperty.call(milik, r.id) || sudah[r.id]) throw ralat_('Senarai murid telah berubah. Muat semula dan tanda semula.', 'BERUBAH'); sudah[r.id] = true; });
    d.rekod.forEach(function (r) {
      var m = milik[r.id], a = ada(m), nilai = r.hadir ? HADIR : TIDAK, b = simpan[r.id] && simpan[r.id].baris;
      if (!b) { b = ++akhir; if (b > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200); sh.getRange(b, 1, 1, 3).setNumberFormat('@').setValues([[m.id, m.nama, d.rumah]]); }
      sh.getRange(b, 3 + minggu).setValue(nilai);
      if (a) tulisHadir_(a.sh, a.atur, a.baris, minggu, nilai);
    });
    return { murid: d.rekod.length };
  });
}

/* ---------- sijil daripada web Hari Sukan ---------- */
/*
 * Pelayan ke pelayan. Apps Script Hari Sukan menghantar sijil pemenang; ia masuk ke tab REKOD sebagai MENUNGGU
 * dan diluluskan oleh admin seperti rekod lain. Kunci SUKAN_RAHSIA disimpan dalam Script properties kedua-dua projek.
 *   {rahsia, mod: 'hantar', sijil: [{rujukan, nama, kelas, rumah?, program, acara, kedudukan 1-4, tarikh, tempat?, penganjur?, pdf?}]}
 *   {rahsia, mod: 'status' | 'batal', rujukan: [...], sebab?}
 * rujukan mesti unik bagi setiap murid setiap acara. Hantaran berulang dengan rujukan sama tidak menambah baris.
 */
var HARI_SUKAN = 'HARI SUKAN';
function pasangSukan() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SUKAN_RAHSIA')) p.setProperty('SUKAN_RAHSIA', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  console.log('SUKAN_RAHSIA sudah sedia dalam Project Settings > Script properties. Salin nilainya ke Script properties projek Hari Sukan. Jangan hantar melalui chat.');
}
function rujukanNota_(r) { return (r.nota.match(/Rujukan: (\S+)/) || [])[1] || ''; }
function sijilSukan_(d) {
  var rahsia = sifat_('SUKAN_RAHSIA');
  if (!rahsia || typeof d.rahsia !== 'string' || d.rahsia !== rahsia) throw ralat_('Tidak dibenarkan.');
  var sah = function (x) { return typeof x === 'string' && /^[\w.\/-]{3,80}$/.test(x); };
  if (d.mod === 'status' || d.mod === 'batal') {
    if (!Array.isArray(d.rujukan) || !d.rujukan.length || d.rujukan.length > 200 || !d.rujukan.every(sah)) throw ralat_('Rujukan tidak sah.');
    return berkunci_(function () {
      var sh = tabRekod_(), ikut = {}, m = function (x) { return MEDAN.indexOf(x) + 1; };
      bacaRekod_(sh).forEach(function (r) { if (r.kumpulan === HARI_SUKAN) ikut[rujukanNota_(r)] = r; });
      return d.rujukan.map(function (x) {
        var r = ikut[x]; if (!r) return { rujukan: x, status: 'TIADA' };
        // Yang sudah diputuskan tidak disentuh: admin sahaja boleh mengubahnya
        if (d.mod === 'batal' && r.status === 'MENUNGGU') {
          sh.getRange(r.baris, m('sebab'), 1, 3).setValues([[teks_('Dibatalkan oleh web Hari Sukan. ' + teks_(d.sebab, 150), 200), 'WEB HARI SUKAN', masa_()]]);
          sh.getRange(r.baris, m('status')).setValue('DITOLAK'); r.status = 'DITOLAK';
        }
        return { rujukan: x, status: r.status, sebab: r.status === 'DITOLAK' ? r.sebab : '' };
      });
    });
  }
  if (d.mod !== 'hantar' || !Array.isArray(d.sijil) || !d.sijil.length || d.sijil.length > 50) throw ralat_('Had 1 hingga 50 sijil setiap permintaan.');
  var induk = induk_(), hasil = [], terima = [], dalam = {};
  d.sijil.forEach(function (s, i) {
    s = s || {}; var tolak = function (x) { hasil[i] = { rujukan: sah(s.rujukan) ? s.rujukan : '', status: 'GAGAL', sebab: x }; };
    if (!sah(s.rujukan)) return tolak('Rujukan tidak sah.');
    if (dalam[s.rujukan]) return tolak('Rujukan berulang dalam permintaan ini.');
    if ([1, 2, 3, 4].indexOf(s.kedudukan) < 0) return tolak('Kedudukan mesti nombor 1 hingga 4.');
    var program = teks_(s.program, 80), acara = teks_(s.acara, 80), kunciNama = kunciNama_(s.nama);
    if (!program || !acara || !/^\d{4}-\d{2}-\d{2}$/.test(String(s.tarikh))) return tolak('Program, acara dan tarikh (YYYY-MM-DD) wajib.');
    var jumpa = induk.filter(function (m) { return (kunciNama_(m.nama) === kunciNama || m.alias && kunciNama_(m.alias) === kunciNama) && samaKelas_(m.kelas, s.kelas); });
    if (jumpa.length !== 1) return tolak(jumpa.length ? 'Lebih daripada seorang murid sepadan. Hantar nama kelas yang penuh.' : 'Murid tiada dalam senarai koko (Tahun 4 hingga Tingkatan 5). Semak nama dan kelas.');
    var fail = null; if (s.pdf) try { if (s.pdf.length > 7 * 1024 * 1024) throw ralat_('Sijil melebihi 5 MB.'); fail = fail_({ jenis: 'Sijil pencapaian', nama: 'Sijil ' + acara, data: s.pdf }); } catch (x) { return tolak(x.awam ? x.message : 'PDF tidak sah.'); }
    dalam[s.rujukan] = true;
    terima.push({ i: i, s: s, m: jumpa[0], tajuk: program + ': ' + acara, fail: fail });
  });
  var baruId = {};
  berkunci_(function () {
    var sh = tabRekod_(), ada = {}, no = {}, nilai = [];
    bacaRekod_(sh).forEach(function (r) { if (r.kumpulan !== HARI_SUKAN) return; ada[rujukanNota_(r)] = r; no[r.id] = Math.max(no[r.id] || 0, Number(r.no)); });
    terima.forEach(function (t) {
      var lama = ada[t.s.rujukan];
      if (lama) { hasil[t.i] = { rujukan: t.s.rujukan, status: lama.status, sebab: lama.sebab, sudahAda: true }; return; }
      // Satu acara satu kad kelulusan
      var id = 'S' + sha256_(baitTeks_(t.tajuk + '|' + t.s.tarikh)).slice(0, 5).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('').toUpperCase(), dok = '';
      if (!no[id]) baruId[id] = true;
      no[id] = (no[id] || 0) + 1;
      if (t.fail) { var f = DriveApp.getFolderById(sifat_('DOKUMEN')).createFile(Utilities.newBlob(t.fail.bait, t.fail.mime, ['Sijil Hari Sukan', t.m.nama, t.fail.nama].join(' - '))).getId(); dok = [t.fail.jenis, t.fail.nama, 'https://drive.google.com/file/d/' + f + '/view'].join(' | '); }
      var o = { id: id, no: no[id], status: 'MENUNGGU', masa: masa_(), guru: 'WEB HARI SUKAN', kategori: SUKAN, kumpulan: HARI_SUKAN, idMurid: '', nama: t.m.nama, kelas: t.m.kelas, program: t.tajuk, tarikh: t.s.tarikh, tempat: teks_(t.s.tempat) || '-', penganjur: teks_(t.s.penganjur) || 'Sekolah Tinta', peringkat: 'Sekolah', pencapaian: 'Juara ' + t.s.kedudukan, nota: (t.s.rumah ? 'Rumah ' + teks_(t.s.rumah, 30) + '. ' : '') + 'Rujukan: ' + t.s.rujukan, dokumen: dok };
      nilai.push(MEDAN.map(function (m) { return o[m] === undefined ? '' : String(o[m]); }));
      hasil[t.i] = { rujukan: t.s.rujukan, status: 'MENUNGGU', sebab: '' };
    });
    if (!nilai.length) return;
    var mula = sh.getLastRow() + 1, kurang = mula + nilai.length - 1 - sh.getMaxRows();
    if (kurang > 0) sh.insertRowsAfter(sh.getMaxRows(), kurang);
    sh.getRange(mula, 1, nilai.length, MEDAN.length).setNumberFormat('@').setValues(nilai);
  });
  Object.keys(baruId).forEach(maklumTg_);
  return hasil;
}

/* ---------- direktori: semua guru boleh lihat, tiada siapa boleh ubah di sini ---------- */
/** Nama guru penasihat, dan nama, kelas, rumah serta koko murid sahaja. Tiada emel, telefon, ID, kehadiran atau markah. */
function direktori_() { var x = senaraiPenuh_(); return { senarai: x.senarai, penasihat: x.penasihat, murid: x.murid }; }
/**
 * Penasihat, murid dan bilangan setiap kumpulan. Membaca 5 fail, jadi disimpan 20 minit dan disegarkan setiap 10 minit oleh tiapMasa_().
 * Nama yang ditaip terus dalam Sheet muncul dalam masa 10 minit; pendaftaran melalui web muncul serta-merta.
 */
function senaraiPenuh_() {
  var c = CacheService.getScriptCache(), n = Number(c.get('dir:n') || 0), teks = '';
  for (var i = 0; i < n; i++) { var p = c.get('dir:' + i); if (p === null) { teks = ''; break; } teks += p; }
  if (teks) try { return JSON.parse(teks); } catch (x) { /* cache bercampur: kira semula */ }
  var cap = c.get('dir:cap'), hasil = kiraPenuh_();
  if (c.get('dir:cap') === cap) { var b = JSON.stringify(hasil).match(/[\s\S]{1,30000}/g); b.forEach(function (x, j) { c.put('dir:' + j, x, 1200); }); c.put('dir:n', String(b.length), 1200); }
  return hasil;
}
function kiraPenuh_() {
  var guru = senaraiGuru_(), penasihat = [], ikut = {}, bil = {};
  Object.keys(RASMI).forEach(function (k) {
    tabKumpulan_(SpreadsheetApp.openById(RASMI[k])).map(function (s) { return s.getName(); }).forEach(function (n) {
      penasihat.push({ kategori: k, kumpulan: n, guru: guru.filter(function (g) { return padan_(g.unit[k], [n]).length; }).map(function (g) {
        return { nama: g.nama, penuh: g.penuh, ketua: /^KETUA /.test(kemas_(g.jawatan)) && padan_(kemas_(g.jawatan).slice(6), [n]).length > 0 };
      }).sort(function (a, b) { return b.ketua - a.ketua; }) });
    });
  });
  var kenal = kenal_(); semuaMurid_().forEach(function (m) { var z = m[3] + '|' + m[4]; bil[z] = (bil[z] || 0) + 1; var q = 'N ' + kenal(m[0], m[1]); (ikut[q] = ikut[q] || {})[m[3]] = m[4]; });
  return { senarai: penasihat.map(function (p) { return { kategori: p.kategori, kumpulan: p.kumpulan, bil: bil[p.kategori + '|' + p.kumpulan] || 0 }; }), penasihat: penasihat, murid: induk_().map(function (m) { return { nama: m.nama, kelas: m.kelas, rumah: m.rumah, koko: ikut['N ' + m.id] || {} }; }) };
}

/**
 * Senarai Kokurikulum. Tanpa kumpulan: semua kumpulan dengan bilangan murid. Dengan kumpulan: nama murid.
 * Kehadiran hanya untuk admin dan guru penasihat kumpulan itu.
 */
function kokurikulum_(guru, d) {
  if (!d.kumpulan) return { senarai: senaraiPenuh_().senarai };
  var sh = tabKumpulan_(SpreadsheetApp.openById(idSheet_(d.kategori))).filter(function (s) { return s.getName() === d.kumpulan; })[0];
  if (!sh) throw ralat_('Kumpulan tidak dikenali.');
  var boleh = lihatSemua_(guru) || kumpulanGuru_(guru, d.kategori, [d.kumpulan]).length > 0;
  return {
    kehadiran: boleh, minggu: boleh ? jadual_(bacaTakwim_(), d.kategori, d.kumpulan).map(function (m) { return { minggu: m.minggu, tarikh: m.tarikh }; }) : [],
    penasihat: senaraiGuru_().filter(function (g) { return padan_(g.unit[d.kategori], [d.kumpulan]).length; }).map(function (g) { return g.nama; }),
    murid: bacaMurid_(sh).murid.map(function (m) { return { nama: m.nama, kelas: m.kelas, hadir: boleh ? m.hadir : null }; })
  };
}

/* ---------- laporan murid (PDF dijana dalam pelayar) ---------- */
/**
 * Admin: semua kelas. HRT: kelas dalam lajur KELAS HRT pada senarai guru sahaja.
 * Tanpa d.kelas: senarai kelas. Dengan d.kelas: semua kehadiran dan rekod LULUS setiap murid kelas itu.
 * Sijil ibu bapa dipadan ikut ID murid kerana nama kelas dalam sheet ibu bapa ditulis berbeza.
 */
/** "4 Motivator" = "Year 4 Motivator" = "4 MOTI". "Form 1 Scholar" = "1 Scholar". */
function pecahKelas_(s) {
  var m = kemas_(s).replace(/^(YEAR|TAHUN|FORM|TINGKATAN|TING)\.?\s*(?=\d)/, '').replace(/[^A-Z0-9]/g, '').match(/^(\d*)([A-Z]*)$/);
  return m ? [m[1], m[2]] : [kunci_(s), ''];
}
function samaKelas_(a, b) {
  if (!kunci_(a) || !kunci_(b)) return false;
  var x = pecahKelas_(a), y = pecahKelas_(b);
  if (x[0] !== y[0]) return false;
  return x[1] === y[1] || Math.min(x[1].length, y[1].length) >= 3 && (x[1].indexOf(y[1]) === 0 || y[1].indexOf(x[1]) === 0);
}
/** Markah rekod program daripada guru: Jadual 7 (peserta) dan Jadual 11. null = peringkat atau pencapaian luar senarai. */
function markahRekod_(r) {
  if (r.kategori === EKSTRA) return null;
  if (r.ibuBapa) return { penglibatan: r.skorPenglibatan || '0', pencapaian: r.skor || '0' };
  var j = JADUAL_IB[r.peringkat === 'Daerah' ? 'Daerah / Zon' : r.peringkat], t = r.pencapaian.match(/^Juara ([1-4])$/);
  return j && (t || r.pencapaian === 'Penyertaan') ? { penglibatan: String(j.p[0]), pencapaian: String(t ? j.c[t[1] - 1] : 0) } : null;
}
function laporan_(guru, d) {
  var hrt = guru.hrt.split(/[,;\n]/).filter(kunci_);
  if (!lihatSemua_(guru) && !hrt.length) throw ralat_('Laporan hanya untuk HRT dan admin. Minta admin isi KELAS HRT anda dalam senarai guru.');
  var boleh = function (kelas) { return !!kunci_(kelas) && (lihatSemua_(guru) || hrt.some(function (h) { return samaKelas_(h, kelas); })); };
  if (!d.kelas) {
    var ada = [];
    semuaMurid_().forEach(function (m) { if (boleh(m[1]) && !ada.some(function (x) { return samaKelas_(x, m[1]); })) ada.push(m[1]); });
    return { kelas: ada.sort() };
  }
  if (!boleh(d.kelas)) throw ralat_('Anda tiada akses kepada kelas ini.');
  var ikut = {}, senarai = [], kenal = kenal_();
  Object.keys(RASMI).forEach(function (kat) {
    tabKumpulan_(SpreadsheetApp.openById(RASMI[kat])).forEach(function (sh) {
      bacaMurid_(sh).murid.forEach(function (m) {
        if (!samaKelas_(m.kelas, d.kelas)) return;
        var k = 'N ' + kenal(m.nama, m.kelas), o = ikut[k];
        if (!o) { o = ikut[k] = { nama: m.nama, kelas: m.kelas, kehadiran: [], rekod: [] }; senarai.push(o); }
        o.kehadiran.push({ kategori: kat, kumpulan: sh.getName(), hadir: m.hadir });
      });
    });
  });
  bacaRekod_(tabRekod_()).concat(lulusIbuBapa_()).forEach(function (r) {
    if (r.status !== 'LULUS') return;
    var o = ikut['N ' + kenal(r.nama, r.kelas)];
    if (!o) return;
    var x = { kategori: r.kategori, kumpulan: r.kumpulan, program: r.program, tarikh: r.tarikh, peringkat: r.peringkat, pencapaian: r.pencapaian, jawatan: r.jawatan, ibuBapa: !!r.ibuBapa };
    var mk = markahRekod_(r); x.skor = mk ? mk.pencapaian : r.skor; x.skorPenglibatan = mk ? mk.penglibatan : '';
    o.rekod.push(x);
  });
  senarai.sort(function (a, b) { return a.nama < b.nama ? -1 : a.nama > b.nama ? 1 : 0; });
  return { kelas: d.kelas, tarikh: hariIni_(), oleh: guru.nama, murid: senarai };
}

/* ---------- sijil daripada ibu bapa (kokurikulumpajsk.sekolahtinta.my) ---------- */
/*
 * Web ibu bapa menyimpan hantaran dalam tab PENCAPAIAN sheet ini. Keputusan ditulis pada baris yang sama,
 * jadi ibu bapa nampak statusnya. Lajur dicari ikut tajuk, bukan kedudukan.
 */
var IBUBAPA_ID = '19F_10i0rkYUtcHAyV4k0dAaYu9PTUt7XEq0QSo_XH1c';
var KAT_IB = ['Unit Beruniform', 'Sukan & Permainan', 'Kelab & Persatuan', 'Umum/Munasabah'];
var TEMPAT_IB = ['Tempat Pertama', 'Tempat Kedua', 'Tempat Ketiga', 'Tempat Keempat', 'Tempat Kelima', 'Penyertaan Sahaja'];
/** Garis panduan PAJSK. p = Jadual 7 (Penglibatan 1, 2, 3); c = Jadual 11 (tempat 1 hingga 5). */
var JADUAL_IB = {
  'Antarabangsa': { p: [20, 15, 10], c: [20, 19, 18, 17, 16] }, 'Kebangsaan': { p: [17, 12, 8], c: [17, 16, 15, 14, 13] },
  'Negeri': { p: [14, 10, 6], c: [14, 13, 12, 11, 10] }, 'Daerah / Zon': { p: [11, 8, 4], c: [11, 10, 9, 8, 7] }, 'Sekolah': { p: [0, 0, 0], c: [8, 7, 6, 5, 4] }
};
var JENIS_IB = ['Penglibatan 1', 'Penglibatan 2', 'Penglibatan 3'];

function tabIbuBapa_() {
  var sh = SpreadsheetApp.openById(IBUBAPA_ID).getSheetByName('PENCAPAIAN');
  if (!sh) throw ralat_('Tab PENCAPAIAN tiada dalam sheet ibu bapa.');
  return sh;
}
function bacaIbuBapa_(sh) {
  var v = sh.getDataRange().getDisplayValues(), h = v[0].map(kemas_), nilai = sh.getDataRange().getValues(), zon = sh.getParent().getSpreadsheetTimeZone(), hasil = [];
  ['ID BUKTI', 'SUMBER', 'STATUS SEMAKAN', 'NAMA PROGRAM', 'NAMA MURID', 'KELAS'].forEach(function (t) { if (h.indexOf(t) < 0) throw ralat_('Lajur "' + t + '" tiada dalam tab PENCAPAIAN.'); });
  for (var i = 1; i < v.length; i++) {
    var x = function (t) { var c = h.indexOf(t); return c < 0 ? '' : v[i][c].trim(); };
    var tarikh = function (t) { var c = h.indexOf(t), n = c < 0 ? '' : nilai[i][c]; return n instanceof Date ? Utilities.formatDate(n, zon, 'yyyy-MM-dd') : (x(t).match(/^\d{4}-\d{2}-\d{2}/) || [''])[0]; };
    if (!x('ID BUKTI') || kemas_(x('SUMBER')) !== 'IBU BAPA') continue;
    var dok = [['Sijil', 'SIJIL (PAUTAN)'], ['Surat PAJSK', 'SURAT PAJSK / BSKK (PAUTAN)']].map(function (d) { return { jenis: d[0], nama: d[0], id: (x(d[1]).match(/^https:\/\/(?:drive|docs)\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{10,})/) || [])[1], bersama: false }; }).filter(function (d) { return d.id; });
    var ai = {}; try { ai = JSON.parse(x('SEMAKAN AI')) || {}; } catch (e) { /* tiada andaian */ }
    var status = kemas_(x('STATUS SEMAKAN'));
    hasil.push({ baris: i + 1, ibuBapa: true, id: x('ID BUKTI'), no: '1', status: status === 'LULUS' || status === 'DITOLAK' ? status : 'MENUNGGU', masa: tarikh('MASA HANTAR'), guru: 'Ibu bapa', emel: '', kategori: senaraiPadan_(KAT_IB, x('KATEGORI')), kumpulan: '', idMurid: x('ID MURID'), nama: x('NAMA MURID'), kelas: x('KELAS'), program: x('NAMA PROGRAM'), tarikh: tarikh('TARIKH ACARA'), tempat: '', penganjur: x('PENGANJUR'),
      peringkat: senaraiPadan_(Object.keys(JADUAL_IB), x('PERINGKAT PENGLIBATAN')), pencapaian: senaraiPadan_(TEMPAT_IB, x('PENCAPAIAN')), jawatan: '', skor: x('MARKAH DILULUSKAN'), nota: '', dokumen: dok, sebab: status === 'DITOLAK' ? x('CATATAN PENYELARAS') : '', penyemak: x('DISEMAK OLEH'), masaSemak: tarikh('TARIKH SEMAK'),
      jenis: senaraiPadan_(JENIS_IB, x('JAWATAN / PENGLIBATAN')), skorPenglibatan: x('MARKAH PENGLIBATAN DILULUSKAN'), penghantar: x('DIHANTAR OLEH').replace(/^IBU BAPA:\s*/, ''), keterangan: x('KETERANGAN'), catatan: x('CATATAN PENYELARAS'), emelIbuBapa: x('EMEL IBU BAPA'), emelDihantar: x('EMEL DIHANTAR'), ai: ai });
  }
  return hasil;
}
/** Rekod guru tidak boleh gagal hanya kerana sheet ibu bapa bermasalah. */
function lulusIbuBapa_() {
  try { return bacaIbuBapa_(tabIbuBapa_()).filter(function (r) { return r.status === 'LULUS'; }); }
  catch (x) { console.error('Sheet ibu bapa: ' + String(x && x.message || x)); return []; }
}
function adminSahaja_(guru) { if (!guru.admin) throw ralat_('Akaun ini bukan admin.'); }
function senaraiTeks_(v) { return (Array.isArray(v) ? v : []).slice(0, 12).map(function (s) { return String(s).slice(0, 400); }); }
function ibuBapa_(guru) {
  adminSahaja_(guru);
  return { jadual: JADUAL_IB, kategori: KAT_IB, tempat: TEMPAT_IB, jenis: JENIS_IB, senarai: bacaIbuBapa_(tabIbuBapa_()).map(function (r) {
    var s = r.ai.suggestion || {}, a = r.ai.analysis || {}, o = { andaian: r.ai.suggestion ? { peringkat: senaraiPadan_(Object.keys(JADUAL_IB), s.level), jenis: senaraiPadan_(JENIS_IB, s.participationType), pencapaian: senaraiPadan_(TEMPAT_IB, s.achievement), dikira: s.participationCounted !== false, ringkasan: String(a.summary || '').slice(0, 1000), sebab: senaraiTeks_(s.reasons), amaran: senaraiTeks_(s.warnings) } : null };
    ['id', 'status', 'masa', 'kategori', 'nama', 'kelas', 'program', 'tarikh', 'penganjur', 'peringkat', 'pencapaian', 'jenis', 'skor', 'skorPenglibatan', 'penghantar', 'keterangan', 'catatan', 'penyemak', 'masaSemak', 'dokumen', 'emelIbuBapa', 'emelDihantar'].forEach(function (m) { o[m] = r[m]; });
    return o;
  }) };
}
/** Fail datang dari luar. Jenisnya ditentukan oleh bait sebenar, bukan oleh maklumat yang dihantar. */
function failSelamat_(id) {
  var bait = DriveApp.getFileById(id).getBlob().getBytes(), h = bait.slice(0, 12).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
  var mime = h.indexOf('25504446') === 0 ? 'application/pdf' : h.indexOf('89504e47') === 0 ? 'image/png' : h.indexOf('ffd8ff') === 0 ? 'image/jpeg' : /^52494646.{8}57454250/.test(h) ? 'image/webp' : '';
  if (!mime) throw ralat_('Fail ini tidak dapat dipaparkan di sini. Buka melalui Google Drive.');
  return { mime: mime, data: Utilities.base64Encode(bait) };
}
function dokumenIbuBapa_(guru, d) {
  adminSahaja_(guru);
  if (!d.id || !bacaIbuBapa_(tabIbuBapa_()).some(function (r) { return r.dokumen.some(function (x) { return x.id === d.id; }); })) throw ralat_('Dokumen tidak dijumpai.');
  return failSelamat_(d.id);
}
function putusIbuBapa_(guru, d) {
  adminSahaja_(guru);
  var catatan = teks_(d.catatan, 300), ada = function (senarai, x) { return senarai.indexOf(x) >= 0; }, tulis;
  if (typeof d.lulus !== 'boolean') throw ralat_('Keputusan tidak sah.');
  if (!d.lulus) { if (!catatan) throw ralat_('Isi sebab ditolak untuk ibu bapa.'); tulis = {}; }
  else {
    if (!ada(KAT_IB, d.kategori)) throw ralat_('Pilih kategori dahulu.');
    if (!ada(Object.keys(JADUAL_IB), d.peringkat) || !ada(JENIS_IB, d.jenis) || !ada(TEMPAT_IB, d.pencapaian) || typeof d.dikira !== 'boolean') throw ralat_('Lengkapkan peringkat, penglibatan dan pencapaian.');
    var j = JADUAL_IB[d.peringkat], c = j.c[TEMPAT_IB.indexOf(d.pencapaian)] || 0;
    tulis = { 'KATEGORI': d.kategori.toUpperCase(), 'PERINGKAT PENGLIBATAN': d.peringkat.toUpperCase(), 'PERINGKAT PENCAPAIAN': d.peringkat.toUpperCase(), 'JAWATAN / PENGLIBATAN': d.jenis, 'PENCAPAIAN': d.pencapaian.toUpperCase(), 'MARKAH PENGLIBATAN DILULUSKAN': d.dikira ? j.p[JENIS_IB.indexOf(d.jenis)] : 0, 'MARKAH DILULUSKAN': c };
  }
  tulis['CATATAN PENYELARAS'] = catatan; tulis['DISEMAK OLEH'] = teks_(guru.nama); tulis['TARIKH SEMAK'] = new Date();
  tulis['STATUS SEMAKAN'] = d.lulus ? 'LULUS' : 'DITOLAK'; // terakhir: status hanya berubah selepas yang lain siap
  var sasar = null, h = berkunci_(function () {
    var sh = tabIbuBapa_(), r = bacaIbuBapa_(sh).filter(function (x) { return x.id === d.id; }), h = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(kemas_);
    if (r.length !== 1 || r[0].status !== 'MENUNGGU') throw ralat_('Hantaran ini sudah diputuskan. Muat semula senarai.', 'BERUBAH');
    var tiada = Object.keys(tulis).filter(function (t) { return h.indexOf(t) < 0; });
    if (tiada.length) throw ralat_('Lajur "' + tiada[0] + '" tiada dalam tab PENCAPAIAN.');
    Object.keys(tulis).forEach(function (t) { sh.getRange(r[0].baris, h.indexOf(t) + 1).setValue(tulis[t]); });
    sasar = r[0];
    return { markah: d.lulus ? [tulis['MARKAH PENGLIBATAN DILULUSKAN'], tulis['MARKAH DILULUSKAN']] : null };
  });
  // Keputusan sudah disimpan. Emel yang gagal tidak membatalkannya.
  sasar.catatan = catatan; if (d.lulus) sasar.kategori = d.kategori;
  h.emel = emelIbuBapa_(sasar, d.lulus ? 'LULUS' : 'DITOLAK');
  return h;
}

/* Emel status kepada ibu bapa: diterima, diluluskan atau ditolak. */
var WEB_IBUBAPA = 'https://kokurikulumpajsk.sekolahtinta.my/';
function emelSah_(e) { return /^[^\s@<>",;:()]+@[^\s@<>",;:()]+\.[a-z]{2,}$/i.test(e) && e.length <= 120; }
function isiEmelIbuBapa_(r, status) {
  var s = {
    MENUNGGU: { t: 'Sijil diterima, menunggu kelulusan', w: '#b45309', a: 'Terima kasih. Kami sudah menerima sijil anak anda. Penyelaras Kokurikulum akan menyemaknya, dan anda akan menerima emel apabila keputusan dibuat.' },
    LULUS: { t: 'Sijil diluluskan', w: '#047857', a: 'Pencapaian anak anda telah diluluskan dan dimasukkan ke dalam rekod kokurikulum' + (r.kategori ? ' (' + r.kategori + ')' : '') + '.' },
    DITOLAK: { t: 'Sijil tidak diluluskan', w: '#be123c', a: 'Pencapaian ini tidak dapat diluluskan. Sila baca sebab di bawah. Anda boleh membetulkannya dan menghantar semula melalui portal.' }
  }[status];
  var butir = [['Nama murid', r.nama], ['Kelas', r.kelas], ['Program', r.program], ['Tarikh', r.tarikh ? tarikhPenuh_(r.tarikh) : ''], ['Status', s.t], [status === 'DITOLAK' ? 'Sebab' : 'Catatan', status === 'MENUNGGU' ? '' : r.catatan], ['No. rujukan', r.id]].filter(function (b) { return b[1]; });
  var kaki = 'Emel ini dihantar secara automatik oleh Sistem Kokurikulum Sekolah Tinta.';
  return {
    to: r.emelIbuBapa, name: 'Kokurikulum Sekolah Tinta', subject: s.t + ': ' + teks_(r.program, 100) + ' (' + r.id + ')',
    body: ['Assalamualaikum dan salam sejahtera,', '', s.a, ''].concat(butir.map(function (b) { return b[0] + ': ' + b[1]; }), ['', 'Semak status: ' + WEB_IBUBAPA, '', kaki]).join('\n'),
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#0f172a;max-width:560px"><p>Assalamualaikum dan salam sejahtera,</p><p style="font-size:18px;font-weight:bold;color:' + s.w + '">' + s.t + '</p><p>' + html_(s.a) + '</p><table style="border-collapse:collapse;width:100%">' + butir.map(function (b) { return '<tr><td style="padding:6px 12px 6px 0;color:#475569;vertical-align:top;white-space:nowrap">' + b[0] + '</td><td style="padding:6px 0;font-weight:bold">' + html_(b[1]) + '</td></tr>'; }).join('') + '</table><p><a href="' + WEB_IBUBAPA + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:bold;padding:10px 18px;border-radius:10px">Semak status</a></p><p style="color:#64748b;font-size:12px">' + kaki + '</p></div>'
  };
}
/** Pulangkan 'dihantar' | 'gagal' | 'tiada'. Lajur EMEL DIHANTAR menyimpan status terakhir yang dihantar. */
function emelIbuBapa_(r, status) {
  if (!emelSah_(r.emelIbuBapa)) return 'tiada';
  var hasil = 'dihantar';
  try { MailApp.sendEmail(isiEmelIbuBapa_(r, status)); } catch (x) { hasil = 'gagal'; console.error('Emel ibu bapa ' + r.id + ': ' + String(x && x.message || x)); }
  try { tandaEmel_(r.id, (hasil === 'gagal' ? 'GAGAL ' : '') + status + ' ' + masa_()); } catch (x) { console.error(String(x && x.message || x)); }
  return hasil;
}
function tandaEmel_(id, nilai) {
  var sh = tabIbuBapa_(), r = bacaIbuBapa_(sh).filter(function (x) { return x.id === id; })[0], c = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(kemas_).indexOf('EMEL DIHANTAR');
  if (r && c >= 0) sh.getRange(r.baris, c + 1).setValue(nilai);
}
/**
 * Dipanggil oleh web ibu bapa selepas hantaran disimpan, tanpa log masuk. Selamat dipanggil semula:
 * emel hanya pergi ke alamat dalam baris itu, sekali sahaja, dan jawapan tidak mendedahkan apa-apa.
 */
function maklumIbuBapa_(id) {
  if (typeof id !== 'string' || !/^[\w-]{3,60}$/.test(id)) return true;
  var r = berkunci_(function () {
    var x = bacaIbuBapa_(tabIbuBapa_()).filter(function (y) { return y.id === id; })[0];
    if (!x || x.status !== 'MENUNGGU' || x.emelDihantar) return null;
    tandaEmel_(id, 'SEDANG DIHANTAR'); return x;
  });
  if (!r) return true;
  if (emelIbuBapa_(r, 'MENUNGGU') === 'tiada') tandaEmel_(id, 'TIADA EMEL');
  if (sifat_('TELEGRAM_TOKEN') && sifat_('TELEGRAM_CHAT')) try {
    tg_('sendMessage', { chat_id: sifat_('TELEGRAM_CHAT'), text: '👪 Sijil baharu daripada ibu bapa\n' + r.nama + ' (' + r.kelas + ')\n' + r.program + '\n\nSemak di web: Rekod PAJSK › Sijil Ibu Bapa.', reply_markup: { inline_keyboard: [[{ text: '🌐 Buka web', url: WEB }]] } });
  } catch (x) { console.error(String(x && x.message || x)); }
  return true;
}

/* ---------- Telegram: kelulusan dari telefon ---------- */
var WEB = 'https://kokurikulum.sekolahtinta.my/';
var API = 'https://script.google.com/macros/s/AKfycbwv8Y7ss8ZAGtNlOgEUyFb29d4pB9cLPXdtE8Qf3ooFReKFl6lf7KUCZ4CXvzJB8Ww6WQ/exec';
/** Sama seperti dropdown di web: [butang, ayat penuh]. */
var SEBAB = [
  ['Sijil tidak jelas', 'Sijil tidak jelas atau tidak lengkap.'], ['BSKK tiada / tak sepadan', 'Surat BSKK tiada atau tidak sepadan dengan program.'],
  ['Maklumat tidak tepat', 'Maklumat murid, peringkat atau pencapaian tidak tepat.'], ['Tidak menepati syarat', 'Tidak menepati syarat PAJSK.']
];
var HAD_TG = 20;
/** Token tidak pernah masuk ke dalam log: alamat URL yang gagal boleh mengandunginya. */
function tg_(kaedah, isi) {
  var token = sifat_('TELEGRAM_TOKEN'), r;
  try { r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + kaedah, { method: 'post', contentType: 'application/json', payload: JSON.stringify(isi || {}), muteHttpExceptions: true }).getContentText()); }
  catch (x) { throw new Error('Telegram ' + kaedah + ': ' + String(x && x.message || x).split(token).join('***')); }
  if (!r.ok) throw new Error('Telegram ' + kaedah + ': ' + r.description);
  return r.result;
}
function butirRekod_(r) { return r.jawatan || [r.pencapaian, r.peringkat].filter(Boolean).join(', '); }
/** Murid menunggu selepas nombor ini; kembali ke awal jika sudah habis. */
function seterusnya_(tunggu, no) { var r = tunggu.filter(function (x) { return Number(x.no) > no; })[0] || tunggu[0]; return r ? Number(r.no) : 0; }
/** Teks dan butang mengikut keadaan semasa dalam REKOD. mod: '' | 'murid' | 'sebab' | 'markah'. Keputusan sentiasa untuk seorang murid. */
function paparTg_(id, mod, no) {
  var b = bacaRekod_(tabRekod_()).filter(function (r) { return r.id === id; }), a = b[0];
  if (!a) return { text: 'Rekod ini sudah tiada dalam sheet.', reply_markup: { inline_keyboard: [] } };
  var tunggu = b.filter(function (r) { return r.status === 'MENUNGGU'; }), ekstra = a.kategori === EKSTRA, ikon = { MENUNGGU: '⏳', LULUS: '✅', DITOLAK: '❌' };
  if (!mod && b.length === 1 && tunggu.length) { mod = 'murid'; no = Number(a.no); }
  var satu = no ? tunggu.filter(function (r) { return Number(r.no) === no; })[0] : null;
  if (!satu) mod = '';
  var teks = [(tunggu.length ? '📋 Menunggu kelulusan' + (b.length > 1 ? ' (' + tunggu.length + ' daripada ' + b.length + ' murid)' : '') : '✔️ Selesai') + '\n' + (ekstra ? a.kumpulan : a.program), [ekstra ? '' : a.kumpulan, 'oleh ' + a.guru].filter(Boolean).join(' · ')];
  if (a.tarikh) teks.push([a.tarikh.split('-').reverse().join('/'), a.tempat, a.penganjur].join(' · '));
  teks.push('');
  (mod && satu ? [satu] : b.slice(0, HAD_TG)).forEach(function (r) {
    teks.push(ikon[r.status] + ' ' + r.no + '. ' + r.nama + ' (' + r.kelas + ')\n     ' + butirRekod_(r) + (ekstra && r.status !== 'DITOLAK' ? ' · markah ' + (r.skor || 'belum ada') : '') + (r.status === 'MENUNGGU' && r.nota ? '\n     ⚠️ ' + r.nota : '') + (r.sebab ? '\n     Sebab: ' + r.sebab : ''));
  });
  if (!(mod && satu) && b.length > HAD_TG) teks.push('… dan ' + (b.length - HAD_TG) + ' lagi. Buka web untuk senarai penuh.');
  var d = function (t, x) { return { text: t, callback_data: x }; }, n = no || 0, kembali = [d('« Kembali', 'P:' + id + ':' + n)], k = [];
  var buka = function (v) { v.forEach(function (x) { if (x.id) k.push([{ text: '📄 ' + x.jenis + (x.bersama && b.length > 1 ? ' (semua murid)' : ''), url: 'https://drive.google.com/file/d/' + x.id + '/view' }]); }); };
  if (mod === 'sebab') { teks.push('', 'Pilih sebab ditolak:'); k = SEBAB.map(function (s, i) { return [d(s[0], 'S:' + id + ':' + n + ':' + i)]; }).concat([kembali]); }
  else if (mod === 'markah') { teks.push('', 'Pilih markah untuk luluskan:'); [[10, 9, 8, 7, 6], [5, 4, 3, 2, 1]].forEach(function (x) { k.push(x.map(function (m) { return d(String(m), 'M:' + id + ':' + n + ':' + m); })); }); k.push(kembali); }
  else if (mod === 'murid') {
    if (!satu.dokumen.some(function (x) { return !x.bersama; })) teks.push('', 'Tiada dokumen untuk murid ini.');
    buka(satu.dokumen); k.push([d('✅ Lulus', 'L:' + id + ':' + n), d('❌ Tolak', 'T:' + id + ':' + n)]); if (ekstra) k.push([d('Tukar markah', 'K:' + id + ':' + n)]);
    if (b.length > 1) k.push([d('« Senarai', 'B:' + id)].concat(tunggu.length > 1 ? [d('Langkau »', 'P:' + id + ':' + seterusnya_(tunggu, n))] : []));
  }
  else {
    if (tunggu.length) k.push([d('▶️ Semak satu-satu (' + tunggu.length + ')', 'P:' + id + ':' + tunggu[0].no)]);
    buka(a.dokumen.filter(function (x) { return x.bersama; })); k.push([{ text: '🌐 Buka web', url: WEB }]);
  }
  return { text: teks.join('\n').slice(0, 4000), reply_markup: { inline_keyboard: k } };
}
/** Kegagalan Telegram tidak boleh membatalkan rekod yang sudah disimpan. */
function maklumTg_(id) {
  if (!sifat_('TELEGRAM_TOKEN') || !sifat_('TELEGRAM_CHAT')) return;
  try { var p = paparTg_(id, '', 0); p.chat_id = sifat_('TELEGRAM_CHAT'); tg_('sendMessage', p); } catch (x) { console.error(String(x && x.message || x)); }
}
function terimaTg_(u) {
  var m = u.message, q = u.callback_query, chat = sifat_('TELEGRAM_CHAT');
  if (m && m.chat && m.chat.type === 'private') {
    var c = CacheService.getScriptCache(), kod = c.get('tg:kod');
    if (kod && m.text === '/start ' + kod) {
      c.remove('tg:kod'); PropertiesService.getScriptProperties().setProperty('TELEGRAM_CHAT', String(m.chat.id));
      tg_('sendMessage', { chat_id: m.chat.id, text: '✅ Telegram sudah disambungkan ke sistem Kokurikulum. Rekod baru akan dihantar ke sini untuk kelulusan.' });
    } else if (chat && String(m.chat.id) === chat) tg_('sendMessage', { chat_id: chat, text: 'Rekod baru akan muncul di sini. Senarai penuh ada dalam web.', reply_markup: { inline_keyboard: [[{ text: '🌐 Buka web', url: WEB }]] } });
    return;
  }
  // Hanya akaun Telegram yang disambungkan oleh admin boleh membuat keputusan
  if (!q || !q.message || !chat || String(q.from.id) !== chat || String(q.message.chat.id) !== chat) return;
  var p = String(q.data || '').split(':'), id = p[1], no = Number(p[2] || 0), mod = '', nota = '';
  try {
    var menunggu = function () { return bacaRekod_(tabRekod_()).filter(function (r) { return r.id === id && r.status === 'MENUNGGU'; }); };
    var keputusan = null, sasar = function () { return menunggu().filter(function (r) { return Number(r.no) === no; }); };
    // Tiada keputusan untuk semua sekali: setiap butang mesti membawa nombor murid
    if (!no) { if (p[0] !== 'B') nota = 'Semak murid satu-satu.'; }
    else if (p[0] === 'P') mod = 'murid';
    else if (p[0] === 'T') mod = 'sebab';
    else if (p[0] === 'K') mod = 'markah';
    else if (p[0] === 'L') {
      var s = sasar();
      if (s[0] && s[0].kategori === EKSTRA && !s[0].skor) { mod = 'markah'; nota = 'Jawatan ini tiada markah. Pilih markah dahulu.'; }
      else keputusan = s.map(function (r) { return { no: r.no, lulus: true }; });
    }
    else if (p[0] === 'M') keputusan = sasar().map(function (r) { return { no: r.no, lulus: true, skor: Number(p[3]) }; });
    else if (p[0] === 'S' && SEBAB[Number(p[3])]) keputusan = sasar().map(function (r) { return { no: r.no, lulus: false, sebab: SEBAB[Number(p[3])][1] }; });
    if (keputusan) {
      if (!keputusan.length) throw ralat_('Rekod ini sudah diputuskan.');
      var g = cariGuru_(sifat_('ADMIN_EMEL').split(',')[0]);
      if (!g.admin) throw ralat_('Akaun ini bukan admin.');
      var nama = sasar()[0].nama; g.nama += ' (Telegram)'; putus_(g, { id: id, keputusan: keputusan });
      nota = nama + (keputusan[0].lulus ? ' diluluskan.' : ' ditolak.');
      no = seterusnya_(menunggu(), no); mod = no ? 'murid' : '';
    }
  } catch (x) { if (!x.awam) console.error(String(x && x.message || x)); nota = x.awam ? x.message : 'Ada masalah. Cuba sekali lagi.'; mod = ''; }
  try { tg_('answerCallbackQuery', { callback_query_id: q.id, text: nota.slice(0, 190) }); } catch (x) { console.error(x.message); }
  var h = paparTg_(id, mod, no); h.chat_id = chat; h.message_id = q.message.message_id;
  try { tg_('editMessageText', h); } catch (x) { if (!/not modified/.test(x.message)) throw x; }
}
/** Jalankan selepas mengisi TELEGRAM_TOKEN dalam Script properties. Buka pautan dalam log dan tekan Start. */
function pasangTelegram() {
  if (!sifat_('TELEGRAM_TOKEN')) throw new Error('Isi TELEGRAM_TOKEN dalam Script properties dahulu.');
  var p = PropertiesService.getScriptProperties(), bot = tg_('getMe'), kod = Utilities.getUuid().replace(/-/g, '');
  if (!p.getProperty('TELEGRAM_RAHSIA')) p.setProperty('TELEGRAM_RAHSIA', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  tg_('setWebhook', { url: API + '?tg=' + p.getProperty('TELEGRAM_RAHSIA'), allowed_updates: ['message', 'callback_query'], drop_pending_updates: true, max_connections: 1 });
  CacheService.getScriptCache().put('tg:kod', kod, 3600);
  console.log('Buka pautan ini dalam telefon atau komputer (sah 1 jam) dan tekan Start:\nhttps://t.me/' + bot.username + '?start=' + kod);
}
/** Semak sambungan tanpa mendedahkan token atau alamat rahsia. */
/** Koordinator baharu menyambungkan Telegramnya sendiri dari halaman Admin. */
function sambungTelegram_(guru, d, s) {
  buka_(guru, s); if (!sifat_('TELEGRAM_TOKEN') || !sifat_('TELEGRAM_RAHSIA')) throw ralat_('Bot Telegram belum dipasang.');
  var kod = Utilities.getUuid().replace(/-/g, ''), bot = tg_('getMe'); CacheService.getScriptCache().put('tg:kod', kod, 3600);
  return { pautan: 'https://t.me/' + bot.username + '?start=' + kod };
}
function semakTelegram() {
  var w = tg_('getWebhookInfo');
  console.log('Webhook: ' + (w.url ? 'ada' : 'tiada') + '\nTertunggak: ' + w.pending_update_count + '\nRalat terakhir: ' + (w.last_error_message || 'tiada') + '\nAkaun admin: ' + (sifat_('TELEGRAM_CHAT') ? 'disambung' : 'belum'));
}

/* ---------- emel peringatan kepada guru ---------- */
var HARI_PERINGATAN = [0, 2], JAM_PERINGATAN = 7;
var NAMA_HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
var NAMA_BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
function tambahHari_(iso, n) { return new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
function tarikhPenuh_(iso) { var d = new Date(iso + 'T00:00:00Z'); return NAMA_HARI[d.getUTCDay()] + ', ' + d.getUTCDate() + ' ' + NAMA_BULAN[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
function html_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/** Satu entri bagi setiap guru yang ada perjumpaan hari ini atau 2 hari lagi: [{nama, emel, acara}]. */
function senaraiPeringatan_(hari) {
  var takwim = bacaTakwim_(), lagi = {}, ikut = {}, urutan = [], guru = null;
  HARI_PERINGATAN.forEach(function (n) { lagi[tambahHari_(hari, n)] = n; });
  Object.keys(RASMI).forEach(function (kat) {
    if (!takwim.some(function (t) { return t.kategori === kat && lagi[t.tarikh] !== undefined; })) return;
    guru = guru || senaraiGuru_();
    var tab = tabKumpulan_(SpreadsheetApp.openById(RASMI[kat])).map(function (s) { return s.getName(); });
    guru.forEach(function (g) {
      // Admin hanya diingatkan tentang kumpulannya sendiri, bukan semua kumpulan
      padan_(g.unit[kat], tab).forEach(function (nama) {
        jadual_(takwim, kat, nama).forEach(function (j) {
          if (lagi[j.tarikh] === undefined) return;
          var rumah = j.jenis === 'R', a = { lagi: lagi[j.tarikh], tarikh: j.tarikh, minggu: j.minggu, rumah: rumah, nama: rumah ? 'Rumah sukan: ' + j.aktiviti : nama, tempat: j.tempat };
          if (rumah) {
            var t = takwim.filter(function (x) { return x.jenis === 'R' && x.minggu === j.minggu && x.tarikh === j.tarikh && x.tempat; });
            if (t.some(function (x) { return x.tempat !== t[0].tempat; })) a.tempat = t.map(function (x) { return x.rumah + ': ' + x.tempat; }).join(', ');
          }
          if (!ikut[g.emel]) { ikut[g.emel] = { nama: g.nama, emel: g.emel, acara: [] }; urutan.push(g.emel); }
          var sedia = ikut[g.emel].acara;
          if (!sedia.some(function (x) { return x.tarikh === a.tarikh && x.nama === a.nama; })) sedia.push(a);
        });
      });
    });
  });
  return urutan.map(function (e) { ikut[e].acara.sort(function (a, b) { return a.lagi - b.lagi; }); return ikut[e]; });
}
function emelPeringatan_(g) {
  var bila = function (a) { return a.lagi === 0 ? 'Hari ini' : a.lagi + ' hari lagi'; }, satu = g.acara[0];
  var tanda = g.acara.some(function (a) { return !a.rumah; }), ketua = g.acara.some(function (a) { return a.rumah; });
  var nota = [tanda ? 'Sila tanda kehadiran murid dalam sistem selepas perjumpaan.' : '', ketua ? 'Kehadiran rumah sukan ditanda oleh ketua rumah sukan.' : ''].filter(Boolean);
  var kaki = 'Emel ini dihantar secara automatik berdasarkan takwim kokurikulum.';
  return {
    to: g.emel, name: 'Kokurikulum Sekolah Tinta',
    subject: 'Peringatan kokurikulum: ' + bila(satu) + ', ' + tarikhPenuh_(satu.tarikh),
    body: ['Assalamualaikum dan salam sejahtera ' + g.nama + ',', '', 'Peringatan aktiviti kokurikulum:', ''].concat(g.acara.map(function (a) {
      return bila(a) + ' - ' + tarikhPenuh_(a.tarikh) + '\n' + a.nama + ' (Minggu ' + a.minggu + ')\nTempat: ' + (a.tempat || 'Belum ditetapkan') + '\n';
    }), nota, ['', 'Buka sistem: ' + WEB, '', kaki]).join('\n'),
    htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#0f172a;max-width:560px"><p>Assalamualaikum dan salam sejahtera <b>' + html_(g.nama) + '</b>,</p><p>Peringatan aktiviti kokurikulum:</p>' + g.acara.map(function (a) {
      return '<div style="border:1px solid #cbd5e1;border-radius:12px;padding:14px 16px;margin:0 0 12px"><div style="color:#1d4ed8;font-weight:bold">' + bila(a) + ' · ' + tarikhPenuh_(a.tarikh) + '</div><div style="font-size:18px;font-weight:bold">' + html_(a.nama) + '</div><div>Minggu ' + a.minggu + '</div><div>Tempat: ' + html_(a.tempat || 'Belum ditetapkan') + '</div></div>';
    }).join('') + nota.map(function (n) { return '<p>' + n + '</p>'; }).join('') + '<p><a href="' + WEB + '" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:bold;padding:10px 18px;border-radius:10px">Buka sistem Kokurikulum</a></p><p style="color:#64748b;font-size:12px">' + kaki + '</p></div>'
  };
}
function tabEmel_() {
  var id = sifat_('DATABASE'); if (!id) throw new Error('Jalankan pasang() dahulu.');
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName('EMEL');
  if (!sh) { sh = ss.insertSheet('EMEL'); sh.setFrozenRows(1); }
  if (sh.getRange(1, 6).getDisplayValues()[0][0] !== 'TELEFON') sh.getRange(1, 1, 1, 6).setValues([['HARI', 'EMEL', 'STATUS', 'MASA', 'BUTIRAN', 'TELEFON']]).setFontWeight('bold');
  return sh;
}
/** Keadaan notifikasi telefon setiap guru selepas penghantaran: DIHANTAR | GAGAL | (tiada = belum pasang). */
function telefon_(hari) { var o = {}; bacaLanggan_(tabLanggan_()).forEach(function (x) { if (o[x.emel] !== 'DIHANTAR') o[x.emel] = x.hantar === hari ? 'DIHANTAR' : 'GAGAL'; }); return o; }
/** Keputusan terkini setiap guru pada satu hari penghantaran. */
function hasilPeringatan_(hari) {
  var sh = tabEmel_(), nama = {}, ikut = {}; senaraiGuru_().forEach(function (g) { nama[g.emel] = g.nama; });
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 6).getDisplayValues().forEach(function (r) { if (r[0] === hari) ikut[r[1]] = { nama: nama[r[1]] || r[1], emel: r[1], status: r[2], masa: r[3], butir: r[4], telefon: r[5] }; });
  return Object.keys(ikut).map(function (e) { return ikut[e]; });
}
function laporPeringatan_(hari) {
  var v = hasilPeringatan_(hari), g = v.filter(function (x) { return x.status !== 'DIHANTAR'; }), t = v.filter(function (x) { return x.telefon === 'DIHANTAR'; }), n = v.filter(function (x) { return x.telefon !== 'DIHANTAR'; }), o = koordinator_(), senarai = function (y) { return html_(y.map(function (x) { return x.nama; }).join(', ')); };
  surat_(o, 'Laporan peringatan kokurikulum: ' + tarikhPenuh_(hari), '<p>Peringatan kokurikulum hari ini sudah dihantar kepada cikgu.</p><ul><li><b>' + (v.length - g.length) + ' daripada ' + v.length + '</b> emel berjaya dihantar</li><li><b>' + t.length + ' daripada ' + v.length + '</b> telefon menerima notifikasi</li></ul>' +
    (g.length ? '<p><b>Emel gagal:</b> ' + senarai(g) + '. Semak ejaan emel dalam senarai guru, kemudian tekan Hantar semula di Admin › Peringatan.</p>' : '') + (n.length ? '<p><b>Belum menerima notifikasi telefon:</b> ' + senarai(n) + '.</p>' : '') + '<p>Emel ini dihantar kepada anda sebagai Koordinator Koko.</p>');
}
function peringatan_(guru, d) {
  adminSahaja_(guru);
  var sh = tabEmel_(), hari = {}, kini = hariIni_(), depan = [];
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function (r) { if (/^\d{4}-\d\d-\d\d$/.test(r[0])) hari[r[0]] = true; });
  bacaTakwim_().forEach(function (t) { HARI_PERINGATAN.forEach(function (n) { var x = tambahHari_(t.tarikh, -n); if (x > kini && depan.indexOf(x) < 0) depan.push(x); }); });
  var senarai = Object.keys(hari).sort().reverse().slice(0, 12), pilih = senarai.indexOf(d.hari) >= 0 ? d.hari : senarai[0] || '';
  return { hari: senarai, pilih: pilih, kini: kini, hasil: pilih ? hasilPeringatan_(pilih) : [], depan: depan.sort()[0] || '', hidup: ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'hantarPeringatan'; }) };
}
/** Hanya peringatan hari ini, dan hanya kepada yang gagal. */
function ulangPeringatan_(guru, d, s) {
  buka_(guru, s); var kini = hariIni_();
  if (!hasilPeringatan_(kini).some(function (x) { return x.status !== 'DIHANTAR'; })) throw ralat_('Tiada emel gagal untuk hari ini.');
  try { hantarPeringatan(); } catch (x) { console.error(String(x && x.message || x)); }
  return peringatan_(guru, { hari: kini });
}
/** Dijalankan automatik setiap pagi. Selamat dijalankan semula: guru yang sudah menerima emel hari ini dilangkau. */
function hantarPeringatan() {
  var kunci = LockService.getUserLock();
  if (!kunci.tryLock(1000)) { console.log('Peringatan sedang dihantar.'); return; }
  try {
    var hari = hariIni_(), senarai = senaraiPeringatan_(hari), sudah = {}, kira = 0, gagal = 0;
    if (!senarai.length) { console.log('Tiada aktiviti untuk diingatkan.'); return; }
    // Notifikasi telefon dahulu. Jika bermasalah, emel tetap dihantar.
    var ikut = {}, push = { berjaya: 0, gagal: 0 };
    senarai.forEach(function (g) { ikut[g.emel] = notisPeringatan_(g); });
    try { push = kirimPush_(ikut, hari); } catch (x) { push.gagal = 1; console.error(x && x.stack || x); }
    var sh = tabEmel_(), akhir = sh.getLastRow(), tel = telefon_(hari);
    if (akhir > 1) sh.getRange(2, 1, akhir - 1, 6).getDisplayValues().forEach(function (r, i) { if (r[0] !== hari) return; if (r[2] === 'DIHANTAR') sudah[r[1]] = true; if (r[5] !== (tel[r[1]] || 'TIADA')) sh.getRange(i + 2, 6).setValue(tel[r[1]] || 'TIADA'); });
    senarai.forEach(function (g) {
      if (sudah[g.emel]) return;
      var status = 'DIHANTAR', butir = g.acara.map(function (a) { return a.tarikh + ' ' + a.nama; }).join('; ');
      try {
        if (MailApp.getRemainingDailyQuota() < 1) throw new Error('Had emel harian Google sudah habis.');
        MailApp.sendEmail(emelPeringatan_(g)); kira++;
      } catch (x) { status = 'GAGAL'; butir = String(x && x.message || x); gagal++; }
      akhir++;
      if (akhir > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
      sh.getRange(akhir, 1, 1, 6).setNumberFormat('@').setValues([[hari, g.emel, status, masa_(), butir, tel[g.emel] || 'TIADA']]);
      SpreadsheetApp.flush();
    });
    // Laporan kepada Koordinator Koko yang sedang bertugas
    if (kira + gagal) try { laporPeringatan_(hari); } catch (x) { console.error('Laporan peringatan: ' + String(x && x.message || x)); }
    console.log('Emel dihantar: ' + kira + ', gagal: ' + gagal + '. Notifikasi telefon: ' + push.berjaya + ', gagal: ' + push.gagal);
  } finally { kunci.releaseLock(); }
  // Ralat di sini membuat Google memaklumkan pemilik skrip
  if (gagal || push.gagal) throw new Error(gagal + ' emel peringatan gagal, ' + push.gagal + ' notifikasi telefon gagal. Lihat tab EMEL dalam DATABASE, kemudian jalankan hantarPeringatan() semula.');
}
/** Hantar SATU contoh (emel dan notifikasi) kepada admin sahaja, guna aktiviti terdekat dalam takwim. Guru tidak menerima apa-apa. */
function cubaPeringatan() {
  var hari = hariIni_(), t = bacaTakwim_().map(function (x) { return x.tarikh; }).filter(function (x) { return x >= hari; }).sort(), senarai = [];
  for (var i = 0; i < t.length && !senarai.length; i++) if (t[i] !== t[i - 1]) { hari = t[i]; senarai = senaraiPeringatan_(hari); }
  if (!senarai.length) throw new Error('Tiada aktiviti akan datang yang sepadan dengan senarai guru.');
  var o = emelPeringatan_(senarai[0]); o.to = sifat_('ADMIN_EMEL').split(',')[0].trim(); o.subject = '[CONTOH] ' + o.subject;
  if (!o.to) throw new Error('Isi ADMIN_EMEL dalam Script properties dahulu.');
  MailApp.sendEmail(o);
  var ikut = {}; ikut[o.to.toLowerCase()] = notisPeringatan_(senarai[0]).map(function (n) { n.tajuk = '[CONTOH] ' + n.tajuk; return n; });
  var push = kirimPush_(ikut, '');
  console.log('Contoh dihantar kepada admin sahaja. Pada ' + hari + ', ' + senarai.length + ' guru akan menerima emel. Telefon admin yang menerima notifikasi: ' + push.berjaya + '. Baki had emel hari ini: ' + MailApp.getRemainingDailyQuota());
}
/** Hidupkan peringatan harian. Selamat dijalankan semula. */
function pasangPeringatan() {
  tabEmel_(); tabLanggan_(); sediaKunci_(); buangPicu_();
  ScriptApp.newTrigger('hantarPeringatan').timeBased().everyDays(1).atHour(JAM_PERINGATAN).inTimezone(ZON).create();
  console.log('Peringatan HIDUP: setiap hari antara 7 dan 8 pagi.');
}
function hentiPeringatan() { buangPicu_(); console.log('Peringatan DIMATIKAN.'); }
function buangPicu_() { ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'hantarPeringatan') ScriptApp.deleteTrigger(t); }); }

/* ---------- notifikasi telefon (Web Push, kaedah sama seperti Hari Sukan) ---------- */
/*
 * Guru membenarkan notifikasi selepas log masuk. Telefon berbunyi walaupun web sudah ditutup.
 * Push dihantar tanpa kandungan; service worker (sw.js) bertanya mesejnya melalui aksi "notis".
 * Kunci VAPID dijana sekali oleh pasangPeringatan() dan disimpan dalam Script properties sahaja.
 */
// Nombor besar ditulis dengan BigInt(...): editor Apps Script belum menerima tulisan nombor berakhiran "n".
const B0_ = BigInt(0), B1_ = BigInt(1), B2_ = BigInt(2), B3_ = BigInt(3), B8_ = BigInt(8), B255_ = BigInt(255);
const EC = {
  p: BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
  n: BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
  G: [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
      BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')]
};

// ---------- bait & pengekodan ----------
function u8_(b) { return Array.prototype.map.call(b, x => x & 255); }
function s8_(b) { return b.map(x => (x & 255) > 127 ? (x & 255) - 256 : (x & 255)); }
function baitTeks_(s) { return u8_(Utilities.newBlob(String(s)).getBytes()); }
function b64u_(b) { return Utilities.base64EncodeWebSafe(s8_(b)).replace(/=+$/, ''); }
function b64uDec_(s) { s = String(s); while (s.length % 4) s += '='; return u8_(Utilities.base64DecodeWebSafe(s)); }
function sha256_(b) { return u8_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s8_(b))); }
function hmac_(kunci, mesej) { return u8_(Utilities.computeHmacSha256Signature(s8_(mesej), s8_(kunci))); }
function bigDari_(b) { let x = B0_; b.forEach(v => { x = (x << B8_) + BigInt(v); }); return x; }
function baitDari_(x, n) { const o = []; for (let i = 0; i < n; i++) { o.unshift(Number(x & B255_)); x >>= B8_; } return o; }

// ---------- lengkung P-256 (ECDSA ES256) ----------
function modp_(a, m) { const r = a % m; return r < B0_ ? r + m : r; }
function songsang_(a, m) {
  let [r0, r1] = [modp_(a, m), m], [s0, s1] = [B1_, B0_];
  while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; }
  return modp_(s0, m);
}
function tambahTitik_(P, Q) {
  if (!P) return Q; if (!Q) return P;
  const p = EC.p;
  let l;
  if (P[0] === Q[0]) {
    if (modp_(P[1] + Q[1], p) === B0_) return null;
    l = modp_(B3_ * P[0] * P[0] - B3_, p) * songsang_(B2_ * P[1], p) % p;
  } else {
    l = modp_(Q[1] - P[1], p) * songsang_(Q[0] - P[0], p) % p;
  }
  const x = modp_(l * l - P[0] - Q[0], p);
  return [x, modp_(l * (P[0] - x) - P[1], p)];
}
function darabTitik_(k, P) {
  let R = null, A = P;
  while (k > B0_) { if (k & B1_) R = tambahTitik_(R, A); A = tambahTitik_(A, A); k >>= B1_; }
  return R;
}
/** k berketentuan (RFC 6979, HMAC-SHA256): tiada pergantungan pada nombor rawak. */
function kRfc6979_(d, h) {
  const n = EC.n, x = baitDari_(d, 32), hb = baitDari_(bigDari_(h) % n, 32);
  let V = new Array(32).fill(1), K = new Array(32).fill(0);
  K = hmac_(K, V.concat([0], x, hb)); V = hmac_(K, V);
  K = hmac_(K, V.concat([1], x, hb)); V = hmac_(K, V);
  for (;;) {
    V = hmac_(K, V);
    const k = bigDari_(V);
    if (k > B0_ && k < n) return k;
    K = hmac_(K, V.concat([0])); V = hmac_(K, V);
  }
}
function es256_(mesej, d) {
  const n = EC.n, h = sha256_(mesej), z = bigDari_(h) % n;
  for (;;) {
    const k = kRfc6979_(d, h);
    const r = darabTitik_(k, EC.G)[0] % n;
    const s = songsang_(k, n) * (z + r * d) % n;
    if (r && s) return baitDari_(r, 32).concat(baitDari_(s, 32));
  }
}

/** Jana kunci sekali sahaja. Menukar kunci akan memutuskan semua telefon yang sudah melanggan. */
function sediaKunci_() {
  if (sifat_('VAPID_PRIVATE') && sifat_('VAPID_PUBLIC')) return;
  const benih = sha256_(baitTeks_([Utilities.getUuid(), Utilities.getUuid(), Utilities.getUuid(), Date.now(), Math.random()].join('|')));
  const d = bigDari_(benih) % (EC.n - B1_) + B1_, Q = darabTitik_(d, EC.G), p = PropertiesService.getScriptProperties();
  p.setProperty('VAPID_PRIVATE', b64u_(baitDari_(d, 32)));
  p.setProperty('VAPID_PUBLIC', b64u_([4].concat(baitDari_(Q[0], 32), baitDari_(Q[1], 32))));
}
function jwtVapid_(aud) {
  const cache = CacheService.getScriptCache(), kunci = 'vapid:' + aud, c = cache.get(kunci);
  if (c) return c;
  const isi = b64u_(baitTeks_(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64u_(baitTeks_(JSON.stringify({ aud: aud, exp: Math.floor(Date.now() / 1000) + 4 * 3600, sub: WEB })));
  const jwt = isi + '.' + b64u_(es256_(baitTeks_(isi), bigDari_(b64uDec_(sifat_('VAPID_PRIVATE')))));
  cache.put(kunci, jwt, 7200);
  return jwt;
}
// TTL 12 jam: telefon yang tertutup pada waktu pagi tetap menerima bila dihidupkan
function mintaPush_(ep) {
  return { url: ep, method: 'post', payload: '', muteHttpExceptions: true, headers: { TTL: '43200', Urgency: 'high', Authorization: 'vapid t=' + jwtVapid_(ep.match(/^https:\/\/[^/]+/)[0]) + ', k=' + sifat_('VAPID_PUBLIC') } };
}

/** Satu baris satu telefon atau komputer. HANTAR = hari peringatan terakhir, supaya tidak berganda. */
function tabLanggan_() {
  var id = sifat_('DATABASE'); if (!id) throw new Error('Jalankan pasang() dahulu.');
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName('LANGGANAN');
  if (!sh) { sh = ss.insertSheet('LANGGANAN'); sh.getRange(1, 1, 1, 6).setValues([['ID', 'EMEL', 'ENDPOINT', 'DIDAFTAR', 'HANTAR', 'NOTIS']]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function bacaLanggan_(sh) {
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 6).getDisplayValues().map(function (r, i) { return { baris: i + 2, id: r[0], emel: r[1], endpoint: r[2], hantar: r[4], notis: r[5] }; }).filter(function (x) { return x.id; });
}
function idLanggan_(ep) { return b64u_(sha256_(baitTeks_(ep))).slice(0, 22); }
/** Hanya pelayan push pelayar yang dikenali (Chrome, Safari, Firefox, Edge). */
var HOS_PUSH = /^https:\/\/(fcm\.googleapis\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]*push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)\/[^\s"<>]{10,900}$/;
function endpoint_(x) { if (typeof x !== 'string' || !HOS_PUSH.test(x)) throw ralat_('Pelayar ini tidak menyokong notifikasi. Guna Chrome atau Safari.'); return x; }

function langgan_(guru, d) {
  if (!sifat_('VAPID_PUBLIC')) throw ralat_('Notifikasi belum disediakan oleh admin.');
  var ep = endpoint_(d.endpoint), id = idLanggan_(ep);
  return berkunci_(function () {
    var sh = tabLanggan_(), ada = bacaLanggan_(sh).filter(function (x) { return x.id === id; })[0];
    if (ada && ada.emel === guru.emel) return true;
    var baris = ada ? ada.baris : sh.getLastRow() + 1;
    if (baris > 2000) throw ralat_('Had telefon sudah dicapai. Hubungi admin.');
    if (baris > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
    sh.getRange(baris, 1, 1, 6).setNumberFormat('@').setValues([[id, guru.emel, ep, masa_(), '', '']]);
    return true;
  });
}
function hentiLanggan_(guru, d) {
  var id = idLanggan_(endpoint_(d.endpoint));
  return berkunci_(function () {
    var sh = tabLanggan_();
    bacaLanggan_(sh).forEach(function (x) { if (x.id === id && x.emel === guru.emel) sh.deleteRow(x.baris); });
    return true;
  });
}
/** Service worker bertanya mesejnya. Alamat endpoint ialah rahsia telefon itu sendiri. */
function notis_(ep) {
  if (typeof ep !== 'string' || !HOS_PUSH.test(ep) || !sifat_('DATABASE')) return [];
  var id = idLanggan_(ep), x = bacaLanggan_(tabLanggan_()).filter(function (r) { return r.id === id; })[0];
  try { return x && x.notis ? JSON.parse(x.notis) : []; } catch (e) { return []; }
}
function ujiNotis_(guru, d) {
  var id = idLanggan_(endpoint_(d.endpoint)), c = CacheService.getScriptCache(), k = 'uji:' + guru.emel, n = Number(c.get(k) || 0);
  if (n >= 5) throw ralat_('Terlalu banyak ujian. Cuba lagi selepas 10 minit.');
  c.put(k, String(n + 1), 600);
  var ikut = {}; ikut[guru.emel] = [{ tajuk: 'Ujian notifikasi Kokurikulum', isi: 'Notifikasi sudah sedia. Anda akan diingatkan 2 hari sebelum aktiviti dan pada hari itu.', tag: 'uji' }];
  var h = kirimPush_(ikut, '', id);
  if (h.tamat) throw ralat_('Langganan telefon ini sudah tamat. Matikan notifikasi, kemudian pasang semula.');
  if (!h.berjaya) throw ralat_('Notifikasi ujian gagal dihantar. Cuba lagi sebentar.');
  return true;
}
/** ikut = {emel: [notis]}. hari kosong = ujian atau contoh (tidak direkod). id = satu telefon sahaja. */
function kirimPush_(ikut, hari, id) {
  var h = { berjaya: 0, gagal: 0, tamat: 0 }, kod = {};
  if (!sifat_('VAPID_PRIVATE') || !sifat_('VAPID_PUBLIC')) return h;
  // Mesej ditulis dahulu supaya sudah sedia bila telefon bertanya
  var sasar = berkunci_(function () {
    var sh = tabLanggan_();
    return bacaLanggan_(sh).filter(function (x) {
      if (!Object.prototype.hasOwnProperty.call(ikut, x.emel) || id && x.id !== id || hari && x.hantar === hari) return false;
      sh.getRange(x.baris, 6).setValue(JSON.stringify(ikut[x.emel])); return true;
    });
  });
  for (var i = 0; i < sasar.length; i += 50) {
    var bahagian = sasar.slice(i, i + 50);
    try { UrlFetchApp.fetchAll(bahagian.map(function (x) { return mintaPush_(x.endpoint); })).forEach(function (r, j) { kod[bahagian[j].id] = r.getResponseCode(); }); }
    catch (e) { console.error('Push: ' + String(e && e.message || e).slice(0, 200)); }
  }
  if (!sasar.length) return h;
  berkunci_(function () {
    var sh = tabLanggan_();
    bacaLanggan_(sh).reverse().forEach(function (x) {
      var c = kod[x.id];
      if (c === 404 || c === 410) sh.deleteRow(x.baris);
      else if (c >= 200 && c < 300 && hari) sh.getRange(x.baris, 5).setValue(hari);
    });
  });
  sasar.forEach(function (x) { var c = kod[x.id]; if (c >= 200 && c < 300) h.berjaya++; else if (c === 404 || c === 410) h.tamat++; else { h.gagal++; if (c) console.error('Push ditolak: ' + c); } });
  return h;
}
function notisPeringatan_(g) {
  return g.acara.slice(0, 5).map(function (a) {
    return { tajuk: (a.lagi === 0 ? 'Hari ini' : a.lagi + ' hari lagi') + ': ' + a.nama, isi: tarikhPenuh_(a.tarikh) + '\nTempat: ' + (a.tempat || 'Belum ditetapkan') + ' · Minggu ' + a.minggu, tag: a.tarikh + a.nama };
  });
}

/* ---------- data rasmi guru ---------- */
/*
 * Keluar masuk guru diubah dalam DATA RASMI GURU 2027 sahaja. tiapMasa_() membandingkannya dengan LIST GURU koko dan memaklumkan koordinator.
 * Tiada perubahan berlaku sendiri: data rasmi datang daripada borang, dan murid juga ada emel sekolah. Koordinator menekan Terima di Admin > Guru.
 * Lajur No. IC tidak pernah dibaca: setiap lajur diambil satu-satu.
 */
var GURU_RASMI_ID = '1JF4x13jkqMTuII8h_BhJIpKGwPJwGWHjMh1xn-yHkJ4', GURU_RASMI_TAB = 'DATA RASMI GURU 2027';
function lajurGuru_(sh, kepala) {
  var h = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(kemas_), n = sh.getLastRow() - 1, v = {}, pos = {};
  Object.keys(kepala).forEach(function (k) { var c = h.indexOf(kepala[k]); pos[k] = c + 1; v[k] = c < 0 || n < 1 ? [] : sh.getRange(2, c + 1, n, 1).getDisplayValues().map(function (r) { return r[0].trim(); }); });
  var hasil = []; for (var i = 0; i < n; i++) { var o = { baris: i + 2 }; Object.keys(kepala).forEach(function (k) { o[k] = v[k][i] || ''; }); hasil.push(o); }
  return { pos: pos, baris: hasil };
}
function emelSekolah_(e) { return /^[^@\s]+@[^@\s]+$/.test(e) && e.split('@')[1] === DOMAIN; }
function idGuru_(x) { var k = kemas_(x).replace(/[^A-Z0-9]/g, ''); return k === 'TIADA' ? '' : k; }
/** "TC SYAFIQAH" = "Tc Syafiqah" = "SYAFIQAH" */
function samaOrang_(a, b) { return !!(a.emel && a.emel === b.emel || idGuru_(a.id) && idGuru_(a.id) === idGuru_(b.id) || a.penuh && kunciNama_(a.penuh) === kunciNama_(b.penuh)); }
function tabKecuali_() { return tabDb_('BERKECUALI', ['NAMA', 'EMEL', 'ID', 'MASA', 'OLEH']); }
/** Cikgu yang tidak terlibat dengan koko: tidak dikira, tidak diingatkan dan tidak boleh log masuk sebagai guru koko. */
function kecuali_() {
  if (!sifat_('DATABASE')) return []; var sh = tabKecuali_();
  return sh.getLastRow() < 2 ? [] : sh.getRange(2, 1, sh.getLastRow() - 1, 3).getDisplayValues().map(function (r, i) { return { baris: i + 2, penuh: kemas_(r[0]), emel: r[1].trim().toLowerCase(), id: r[2].trim() }; }).filter(function (x) { return x.penuh; });
}
function panggilan_(x) { return kemas_(x).replace(/^(TC|TEACHER|SIR|USTAZAH|USTAZ|USTZH|UST|US|U|CIKGU)\.? /, '').replace(/[^A-Z0-9]/g, ''); }
function bacaRasmi_() {
  var sh = SpreadsheetApp.openById(GURU_RASMI_ID).getSheetByName(GURU_RASMI_TAB); if (!sh) throw ralat_('Tab ' + GURU_RASMI_TAB + ' tiada dalam data rasmi guru.');
  var t = lajurGuru_(sh, { penuh: 'NAMA PENUH', emel: 'EMAIL SEKOLAH', id: 'ID SEKOLAH', tc: 'NAMA TC' });
  if (!t.pos.penuh || !t.pos.emel) throw ralat_('Data rasmi guru mesti ada lajur Nama penuh dan Email sekolah.');
  var ikut = {}, susun = [];
  // Borang yang diisi dua kali: jawapan terakhir digunakan
  t.baris.forEach(function (x) { if (!x.penuh) return; x.emel = x.emel.toLowerCase(); x.id = idGuru_(x.id); x.penuh = kemas_(x.penuh); var k = x.emel || x.id || x.penuh; if (!ikut[k]) susun.push(k); ikut[k] = x; });
  return susun.map(function (k) { return ikut[k]; });
}
function bacaKokoGuru_() {
  var sh = SpreadsheetApp.openById(GURU_ID).getSheets()[0], kepala = { id: 'ID GURU', penuh: 'NAMA PENUH GURU', nama: 'NAMA GURU', emel: 'EMEL', hrt: 'KELAS HRT', jawatan: 'JAWATAN / PERANAN' };
  Object.keys(LAJUR_GURU).forEach(function (k) { kepala[k] = LAJUR_GURU[k]; });
  var t = lajurGuru_(sh, kepala); t.sh = sh; t.baris = t.baris.filter(function (x) { return x.nama || x.penuh || x.emel; }); t.baris.forEach(function (x) { x.emel = x.emel.toLowerCase(); }); return t;
}
function unitGuru_(x) { var o = {}; Object.keys(LAJUR_GURU).forEach(function (k) { o[k] = x[k]; }); return o; }
/** {baharu, keluar, kemas, kurang, kosong}. Setiap perkara ada kunci yang dikira semula semasa diterima. */
function bezaGuru_() {
  var r = bacaRasmi_(), t = bacaKokoGuru_(), guna = {}, luar = kecuali_(), lepas = function (x) { return luar.some(function (k) { return samaOrang_(k, x); }); }, o = { baharu: [], keluar: [], kemas: [], kurang: [], kosong: [], rasmi: r.length, koko: t.baris.length };
  if (r.length < 15) throw ralat_('Data rasmi guru hanya ada ' + r.length + ' nama. Semak fail itu dahulu.');
  var satu = function (v) { return v.length === 1 ? v[0] : null; };
  var bebas = function (f) { return r.filter(function (y, n) { return !guna[n] && f(y); }); };
  var cari = [
    function (x) { return x.emel && satu(bebas(function (y) { return y.emel === x.emel; })); },
    function (x) { return idGuru_(x.id) && satu(bebas(function (y) { return y.id === idGuru_(x.id); })); },
    function (x) { return x.penuh && satu(bebas(function (y) { return kunciNama_(y.penuh) === kunciNama_(x.penuh); })); },
    function (x) { return !x.emel && !idGuru_(x.id) && satu(bebas(function (y) { return panggilan_(y.tc || y.penuh) === panggilan_(x.nama); })); }
  ], padan = {};
  cari.forEach(function (f) { t.baris.forEach(function (x) { if (padan[x.baris]) return; var y = f(x); if (y) { padan[x.baris] = y; guna[r.indexOf(y)] = true; } }); });
  t.baris.forEach(function (x) {
    var y = padan[x.baris], ada = Object.keys(LAJUR_GURU).some(function (k) { return x[k]; });
    if (lepas(x) || y && lepas(y)) return;
    if (!y) { o.keluar.push({ kunci: 'K' + kunciNama_(x.penuh || x.nama) + x.emel, nama: x.nama, penuh: x.penuh, emel: x.emel, hrt: x.hrt, unit: unitGuru_(x), baris: x.baris, jawatan: adakahAdmin_(x.emel) }); return; }
    var ubah = {}; if (emelSekolah_(y.emel) && y.emel !== x.emel) ubah.emel = y.emel; if (y.id && !idGuru_(x.id)) ubah.id = y.id; if (!x.penuh && y.penuh.split(' ').length > 2) ubah.penuh = y.penuh;
    if (Object.keys(ubah).length) o.kemas.push({ kunci: 'U' + x.baris + JSON.stringify(ubah), nama: x.nama, ubah: ubah, lama: { emel: x.emel, id: x.id, penuh: x.penuh }, baris: x.baris });
    else if (!emelSekolah_(x.emel)) o.kurang.push(x.nama);
    if (!ada && x.emel && !adakahAdmin_(x.emel)) o.kosong.push({ kunci: 'E' + x.emel, nama: x.nama, penuh: x.penuh, emel: x.emel, hrt: x.hrt, baris: x.baris });
  });
  o.kecuali = luar.map(function (x) { return { nama: x.penuh }; });
  r.forEach(function (y, n) { if (guna[n] || lepas(y)) return; if (emelSekolah_(y.emel)) o.baharu.push({ kunci: 'B' + y.emel, penuh: y.penuh, tc: kemas_(y.tc), emel: y.emel, id: y.id }); else o.kurang.push(y.penuh); });
  // Data rasmi yang tersilap padam tidak boleh kelihatan seperti ramai guru berhenti
  o.ramai = o.keluar.length > Math.max(5, t.baris.length * 0.3);
  return { o: o, t: t };
}
function guruRasmi_(guru, d, s) {
  buka_(guru, s); var o = bezaGuru_().o, kumpulan = {}, kelas = [];
  Object.keys(RASMI).forEach(function (k) { kumpulan[k] = tabKumpulan_(SpreadsheetApp.openById(RASMI[k])).map(function (x) { return x.getName(); }); });
  induk_().forEach(function (m) { if (kelas.indexOf(m.kelas) < 0) kelas.push(m.kelas); });
  ['keluar', 'kemas', 'kosong'].forEach(function (k) { o[k].forEach(function (x) { delete x.baris; }); }); o.kumpulan = kumpulan; o.kelas = kelas.sort(); o.link = 'https://docs.google.com/spreadsheets/d/' + GURU_RASMI_ID + '/edit';
  return o;
}
/** {jenis, kunci} = berkecuali; {nama} = masukkan semula. */
function kecualiGuru_(guru, d, s) {
  buka_(guru, s);
  berkunci_(function () {
    var sh = tabKecuali_();
    if (d.nama) { var ada = kecuali_().filter(function (x) { return x.penuh === kemas_(d.nama); })[0]; if (!ada) throw ralat_('Senarai sudah berubah. Muat semula halaman.', 'BERUBAH'); sh.deleteRow(ada.baris); return; }
    var x = ['baharu', 'kosong', 'keluar'].indexOf(d.jenis) < 0 ? null : bezaGuru_().o[d.jenis].filter(function (y) { return y.kunci === d.kunci; })[0];
    if (!x) throw ralat_('Senarai sudah berubah. Muat semula halaman.', 'BERUBAH');
    if (x.jawatan || adakahAdmin_(x.emel)) throw ralat_(x.nama + ' ialah Koordinator Koko.');
    var n = sh.getLastRow() + 1; if (n > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 50);
    sh.getRange(n, 1, 1, 5).setNumberFormat('@').setValues([[x.penuh || x.nama, x.emel || '', x.id || '', masa_(), guru.nama]]);
  });
  CacheService.getScriptCache().remove('guru4'); lupaMurid_(); return true;
}
/** d = {jenis: baharu|kemas|keluar|kosong, kunci, unit?, hrt?} */
function terimaGuru_(guru, d, s) {
  buka_(guru, s); if (['baharu', 'kemas', 'keluar', 'kosong'].indexOf(d.jenis) < 0) throw ralat_('Permintaan tidak dikenali.');
  var hasil = berkunci_(function () {
    var b = bezaGuru_(), x = b.o[d.jenis].filter(function (y) { return y.kunci === d.kunci; })[0], t = b.t, sh = t.sh, tulis = {};
    if (!x) throw ralat_('Senarai sudah berubah. Muat semula halaman.', 'BERUBAH');
    if (d.jenis === 'baharu' || d.jenis === 'kosong') {
      Object.keys(LAJUR_GURU).forEach(function (k) { var n = d.unit && d.unit[k]; if (!n) return; if (!tabKumpulan_(SpreadsheetApp.openById(RASMI[k])).some(function (y) { return y.getName() === n; })) throw ralat_('Kumpulan tidak dikenali.'); tulis[k] = n; });
      if (d.hrt) { if (!induk_().some(function (m) { return m.kelas === d.hrt; })) throw ralat_('Kelas tidak dikenali.'); tulis.hrt = d.hrt; }
      if (d.jenis === 'kosong' && !Object.keys(tulis).length) throw ralat_('Pilih sekurang-kurangnya satu kumpulan.');
    }
    if (d.jenis === 'baharu') { tulis.id = x.id || ''; tulis.penuh = x.penuh; tulis.nama = x.tc || x.penuh.split(' ').slice(0, 2).join(' '); tulis.emel = x.emel; tulis.jawatan = 'TEACHER'; }
    if (d.jenis === 'kemas') tulis = x.ubah;
    if (d.jenis === 'keluar') {
      if (b.o.ramai) throw ralat_('Terlalu ramai guru tiada dalam data rasmi. Semak data rasmi dahulu.');
      if (x.jawatan) throw ralat_(x.nama + ' ialah Koordinator Koko. Serahkan jawatan itu dahulu.');
      sh.deleteRow(x.baris);
    } else {
      var n = x.baris || t.baris.reduce(function (m, y) { return Math.max(m, y.baris); }, 1) + 1; if (n > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 20);
      Object.keys(tulis).forEach(function (k) { if (t.pos[k] && tulis[k]) sh.getRange(n, t.pos[k]).setNumberFormat('@').setValue(tulis[k]); });
    }
    var log = tabDb_('LOG GURU', ['MASA', 'OLEH', 'PERKARA', 'NAMA', 'EMEL', 'BUTIRAN']), m = log.getLastRow() + 1; if (m > log.getMaxRows()) log.insertRowsAfter(log.getMaxRows(), 100);
    log.getRange(m, 1, 1, 6).setNumberFormat('@').setValues([[masa_(), guru.nama, { baharu: 'DITAMBAH', kemas: 'DIKEMAS KINI', keluar: 'DIBUANG', kosong: 'KUMPULAN DIISI' }[d.jenis], x.penuh || x.nama, x.emel || (x.ubah || {}).emel || '', JSON.stringify(d.jenis === 'keluar' ? { nama: x.nama, hrt: x.hrt, unit: x.unit } : tulis)]]);
    return true;
  });
  CacheService.getScriptCache().remove('guru4'); lupaMurid_(); return hasil;
}
/** Maklumkan koordinator sekali bagi setiap perubahan yang sudah stabil. */
function semakGuru_() {
  var o = bezaGuru_().o, p = PropertiesService.getScriptProperties(), nama = function (v) { return v.map(function (x) { return x.penuh || x.nama; }).join(', '); };
  var isi = [o.baharu.length ? 'Baharu: ' + nama(o.baharu) : '', o.ramai ? 'AMARAN: ' + o.keluar.length + ' guru koko tiada dalam data rasmi. Semak data rasmi, mungkin tersilap padam.' : o.keluar.length ? 'Tiada lagi dalam data rasmi: ' + nama(o.keluar) : '', o.kemas.length ? 'Maklumat berubah: ' + nama(o.kemas) : ''].filter(Boolean);
  var cap = isi.length ? capKata_(isi.join('|'), 'guru').slice(0, 20) : ''; if (cap === sifat_('GURU_BEZA')) { p.deleteProperty('GURU_TUNGGU'); return; }
  // Sheet mungkin masih diubah: maklumkan hanya apabila keadaan sama pada dua semakan berturut-turut
  if (sifat_('GURU_TUNGGU') !== cap + '.') { p.setProperty('GURU_TUNGGU', cap + '.'); return; }
  p.deleteProperty('GURU_TUNGGU');
  if (cap) { surat_(koordinator_(), 'Data guru berubah: perlu semakan anda', '<p>Data rasmi guru tidak sama dengan senarai guru koko.</p><ul>' + isi.map(function (t) { return '<li>' + html_(t) + '</li>'; }).join('') + '</ul><p>Belum ada apa-apa yang diubah. Buka <b>Admin › Guru</b> untuk menerima perubahan dan meletakkan cikgu baharu dalam kumpulannya.</p>'); try { maklumAdmin_('👩‍🏫 Data guru berubah\n\n' + isi.join('\n') + '\n\nBuka Admin › Guru untuk menerimanya.'); } catch (x) { console.error(String(x && x.message || x)); } }
  p.setProperty('GURU_BEZA', cap);
}

/* ---------- nama guru penasihat dalam helaian Unit, Sukan dan Kelab ---------- */
/** Baris 3 setiap tab (tajuk digabungkan merentasi baris 1 dan 2). Hanya ditulis jika kosong atau memang baris ini. */
function tulisPenasihat_() {
  var luar = kecuali_(), guru = bacaKokoGuru_().baris.filter(function (x) { return !luar.some(function (k) { return samaOrang_(k, x); }); });
  Object.keys(RASMI).forEach(function (kat) {
    var tab = tabKumpulan_(SpreadsheetApp.openById(RASMI[kat])), nama = tab.map(function (s) { return s.getName(); }), ahli = {};
    guru.forEach(function (x) { padan_(x[kat], nama).forEach(function (n) { (ahli[n] = ahli[n] || []).push(x.nama); }); });
    tab.forEach(function (sh) {
      var sel = sh.getRange(3, 1), lama = String(sel.getDisplayValue()).trim(), baru = 'GURU PENASIHAT: ' + ((ahli[sh.getName()] || []).join(', ') || '-');
      if (lama && lama.indexOf('GURU PENASIHAT:') !== 0) return;
      if (lama !== baru) sel.setValue(baru);
    });
  });
}

/* ---------- jawatan: Koordinator Koko dan Pengetua ---------- */
/*
 * Akses koordinator = ADMIN_EMEL dalam Script properties (tidak boleh diubah melalui Google Sheet). Pengetua = tab JAWATAN, lihat sahaja.
 * KOKO     : koordinator menandatangani -> koordinator baharu menerima dan menetapkan kata laluan -> pengetua dimaklumkan.
 * PENGETUA : koordinator menandatangani -> pengetua lama mengesahkan -> pengetua baharu dimaklumkan dan menerima.
 *            Pengetua lama tidak menjawab selama HARI_GANTI hari: koordinator boleh mengesahkan bagi pihaknya, dengan sebab dan tandatangan.
 * Kata laluan tidak pernah dihantar melalui emel.
 */
var HARI_GANTI = 3, LAJUR_SERAH = ['ID', 'JAWATAN', 'DARI', 'EMEL DARI', 'KEPADA', 'EMEL KEPADA', 'OLEH', 'EMEL OLEH', 'MASA', 'STATUS', 'DISAHKAN OLEH', 'MASA SAH', 'SEBAB', 'MASA SIAP', 'EMEL', 'TANDATANGAN', 'TANDATANGAN SAH'];
var MEDAN_SERAH = ['id', 'jawatan', 'dari', 'emelDari', 'kepada', 'emelKepada', 'oleh', 'emelOleh', 'masa', 'status', 'sahOleh', 'masaSah', 'sebab', 'masaSiap', 'emel', 'ttd', 'ttdSah'];
var PERANAN = {
  KOKO: { nama: 'Koordinator Koko', tugas: ['Luluskan rekod PAJSK daripada cikgu dan sijil daripada ibu bapa', 'Pastikan semua cikgu menanda kehadiran', 'Terima laporan setiap kali peringatan dihantar kepada cikgu', 'Urus tetapan sistem dan peralihan jawatan'],
    mula: ['Log masuk dengan emel sekolah anda dan terima jawatan', 'Tetapkan kata laluan admin anda sendiri', 'Buka Admin › Jawatan dan sambungkan Telegram anda', 'Semak takwim, senarai guru penasihat dan HRT', 'Buka Rekod PAJSK › Kelulusan untuk rekod yang menunggu'] },
  PENGETUA: { nama: 'Pengetua', tugas: ['Lihat semua kumpulan, kehadiran, rekod dan laporan murid', 'Terima ringkasan kokurikulum setiap bulan melalui emel', 'Dimaklumkan setiap kali Koordinator Koko bertukar', 'Mengesahkan apabila jawatan Pengetua diserahkan kepada orang lain'],
    mula: ['Log masuk dengan emel sekolah anda dan terima jawatan', 'Buka halaman Utama untuk gambaran keseluruhan', 'Hubungi Koordinator Koko jika ada data yang perlu dibetulkan. Pengetua boleh melihat, tetapi tidak mengubah data'] }
};
function tabDb_(nama, kepala) {
  var id = sifat_('DATABASE'); if (!id) throw ralat_('Admin perlu jalankan pasang() dalam Apps Script.');
  var ss = SpreadsheetApp.openById(id), sh = ss.getSheetByName(nama);
  if (!sh) { sh = ss.insertSheet(nama); sh.getRange(1, 1, 1, kepala.length).setValues([kepala]).setFontWeight('bold'); sh.setFrozenRows(1); }
  return sh;
}
function tabJawatan_() { return tabDb_('JAWATAN', ['JAWATAN', 'NAMA', 'EMEL', 'SEJAK']); }
function barisJawatan_() { var sh = tabJawatan_(); return sh.getLastRow() < 2 ? [] : sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues().map(function (r, i) { return { baris: i + 2, jawatan: kemas_(r[0]), nama: r[1].trim(), emel: r[2].trim().toLowerCase(), sejak: r[3].trim() }; }); }
function pengetua_() {
  var c = CacheService.getScriptCache(), t = c.get('pengetua'); if (t) return JSON.parse(t);
  var x = null; if (sifat_('DATABASE')) try { x = barisJawatan_().filter(function (r) { return r.jawatan === 'PENGETUA' && r.emel; })[0] || null; } catch (e) { console.error('Pengetua: ' + String(e && e.message || e)); return null; }
  c.put('pengetua', JSON.stringify(x), 300); return x;
}
function koordinator_() {
  var emel = sifat_('ADMIN_EMEL').split(',')[0].trim().toLowerCase(), r = barisJawatan_().filter(function (x) { return x.jawatan === 'KOKO' && x.emel === emel; })[0], g = senaraiGuru_().filter(function (x) { return x.emel === emel; })[0];
  return { nama: g ? g.nama : r ? r.nama : emel, emel: emel, sejak: r ? r.sejak : '' };
}
function tulisJawatan_(jawatan, nama, emel) {
  var sh = tabJawatan_(), r = barisJawatan_().filter(function (x) { return x.jawatan === jawatan; })[0];
  sh.getRange(r ? r.baris : sh.getLastRow() + 1, 1, 1, 4).setNumberFormat('@').setValues([[jawatan, nama, emel, hariIni_()]]); CacheService.getScriptCache().remove('pengetua');
}
function bacaSerah_() { var sh = tabDb_('SERAH TUGAS', LAJUR_SERAH); return sh.getLastRow() < 2 ? [] : sh.getRange(2, 1, sh.getLastRow() - 1, LAJUR_SERAH.length).getDisplayValues().map(function (r, i) { var o = { baris: i + 2 }; MEDAN_SERAH.forEach(function (m, n) { o[m] = r[n]; }); return o; }); }
/** Serahan yang belum selesai turut disimpan dalam Script properties supaya setiap log masuk tidak perlu membaca Sheet. */
function kemasSerah_(x, ubah) {
  var sh = tabDb_('SERAH TUGAS', LAJUR_SERAH); Object.keys(ubah).forEach(function (m) { x[m] = ubah[m]; }); if (!x.baris) x.baris = sh.getLastRow() + 1;
  sh.getRange(x.baris, 1, 1, LAJUR_SERAH.length).setNumberFormat('@').setValues([MEDAN_SERAH.map(function (m) { return x[m] || ''; })]);
  var t = tunggu_().filter(function (y) { return y.id !== x.id; }); if (/^MENUNGGU/.test(x.status)) t.push({ id: x.id, jawatan: x.jawatan, dari: x.dari, emelDari: x.emelDari, kepada: x.kepada, emelKepada: x.emelKepada, oleh: x.oleh, masa: x.masa, status: x.status });
  PropertiesService.getScriptProperties().setProperty('SERAH_TUNGGU', JSON.stringify(t)); return x;
}
function tunggu_() { try { return JSON.parse(sifat_('SERAH_TUNGGU') || '[]'); } catch (x) { return []; } }
function serahUntuk_(emel) {
  var x = tunggu_().filter(function (y) { return y.status === 'MENUNGGU SAH' ? y.emelDari === emel : y.emelKepada === emel; })[0]; if (!x) return null;
  return { id: x.id, jawatan: x.jawatan, nama: PERANAN[x.jawatan].nama, tugas: PERANAN[x.jawatan].tugas, peranan: x.status === 'MENUNGGU SAH' ? 'sah' : 'terima', dari: x.dari, kepada: x.kepada, oleh: x.oleh, masa: x.masa };
}
function cariSerah_(id, status) { var x = bacaSerah_().filter(function (y) { return y.id === id; })[0]; if (!x || x.status !== status) throw ralat_('Serahan ini sudah diputuskan atau dibatalkan. Muat semula halaman.', 'BERUBAH'); return x; }
function ttd_(x) { if (typeof x !== 'string' || x.length > 40000 || !/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+\/]{200,}={0,2}$/.test(x)) throw ralat_('Tandatangan tidak lengkap. Tandatangan semula.'); return x; }
function bolehGanti_(x) { return x.jawatan === 'PENGETUA' && x.status === 'MENUNGGU SAH' && Date.now() - Date.parse(x.masa.replace(' ', 'T') + ':00+08:00') >= HARI_GANTI * 86400000; }

function jawatan_(guru, d, s) {
  buka_(guru, s); var p = pengetua_();
  return { koko: koordinator_(), pengetua: p && { nama: p.nama, emel: p.emel, sejak: p.sejak }, tugas: { KOKO: PERANAN.KOKO.tugas, PENGETUA: PERANAN.PENGETUA.tugas }, telegram: !!sifat_('TELEGRAM_CHAT'), hariGanti: HARI_GANTI,
    serah: bacaSerah_().reverse().slice(0, 10).map(function (x) { var o = { ganti: bolehGanti_(x) }; ['id', 'jawatan', 'dari', 'kepada', 'emelKepada', 'oleh', 'masa', 'status', 'sahOleh', 'sebab', 'masaSiap', 'emel', 'ttd'].forEach(function (m) { o[m] = x[m]; }); return o; }) };
}
/** Penerima mesti ada dalam LIST GURU, dengan emel sekolah. */
function penerima_(jawatan, emel) {
  if (!Object.prototype.hasOwnProperty.call(PERANAN, String(jawatan))) throw ralat_('Jawatan tidak dikenali.');
  emel = String(emel || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+$/.test(emel) || emel.split('@')[1] !== DOMAIN) throw ralat_('Guna emel sekolah yang berakhir dengan @' + DOMAIN + '.');
  var g = senaraiGuru_(true).filter(function (x) { return x.emel === emel; })[0], k = koordinator_(), p = pengetua_();
  if (!g) throw ralat_('Emel ini tiada dalam sistem guru. Tambah cikgu ini dalam LIST GURU PENASIHAT KOKURIKULUM 2027 dahulu.');
  if ((jawatan === 'KOKO' ? k : p || {}).emel === emel) throw ralat_(g.nama + ' sudah memegang jawatan ini.');
  if (adakahAdmin_(emel) || p && p.emel === emel) throw ralat_(g.nama + ' sedang memegang jawatan lain. Pilih orang lain.');
  if (tunggu_().some(function (x) { return x.emelKepada === emel; })) throw ralat_(g.nama + ' sedang menunggu serahan jawatan lain.');
  return g;
}
function cariPenerima_(guru, d, s) { buka_(guru, s); var g = penerima_(d.jawatan, d.emel); return { nama: g.nama, penuh: g.penuh, emel: g.emel, unit: Object.keys(g.unit).map(function (x) { return g.unit[x]; }).filter(Boolean).join(', ') }; }
function serahJawatan_(guru, d, s) {
  buka_(guru, s); var ttd = ttd_(d.ttd);
  var x = berkunci_(function () {
    var g = penerima_(d.jawatan, d.emel), lama = d.jawatan === 'KOKO' ? { nama: guru.nama, emel: guru.emel } : pengetua_();
    if (tunggu_().some(function (y) { return y.jawatan === d.jawatan; })) throw ralat_('Masih ada serahan jawatan ini yang belum selesai. Batalkan dahulu.');
    if (d.jawatan === 'KOKO' && koordinator_().emel !== guru.emel) throw ralat_('Hanya Koordinator Koko yang sedang bertugas boleh menyerahkan jawatan ini.');
    return kemasSerah_({ id: 'S' + Utilities.getUuid().slice(0, 8), jawatan: d.jawatan, dari: lama ? lama.nama : '', emelDari: lama ? lama.emel : '', kepada: g.nama, emelKepada: g.emel, oleh: guru.nama, emelOleh: guru.emel, masa: masa_(), ttd: ttd }, { status: d.jawatan === 'PENGETUA' && lama ? 'MENUNGGU SAH' : 'MENUNGGU TERIMA' });
  });
  return { emel: hantarSerah_(x) };
}
function batalSerah_(guru, d, s) {
  buka_(guru, s);
  return berkunci_(function () { var x = bacaSerah_().filter(function (y) { return y.id === d.id && /^MENUNGGU/.test(y.status); })[0]; if (!x) throw ralat_('Serahan ini sudah diputuskan.', 'BERUBAH'); kemasSerah_(x, { status: 'DIBATALKAN', masaSiap: masa_() }); return true; });
}
function emelSerah_(guru, d, s) { buka_(guru, s); var x = bacaSerah_().filter(function (y) { return y.id === d.id && /^MENUNGGU/.test(y.status); })[0]; if (!x) throw ralat_('Serahan ini sudah diputuskan.', 'BERUBAH'); return { emel: hantarSerah_(x) }; }
/** Pengetua lama: sahkan atau tolak. */
function sahSerah_(guru, d) {
  if (typeof d.sah !== 'boolean') throw ralat_('Keputusan tidak sah.');
  var x = berkunci_(function () {
    var y = cariSerah_(d.id, 'MENUNGGU SAH'); if (y.emelDari !== guru.emel || !guru.pengetua) throw ralat_('Hanya Pengetua yang sedang bertugas boleh mengesahkan.');
    return kemasSerah_(y, d.sah ? { status: 'MENUNGGU TERIMA', sahOleh: guru.nama, masaSah: masa_() } : { status: 'DITOLAK', sahOleh: guru.nama, masaSah: masa_(), sebab: teks_(d.sebab, 200) });
  });
  if (d.sah) return { emel: hantarSerah_(x) };
  try { surat_({ nama: x.oleh, emel: x.emelOleh }, 'Serah tugas Pengetua ditolak', '<p><b>' + html_(x.dari) + '</b> tidak mengesahkan penyerahan jawatan Pengetua kepada ' + html_(x.kepada) + '.</p>' + (x.sebab ? '<p><b>Sebab:</b> ' + html_(x.sebab) + '</p>' : '') + '<p>' + html_(x.dari) + ' kekal sebagai Pengetua dan tiada akses yang berubah. ' + html_(x.kepada) + ' tidak dimaklumkan.</p>'); } catch (e) { console.error(String(e && e.message || e)); }
  return { emel: true };
}
/** Pengetua lama sudah berpindah atau tidak aktif: koordinator mengesahkan bagi pihaknya. */
function sahGanti_(guru, d, s) {
  buka_(guru, s); var ttd = ttd_(d.ttd), sebab = teks_(d.sebab, 200); if (sebab.length < 5) throw ralat_('Isi sebab pengetua lama tidak dapat mengesahkan.');
  var x = berkunci_(function () { var y = cariSerah_(d.id, 'MENUNGGU SAH'); if (!bolehGanti_(y)) throw ralat_('Tunggu ' + HARI_GANTI + ' hari selepas emel pengesahan dihantar sebelum mengesahkan bagi pihak pengetua lama.'); return kemasSerah_(y, { status: 'MENUNGGU TERIMA', sahOleh: guru.nama + ' (bagi pihak ' + y.dari + ')', masaSah: masa_(), sebab: sebab, ttdSah: ttd }); });
  try { surat_({ nama: x.dari, emel: x.emelDari }, 'Makluman: serah tugas Pengetua disahkan bagi pihak anda', '<p>Kami tidak menerima jawapan daripada anda selama ' + HARI_GANTI + ' hari. Koordinator Koko, <b>' + html_(guru.nama) + '</b>, telah mengesahkan penyerahan jawatan Pengetua kepada <b>' + html_(x.kepada) + '</b> bagi pihak anda.</p><p><b>Sebab:</b> ' + html_(sebab) + '</p><p>Jika ini tidak betul, hubungi pihak sekolah dengan segera.</p>'); } catch (e) { console.error(String(e && e.message || e)); }
  return { emel: hantarSerah_(x) };
}
/** Penerima menerima jawatan. Akses bertukar di sini, bukan sebelumnya. */
function terimaSerah_(guru, d) {
  var p = PropertiesService.getScriptProperties(), kata = String(d.kataLaluan || '');
  var x = berkunci_(function () {
    var y = cariSerah_(d.id, 'MENUNGGU TERIMA'); if (y.emelKepada !== guru.emel) throw ralat_('Serahan ini bukan untuk anda.');
    if (y.jawatan === 'KOKO') {
      if (kata.length < 8 || !/[A-Za-z]/.test(kata) || !/\d/.test(kata)) throw ralat_('Kata laluan mesti sekurang-kurangnya 8 aksara, ada huruf dan nombor.');
      var emel = sifat_('ADMIN_EMEL').split(',').map(function (e) { return e.trim(); }).filter(function (e) { return e && e.toLowerCase() !== y.emelDari && e.toLowerCase() !== guru.emel; }), garam = Utilities.getUuid().replace(/-/g, '');
      p.setProperty('ADMIN_HASH', garam + ':' + capKata_(kata, garam)); p.deleteProperty('ADMIN_PASSWORD');
      p.setProperty('ADMIN_EMEL', [guru.emel].concat(emel).join(',')); p.deleteProperty('TELEGRAM_CHAT'); // Telegram koordinator lama tidak lagi boleh meluluskan
    }
    tulisJawatan_(y.jawatan, guru.nama, guru.emel); return kemasSerah_(y, { status: 'SELESAI', masaSiap: masa_() });
  });
  try { maklumSiap_(x); } catch (e) { console.error('Makluman serah tugas: ' + String(e && e.message || e)); }
  return { nama: PERANAN[x.jawatan].nama };
}

/* ---------- surat jawatan ---------- */
function surat_(kepada, tajuk, isi, ttd) {
  var o = { to: kepada.emel, name: 'Kokurikulum Sekolah Tinta', subject: tajuk, htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#0B2338;max-width:600px"><p>Assalamualaikum dan salam sejahtera <b>' + html_(kepada.nama) + '</b>,</p>' + isi + '<p><a href="' + WEB + '" style="display:inline-block;background:#1668A8;color:#ffffff;text-decoration:none;font-weight:bold;padding:11px 20px;border-radius:10px">Buka sistem Kokurikulum</a></p><p style="color:#546879;font-size:12px">Emel automatik sistem Kokurikulum Sekolah Tinta.</p></div>' };
  o.body = nyahXml_(o.htmlBody.replace(/<li>/g, '- ').replace(/<\/(p|li|h3|div|ul)>|<br>/g, '\n').replace(/<[^>]+>/g, '')).replace(/\n{3,}/g, '\n\n') + '\n' + WEB;
  if (ttd) o.inlineImages = { ttd: Utilities.newBlob(Utilities.base64Decode(ttd.split(',')[1]), 'image/png', 'tandatangan.png') };
  MailApp.sendEmail(o);
}
function senaraiHtml_(tajuk, v) { return '<h3 style="margin:18px 0 6px">' + tajuk + '</h3><ul>' + v.map(function (t) { return '<li>' + html_(t) + '</li>'; }).join('') + '</ul>'; }
function tandaHtml_(x) { return '<p style="margin-bottom:4px">Diluluskan oleh,</p><img src="cid:ttd" alt="Tandatangan" style="height:80px;max-width:240px"><p style="margin-top:4px"><b>' + html_(x.oleh) + '</b><br>Koordinator Koko, ' + x.masa + '</p>'; }
/** Emel mengikut peringkat semasa. Pulangkan false jika Google menolaknya; koordinator boleh menghantar semula. */
function hantarSerah_(x) {
  var P = PERANAN[x.jawatan], ok = true;
  try {
    if (x.status === 'MENUNGGU SAH') surat_({ nama: x.dari, emel: x.emelDari }, 'Sila sahkan: serah tugas Pengetua', '<p>Koordinator Koko, <b>' + html_(x.oleh) + '</b>, telah meluluskan penyerahan jawatan <b>Pengetua</b> dalam sistem Kokurikulum kepada:</p><p><b>' + html_(x.kepada) + '</b><br>' + html_(x.emelKepada) + '</p>' +
      senaraiHtml_('Yang perlu anda tahu', ['Jawatan ini belum bertukar. Pengesahan anda diperlukan dahulu.', x.kepada + ' hanya dimaklumkan selepas anda mengesahkan.', 'Akses anda kekal sehingga ' + x.kepada + ' menerima jawatan.', 'Log masuk ke sistem untuk mengesahkan atau menolak. Jika tiada jawapan selama ' + HARI_GANTI + ' hari, Koordinator Koko boleh mengesahkan bagi pihak anda.']) + tandaHtml_(x), x.ttd);
    else surat_({ nama: x.kepada, emel: x.emelKepada }, 'Notis serah tugas: ' + P.nama, '<p>Dengan hormatnya dimaklumkan bahawa tugas <b>' + P.nama + '</b> Sekolah Tinta diserahkan kepada anda' + (x.dari ? ' oleh <b>' + html_(x.dari) + '</b>' : '') + '.</p>' + senaraiHtml_('Peranan anda', P.tugas) + senaraiHtml_('Yang perlu dibuat dahulu', P.mula) +
      (x.jawatan === 'KOKO' ? '<p><b>Kata laluan admin:</b> anda menetapkannya sendiri semasa menerima jawatan. Kata laluan koordinator lama tidak lagi berfungsi selepas itu. Kami tidak menghantar kata laluan melalui emel.</p>' : '<p>Tiada kata laluan diperlukan. Log masuk dengan emel sekolah anda.</p>') + tandaHtml_(x) + (x.sahOleh ? '<p>Disahkan oleh <b>' + html_(x.sahOleh) + '</b>, ' + x.masaSah + '.</p>' : ''), x.ttd);
  } catch (e) { ok = false; console.error('Emel serah tugas: ' + String(e && e.message || e)); }
  tabDb_('SERAH TUGAS', LAJUR_SERAH).getRange(x.baris, MEDAN_SERAH.indexOf('emel') + 1).setValue(ok ? 'DIHANTAR' : 'GAGAL'); return ok;
}
function maklumSiap_(x) {
  var P = PERANAN[x.jawatan], p = pengetua_(), cuba = function (f) { try { f(); } catch (e) { console.error(String(e && e.message || e)); } };
  if (x.emelDari) cuba(function () { surat_({ nama: x.dari, emel: x.emelDari }, 'Serah tugas ' + P.nama + ' selesai', '<p>Jawatan <b>' + P.nama + '</b> kini dipegang oleh <b>' + html_(x.kepada) + '</b>, mulai ' + x.masaSiap + '. Akses anda untuk jawatan ini sudah ditamatkan.</p><p>Terima kasih atas khidmat dan jasa anda.</p>'); });
  if (x.jawatan === 'PENGETUA') { var k = koordinator_(); cuba(function () { surat_(k, 'Pengetua baharu: ' + x.kepada, '<p><b>' + html_(x.kepada) + '</b> (' + html_(x.emelKepada) + ') telah menerima jawatan Pengetua dalam sistem Kokurikulum pada ' + x.masaSiap + '. Ringkasan bulanan kini dihantar kepada beliau.</p>'); }); return; }
  if (p) cuba(function () {
    var n = keadaanKoko_();
    surat_(p, 'Makluman: Koordinator Koko baharu', '<p>Dimaklumkan bahawa <b>Koordinator Koko</b> Sekolah Tinta telah bertukar. Serah tugas selesai pada ' + x.masaSiap + '.</p><ul><li>Koordinator baharu: <b>' + html_(x.kepada) + '</b> (' + html_(x.emelKepada) + ')</li><li>Koordinator lama: ' + html_(x.dari) + '</li></ul>' +
      senaraiHtml_('Yang perlu Pengetua tahu', ['Mulai sekarang, urusan kokurikulum dirujuk kepada ' + x.kepada + '.', 'Beliau meluluskan rekod PAJSK dan sijil ibu bapa, memantau kehadiran, dan mengurus tetapan sistem.', 'Akses ' + x.dari + ' sebagai koordinator sudah ditamatkan.', 'Akses Pengetua tidak berubah.']) +
      senaraiHtml_('Keadaan semasa serah tugas', [n.rekod + ' rekod PAJSK masih menunggu kelulusan', n.ibuBapa + ' sijil ibu bapa masih menunggu semakan', n.belum + ' perjumpaan belum ditanda kehadirannya']) + '<p><b>Perlukah Pengetua buat apa-apa?</b> Tidak. Emel ini untuk makluman sahaja. Jika pertukaran ini tidak betul, hubungi ' + html_(x.dari) + ' atau ' + html_(x.kepada) + ' dengan segera.</p>' + tandaHtml_(x), x.ttd);
  });
}
/** Angka semasa. bulan 'yyyy-MM' memberi kehadiran perjumpaan dalam bulan itu sahaja. */
function keadaanKoko_(bulan) {
  var hari = hariIni_(), takwim = bacaTakwim_(), o = { rekod: 0, ibuBapa: 0, belum: 0, murid: 0, kumpulan: [] }, hantaran = {};
  bacaRekod_(tabRekod_()).forEach(function (r) { if (r.status === 'MENUNGGU') o.rekod++; });
  try { bacaIbuBapa_(tabIbuBapa_()).forEach(function (r) { if (r.status === 'MENUNGGU') o.ibuBapa++; }); } catch (x) { console.error(String(x && x.message || x)); }
  Object.keys(RASMI).forEach(function (k) { tabKumpulan_(SpreadsheetApp.openById(RASMI[k])).forEach(function (sh) {
    var m = bacaMurid_(sh).murid, hadir = 0, tanda = 0; o.murid += m.length;
    jadual_(takwim, k, sh.getName()).forEach(function (j) {
      if (j.jenis !== 'S' || j.tarikh > hari || !m.length) return;
      if (m.some(function (y) { return y.hadir[j.minggu - 1] === null; })) o.belum++;
      if (bulan && j.tarikh.slice(0, 7) === bulan) m.forEach(function (y) { var h = y.hadir[j.minggu - 1]; if (h !== null) { tanda++; if (h) hadir++; } });
    });
    o.kumpulan.push({ kategori: k, nama: sh.getName(), murid: m.length, peratus: tanda ? Math.round(hadir / tanda * 100) : null });
  }); });
  return o;
}
/** Awal bulan, mod rasmi sahaja: ringkasan bulan lepas kepada pengetua. */
function ringkasanBulan_() {
  var hari = hariIni_(), p = pengetua_(), s = PropertiesService.getScriptProperties(), bulan = tambahHari_(hari.slice(0, 8) + '01', -1).slice(0, 7), jam = Number(Utilities.formatDate(new Date(), ZON, 'H'));
  if (mod_() !== 'RASMI' || !p || Number(hari.slice(8)) > 3 || jam < 8 || s.getProperty('RINGKASAN') === bulan || bulan < '2027-01') return;
  var n = keadaanKoko_(bulan), nama = NAMA_BULAN[Number(bulan.slice(5)) - 1] + ' ' + bulan.slice(0, 4), sel = function (t, b) { return '<td style="padding:7px 10px;border-bottom:1px solid #D6E0E9' + (b ? ';text-align:right' : '') + '">' + t + '</td>'; };
  surat_(p, 'Ringkasan kokurikulum ' + nama, '<p>Berikut ringkasan kokurikulum bagi bulan <b>' + nama + '</b>.</p><ul><li>' + n.rekod + ' rekod PAJSK dan ' + n.ibuBapa + ' sijil ibu bapa menunggu kelulusan</li><li>' + n.belum + ' perjumpaan belum ditanda kehadirannya</li></ul><table style="border-collapse:collapse;width:100%"><tr style="text-align:left"><th style="padding:7px 10px">Kumpulan</th><th style="padding:7px 10px;text-align:right">Murid</th><th style="padding:7px 10px;text-align:right">Kehadiran</th></tr>' +
    n.kumpulan.map(function (g) { return '<tr>' + sel(html_(g.nama)) + sel(g.murid, 1) + sel(g.peratus === null ? '-' : g.peratus + '%', 1) + '</tr>'; }).join('') + '</table><p>Tanda "-" bermaksud tiada kehadiran direkodkan pada bulan itu. Sila hubungi Koordinator Koko, ' + html_(koordinator_().nama) + ', untuk pertanyaan.</p>');
  s.setProperty('RINGKASAN', bulan);
}

/* ---------- untuk Pemuat.gs (kemas kini automatik dari GitHub) ---------- */
/** Dijalankan oleh kod baharu sebelum ia dipasang. BACA SAHAJA: jangan tulis apa-apa ke Sheet di sini. */
function ujiKod_() {
  var c = CacheService.getScriptCache(); c.removeAll(['induk5', 'takwim', 'murid:n', 'dir:n', 'guru4']);
  var baik = senaraiGuru_().length > 0 && Array.isArray(bacaTakwim_()) && induk_().length > 0 && Array.isArray(semuaMurid_()) && typeof bacaTetapan_() === 'object';
  c.removeAll(['induk5', 'takwim', 'murid:n', 'dir:n', 'guru4']); // jangan tinggalkan cache dalam bentuk baharu untuk kod lama
  return baik;
}
/** Dipanggil oleh Pemuat.gs setiap 10 minit: sediakan senarai supaya guru tidak menunggu. */
function tiapMasa_() {
  var jam = Number(Utilities.formatDate(new Date(), ZON, 'H')); if (jam < 6 || jam > 22) return;
  try { semakGuru_(); } catch (x) { console.error('Data guru: ' + String(x && x.message || x)); }
  try { tulisPenasihat_(); } catch (x) { console.error('Nama penasihat: ' + String(x && x.message || x)); }
  try { ringkasanBulan_(); } catch (x) { console.error('Ringkasan bulan: ' + String(x && x.message || x)); }
  try { kemasKelas_(); } catch (x) { console.error('Class list: ' + String(x && x.message || x)); }
  try { CacheService.getScriptCache().removeAll(['induk5', 'guru4']); lupaMurid_(); senaraiPenuh_(); } catch (x) { console.error('Sedia senarai: ' + String(x && x.message || x)); }
}
function maklumAdmin_(teks) { if (sifat_('TELEGRAM_TOKEN') && sifat_('TELEGRAM_CHAT')) tg_('sendMessage', { chat_id: sifat_('TELEGRAM_CHAT'), text: String(teks).slice(0, 1000) }); }

/* ---------- jalankan sendiri dalam Apps Script ---------- */
/** Cipta fail DATABASE, tab rekod dan folder dokumen jika belum ada. Selamat dijalankan semula. Tiada sheet disalin. */
function pasang() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('DATABASE')) {
    var db = SpreadsheetApp.create('PAJSK 2027 - DATABASE'), t = db.getSheets()[0];
    t.setName('TETAPAN').getRange(1, 1, 1, 2).setValues([['KUNCI', 'NILAI']]);
    p.setProperty('DATABASE', db.getId());
  }
  if (!p.getProperty('MOD')) p.setProperty('MOD', 'UJIAN');
  pasangRekod_(p);
  semak();
}
/** Senaraikan masalah: tetapan kosong, nama tidak sepadan, guru tanpa ID. */
function semak() {
  var isu = [];
  ['CLIENT_ID', 'ADMIN_EMEL', 'ADMIN_PASSWORD'].forEach(function (k) { if (!sifat_(k) && !(k === 'ADMIN_PASSWORD' && sifat_('ADMIN_HASH'))) isu.push('Script property belum diisi: ' + k); });
  var guru = senaraiGuru_(), takwim = bacaTakwim_();
  Object.keys(RASMI).forEach(function (k) {
    var sh = tabKumpulan_(SpreadsheetApp.openById(RASMI[k])), tab = sh.map(function (s) { return s.getName(); });
    sh.forEach(function (s) {
      if (!susunAtur_(s.getDataRange().getDisplayValues())) isu.push('Susun atur tab tidak dikenali: ' + s.getName());
      var n = jadual_(takwim, k, s.getName()).length; if (n !== 12) isu.push('Takwim ' + s.getName() + ' ada ' + n + ' minggu, bukan 12');
    });
    guru.forEach(function (g) { if (g.unit[k] && !padan_(g.unit[k], tab).length) isu.push(g.nama + ': "' + g.unit[k] + '" tiada tab'); });
  });
  guru.forEach(function (g) { if (!/@/.test(g.emel) || g.emel.split('@')[1] !== DOMAIN) isu.push(g.nama + ': emel bukan @' + DOMAIN + ', belum boleh log masuk'); });
  console.log('MOD: ' + mod_() + '\n' + (isu.length ? isu.join('\n') : 'Semua sepadan.'));
  return isu;
}
/** UJIAN: tarikh akan datang boleh ditanda. RASMI: hanya perjumpaan yang telah berlaku. Kedua-duanya guna sheet yang sama. */
/** Dari halaman Admin, selepas kata laluan webmaster. */
function tukarMod_(guru, d, s) {
  buka_(guru, s);
  if (d.mod !== 'RASMI' && d.mod !== 'UJIAN') throw ralat_('Mod tidak sah.');
  PropertiesService.getScriptProperties().setProperty('MOD', d.mod); return { mod: d.mod };
}
function gunaRasmi() { PropertiesService.getScriptProperties().setProperty('MOD', 'RASMI'); console.log('MOD: RASMI'); }
function gunaUjian() { PropertiesService.getScriptProperties().setProperty('MOD', 'UJIAN'); console.log('MOD: UJIAN'); }
