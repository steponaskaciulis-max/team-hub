# Building & Distributing Team Hub

## For Development
```bash
npm install
npm run dev
```

## Building the App

### Option 1: Build for Mac (your current platform)
```bash
npm run pack:mac
```
Creates: `dist/Team Hub.dmg` (installer) and `dist/Team Hub-x.x.x.zip` (zip)

### Option 2: Build for Windows
```bash
npm run pack:win
```
Creates: `dist/Team Hub Setup x.x.x.exe` (installer) and `dist/Team Hub x.x.x.exe` (portable)

### Option 3: Build for Both Mac & Windows
```bash
npm run pack:all
```

## Distribution to Team Members

### Mac Users:
1. Send the `.dmg` file: `dist/Team Hub.dmg`
2. They open it and drag "Team Hub" to Applications folder
3. App launches automatically on first open

### Windows Users:
1. Send the `.exe` installer: `dist/Team Hub Setup x.x.x.exe`
2. They run it to install
3. App appears in Start Menu

### Alternative (No Installation):
- Mac: Send the `.zip` file — unzip and run directly
- Windows: Send the portable `.exe` — run without installation

## First Login & Persistence

Once a team member logs in:
- ✅ Session persists — they don't need to log in again
- ✅ Data syncs with Firebase in real-time
- ✅ Offline mode keeps local copy of data

## Sharing the Installers

### Quick Option (Manual Share):
1. Build: `npm run pack:all`
2. Upload files from `dist/` to Google Drive, Dropbox, or your server
3. Share download links with team

### Professional Option (GitHub Releases):
1. Push code to GitHub
2. Create a Release with the built installers attached
3. Team can download directly from release page

## Updating the App

When you make changes:
1. Commit code
2. Increment version in `package.json` (e.g., `"version": "1.0.1"`)
3. Run `npm run pack:mac` / `npm run pack:win`
4. Share new installers with team
5. They install the new version (overwrites the old one)

## Troubleshooting

**"Cannot open Team Hub" on Mac:**
- Right-click the app → "Open" → confirm
- (First time only — macOS security)

**Windows Defender warning:**
- Click "More info" → "Run anyway"
- (Normal for unsigned apps)

**Stays on login screen:**
- Check `.env` file has correct Firebase values
- Check user has internet connection
- Check Firebase project allows Email/Password auth

**Offline mode not working:**
- Firestore offline persistence requires first successful login
- App caches data for next offline session
