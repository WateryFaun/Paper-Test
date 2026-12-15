# Kapal Pesiar v4 — Production Sheet

- Format: 540x960, 30 fps, 300 frame, 10 detik, komposisi `KapalPesiarV4`.
- Bangun ulang dari awal di folder `kapal-pesiar-v4/`; folder lama tidak ditambal.
- Karakter: sistem kit Wink utuh (`buildCharacter`, `faceChange`, `stance`, `applySiteLight`).
- Cahaya: siang Version Six, glow hanya halo matahari. Caption: paten Alex 1 kata
  Archivo Black, tengah y=70,4%, outline hitam tebal, hard swap.
- Kontak satu sumber angka: semua letak/target di `layout.ts`; scene, props, checks,
  arms, trace membaca angka yang sama.

## Beat & kamera (satu gerakan kontinu, pola tunjuk Rick)
1. f0-90 meja makan: zoom in tepat, ditahan f40-72; sendok piring->mulut f30-58,
   senyum, toast cangkir f62-84.
2. f90-180 bangku santai: zoom out berpindah, zoom in, ditahan f128-158;
   gelas diraih f96-116, diteguk f118-142, ditaruh f156-176; sebelah membaca.
3. f180-300 balkon: kamera naik zoom in, ditahan f216-250; melambai mulai f196,
   tangan lain di rel kaca; f252-299 zoom out lebar ke seluruh kapal + laut.

## Gerbang (wajib PASS sebelum render)
- `checks.ts`: kamera 0 cut, kontak tangan/kaki, subjek beat kolom tengah,
  caption menutup 300 frame, tidak membeku, ekspresi bergerak.
- `arms.ts`: 28 lengan, segmen asli bahu-siku-tangan vs badan/kepala sendiri,
  target dalam jangkauan IK, semua frame.
- Typecheck project bersih.

## Render
- Coldframe bila dibutuhkan (persetujuan Watery 2026-12-15 14:07 WIB):
  commit scene saja, workflow_dispatch composition=KapalPesiarV4,
  entry-point=shorts/kapal-pesiar-v4/index.ts, chunks=5 (300/60), chunk-timeout=360.
- Verifikasi MP4: ffprobe 540x960/300 frame/10 dtk + ekstrak frame 3 beat dan dilihat.
- Preview localhost PC 540x960 port 3000 dioperasikan parent.
