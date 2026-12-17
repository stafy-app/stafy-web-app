import { initializeApp, getApps, getApp } from 'firebase/app'
import { browserLocalPersistence, browserSessionPersistence, getAuth, indexedDBLocalPersistence, initializeAuth, type Auth } from 'firebase/auth'

// Same Firebase project as stafy-mobile ("stafy-app") — managers and
// employees share one Auth pool; the backend verifies both via the same
// Firebase Admin SDK. Keep these in sync with stafy-mobile/src/services/firebase.ts.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

// Dev builds keep the Firebase session per tab (sessionStorage) instead of a persistent one. The Firebase project is
// shared with production, so a session left over from a real account would otherwise follow every local run and act
// on that account. Production keeps a persistent session: localStorage first, IndexedDB as fallback (an existing
// IndexedDB session is migrated). IndexedDB-first and the SDK's redirect iframe (loaded by `getAuth`) are slow to
// start in an iOS home-screen app. The app only signs in with email and password, so no popup/redirect resolver.
const persistence = import.meta.env.DEV ? browserSessionPersistence : [browserLocalPersistence, indexedDBLocalPersistence]

function createAuth(): Auth {
  try {
    return initializeAuth(app, { persistence })
  } catch {
    return getAuth(app) // already initialised (hot reload)
  }
}

export const auth: Auth = createAuth()
