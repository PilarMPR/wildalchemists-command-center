# Admin scripts

One-time / occasional maintenance scripts that use the **Firebase Admin SDK**. They
run **locally on your machine**, never in the browser or CI, and bypass Firestore
rules — so they need a service-account key.

## 1. Get a service-account key

Firebase Console → ⚙ **Project settings** → **Service accounts** →
**Generate new private key**. Save the downloaded JSON as `service-account.json` in
the repo root. **It is gitignored — never commit it.** (Or point
`GOOGLE_APPLICATION_CREDENTIALS` at it.)

> Sign-in is **Google**. A person's Firebase Auth account is created automatically
> the first time they sign in — so they must sign in once (they'll see an
> "not authorized" screen) before you can grant them access by email.

## 2. Seed the project (once)

Sign in once with your Google account at the app (you'll see "not authorized" —
that's expected; it just creates your Auth record), then:

```bash
node scripts/seed.mjs you@wildalchemists.com
```

Creates `projects/hotPotato`, the owner `members/` doc, the Card-ID counter, and
grants the owner the `{ member: true, role: 'owner' }` claim. Sign out and back in
to pick up the claim.

## 3. Grant a teammate access

Have them sign in once with Google, then:

```bash
node scripts/setClaims.mjs marco@wildalchemists.com editor
```

Roles: `owner` (can edit members/settings/project) or `editor` (cards & sprints).
The user must **sign out and back in** for the claim to take effect.

## Deploy security rules

Rules live in `../firestore.rules` and deploy separately from the website:

```bash
npx firebase-tools deploy --only firestore:rules --project <your-project-id>
```
