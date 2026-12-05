# Manual Test Cases

| ID | Test | Expected result |
|---|---|---|
| TC-01 | Sign up with a valid email and password | Account is created and app opens |
| TC-02 | Sign in with correct credentials | User reaches their contact list |
| TC-03 | Sign in with incorrect credentials | Friendly error is shown |
| TC-04 | Add a contact with name and phone | Contact appears in the list |
| TC-05 | Add a contact with name and email | Contact appears in the list |
| TC-06 | Search by name | Matching contacts are shown |
| TC-07 | Search by phone or email | Matching contacts are shown |
| TC-08 | Edit a contact | Updated details appear |
| TC-09 | Delete a contact and confirm | Contact is removed |
| TC-10 | Delete a contact and cancel | Contact remains |
| TC-11 | Sign in as another user | First user's contacts are not visible |
| TC-12 | Sign out | User returns to sign-in screen |
| TC-13 | Open on a mobile-sized screen | Layout remains usable |

Record actual results after testing the connected Firebase project. Do not mark tests as passed until you have run them.
