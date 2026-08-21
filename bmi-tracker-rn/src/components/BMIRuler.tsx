import React, { useState } from 'react'
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native'
import { bmiToRulerPercent } from '../utils/bmi'
import { colors, radius } from '../theme/colors'

// The signature visual: a ruler / measuring-tape style bar that marks the
// four WHO BMI bands and drops a pointer at the person's value. The web
// version used a CSS gradient; here we approximate it with four colored
// segments sized to the same 12-40 scale, since RN has no CSS gradients
// without an extra native dependency.
export default function BMIRuler({ bmi }: { bmi: number }) {
  const [trackWidth, setTrackWidth] = useState(0)
  const pct = bmiToRulerPercent(bmi)

  // Segment boundaries on the 12-40 scale, as percentages.
  const p18_5 = bmiToRulerPercent(18.5)
  const p25 = bmiToRulerPercent(25)
  const p30 = bmiToRulerPercent(30)

  function onLayout(e: LayoutChangeEvent) {
    setTrackWidth(e.nativeEvent.layout.width)
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.track} onLayout={onLayout}>
        <View style={[styles.segment, { flexBasis: `${p18_5}%`, backgroundColor: '#6FA8DC' }]} />
        <View style={[styles.segment, { flexBasis: `${p25 - p18_5}%`, backgroundColor: '#2F6F4E' }]} />
        <View style={[styles.segment, { flexBasis: `${p30 - p25}%`, backgroundColor: '#E0932E' }]} />
        <View style={[styles.segment, { flexBasis: `${100 - p30}%`, backgroundColor: '#C1502E' }]} />
        {trackWidth > 0 && (
          <View style={[styles.pointer, { left: (pct / 100) * trackWidth - 6 }]} />
        )}
      </View>

      <View style={styles.ticks}>
        <Text style={styles.tickText}>12</Text>
        <Text style={styles.tickText}>18.5</Text>
        <Text style={styles.tickText}>25</Text>
        <Text style={styles.tickText}>30</Text>
        <Text style={styles.tickText}>40</Text>
      </View>

      <View style={styles.legend}>
        <LegendItem color="#6FA8DC" label="Underweight" />
        <LegendItem color="#2F6F4E" label="Normal" />
        <LegendItem color="#E0932E" label="Overweight" />
        <LegendItem color="#C1502E" label="Obese" />
      </View>
    </View>
  )
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { marginVertical: 16 },
  track: {
    flexDirection: 'row',
    height: 14,
    borderRadius: radius.sm,
    overflow: 'visible',
  },
  segment: { height: 14 },
  pointer: {
    position: 'absolute',
    top: -5,
    width: 12,
    height: 24,
    borderRadius: 6,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.white,
  },
  ticks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  tickText: { fontSize: 11, color: colors.inkSoft },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 12, marginBottom: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  legendText: { fontSize: 12, color: colors.inkSoft },
})
