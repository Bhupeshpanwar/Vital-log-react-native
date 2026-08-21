import React, { useMemo } from 'react'
import { View, Text, StyleSheet, Dimensions } from 'react-native'
import { LineChart } from 'react-native-chart-kit'
import { colors, radius } from '../theme/colors'
import { WeightEntry } from '../context/UserDataContext'

function lastNDays(history: WeightEntry[], n: number) {
  // Build a continuous last-N-day window, filling gaps with the most
  // recent known weight so the line reads smoothly even with sparse logs.
  const byDate: Record<string, number> = Object.fromEntries(history.map(h => [h.date, h.weight]))
  const out: { date: string; label: string; weight: number; logged: boolean }[] = []
  let lastKnown = history.length ? history[0].weight : 0
  const today = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    if (byDate[key] !== undefined) lastKnown = byDate[key]
    out.push({
      date: key,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      weight: byDate[key] !== undefined ? byDate[key] : lastKnown,
      logged: byDate[key] !== undefined,
    })
  }
  return out
}

export default function WeightHistoryChart({
  history,
  unit,
}: {
  history: WeightEntry[]
  unit: string
}) {
  const data = useMemo(() => lastNDays(history || [], 7), [history])
  const hasAnyLog = data.some(d => d.logged)

  if (!hasAnyLog) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No weight entries yet this week — log one from Settings.</Text>
      </View>
    )
  }

  const screenWidth = Dimensions.get('window').width - 64

  return (
    <View>
      <LineChart
        data={{
          labels: data.map(d => d.label),
          datasets: [{ data: data.map(d => d.weight) }],
        }}
        width={screenWidth}
        height={220}
        yAxisSuffix={` ${unit}`}
        withInnerLines={true}
        withOuterLines={false}
        chartConfig={{
          backgroundGradientFrom: colors.surface,
          backgroundGradientTo: colors.surface,
          decimalPlaces: 1,
          color: (opacity = 1) => `rgba(47, 111, 78, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(75, 92, 80, ${opacity})`,
          propsForDots: { r: '4', strokeWidth: '2', stroke: colors.forest },
          propsForBackgroundLines: { stroke: colors.line },
        }}
        bezier
        style={{ borderRadius: radius.md }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  empty: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: colors.surfaceSunken,
    borderRadius: radius.sm,
  },
  emptyText: { color: colors.inkSoft, textAlign: 'center', fontSize: 13 },
})
