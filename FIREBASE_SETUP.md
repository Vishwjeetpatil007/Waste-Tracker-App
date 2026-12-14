# Connecting WasteTrackApp to Firebase

This frontend is already wired through three modular service files so you can swap in Firebase step-by-step without rewriting any React UI components:

- `src/lib/firebaseTemplate.ts` — Firebase app initialization template
- `src/services/authService.ts` — Authentication & role lookup
- `src/services/storageService.ts` — Photo validation & Cloud Storage upload
- `src/services/complaintService.ts` — Firestore complaint records & atomic status updates

---

## Step 1: Create Your Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Add project**.
2. Name it `wastetrackapp` and finish creating the project.
3. In **Project Overview**, click the **Web (`</>`)** icon to register a web app.
4. Copy the config values into a new `.env` file in the project root (see `.env.example`):

```env
VITE_FIREBASE_API_KEY="your-api-key"
VITE_FIREBASE_AUTH_DOMAIN="your-project-id.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="your-project-id"
VITE_FIREBASE_STORAGE_BUCKET="your-project-id.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="your-messaging-sender-id"
VITE_FIREBASE_APP_ID="your-app-id"
```

---

## Step 2: Enable Firebase Services

1. **Authentication**: Go to **Build -> Authentication -> Get Started -> Sign-in method** and enable **Email/Password**.
2. **Cloud Firestore**: Go to **Build -> Firestore Database -> Create database**, pick a region close to you, and start in **Production mode**.
3. **Cloud Storage**: Go to **Build -> Storage -> Get Started** and enable Cloud Storage.

---

## Step 3: Install the Firebase SDK

```bash
npm install firebase
```

Then uncomment the initialization code in `src/lib/firebaseTemplate.ts` and replace the localStorage/IndexedDB calls in `authService.ts`, `storageService.ts`, and `complaintService.ts` using the inline comments provided in each file.

---

## Step 4: Deploy Security Rules

Copy the provided rule files into Firebase Console (or deploy via `firebase deploy --only firestore:rules,storage`):

- **Firestore Rules**: Copy `/firestore.rules` into **Firestore Database -> Rules -> Publish**.
- **Storage Rules**: Copy `/storage.rules` into **Storage -> Rules -> Publish**.

---

## Step 5: Create Your First Admin Account Securely

Public sign-up only creates `resident` accounts (enforced by both the UI and `firestore.rules`). To create your first Admin:

1. In Firebase Console, go to **Authentication -> Users -> Add user**.
2. Enter your admin email (for example `admin@wastetrack.app`) and a strong password, then click **Add user**.
3. Copy the newly generated **User UID**.
4. Go to **Firestore Database -> Data -> Start collection** and create collection `users`.
5. Add a document with **Document ID = `<that User UID>`** and these fields:
   - `uid` (string): `<that User UID>`
   - `name` (string): `Municipal Sanitation Admin`
   - `email` (string): `admin@wastetrack.app`
   - `role` (string): `admin`
   - `createdAt` (string): ISO timestamp (e.g. `2026-04-01T00:00:00.000Z`)
6. Sign in through the **Admin Login** tab in WasteTrackApp.
