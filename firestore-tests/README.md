# Firestore rules tests

`rules.emulator.ts` verifies [../firestore.rules](../firestore.rules) against the
**Firestore emulator** using `@firebase/rules-unit-testing`. It covers the
doc-based membership gate (member / non-member / disabled), self-read of your own
member doc, and role-based writes (editor vs. owner, card `updatedBy` validation).

These are **separate from `npm test`** — the file is `*.emulator.ts`, not
`*.test.ts`, so the normal unit suite ignores it.

## Run

```bash
npm run test:rules
```

This wraps the tests in `firebase emulators:exec` (via `npx firebase-tools`), which
starts a throwaway Firestore emulator on port 8080, runs vitest against it, and
shuts it down. It uses the fake project id `demo-hotpotato`, so it never touches a
real Firebase project or needs credentials.

## Prerequisites

- **Java (JRE)** — the emulator is a Java process. Check with `java -version`.
- **Network** on first run — `firebase-tools` downloads the emulator jar once.

On Debian/Ubuntu/Mint, install a JRE (one-time, needs sudo):

```bash
sudo apt update && sudo apt install -y default-jre
```
