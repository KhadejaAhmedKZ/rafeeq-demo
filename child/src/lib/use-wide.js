/**
 * Laptop and tablet-landscape widths: lets screens use a centered column and
 * split layouts instead of stretching phone layouts edge to edge.
 */
import { useWindowDimensions } from 'react-native';

export const WIDE_MIN = 900;
export const CONTENT_MAX = 880;

export function useWide(min = WIDE_MIN) {
  const { width } = useWindowDimensions();
  return width >= min;
}
