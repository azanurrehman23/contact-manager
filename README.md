# Contact Manager — CS-208 Firebase Assignment

**Student:** Azan Rahman  
**Roll Number:** S25BDOCS1M01128  
**Assigned project:** Contact Manager  
**Required functionality:** Save personal contacts, search and edit contact details.

A responsive React web application using Firebase Authentication and Cloud Firestore. Users can create an account, sign in, add contacts, view their contacts, search by name/phone/email/notes, edit entries, and delete entries.

## Technology

- React 18 + Vite
- Firebase Authentication (Email/Password)
- Cloud Firestore
- Firestore Security Rules
- Vercel-ready deployment

## 1. Requirements

Install:
- Node.js 20 or later
- npm
- A Google account for Firebase
- A GitHub account for source-code hosting
- A Vercel account for deployment

## 2. Create Firebase project

1. Open https://console.firebase.google.com/ and create a project.
2. Use the free **Spark** plan. Do not enable paid services.
3. In **Build → Authentication → Get started → Sign-in method**, enable **Email/Password**.
4. In **Build → Firestore Database**, create a database in production mode.
5. Choose a region near your users. Database location cannot easily be changed later.
6. Open Project settings → General → Your apps → Add app → Web.
7. Register the app and copy the Firebase web configuration values.
8. In Firestore → Rules, publish the contents of `firestore.rules` from this repository.

## 3. Run locally

```bash
npm install
cp .env.example .env
```

Open `.env` and replace each placeholder with the matching value from Firebase Project settings. Use the exact values from the Firebase web app configuration:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Then run:

```bash
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## 4. Firestore data structure

Each user's contacts are stored under their own UID:

```text
users
  └── {userId}
      └── contacts
          └── {contactId}
              ├── name: string
              ├── phone: string
              ├── email: string
              ├── notes: string
              ├── createdAt: timestamp
              └── updatedAt: timestamp
```

## 5. CRUD implementation

- **Create:** `addDoc()` adds a contact.
- **Read:** `onSnapshot()` reads and listens for the signed-in user's contacts.
- **Update:** `updateDoc()` edits a selected contact.
- **Delete:** `deleteDoc()` removes a contact after confirmation.
- **Search:** Client-side filtering checks name, phone, email, and notes.

## 6. Security Rules

The `firestore.rules` file restricts each contact collection to the authenticated owner (`request.auth.uid == userId`). It validates important contact fields and limits their lengths. Publish these rules in Firebase Console before testing.

Never use open rules such as `allow read, write: if true;` for this project.

## 7. Deploy to Vercel

1. Push the complete project to a **public GitHub repository**.
2. Open https://vercel.com/ and import that repository.
3. Vercel normally detects Vite automatically:
   - Build command: `npm run build`
   - Output directory: `dist`
4. In Vercel → Project → Settings → Environment Variables, add all six `VITE_FIREBASE_*` values from your local `.env`.
5. Redeploy after adding environment variables.
6. Open the deployed link and test signup, login, create, search, edit, and delete.
7. In Firebase Authentication → Settings → Authorized domains, ensure your Vercel domain is listed if sign-in is blocked.

## 8. Add teacher as Firebase Viewer

After confirming the correct teacher email address:
1. Open Firebase Console → Project settings → Users and permissions (or Google Cloud IAM, depending on the console view).
2. Add the teacher's exact email address.
3. Grant **Viewer** access only.
4. Do not grant Owner or Editor access.

## 9. Final testing checklist

- [ ] Signup with a new email
- [ ] Sign out and sign in again
- [ ] Add a contact with a name and phone or email
- [ ] See the contact appear in the list
- [ ] Search by name, phone, and email
- [ ] Edit a contact and verify the saved values
- [ ] Delete a contact
- [ ] Sign in with a second test account and verify it cannot see the first account's contacts
- [ ] Verify Firestore rules are published
- [ ] Verify Vercel live deployment works
- [ ] Add teacher with Viewer access
- [ ] Include GitHub URL, Vercel URL, Firebase Project ID, and student details in submission email

## 10. Important notes

- Firebase web configuration is included in the frontend environment variables. Firebase API keys identify the project; **Firestore Security Rules and Authentication protect the data**. Do not put service-account private keys or Admin SDK credentials in this frontend project.
- Do not commit `.env` to GitHub. Keep real credentials in your local `.env` and Vercel environment settings.
- This project uses Firebase Authentication and Cloud Firestore only. Keep the Firebase project on the free Spark plan and monitor Firebase usage.
- The app requires your own Firebase configuration before it can run. The source code alone cannot create or deploy a Firebase project on your behalf.
