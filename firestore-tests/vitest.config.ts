import { defineConfig } from 'vitest/config'

// Separate config for the emulator-backed rules tests. The default `npm test`
// never picks these up (they're `*.emulator.ts`, not `*.test.ts`); `npm run
// test:rules` runs them through `firebase emulators:exec` with this config.
export default defineConfig({
  test: {
    include: ['firestore-tests/**/*.emulator.ts'],
    environment: 'node',
    testTimeout: 15000,
    hookTimeout: 15000,
  },
})
