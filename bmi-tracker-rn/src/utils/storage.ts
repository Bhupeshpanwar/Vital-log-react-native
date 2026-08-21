// Small async wrapper around AsyncStorage so the rest of the app never
// touches AsyncStorage directly. Mirrors the web app's storage.js API,
// but every call is async (RN has no synchronous localStorage).

import AsyncStorage from '@react-native-async-storage/async-storage'

const NS = 'vitallog:'

export async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(NS + key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch (e) {
    console.error('storage read failed', key, e)
    return fallback
  }
}

export async function writeJSON(key: string, value: unknown): Promise<boolean> {
  try {
    await AsyncStorage.setItem(NS + key, JSON.stringify(value))
    return true
  } catch (e) {
    console.error('storage write failed', key, e)
    return false
  }
}

export async function removeKey(key: string): Promise<void> {
  await AsyncStorage.removeItem(NS + key)
}
