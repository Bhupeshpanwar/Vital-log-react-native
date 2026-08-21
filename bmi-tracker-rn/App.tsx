import React from 'react'
import { StatusBar } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { AuthProvider } from './src/context/AuthContext'
import { UserDataProvider } from './src/context/UserDataContext'
import RootNavigator from './src/navigation/RootNavigator'

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AuthProvider>
        <UserDataProvider>
          <RootNavigator />
        </UserDataProvider>
      </AuthProvider>
    </SafeAreaProvider>
  )
}
