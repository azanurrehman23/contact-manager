# Contact Manager

**Student:** Azan ur Rehman  
**Course:** CS-208  
**Roll Number:** S25BDOCS1M01128  
**Project:** Contact Manager

A responsive React + Vite contact manager using Firebase Authentication and Cloud Firestore.

## Features
- Email/password account registration and sign in
- User-specific private contact records
- Create, read, update and delete contacts
- Search contacts by name, phone, email or notes
- Firestore security rules restrict each user to their own contacts
- Responsive layout for desktop and mobile

## Firebase setup
1. Create/use Firebase project `azan-contact-manager` on the Spark (free) plan.
2. Add a Web App in Project settings.
3. Enable Authentication → Sign-in method → Email/Password.
4. Create a Cloud Firestore database.
5. Publish the included `firestore.rules`.
6. Copy the Web App configuration values into the Vercel environment variables listed in `.env.example`.

The app stores contacts at `users/{uid}/contacts/{contactId}`. It creates collections/documents automatically when the first contact is saved; do not manually create a `users` collection.

## Run locally
```bash
npm install
cp .env.example .env
# Fill .env with your Firebase Web App values
npm run dev
```

## Deploy to Vercel
Import the public GitHub repository into Vercel, use the Vite framework preset, and add all six `VITE_FIREBASE_*` variables for Production (and Preview/Development if needed). Redeploy after changing variables.

## Security
The Firestore rules require authentication and match the signed-in user's UID to the userId path. Firebase web config is client-side configuration; Firestore Security Rules enforce data access.
