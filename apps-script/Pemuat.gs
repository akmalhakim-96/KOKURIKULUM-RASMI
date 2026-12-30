/**
 * KOKURIKULUM 2027 - PEMUAT
 * Tampal fail ini SEKALI sahaja dalam Apps Script, jalankan pasangAuto(), kemudian deploy New version.
 *
 * Kod sebenar ialah Kod.gs dalam GitHub (branch main). Setiap 10 minit pemuat ini membacanya. Jika berubah, kod itu
 * diuji dahulu (ujiKod_, baca sahaja), kemudian disimpan dan terus digunakan. Kod yang gagal ujian tidak dipasang,
 * dan kod lama terus berjalan. Tiada kunci atau kata laluan disimpan di sini.
 */
var SUMBER = 'https://raw.githubusercontent.com/akmalhakim-96/KOKURIKULUM-RASMI/main/apps-script/Kod.gs';
/** Fungsi dalam Kod.gs yang dipanggil dari luar: web, jadual masa dan editor. */
var PINTU = ['doPost', 'hantarPeringatan', 'cubaPeringatan', 'pasangPeringatan', 'hentiPeringatan', 'pasang', 'semak', 'gunaRasmi', 'gunaUjian', 'pasangTelegram', 'semakTelegram', 'pasangSukan', 'ujiKod_', 'tiapMasa_', 'maklumAdmin_'];
var POTONG = 8500, _kod = null;

