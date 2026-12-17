import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth'
import { getAuth as getAuthApi } from '@stafy/api/generated/endpoints/auth/auth'
import { auth } from '@stafy/services/firebase'
import { mapAuthError, OrphanRegistrationError } from '@stafy/utils/authError'
import { consumeBlockedMessage } from '@stafy/utils/authBlockedMessage'
import { AuthContext, type CompleteRegistrationData, type RegisterData } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [authResolved, setAuthResolved] = useState(false)

  // onAuthStateChanged fires the instant signInWithEmailAndPassword/
  // createUserWithEmailAndPassword resolve internally — before login()/register()
  // below get a chance to call the backend. Without this guard, the listener's
  // hydration path races ahead of the backend call. login()/register() set
  // firebaseUser themselves on success; the listener only handles cold-start
  // hydration and out-of-band sign-outs while this ref is false.
  const isAuthenticating = useRef(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (isAuthenticating.current) return
      setFirebaseUser(user)
      setAuthResolved(true)
    })
    return unsubscribe
  }, [])

  async function login(email: string, password: string) {
    isAuthenticating.current = true
    try {
      await signInWithEmailAndPassword(auth, email, password)

      try {
        await getAuthApi().loginUser()
      } catch (backendError: unknown) {
        const status = (backendError as { response?: { status?: number } })?.response?.status
        if (status === 404) {
          // Firebase account exists but the backend row doesn't — a previous
          // registration attempt was interrupted before the backend call
          // completed. Reflect the real Firebase session in context state
          // (the happy-path setFirebaseUser below never runs) so the
          // /complete-registration gate sees a signed-in user.
          setFirebaseUser(auth.currentUser)
          throw new OrphanRegistrationError()
        }
        throw backendError
      }

      setFirebaseUser(auth.currentUser)
    } catch (error) {
      if (error instanceof OrphanRegistrationError) {
        throw error
      }
      throw new Error(mapAuthError(error), { cause: error })
    } finally {
      isAuthenticating.current = false
    }
  }

  async function register({ firstName, lastName, email, password, role }: RegisterData) {
    isAuthenticating.current = true
    try {
      await createUserWithEmailAndPassword(auth, email, password)

      try {
        // accept_terms: both registration forms only submit with LegalConsentCheckbox ticked.
        await getAuthApi().registerUser({ first_name: firstName, last_name: lastName, role, accept_terms: true })
      } catch (backendError) {
        // Firebase account now exists but the backend row doesn't (network blip,
        // backend down). Deliberately not rolled back — deletion can itself fail
        // offline, and a half-rolled-back state is worse than a recoverable one.
        // The user recovers via /complete-registration, reached from login()'s
        // OrphanRegistrationError (see completeRegistration() below).
        throw new Error('Cont creat, dar înregistrarea pe server a eșuat. Contactează administratorul.', {
          cause: backendError,
        })
      }

      setFirebaseUser(auth.currentUser)
    } catch (error) {
      throw new Error(mapAuthError(error), { cause: error })
    } finally {
      isAuthenticating.current = false
    }
  }

  // Finishes provisioning the backend row for a Firebase account that
  // already exists — the orphan-registration recovery path. auth.currentUser
  // is guaranteed to be set here: this is only reachable via login()'s
  // OrphanRegistrationError, which fires after signInWithEmailAndPassword
  // already succeeded. The original register() attempt never persisted a
  // role (it failed before the backend call completed), so this form asks
  // for it again.
  async function completeRegistration({ firstName, lastName, role }: CompleteRegistrationData) {
    try {
      if (!auth.currentUser) {
        throw new Error('Sesiunea a expirat. Te rugăm să te autentifici din nou.')
      }

      try {
        await getAuthApi().registerUser({ first_name: firstName, last_name: lastName, role, accept_terms: true })
      } catch (backendError) {
        throw new Error('Nu am putut termina înregistrarea. Mai încearcă puțin mai târziu.', {
          cause: backendError,
        })
      }

      setFirebaseUser(auth.currentUser)
    } catch (error) {
      throw new Error(mapAuthError(error), { cause: error })
    }
  }

  async function logout() {
    consumeBlockedMessage() // drop a pending notice so it can't show on the login screen of whoever signs in next
    await signOut(auth)
    queryClient.clear()
    setFirebaseUser(null)
  }

  return (
    <AuthContext.Provider
      value={{ firebaseUser, authResolved, login, register, completeRegistration, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}
