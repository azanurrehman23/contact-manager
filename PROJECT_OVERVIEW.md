# Project Overview — Contact Manager

**Course:** CS-208  
**Student name:** Azan ur Rehman  
**Roll number:** S25BDOCS1M01128  
**Assigned project:** Contact Manager

## Problem statement
People need a simple way to keep personal contact details together and quickly find or update them. Contact Manager provides a private, account-based address book.

## Scope and features
- Create an account using email and password.
- Sign in and sign out.
- Add a contact with a name, phone number, email address, and optional notes.
- View the signed-in user's saved contacts.
- Search contacts by name, phone, email, or notes.
- Edit a saved contact.
- Delete a contact after confirmation.
- Keep each user's records isolated using Firestore Security Rules.
- Responsive layout for desktop and mobile screens.

## Database design
Collection path: `users/{userId}/contacts/{contactId}`

| Field | Type | Purpose |
|---|---|---|
| name | string | Contact's full name |
| phone | string | Phone number |
| email | string | Email address |
| notes | string | Optional note |
| createdAt | timestamp | Creation time |
| updatedAt | timestamp | Last update time |

## CRUD mapping
| Operation | Firebase method | Application feature |
|---|---|---|
| Create | `addDoc()` | Add contact |
| Read | `onSnapshot()` | Display live contact list |
| Update | `updateDoc()` | Edit contact |
| Delete | `deleteDoc()` | Delete contact |

## Security model
The Firestore rules require an authenticated user and compare the authenticated UID with the `{userId}` path segment. A user can access only the contacts stored below their own UID. The rules also validate important fields and limit their lengths.

## Important implementation boundary
The source package is complete as an application template, but it cannot contain a real Firebase project configuration, GitHub repository URL, Vercel deployment URL, or instructor access grant because those must be created in the student's own accounts. Follow `SETUP_GUIDE.md` to connect and publish the app.
