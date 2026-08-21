import React, { useState } from 'react'
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useAuth } from '../context/AuthContext'
import { Field, AppTextInput, PrimaryButton, Banner, Card, LinkText } from '../components/FormKit'
import { colors } from '../theme/colors'

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export default function LoginScreen() {
  const { logIn } = useAuth()
  const navigation = useNavigation<any>()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const emailError = touched && !isValidEmail(email) ? 'Enter a valid email address.' : ''
  const passwordError = touched && password.length === 0 ? 'Password is required.' : ''

  async function handleSubmit() {
    setTouched(true)
    if (!isValidEmail(email) || !password) return
    setLoading(true)
    const result = await logIn(email, password)
    setLoading(false)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    setFormError('')
    // Root navigator swaps to the authed stack automatically once
    // isAuthenticated flips true; nothing else to navigate here.
  }

  return (
    <KeyboardAvoidingView
      style={styles.shell}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Text style={styles.brand}>Vital Log</Text>
          <Text style={styles.eyebrow}>Sign in</Text>
          <Text style={styles.h2}>Welcome back</Text>
          <Text style={styles.p}>Track your BMI and weight trend across every profile.</Text>

          {!!formError && <Banner type="error">{formError}</Banner>}

          <Field label="Email" error={emailError}>
            <AppTextInput
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              invalid={!!emailError}
            />
          </Field>

          <Field label="Password" error={passwordError}>
            <AppTextInput
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              invalid={!!passwordError}
            />
            <Text
              style={styles.forgotLink}
              onPress={() => navigation.navigate('ForgotPassword')}
            >
              Forgot password?
            </Text>
          </Field>

          <PrimaryButton title="Sign in" onPress={handleSubmit} loading={loading} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <LinkText title="Sign up" onPress={() => navigation.navigate('SignUp')} />
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  card: { marginBottom: 0 },
  brand: { fontSize: 16, fontWeight: '800', color: colors.forestDeep, marginBottom: 12 },
  eyebrow: { fontSize: 12, fontWeight: '700', color: colors.forest, textTransform: 'uppercase', marginBottom: 4 },
  h2: { fontSize: 24, fontWeight: '800', color: colors.ink, marginBottom: 6 },
  p: { fontSize: 14, color: colors.inkSoft, marginBottom: 18 },
  forgotLink: { textAlign: 'right', marginTop: 6, color: colors.forestDeep, fontSize: 13, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  footerText: { color: colors.inkSoft, fontSize: 13 },
})
