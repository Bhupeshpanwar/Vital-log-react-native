import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useUserData } from '../context/UserDataContext'
import { colors, radius } from '../theme/colors'

function initials(name: string) {
  return (name || '?')
    .trim()
    .split(/\s+/)
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function ProfileSwitcher() {
  const { profiles, activeProfileId, switchProfile } = useUserData()
  const navigation = useNavigation<any>()

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.wrap} contentContainerStyle={styles.content}>
      {profiles.map(p => {
        const active = p.id === activeProfileId
        return (
          <TouchableOpacity
            key={p.id}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => switchProfile(p.id)}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(p.name)}</Text>
            </View>
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.name}</Text>
          </TouchableOpacity>
        )
      })}
      <TouchableOpacity style={styles.addChip} onPress={() => navigation.navigate('Onboarding')}>
        <Text style={styles.addChipText}>+ Add profile</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16 },
  content: { gap: 8, paddingRight: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.forest, borderColor: colors.forest },
  avatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  avatarText: { fontSize: 10, fontWeight: '700', color: colors.ink },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  chipTextActive: { color: colors.white },
  addChip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderStyle: 'dashed',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  addChipText: { fontSize: 13, color: colors.inkSoft, fontWeight: '600' },
})
