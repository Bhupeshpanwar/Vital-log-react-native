import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react'
import { readJSON, writeJSON } from '../utils/storage'
import { useAuth } from './AuthContext'
import { WeightUnit, HeightUnit } from '../utils/bmi'

export interface WeightEntry {
  date: string
  weight: number
}

export interface Profile {
  id: string
  name: string
  gender: string
  dob: string
  heightUnit: HeightUnit
  height: number
  weightUnit: WeightUnit
  weight: number
  weightHistory: WeightEntry[]
}

interface Store {
  profiles: Profile[]
  activeProfileId: string | null
}

export interface NewProfileInput {
  name: string
  gender: string
  dob: string
  heightUnit: HeightUnit
  height: number | string
  weightUnit: WeightUnit
  weight: number | string
}

interface UserDataContextValue {
  profiles: Profile[]
  activeProfile: Profile | null
  activeProfileId: string | null
  isLoading: boolean
  addProfile: (details: NewProfileInput) => string
  updateProfileDetails: (id: string, updates: Partial<Profile>) => void
  addWeightEntry: (id: string, weight: number, date?: string) => void
  switchProfile: (id: string) => void
  deleteProfile: (id: string) => void
}

const UserDataContext = createContext<UserDataContextValue | null>(null)

function emptyStore(): Store {
  return { profiles: [], activeProfileId: null }
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export function UserDataProvider({ children }: { children: ReactNode }) {
  const { currentEmail } = useAuth()
  const storeKey = currentEmail ? `profiles:${currentEmail}` : null
  const [store, setStore] = useState<Store>(emptyStore())
  const [isLoading, setIsLoading] = useState(true)

  // Load the right bucket of data whenever the logged-in account changes.
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setIsLoading(true)
      if (!storeKey) {
        if (!cancelled) {
          setStore(emptyStore())
          setIsLoading(false)
        }
        return
      }
      const loaded = await readJSON<Store>(storeKey, emptyStore())
      if (!cancelled) {
        setStore(loaded)
        setIsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [storeKey])

  function persist(next: Store) {
    setStore(next)
    if (storeKey) writeJSON(storeKey, next)
  }

  const activeProfile = useMemo(
    () => store.profiles.find(p => p.id === store.activeProfileId) || null,
    [store]
  )

  function addProfile(details: NewProfileInput): string {
    const id = 'p_' + Date.now() + '_' + Math.floor(Math.random() * 1000)
    const profile: Profile = {
      id,
      name: details.name || 'My Profile',
      gender: details.gender,
      dob: details.dob || '',
      heightUnit: details.heightUnit,
      height: Number(details.height),
      weightUnit: details.weightUnit,
      weight: Number(details.weight),
      weightHistory: [{ date: todayStr(), weight: Number(details.weight) }],
    }
    persist({
      profiles: [...store.profiles, profile],
      activeProfileId: id,
    })
    return id
  }

  function updateProfileDetails(id: string, updates: Partial<Profile>) {
    const profiles = store.profiles.map(p => {
      if (p.id !== id) return p
      const next: Profile = { ...p, ...updates } as Profile
      // If weight changed, log a fresh history point for today.
      if (updates.weight !== undefined && Number(updates.weight) !== p.weight) {
        const history = [...p.weightHistory]
        const idx = history.findIndex(h => h.date === todayStr())
        if (idx >= 0) history[idx] = { date: todayStr(), weight: Number(updates.weight) }
        else history.push({ date: todayStr(), weight: Number(updates.weight) })
        next.weightHistory = history
      }
      return next
    })
    persist({ ...store, profiles })
  }

  function addWeightEntry(id: string, weight: number, date?: string) {
    const d = date || todayStr()
    const profiles = store.profiles.map(p => {
      if (p.id !== id) return p
      const history = [...p.weightHistory]
      const idx = history.findIndex(h => h.date === d)
      if (idx >= 0) history[idx] = { date: d, weight: Number(weight) }
      else history.push({ date: d, weight: Number(weight) })
      history.sort((a, b) => a.date.localeCompare(b.date))
      return { ...p, weight: Number(weight), weightHistory: history }
    })
    persist({ ...store, profiles })
  }

  function switchProfile(id: string) {
    persist({ ...store, activeProfileId: id })
  }

  function deleteProfile(id: string) {
    const profiles = store.profiles.filter(p => p.id !== id)
    const activeProfileId =
      store.activeProfileId === id ? profiles[0]?.id || null : store.activeProfileId
    persist({ profiles, activeProfileId })
  }

  const value: UserDataContextValue = {
    profiles: store.profiles,
    activeProfile,
    activeProfileId: store.activeProfileId,
    isLoading,
    addProfile,
    updateProfileDetails,
    addWeightEntry,
    switchProfile,
    deleteProfile,
  }

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}

export function useUserData() {
  const ctx = useContext(UserDataContext)
  if (!ctx) throw new Error('useUserData must be used inside UserDataProvider')
  return ctx
}
