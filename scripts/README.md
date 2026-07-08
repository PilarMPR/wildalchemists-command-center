# Admin scripts

One-time / occasional maintenance scripts that use the **Firebase Admin SDK**. They
run **locally on your machine**, never in the browser or CI, and bypass Firestore
rules — so they need a service-account key.

Membership is **doc-based**: access = a non-disabled `projects/hotPotato/members/<uid>`
doc. Day-to-day teammate management (create / role / revoke) happens in the app's
**Team** screen; these scripts are for the one-time seed and for resets.

## 1. Get a service-account key

Firebase Console → ⚙ **Project settings** → **Service accounts** →
**Generate new private key**. Save the downloaded JSON as `service-account.json` in
the repo root. **It is gitignored — never commit it.** (Or point
`GOOGLE_APPLICATION_CREDENTIALS` at it.)

## 2. Enable Email/Password sign-in (once)

Firebase Console → **Authentication** → **Sign-in method** → enable both
**Google** (owner) and **Email/Password** (teammate name + code). Without
Email/Password, creating teammates fails with `auth/operation-not-allowed`.

## 3. Seed the project (once)

Sign in once with your Google account at the app (you'll see "not authorized" —
that's expected; it just creates your Auth record), then:

```bash
node scripts/seed.mjs you@wildalchemists.com
```

Creates `projects/hotPotato`, the owner `members/` doc (which grants owner access
immediately — no claim refresh), and the Card-ID counter.

## 4. Add another Google/owner account (optional)

Teammates are created in the Team screen. To grant an **owner** who signs in with
Google (have them sign in once first):

```bash
node scripts/setMember.mjs marco@wildalchemists.com owner
```

Roles: `owner` (members/settings/project) or `editor` (cards & sprints). Access is
live immediately.

## 5. Reset a teammate's code

Teammates sign in with a name + code. A code reset can't run in the browser, so:

```bash
node scripts/setPassword.mjs alice <new-code>     # or pass the full email
```

## 6. Hard-delete a teammate / clean up an orphan

In-app **Revoke** just disables the member doc. To fully remove the Auth account
too — or to clean up an orphan (account created but member doc write failed):

```bash
node scripts/deleteUser.mjs alice          # removes Auth account + member doc
```

## Deploy security rules

Rules live in `../firestore.rules` and deploy separately from the website:

```bash
npx firebase-tools deploy --only firestore:rules --project <your-project-id>
```
