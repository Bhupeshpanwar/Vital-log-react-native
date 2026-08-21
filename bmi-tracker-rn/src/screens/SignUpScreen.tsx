import React, { useState } from 'react'
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useAuth } from '../context/AuthContext'
import { Field, AppTextInput, PrimaryButton, Banner, Card, LinkText } from '../components/FormKit'
import { colors } from '../theme/colors'

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}

export default function SignUpScreen() {
  const { signUp } = useAuth()
  const navigation = useNavigation<any>()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [agree, setAgree] = useState(false)
  const [touched, setTouched] = useState(false)
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const emailError = touched && !isValidEmail(email) ? 'Enter a valid email address.' : ''
  const passwordError = touched && password.length < 6 ? 'Use at least 6 characters.' : ''
  const confirmError = touched && confirm !== password ? 'Passwords do not match.' : ''
  const agreeError = touched && !agree ? 'You must accept the privacy policy to continue.' : ''

  async function handleSubmit() {
    setTouched(true)
    if (!isValidEmail(email) || password.length < 6 || confirm !== password || !agree) return
    setLoading(true)
    const result = await signUp(email, password)
    setLoading(false)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    setFormError('')
    // Root navigator will land on Onboarding automatically since the new
    // account has no profiles yet.
  }

  return (
    <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Text style={styles.brand}>Vital Log</Text>
          <Text style={styles.eyebrow}>Create account</Text>
          <Text style={styles.h2}>Set up Vital Log</Text>
          <Text style={styles.p}>Register with email and password to start tracking.</Text>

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
              placeholder="At least 6 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              invalid={!!passwordError}
            />
          </Field>

          <Field label="Confirm password" error={confirmError}>
            <AppTextInput
              placeholder="Repeat password"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              invalid={!!confirmError}
            />
          </Field>

          <TouchableOpacity style={styles.agreeRow} onPress={() => setAgree(a => !a)}>
            <View style={[styles.checkbox, agree && styles.checkboxChecked]}>
              {agree && <Text style={styles.checkboxTick}>✓</Text>}
            </View>
            <Text style={styles.agreeText}>I have read and agree to the privacy policy.</Text>
          </TouchableOpacity>
          {!!agreeError && <Text style={styles.agreeError}>{agreeError}</Text>}

          <PrimaryButton title="Sign up" onPress={handleSubmit} loading={loading} style={{ marginTop: 8 }} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <LinkText title="Sign in" onPress={() => navigation.navigate('Login')} />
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
  agreeRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.line,
    marginRight: 8,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.forest, borderColor: colors.forest },
  checkboxTick: { color: '#fff', fontSize: 12, fontWeight: '700' },
  agreeText: { flex: 1, fontSize: 13, color: colors.inkSoft },
  agreeError: { color: colors.clay, fontSize: 12, marginBottom: 14 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  footerText: { color: colors.inkSoft, fontSize: 13 },
})