function muat_(teks) {
  return new Function(teks + '\n;return {' + PINTU.map(function (n) { return n + ':typeof ' + n + '==="function"?' + n + ':null'; }).join(',') + '};')();
}
function cap_(teks) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, teks, Utilities.Charset.UTF_8).slice(0, 5).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
/** Dua ruang simpanan, A dan B. Penunjuk ditukar paling akhir, jadi permintaan yang sedang berjalan tidak terganggu. */
function penunjuk_(p) { try { var o = JSON.parse(p.KOD_AKTIF || 'null'); return o && o.cap && o.n ? o : null; } catch (e) { return null; } }
function simpan_(teks, cap) {
  var sp = PropertiesService.getScriptProperties(), lama = penunjuk_(sp.getProperties()), ruang = lama && lama.ruang === 'A' ? 'B' : 'A';
  var isi = Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(teks, 'text/plain', 'kod')).getBytes()), n = Math.ceil(isi.length / POTONG), o = {};
  for (var i = 0; i < n; i++) o['KOD_' + ruang + i] = isi.slice(i * POTONG, (i + 1) * POTONG);
  sp.setProperties(o);
  sp.setProperty('KOD_AKTIF', JSON.stringify({ ruang: ruang, cap: cap, n: n, p: isi.length, masa: new Date().toISOString() }));
}
function baca_() {
  var p = PropertiesService.getScriptProperties().getProperties(), o = penunjuk_(p); if (!o) return null;
  var isi = ''; for (var i = 0; i < o.n; i++) isi += p['KOD_' + o.ruang + i] || '';
  if (isi.length !== o.p) throw new Error('Kod tersimpan tidak lengkap.');
  var teks = Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(isi), 'application/x-gzip', 'kod.gz')).getDataAsString('UTF-8');
  if (cap_(teks) !== o.cap) throw new Error('Kod tersimpan rosak.');
  return teks;
}
function kod_() {
  if (_kod) return _kod;
  var teks = null; try { teks = baca_(); } catch (e) { console.error(String(e && e.message || e)); }
  if (!teks) { kemasKini_(); teks = baca_(); } // belum dipasang, atau simpanan rosak
  return _kod = muat_(teks);
}
/** Pulangkan 'terkini' atau 'dikemas kini'. Ralat jika kod baharu tidak lulus. */
function kemasKini_() {
  var r = UrlFetchApp.fetch(SUMBER, { muteHttpExceptions: true }), teks = r.getContentText('UTF-8');
  if (r.getResponseCode() !== 200) throw new Error('GitHub membalas ' + r.getResponseCode() + '.');
  if (teks.length < 50000 || !/\nfunction doPost\(/.test(teks) || !/\nfunction ujiKod_\(/.test(teks)) throw new Error('Kod dari GitHub tidak lengkap.');
  var cap = cap_(teks), kini = penunjuk_(PropertiesService.getScriptProperties().getProperties());
  if (kini && kini.cap === cap) { var sah = false; try { sah = !!baca_(); } catch (e) { /* tulis semula */ } if (sah) return 'terkini'; }
  var k = muat_(teks); if (!k.doPost || !k.ujiKod_ || k.ujiKod_() !== true) throw new Error('Kod baharu tidak lulus ujian.');
  simpan_(teks, cap);
  return 'dikemas kini';
}

/** Dijalankan setiap 10 minit. */
function semakKemasKini() {
  var kunci = LockService.getUserLock(); if (!kunci.tryLock(1000)) return;
  try {
    var sp = PropertiesService.getScriptProperties();
    try { var h = kemasKini_(); if (h !== 'terkini') console.log('Kod ' + h + '.'); sp.deleteProperty('KOD_GAGAL'); }
    catch (e) {
      // Tiga kali gagal berturut-turut: maklumkan admin sekali. Kod lama terus digunakan.
      var n = Number(sp.getProperty('KOD_GAGAL') || 0) + 1, m = String(e && e.message || e).slice(0, 200); sp.setProperty('KOD_GAGAL', String(n)); console.error('Kemas kini: ' + m);
      if (n === 3) try { var a = kod_(); if (a.maklumAdmin_) a.maklumAdmin_('⚠️ Kemas kini automatik sistem Kokurikulum gagal: ' + m + '\nSistem masih berjalan dengan kod lama.'); } catch (x) { console.error(String(x && x.message || x)); }
    }
    var k = kod_(); if (k.tiapMasa_) k.tiapMasa_();
  } finally { kunci.releaseLock(); }
}
/** Jalankan sekali selepas menampal fail ini. Selamat dijalankan semula. */
function pasangAuto() {
  var h = kemasKini_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'semakKemasKini') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('semakKemasKini').timeBased().everyMinutes(10).create();
  console.log('BERJAYA. Kod ' + h + ', versi ' + penunjuk_(PropertiesService.getScriptProperties().getProperties()).cap + '.\nLangkah akhir: Deploy > Manage deployments > pensel > New version > Deploy. Selepas ini tidak perlu salin kod lagi.');
}

/**
 * JANGAN BUANG dan jangan jalankan. Google menentukan kebenaran daripada nama servis dalam kod yang ditampal,
 * jadi semua servis yang digunakan oleh Kod.gs mesti disebut di sini.
 */
function kebenaran_() {
  SpreadsheetApp.create(''); SpreadsheetApp.openById(''); DriveApp.createFolder(''); DriveApp.getFileById(''); DriveApp.getFolderById('');
  MailApp.sendEmail({}); MailApp.getRemainingDailyQuota(); UrlFetchApp.fetchAll([]); CacheService.getScriptCache(); HtmlService.createHtmlOutput('');
}

/* ---------- pintu masuk ---------- */
function doGet() {
  var o = penunjuk_(PropertiesService.getScriptProperties().getProperties());
  return ContentService.createTextOutput(JSON.stringify({ ok: true, sistem: 'KOKURIKULUM 2027', auto: true, versi: o ? o.cap : '' })).setMimeType(ContentService.MimeType.JSON);
}
function doPost(e) { return kod_().doPost(e); }
function hantarPeringatan() { return kod_().hantarPeringatan(); }
function cubaPeringatan() { return kod_().cubaPeringatan(); }
function pasangPeringatan() { return kod_().pasangPeringatan(); }
function hentiPeringatan() { return kod_().hentiPeringatan(); }
function pasang() { return kod_().pasang(); }
function semak() { return kod_().semak(); }
function gunaRasmi() { return kod_().gunaRasmi(); }
function gunaUjian() { return kod_().gunaUjian(); }
function pasangTelegram() { return kod_().pasangTelegram(); }
function semakTelegram() { return kod_().semakTelegram(); }
function pasangSukan() { return kod_().pasangSukan(); }
