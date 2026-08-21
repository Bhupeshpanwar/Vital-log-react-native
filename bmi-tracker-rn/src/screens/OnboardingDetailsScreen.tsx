import React, { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useUserData } from '../context/UserDataContext'
import { Field, AppTextInput, PrimaryButton, Card } from '../components/FormKit'
import { colors, radius } from '../theme/colors'

const GENDERS = ['Male', 'Female', 'Other']

interface Fields {
  name: string
  gender: string
  dob: string
  weight: string
  weightUnit: 'kg' | 'lbs'
  height: string
  heightUnit: 'cm' | 'in'
}

function validate(fields: Fields) {
  const errors: Partial<Record<keyof Fields, string>> = {}
  if (!fields.name.trim()) errors.name = 'Give this profile a name.'
  if (!fields.gender) errors.gender = 'Select a gender.'
  if (!fields.dob) errors.dob = 'Date of birth is required (YYYY-MM-DD).'
  else if (Number.isNaN(new Date(fields.dob).getTime()) || new Date(fields.dob) > new Date()) {
    errors.dob = 'Enter a valid past date (YYYY-MM-DD).'
  }
  if (!fields.weight || Number.isNaN(Number(fields.weight)) || Number(fields.weight) <= 0) {
    errors.weight = 'Enter weight as a positive number.'
  }
  if (!fields.height || Number.isNaN(Number(fields.height)) || Number(fields.height) <= 0) {
    errors.height = 'Enter height as a positive number.'
  }
  return errors
}

export default function OnboardingDetailsScreen() {
  const { addProfile, profiles } = useUserData()
  const navigation = useNavigation<any>()
  const [fields, setFields] = useState<Fields>({
    name: profiles.length === 0 ? 'Me' : '',
    gender: '',
    dob: '',
    weight: '',
    weightUnit: 'kg',
    height: '',
    heightUnit: 'cm',
  })
  const [touched, setTouched] = useState(false)

  const errors = validate(fields)

  function set<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields(prev => ({ ...prev, [key]: value }))
  }

  function handleSubmit() {
    setTouched(true)
    if (Object.keys(errors).length > 0) return
    addProfile(fields)
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] })
  }

  return (
    <KeyboardAvoidingView style={styles.shell} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Text style={styles.eyebrow}>{profiles.length === 0 ? 'Set up your profile' : 'Add a profile'}</Text>
          <Text style={styles.h2}>Your details</Text>
          <Text style={styles.p}>Used to calculate BMI and chart your weight trend.</Text>

          <Field label="Profile name" error={touched ? errors.name : undefined}>
            <AppTextInput
              placeholder="e.g. Me, Dad, Priya"
              value={fields.name}
              onChangeText={v => set('name', v)}
              invalid={touched && !!errors.name}
            />
          </Field>

          <Field label="Gender" error={touched ? errors.gender : undefined}>
            <View style={styles.radioRow}>
              {GENDERS.map(g => (
                <TouchableOpacity
                  key={g}
                  style={[styles.radioPill, fields.gender === g && styles.radioPillActive]}
                  onPress={() => set('gender', g)}
                >
                  <Text style={[styles.radioPillText, fields.gender === g && styles.radioPillTextActive]}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Field>

          <Field label="Date of birth (YYYY-MM-DD)" error={touched ? errors.dob : undefined}>
            <AppTextInput
              placeholder="1995-06-21"
              value={fields.dob}
              onChangeText={v => set('dob', v)}
              invalid={touched && !!errors.dob}
            />
          </Field>

          <View style={styles.grid2}>
            <View style={styles.gridCol}>
              <Field label="Weight" error={touched ? errors.weight : undefined}>
                <AppTextInput
                  placeholder="e.g. 68"
                  value={fields.weight}
                  onChangeText={v => set('weight', v)}
                  keyboardType="decimal-pad"
                  invalid={touched && !!errors.weight}
                />
              </Field>
              <View style={styles.unitToggle}>
                <UnitButton label="KG" active={fields.weightUnit === 'kg'} onPress={() => set('weightUnit', 'kg')} />
                <UnitButton label="LBS" active={fields.weightUnit === 'lbs'} onPress={() => set('weightUnit', 'lbs')} />
              </View>
            </View>

            <View style={styles.gridCol}>
              <Field label="Height" error={touched ? errors.height : undefined}>
                <AppTextInput
                  placeholder="e.g. 170"
                  value={fields.height}
                  onChangeText={v => set('height', v)}
                  keyboardType="decimal-pad"
                  invalid={touched && !!errors.height}
                />
              </Field>
              <View style={styles.unitToggle}>
                <UnitButton label="CM" active={fields.heightUnit === 'cm'} onPress={() => set('heightUnit', 'cm')} />
                <UnitButton label="IN" active={fields.heightUnit === 'in'} onPress={() => set('heightUnit', 'in')} />
              </View>
            </View>
          </View>

          <PrimaryButton title="Save and continue" onPress={handleSubmit} style={{ marginTop: 8 }} />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

function UnitButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.unitBtn, active && styles.unitBtnActive]} onPress={onPress}>
      <Text style={[styles.unitBtnText, active && styles.unitBtnTextActive]}>{label}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  card: { marginBottom: 0 },
  eyebrow: { fontSize: 12, fontWeight: '700', color: colors.forest, textTransform: 'uppercase', marginBottom: 4 },
  h2: { fontSize: 22, fontWeight: '800', color: colors.ink, marginBottom: 6 },
  p: { fontSize: 14, color: colors.inkSoft, marginBottom: 18 },
  radioRow: { flexDirection: 'row', gap: 8 },
  radioPill: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
  },
  radioPillActive: { backgroundColor: colors.forest, borderColor: colors.forest },
  radioPillText: { fontSize: 13, color: colors.ink, fontWeight: '600' },
  radioPillTextActive: { color: '#fff' },
  grid2: { flexDirection: 'row', gap: 12 },
  gridCol: { flex: 1 },
  unitToggle: { flexDirection: 'row', marginTop: -8, marginBottom: 16, borderRadius: radius.sm, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  unitBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', backgroundColor: colors.white },
  unitBtnActive: { backgroundColor: colors.forest },
  unitBtnText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  unitBtnTextActive: { color: '#fff' },
})
