/**
 * Fonts and text styles.
 *
 * Headings use Baloo Bhaijaan 2, body uses Poppins (as in the template).
 * Poppins has no Arabic letters, so in Arabic every style uses
 * Baloo Bhaijaan 2, which supports Arabic.
 *
 * Sizes are larger than the template's 12-13 px: children aged 6-12 need
 * at least 16 px body text and 14 px labels.
 */
import {
  BalooBhaijaan2_500Medium,
  BalooBhaijaan2_600SemiBold,
  BalooBhaijaan2_700Bold,
  BalooBhaijaan2_800ExtraBold,
} from '@expo-google-fonts/baloo-bhaijaan-2';
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
} from '@expo-google-fonts/poppins';

/** Passed to useFonts() in the root layout. */
export const fontFiles = {
  'Baloo-500': BalooBhaijaan2_500Medium,
  'Baloo-600': BalooBhaijaan2_600SemiBold,
  'Baloo-700': BalooBhaijaan2_700Bold,
  'Baloo-800': BalooBhaijaan2_800ExtraBold,
  'Poppins-400': Poppins_400Regular,
  'Poppins-500': Poppins_500Medium,
  'Poppins-600': Poppins_600SemiBold,
};

/** latin = English font, arabic = Arabic font. */
export const textVariants = {
  display: { latin: 'Baloo-800', arabic: 'Baloo-800', size: 30, lineHeight: 38 },
  title: { latin: 'Baloo-800', arabic: 'Baloo-800', size: 24, lineHeight: 32 },
  heading: { latin: 'Baloo-700', arabic: 'Baloo-700', size: 20, lineHeight: 28 },
  body: { latin: 'Poppins-400', arabic: 'Baloo-500', size: 16, lineHeight: 24 },
  bodyStrong: { latin: 'Poppins-600', arabic: 'Baloo-700', size: 16, lineHeight: 24 },
  label: { latin: 'Poppins-500', arabic: 'Baloo-600', size: 14, lineHeight: 20 },
  button: { latin: 'Baloo-700', arabic: 'Baloo-700', size: 18, lineHeight: 24 },
};
