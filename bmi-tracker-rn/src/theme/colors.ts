// Design tokens ported from the web app's :root CSS variables.
export const colors = {
  bg: '#F1F4F0',
  surface: '#FFFFFF',
  surfaceSunken: '#E8EDE6',
  ink: '#1B2B23',
  inkSoft: '#4B5C50',
  line: '#D5DED2',
  forest: '#2F6F4E',
  forestDeep: '#1F4E36',
  amber: '#E0932E',
  clay: '#C1502E',
  sky: '#3B7A9E',
  white: '#FFFFFF',
  danger: '#C1502E',
}

export const radius = { md: 14, sm: 8 }

export const bmiCategoryColors: Record<string, { color: string; bg: string }> = {
  under: { color: '#3B7A9E', bg: '#E4EFF6' },
  normal: { color: '#2F6F4E', bg: '#E5F0E7' },
  over: { color: '#E0932E', bg: '#FBF0DF' },
  obese: { color: '#C1502E', bg: '#FBE9E4' },
}
