import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useUserData } from '../context/UserDataContext'
import ProfileSwitcher from '../components/ProfileSwitcher'
import { Field, AppTextInput, PrimaryButton, GhostButton, Card } from '../components/FormKit'
import { colors, radius } from '../theme/colors'
import { WeightUnit, HeightUnit } from '../utils/bmi'

export default function SettingsScreen() {
  const { activeProfile, updateProfileDetails, addWeightEntry, deleteProfile, profiles } = useUserData()
  const navigation = useNavigation<any>()

  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [height, setHeight] = useState('')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [errors, setErrors] = useState<{ weight?: string; height?: string }>({})
  const [toast, setToast] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [logWeight, setLogWeight] = useState('')
  const [logError, setLogError] = useState('')

  useEffect(() => {
    if (profiles.length === 0) {
      navigation.replace('Onboarding')
      return
    }
    if (activeProfile) {
      setWeight(String(activeProfile.weight))
      setWeightUnit(activeProfile.weightUnit)
      setHeight(String(activeProfile.height))
      setHeightUnit(activeProfile.heightUnit)
    }
  }, [activeProfile, profiles, navigation])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(t)
  }, [toast])

  if (!activeProfile) return null

  function validateAndSave() {
    const next: { weight?: string; height?: string } = {}
    if (!weight || Number.isNaN(Number(weight)) || Number(weight) <= 0) next.weight = 'Enter weight as a positive number.'
    if (!height || Number.isNaN(Number(height)) || Number(height) <= 0) next.height = 'Enter height as a positive number.'
    setErrors(next)
    if (Object.keys(next).length > 0) return
    updateProfileDetails(activeProfile!.id, {
      weight: Number(weight),
      weightUnit,
      height: Number(height),
      heightUnit,
    })
    setToast('Profile updated — BMI recalculated.')
  }

  function handleLogWeight() {
    if (!logWeight || Number.isNaN(Number(logWeight)) || Number(logWeight) <= 0) {
      setLogError("Enter today's weight as a positive number.")
      return
    }
    addWeightEntry(activeProfile!.id, Number(logWeight))
    setWeight(String(logWeight))
    setLogError('')
    setLogWeight('')
    setToast("Today's weight logged.")
  }

  function handleDelete() {
    deleteProfile(activeProfile!.id)
    setConfirmDelete(false)
    setToast('Profile removed.')
  }

  return (
    <ScrollView style={styles.shell} contentContainerStyle={styles.content}>
      <ProfileSwitcher />

      <Card>
        <Text style={styles.eyebrow}>Body data</Text>
        <Text style={styles.h3}>Update height &amp; weight</Text>

        <View style={styles.grid2}>
          <View style={styles.gridCol}>
            <Field label="Weight" error={errors.weight}>
              <AppTextInput
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
                invalid={!!errors.weight}
              />
            </Field>
            <View style={styles.unitToggle}>
              <UnitButton label="KG" active={weightUnit === 'kg'} onPress={() => setWeightUnit('kg')} />
              <UnitButton label="LBS" active={weightUnit === 'lbs'} onPress={() => setWeightUnit('lbs')} />
            </View>
          </View>
          <View style={styles.gridCol}>
            <Field label="Height" error={errors.height}>
              <AppTextInput
                value={height}
                onChangeText={setHeight}
                keyboardType="decimal-pad"
                invalid={!!errors.height}
              />
            </Field>
            <View style={styles.unitToggle}>
              <UnitButton label="CM" active={heightUnit === 'cm'} onPress={() => setHeightUnit('cm')} />
              <UnitButton label="IN" active={heightUnit === 'in'} onPress={() => setHeightUnit('in')} />
            </View>
          </View>
        </View>

        <PrimaryButton title="Save changes" onPress={validateAndSave} />
      </Card>

      <Card>
        <Text style={styles.eyebrow}>Weight history</Text>
        <Text style={styles.h3}>Log today's weight</Text>
        <Field label={`Weight in ${activeProfile.weightUnit}`} error={logError}>
          <AppTextInput
            value={logWeight}
            onChangeText={setLogWeight}
            keyboardType="decimal-pad"
            invalid={!!logError}
          />
        </Field>
        <PrimaryButton title="Add entry" onPress={handleLogWeight} />
      </Card>

      <Card>
        <Text style={styles.eyebrow}>Danger zone</Text>
        <Text style={styles.h3}>Remove this profile</Text>
        <Text style={styles.p}>
          This deletes {activeProfile.name}'s details and weight history from this device.
        </Text>
        <PrimaryButton title="Delete profile" onPress={() => setConfirmDelete(true)} danger />
      </Card>

      <Modal visible={confirmDelete} transparent animationType="fade" onRequestClose={() => setConfirmDelete(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Delete {activeProfile.name}?</Text>
            <Text style={styles.p}>This can't be undone.</Text>
            <View style={styles.modalRow}>
              <GhostButton title="Cancel" onPress={() => setConfirmDelete(false)} />
              <View style={{ width: 10 }} />
              <PrimaryButton title="Delete" onPress={handleDelete} danger style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {!!toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}
    </ScrollView>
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
  content: { padding: 16, paddingBottom: 40 },
  eyebrow: { fontSize: 12, fontWeight: '700', color: colors.forest, textTransform: 'uppercase', marginBottom: 4 },
  h3: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 12 },
  p: { fontSize: 13, color: colors.inkSoft, marginBottom: 14 },
  grid2: { flexDirection: 'row', gap: 12 },
  gridCol: { flex: 1 },
  unitToggle: { flexDirection: 'row', marginTop: -8, marginBottom: 16, borderRadius: radius.sm, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  unitBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', backgroundColor: colors.white },
  unitBtnActive: { backgroundColor: colors.forest },
  unitBtnText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  unitBtnTextActive: { color: '#fff' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(27,43,35,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modal: { backgroundColor: colors.white, borderRadius: radius.md, padding: 20, width: '100%', maxWidth: 380 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: colors.ink, marginBottom: 6 },
  modalRow: { flexDirection: 'row', marginTop: 12 },
  toast: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: colors.ink,
    borderRadius: radius.sm,
    padding: 12,
    alignItems: 'center',
  },
  toastText: { color: '#fff', fontSize: 13, fontWeight: '600' },
})
