import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { readJSON, writeJSON } from '../utils/storage'
import { b64Encode, b64Decode } from '../utils/base64'

// NOTE ON SECURITY: This app intentionally has no backend (Firebase and
// Google Sign-In were explicitly excluded from scope). Accounts are kept in
// AsyncStorage and passwords are obfuscated with a simple reversible encode
// (NOT a real hash) just so a raw password string never sits in storage
// verbatim. This is fine for a local demo/assignment build but is NOT
// production-grade auth - swap in Firebase Auth (or a real backend) later.

type Account = { email: string; password: string; createdAt: number }
type Accounts = Record<string, Account>

type Result = { ok: true } | { ok: false; error: string }

interface AuthContextValue {
  currentEmail: string | null
  isAuthenticated: boolean
  isLoading: boolean
  signUp: (email: string, password: string) => Promise<Result>
  logIn: (email: string, password: string) => Promise<Result>
  logOut: () => Promise<void>
  resetPassword: (email: string, newPassword: string) => Promise<Result>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function encode(str: string) {
  try {
    return b64Encode(str)
  } catch {
    return str
  }
}
function decode(str: string) {
  try {
    return b64Decode(str)
  } catch {
    return str
  }
}

const ACCOUNTS_KEY = 'accounts'
const SESSION_KEY = 'session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentEmail, setCurrentEmail] = useState<string | null>(null)
  const [accounts, setAccounts] = useState<Accounts>({})
  const [isLoading, setIsLoading] = useState(true)

  // Hydrate from AsyncStorage once on mount.
  useEffect(() => {
    ;(async () => {
      const [savedAccounts, savedSession] = await Promise.all([
        readJSON<Accounts>(ACCOUNTS_KEY, {}),
        readJSON<string | null>(SESSION_KEY, null),
      ])
      setAccounts(savedAccounts)
      setCurrentEmail(savedSession)
      setIsLoading(false)
    })()
  }, [])

  async function signUp(email: string, password: string): Promise<Result> {
    const key = email.trim().toLowerCase()
    if (accounts[key]) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    const next = { ...accounts, [key]: { email: key, password: encode(password), createdAt: Date.now() } }
    setAccounts(next)
    setCurrentEmail(key)
    await writeJSON(ACCOUNTS_KEY, next)
    await writeJSON(SESSION_KEY, key)
    return { ok: true }
  }

  async function logIn(email: string, password: string): Promise<Result> {
    const key = email.trim().toLowerCase()
    const acc = accounts[key]
    if (!acc) return { ok: false, error: 'No account found for that email.' }
    if (decode(acc.password) !== password) return { ok: false, error: 'Incorrect password.' }
    setCurrentEmail(key)
    await writeJSON(SESSION_KEY, key)
    return { ok: true }
  }

  async function logOut() {
    setCurrentEmail(null)
    await writeJSON(SESSION_KEY, null)
  }

  async function resetPassword(email: string, newPassword: string): Promise<Result> {
    const key = email.trim().toLowerCase()
    if (!accounts[key]) return { ok: false, error: 'No account found for that email.' }
    const next = { ...accounts, [key]: { ...accounts[key], password: encode(newPassword) } }
    setAccounts(next)
    await writeJSON(ACCOUNTS_KEY, next)
    return { ok: true }
  }

  const value: AuthContextValue = {
    currentEmail,
    isAuthenticated: !!currentEmail,
    isLoading,
    signUp,
    logIn,
    logOut,
    resetPassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
