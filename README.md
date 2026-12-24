# Pateg Demo Hospital v2 — Full Offline Hospital Management System
HTML, CSS, JS, Express, Node.js, PostgreSQL. Default port 3001.

## New in v2
Login by role, search, edit, patient profile/history, prescriptions + print,
billing receipt + print, ward/bed board (20 beds), reports, low-stock warning,
backup export/import, separate style.css/app.js.

## Demo logins
admin/1234, doctor/1111, nurse/2222, reception/3333, pharmacy/4444, accountant/5555

## Termux — no npm needed
```bash
cd ~/storage/downloads
unzip -o pateghospital-v2.zip
cd pateghospital-v2
python -m http.server 3001 --directory public
```
Open Chrome: http://127.0.0.1:3001  then ⋮ Add to Home screen.

## Express + PostgreSQL
```bash
cp -r ~/storage/downloads/pateghospital-v2 ~/pateghospital
cd ~/pateghospital
npm install
cp .env.example .env
npm start
```
