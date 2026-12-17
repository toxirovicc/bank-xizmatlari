/**
 * Central typography tokens.
 * Import { Fonts } into any StyleSheet to apply Inter consistently.
 *
 * Usage:
 *   import { Fonts } from '@/constants/typography';
 *   StyleSheet.create({ title: { fontFamily: Fonts.bold, fontSize: 20 } })
 */
export const Fonts = {
  regular:   'Inter_400Regular',
  medium:    'Inter_500Medium',
  semibold:  'Inter_600SemiBold',
  bold:      'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const;
