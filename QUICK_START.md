# Team Hub Mac Build — Quick Start (5 Minutes)

## For You (Developer)

### First Time Only
```bash
cd /path/to/TEAM\ HUB\ CLAUDE
npm install
```

### Build the App
```bash
npm run pack:mac
```
Creates: `dist/Team Hub.dmg` (~100 MB, takes 2-3 min)

### Share with Team
1. Upload `dist/Team Hub.dmg` to Google Drive
2. Get shareable link
3. Send to team members

---

## For Your Team Members

### Installation (Mac)
1. **Download** `Team Hub.dmg` from the link
2. **Double-click** the file (mounts disk)
3. **Drag** Team Hub icon → Applications folder
4. **Wait** for copy to finish
5. **Launch** from Applications folder
6. First time: Right-click → **Open** (confirm the prompt)
7. **Sign in** with email/password
8. ✅ **Done** — logged in, will stay logged in!

### Next Time
- Just open from Applications (or Dock)
- Already logged in ✓
- No password needed ✓

---

## Updating

When you make changes:
```bash
# 1. Edit code
# 2. Update version in package.json
# 3. Rebuild
npm run pack:mac

# 4. Upload new dist/Team Hub.dmg to cloud
# 5. Send link to team ("Updated to v1.0.1")
```

---

## Need Help?
- See `MAC_BUILD_GUIDE.md` for detailed troubleshooting
- Verify `.env` has Firebase credentials
- Check `npm run dev` works locally first
