# Complete Mac Build & Distribution Guide for Team Hub

## Prerequisites (One-Time Setup)

### 1. Install Node.js
- Go to https://nodejs.org/
- Download **LTS version** (Latest recommended)
- Run installer and follow prompts
- Verify installation:
```bash
node --version
npm --version
```

### 2. Clone/Navigate to Project
```bash
cd /path/to/TEAM\ HUB\ CLAUDE
```

### 3. Install Dependencies
```bash
npm install
```
(This takes 2-3 minutes — only do once)

---

## Building the App for Mac

### Step 1: Verify `.env` File
Confirm your `.env` file exists in the project root with Firebase credentials:
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### Step 2: Build for Mac
Run this command in the project directory:
```bash
npm run pack:mac
```

**What happens:**
- Takes 2-3 minutes
- Bundles the entire app
- Creates Mac installer files
- You'll see output like:
```
Building for Mac...
✓ Building complete
✓ dist/Team Hub.dmg [94.2 MB]
✓ dist/Team Hub-1.0.0.zip [94.2 MB]
```

### Step 3: Locate the Files
The installers are in the `dist/` folder:
```
dist/
├── Team Hub.dmg          ← Main installer (use this)
├── Team Hub-1.0.0.zip    ← Backup zip version
└── ...other files
```

---

## Distributing to Your Team

### Option A: Google Drive (Easiest)

**1. Upload the file:**
- Open https://drive.google.com/
- Click "New" → "File upload"
- Select `dist/Team Hub.dmg`
- Wait for upload (takes ~5 min for 94 MB)

**2. Share with your team:**
- Right-click the file → "Share"
- Change to "Anyone with the link"
- Copy the link
- Send via email:
```
Hi team!

Here's Team Hub for Mac.

Download: [link to drive]

Installation:
1. Click the link and download Team Hub.dmg
2. Open your Downloads folder
3. Double-click Team Hub.dmg
4. Drag the "Team Hub" app to Applications folder
5. Wait for it to finish copying
6. Open Applications folder → launch Team Hub
7. Create account or sign in
8. You'll stay logged in (no need to re-login)
```

### Option B: Dropbox
- Upload `dist/Team Hub.dmg` to Dropbox
- Right-click → Share → Copy link
- Send to team (same instructions as Google Drive)

### Option C: Email (if file is small enough)
- Attach `dist/Team Hub.dmg` to email
- Or use WeTransfer.com if file is too large

---

## Mac Installation Instructions (for Your Team)

### For Team Members Using Mac:

**Step 1: Download**
- Click the shared link you received
- Download `Team Hub.dmg`

**Step 2: Mount the Disk**
- Open **Downloads** folder
- Double-click `Team Hub.dmg`
- Wait for it to "mount" (shows a new disk on desktop with Team Hub icon)

**Step 3: Install**
- A window opens showing `Team Hub` app + Applications folder arrow
- **Drag** the `Team Hub` app icon to the `Applications` folder
- Wait for copy to complete

**Step 4: Verify Installation**
- Open **Finder** → **Applications** folder
- You should see `Team Hub` app
- (You can drag it to Dock for quick access)

**Step 5: First Launch**
- Double-click `Team Hub` in Applications
- macOS may ask: "Team Hub is from an unidentified developer"
  - Click "Open" button to confirm
  - (This only happens once)

**Step 6: Sign In**
- Enter your email and password
- Create account if you don't have one
- First person to sign up becomes admin automatically
- ✅ You're logged in! Next time you open it, you stay logged in

---

## Updating the App (Future Releases)

Whenever you make changes:

### 1. Update Version Number
Edit `package.json`:
```json
{
  "version": "1.0.1"  ← Change this (was 1.0.0)
}
```

### 2. Rebuild
```bash
npm run pack:mac
```

### 3. Re-share
- Delete old `Team Hub.dmg` from your cloud storage
- Upload new one from `dist/`
- Send new link to team with note: "Updated to v1.0.1"

### 4. Team Updates
- Existing users: Install normally (overwrites old version)
- OR: Delete old Team Hub from Applications, then install new one

---

## Troubleshooting

### "Cannot open Team Hub" error
- Right-click the app → **Open**
- Click **Open** in the dialog
- (macOS security check — only first time)

### App won't launch
**Check 1: Internet connection**
- Ensure WiFi/network is working
- Firebase needs to authenticate

**Check 2: Firestore database exists**
- Tell them to contact you if they get "No database" error
- You (admin) must create Firestore DB in Firebase Console

**Check 3: Reinstall**
```bash
# Delete from Applications
# Re-download Team Hub.dmg
# Re-install from scratch
```

### Data won't sync
- Check Firebase credentials in `.env` are correct
- Verify Firestore rules allow read/write
- Ask user to restart the app

---

## Files Reference

| File | Purpose |
|------|---------|
| `Team Hub.dmg` | **Main installer** — send this to Mac users |
| `Team Hub-1.0.0.zip` | Backup — unzip and run directly (no install needed) |
| `package.json` | Update version number before rebuilding |
| `.env` | Firebase credentials (must be correct) |
| `src/` | Source code (edit here for updates) |

---

## Quick Checklist Before Sharing

- [ ] `.env` file has correct Firebase credentials
- [ ] App runs locally with `npm run dev`
- [ ] All pages load without errors
- [ ] Login works
- [ ] You ran `npm run pack:mac`
- [ ] `dist/Team Hub.dmg` exists
- [ ] File is uploaded to cloud storage
- [ ] Share link works (test on different device)
- [ ] Shared with correct team member email addresses

---

## Support for Your Team

If a team member has issues:

1. **App won't open?** → Right-click → Open (once only)
2. **Stuck on login?** → Check Firebase credentials with you
3. **Data missing?** → Restart app, check internet
4. **Has questions?** → Direct them to you (you can check logs with `npm run dev`)

---

## Summary
1. Run `npm run pack:mac`
2. Upload `dist/Team Hub.dmg` to Google Drive
3. Share link with team
4. Team downloads → installs → signs in
5. Done! They stay logged in forever (or until they manually sign out)
