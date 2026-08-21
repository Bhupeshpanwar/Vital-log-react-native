import React from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
  ActivityIndicator,
} from 'react-native'
import { colors, radius } from '../theme/colors'

export function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string | null
  children: React.ReactNode
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  )
}

export function AppTextInput(props: TextInputProps & { invalid?: boolean }) {
  const { invalid, style, ...rest } = props
  return (
    <TextInput
      placeholderTextColor="#9AA79E"
      style={[styles.input, invalid && styles.inputInvalid, style]}
      {...rest}
    />
  )
}

export function PrimaryButton({
  title,
  onPress,
  loading,
  danger,
  style,
}: {
  title: string
  onPress: () => void
  loading?: boolean
  danger?: boolean
  style?: any
}) {
  return (
    <TouchableOpacity
      style={[styles.btn, danger && styles.btnDanger, style]}
      onPress={onPress}
      disabled={loading}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{title}</Text>}
    </TouchableOpacity>
  )
}

export function GhostButton({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.ghostBtn} onPress={onPress}>
      <Text style={styles.ghostBtnText}>{title}</Text>
    </TouchableOpacity>
  )
}

export function LinkText({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Text style={styles.link} onPress={onPress}>
      {title}
    </Text>
  )
}

export function Banner({ type, children }: { type: 'error' | 'success'; children: React.ReactNode }) {
  return (
    <View style={[styles.banner, type === 'error' ? styles.bannerError : styles.bannerSuccess]}>
      <Text style={type === 'error' ? styles.bannerErrorText : styles.bannerSuccessText}>{children}</Text>
    </View>
  )
}

export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[styles.card, style]}>{children}</View>
}

const styles = StyleSheet.create({
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: colors.ink, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  inputInvalid: { borderColor: colors.clay },
  error: { color: colors.clay, fontSize: 12, marginTop: 4 },
  btn: {
    backgroundColor: colors.forest,
    borderRadius: radius.sm,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDanger: { backgroundColor: colors.clay },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  ghostBtn: {
    paddingVertical: 13,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  ghostBtnText: { color: colors.ink, fontWeight: '600' },
  link: { color: colors.forestDeep, fontWeight: '600' },
  banner: { borderRadius: radius.sm, padding: 12, marginBottom: 16 },
  bannerError: { backgroundColor: '#FBE9E4' },
  bannerErrorText: { color: colors.clay, fontSize: 13 },
  bannerSuccess: { backgroundColor: '#E5F0E7' },
  bannerSuccessText: { color: colors.forestDeep, fontSize: 13 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
})
