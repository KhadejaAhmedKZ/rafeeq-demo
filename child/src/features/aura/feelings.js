import { CircleDot, Orbit, FaceSlightlyFrowning, Sparkles, Waves, Wind } from 'lucide-react-native';

/** Aura warning signs the child can tap (matches the template). */
export const FEELINGS = [
  { id: 'dizzy', labelKey: 'aura.dizzy', icon: Orbit },
  { id: 'tummy', labelKey: 'aura.tummy', icon: Waves },
  { id: 'tingly', labelKey: 'aura.tingly', icon: Sparkles },
  { id: 'smell', labelKey: 'aura.smell', icon: Wind },
  { id: 'spots', labelKey: 'aura.spots', icon: CircleDot },
  { id: 'scared', labelKey: 'aura.scared', icon: FaceSlightlyFrowning },
];
