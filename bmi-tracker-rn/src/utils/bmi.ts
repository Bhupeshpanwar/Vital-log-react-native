// BMI math + category helpers.
// BMI = weight(kg) / height(m)^2

export const LB_TO_KG = 0.45359237
export const IN_TO_CM = 2.54

export type WeightUnit = 'kg' | 'lbs'
export type HeightUnit = 'cm' | 'in'

export function toKg(weight: number, unit: WeightUnit): number {
  return unit === 'lbs' ? weight * LB_TO_KG : weight
}

export function toCm(height: number, unit: HeightUnit): number {
  return unit === 'in' ? height * IN_TO_CM : height
}

export function calculateBMI(
  weight: number | string,
  weightUnit: WeightUnit,
  height: number | string,
  heightUnit: HeightUnit
): number | null {
  const kg = toKg(Number(weight), weightUnit)
  const cm = toCm(Number(height), heightUnit)
  if (!kg || !cm) return null
  const meters = cm / 100
  const bmi = kg / (meters * meters)
  return Math.round(bmi * 10) / 10
}

export type BmiCategoryKey = 'under' | 'normal' | 'over' | 'obese'

export interface BmiCategory {
  label: string
  key: BmiCategoryKey
  color: string
  bg: string
}

export function bmiCategory(bmi: number | null | undefined): BmiCategory | null {
  if (bmi == null || Number.isNaN(bmi)) return null
  if (bmi < 18.5) return { label: 'Underweight', key: 'under', color: '#3B7A9E', bg: '#E4EFF6' }
  if (bmi < 25) return { label: 'Normal weight', key: 'normal', color: '#2F6F4E', bg: '#E5F0E7' }
  if (bmi < 30) return { label: 'Overweight', key: 'over', color: '#E0932E', bg: '#FBF0DF' }
  return { label: 'Obese', key: 'obese', color: '#C1502E', bg: '#FBE9E4' }
}

// Position (0-100%) of a BMI value along a 12 - 40 ruler, clamped.
export function bmiToRulerPercent(bmi: number): number {
  const min = 12
  const max = 40
  const clamped = Math.min(Math.max(bmi, min), max)
  return ((clamped - min) / (max - min)) * 100
}
