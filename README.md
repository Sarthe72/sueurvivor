# SueurVivor 💦

Appli de reprise physique sur 9 semaines (squat, pompes, gainage, abdos), avec un accent performance foot (gainage/abdos pour sauter et courir). Notif quotidienne à 10h30, vidéos de démo, calendrier de suivi et streaks.

## Développement

```bash
npm install
npm run dev
```

## Récupérer l'APK Android

Chaque push sur `main` déclenche le workflow **Build APK** (onglet *Actions* du repo GitHub), qui construit un APK de debug via GitHub Actions (gratuit, pas besoin d'Android Studio en local).

1. Aller dans l'onglet **Actions** du repo
2. Ouvrir le dernier run de "Build APK"
3. Télécharger l'artifact `sueurvivor-debug-apk`
4. Transférer l'APK sur le téléphone Android et l'installer (autoriser "sources inconnues" au premier lancement)

## Stack

React + TypeScript + Vite, packagé en appli Android native via [Capacitor](https://capacitorjs.com/).
