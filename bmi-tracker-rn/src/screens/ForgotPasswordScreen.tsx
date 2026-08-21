import React, { useState } from 'react'
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useAuth } from '../context/AuthContext'
import { Field, AppTextInput, PrimaryButton, Banner, Card, LinkText } from '../components/FormKit'
import { colors } from '../theme/colors'

// Since there is no email/backend service in scope, "reset" is simulated:
// the user confirms their account email, then sets a new password directly.
// Swap this flow for a real backend / Firebase Auth's password reset later.

export default function ForgotPasswordScreen() {
  const { resetPassword } = useAuth()
  const navigation = useNavigation<any>()
  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function handleFindAccount() {
    setStep(2)
    setError('')
  }

  async function handleReset() {
    if (newPassword.length < 6) {
      setError('Use at least 6 characters.')
      return
    }
    if (newPassword !== confirm) {
      setError('Passwords do not match.')
      return
    }
    const result = await resetPassword(email, newPassword)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError('')
    setSuccess('Password updated. You can sign in now.')
    setTimeout(() => navigation.navigate('Login'), 1200)
  }

  return (
    <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Text style={styles.brand}>Vital Log</Text>
          <Text style={styles.eyebrow}>Reset password</Text>
          <Text style={styles.h2}>{step === 1 ? 'Find your account' : 'Choose a new password'}</Text>
          <Text style={styles.p}>
            {step === 1 ? 'Enter the email you signed up with.' : `Resetting password for ${email}.`}
          </Text>

          {!!error && <Banner type="error">{error}</Banner>}
          {!!success && <Banner type="success">{success}</Banner>}

          {step === 1 ? (
            <>
              <Field label="Email">
                <AppTextInput
                  placeholder="you@example.com"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </Field>
              <PrimaryButton title="Continue" onPress={handleFindAccount} />
            </>
          ) : (
            <>
              <Field label="New password">
                <AppTextInput
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                />
              </Field>
              <Field label="Confirm new password">
                <AppTextInput
                  placeholder="Repeat password"
                  value={confirm}
                  onChangeText={setConfirm}
                  secureTextEntry
                />
              </Field>
              <PrimaryButton title="Update password" onPress={handleReset} />
            </>
          )}

          <View style={styles.footer}>
            <LinkText title="Back to sign in" onPress={() => navigation.navigate('Login')} />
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
  h2: { fontSize: 22, fontWeight: '800', color: colors.ink, marginBottom: 6 },
  p: { fontSize: 14, color: colors.inkSoft, marginBottom: 18 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
})
