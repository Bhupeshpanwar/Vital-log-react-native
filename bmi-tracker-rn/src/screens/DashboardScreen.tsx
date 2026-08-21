import React, { useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useUserData } from '../context/UserDataContext'
import ProfileSwitcher from '../components/ProfileSwitcher'
import BMIRuler from '../components/BMIRuler'
import WeightHistoryChart from '../components/WeightHistoryChart'
import { Card } from '../components/FormKit'
import { calculateBMI, bmiCategory } from '../utils/bmi'
import { colors } from '../theme/colors'

function ageFromDob(dob: string): number | null {
  if (!dob) return null
  const birth = new Date(dob)
  const diff = Date.now() - birth.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
}

export default function DashboardScreen() {
  const { profiles, activeProfile } = useUserData()
  const navigation = useNavigation<any>()

  useEffect(() => {
    if (profiles.length === 0) navigation.replace('Onboarding')
  }, [profiles, navigation])

  if (!activeProfile) return null

  const bmi = calculateBMI(activeProfile.weight, activeProfile.weightUnit, activeProfile.height, activeProfile.heightUnit)
  const category = bmiCategory(bmi)
  const age = ageFromDob(activeProfile.dob)

  return (
    <ScrollView style={styles.shell} contentContainerStyle={styles.content}>
      <ProfileSwitcher />

      <Card>
        <Text style={styles.eyebrow}>Body mass index</Text>
        <Text style={styles.name}>{activeProfile.name}</Text>

        <View style={styles.bmiHero}>
          <Text style={styles.bmiValue}>{bmi ?? '—'}</Text>
          {category && (
            <View style={[styles.categoryPill, { backgroundColor: category.bg }]}>
              <Text style={[styles.categoryText, { color: category.color }]}>{category.label}</Text>
            </View>
          )}
        </View>

        <BMIRuler bmi={bmi ?? 0} />

        <View style={styles.statRow}>
          <Stat label="Weight" value={`${activeProfile.weight} ${activeProfile.weightUnit}`} />
          <Stat label="Height" value={`${activeProfile.height} ${activeProfile.heightUnit}`} />
          <Stat label="Gender" value={activeProfile.gender || '—'} />
          {age !== null && <Stat label="Age" value={String(age)} />}
        </View>
      </Card>

      <Card>
        <Text style={styles.eyebrow}>Past 7 days</Text>
        <Text style={styles.h3}>Weight history</Text>
        <WeightHistoryChart history={activeProfile.weightHistory} unit={activeProfile.weightUnit} />
      </Card>
    </ScrollView>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 40 },
  eyebrow: { fontSize: 12, fontWeight: '700', color: colors.forest, textTransform: 'uppercase', marginBottom: 4 },
  name: { fontSize: 20, fontWeight: '800', color: colors.ink, marginBottom: 8 },
  h3: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: 12 },
  bmiHero: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  bmiValue: { fontSize: 40, fontWeight: '800', color: colors.ink, marginRight: 12, fontVariant: ['tabular-nums'] },
  categoryPill: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999 },
  categoryText: { fontSize: 13, fontWeight: '700' },
  statRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 18, gap: 16 },
  stat: { minWidth: 70 },
  statLabel: { fontSize: 11, color: colors.inkSoft, marginBottom: 4, textTransform: 'uppercase' },
  statValue: { fontSize: 15, fontWeight: '700', color: colors.ink },
})
