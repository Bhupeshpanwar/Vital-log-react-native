import React from 'react'
import { View, ActivityIndicator, TouchableOpacity, Text, StyleSheet } from 'react-native'
import { NavigationContainer, DefaultTheme } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { useAuth } from '../context/AuthContext'
import { useUserData } from '../context/UserDataContext'

import LoginScreen from '../screens/LoginScreen'
import SignUpScreen from '../screens/SignUpScreen'
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen'
import OnboardingDetailsScreen from '../screens/OnboardingDetailsScreen'
import DashboardScreen from '../screens/DashboardScreen'
import SettingsScreen from '../screens/SettingsScreen'
import { colors } from '../theme/colors'

const AuthStackNav = createNativeStackNavigator()
const AppStackNav = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.forest },
}

// Equivalent of the web routes:
//   /login, /signup, /forgot-password  (public)
function AuthStack() {
  return (
    <AuthStackNav.Navigator screenOptions={{ headerShown: false }}>
      <AuthStackNav.Screen name="Login" component={LoginScreen} />
      <AuthStackNav.Screen name="SignUp" component={SignUpScreen} />
      <AuthStackNav.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStackNav.Navigator>
  )
}

// Equivalent of Topbar's NavLinks to /dashboard and /settings.
function MainTabs() {
  const { logOut } = useAuth()
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerRight: () => (
          <TouchableOpacity style={styles.signOut} onPress={() => logOut()}>
            <Text style={styles.signOutText}>Sign out</Text>
          </TouchableOpacity>
        ),
        headerTitle: 'Vital Log',
        tabBarActiveTintColor: colors.forest,
        tabBarInactiveTintColor: colors.inkSoft,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  )
}

// Equivalent of the ProtectedRoute-wrapped routes:
//   /onboarding, /dashboard, /settings
function AppStack({ initialRouteName }: { initialRouteName: 'Onboarding' | 'Main' }) {
  return (
    <AppStackNav.Navigator initialRouteName={initialRouteName}>
      <AppStackNav.Screen
        name="Onboarding"
        component={OnboardingDetailsScreen}
        options={{ title: 'Your details', headerBackVisible: false }}
      />
      <AppStackNav.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
    </AppStackNav.Navigator>
  )
}

export default function RootNavigator() {
  const { isAuthenticated, isLoading: authLoading } = useAuth()

  return (
    <NavigationContainer theme={navTheme}>
      {authLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.forest} size="large" />
        </View>
      ) : isAuthenticated ? (
        <AuthedGate />
      ) : (
        <AuthStack />
      )}
    </NavigationContainer>
  )
}

// Split out so useUserData (which depends on being logged in) is only
// mounted once isAuthenticated is true - mirrors UserDataContext's
// per-account bucket loading on the web.
function AuthedGate() {
  const { profiles, isLoading } = useUserData()

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.forest} size="large" />
      </View>
    )
  }

  return <AppStack initialRouteName={profiles.length === 0 ? 'Onboarding' : 'Main'} />
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  signOut: { marginRight: 12 },
  signOutText: { color: colors.forestDeep, fontWeight: '600', fontSize: 13 },
})
