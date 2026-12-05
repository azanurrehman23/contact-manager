# Setup Guide — read this before running the app

This is the full project source package. The only values you must supply personally are the Firebase Web App configuration and your own hosting/repository account details.

## A. Firebase setup

1. Sign in at https://console.firebase.google.com/.
2. Create a project named `azan-contact-manager` (or another available project name).
3. Keep the project on the **Spark (free) plan**. Do not enable billing or upgrade.
4. In **Build → Authentication → Get started**, open **Sign-in method** and enable **Email/Password**.
5. In **Build → Firestore Database**, create a database. Choose production mode and select a region carefully.
6. Open **Project settings → General → Your apps → Add app → Web**. Register a web app named `Contact Manager`.
7. Copy the web app configuration values. The Firebase web config is not a service-account private key.
8. In the project folder, duplicate `.env.example` and name the copy `.env`.
9. Fill in all six `VITE_FIREBASE_*` values in `.env`, using the values from Firebase. Do not add quotation marks unless they are part of the actual value.
10. Open **Firestore Database → Rules**, replace the editor contents with `firestore.rules`, and click **Publish**.

## B. Run the project

Install Node.js (LTS), then open this folder in VS Code. Open Terminal and run:

```bash
npm install
npm run dev
```

Open the local address Vite prints, usually `http://localhost:5173`.

To test the production build locally:

```bash
npm run build
npm run preview
```

## C. Test all required features

1. Create a test account with an email you control.
2. Sign out, then sign in again.
3. Add a contact with a name and at least a phone number or email.
4. Search for that contact by name, phone, and email.
5. Edit the contact and check that the changed values remain after refresh.
6. Delete the contact and confirm it disappears.
7. Create a second test account in a private/incognito browser window. Confirm the second account sees no contacts from the first account.
8. Check Firebase Console → Firestore Data to see the `users/{uid}/contacts` structure.

## D. GitHub

1. Create a **public** repository, e.g. `contact-manager-firebase`.
2. Upload the project source folder contents. Include `README.md`, `PROJECT_OVERVIEW.md`, `SETUP_GUIDE.md`, and `firestore.rules`.
3. Do **not** upload `.env`, `node_modules`, or `dist`. `.gitignore` already excludes them.
4. Confirm the public repository opens without signing in.

## E. Vercel

1. Sign in to https://vercel.com/ and import the GitHub repository.
2. Vercel should detect Vite. Set build command to `npm run build` and output directory to `dist` if not detected.
3. Add all six environment variables from your local `.env` under Vercel Project → Settings → Environment Variables.
4. Deploy, then open the live URL.
5. In Firebase Authentication settings, add your Vercel hostname to **Authorized domains** if required.
6. Test signup, login, add, search, edit, and delete on the live site.

## F. Give instructor Viewer access

Use the exact instructor email address supplied by your teacher. In Firebase Console, open project permissions / users and permissions (or the linked Google Cloud IAM page), add the instructor, and grant **Viewer** only. Do not grant Editor or Owner. The assignment message shows `theibrarbashir` without a complete email domain, so confirm the exact email address before adding it.

## G. Final submission

Use `SUBMISSION_EMAIL.txt` as a template. Fill in your class/section, GitHub URL, Vercel URL, and Firebase Project ID. The assignment announcement's email recipient appears incomplete (`theibrarbashir`); confirm the full address with your instructor before sending.

## Troubleshooting

- **“Connect your Firebase project” screen:** `.env` is missing, has placeholder values, or Vite was not restarted after editing it.
- **auth/operation-not-allowed:** Enable Email/Password in Firebase Authentication.
- **auth/unauthorized-domain:** Add the deployed domain to Firebase Authentication → Settings → Authorized domains.
- **Missing or insufficient permissions:** Publish the supplied `firestore.rules`; verify you are signed in and that the collection path is `users/{your-auth-uid}/contacts`.
- **Build fails:** Use a current Node.js LTS version, then run `npm install` again.
