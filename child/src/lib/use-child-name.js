/** The signed-in child's and caregiver's names in the current language (mock). */
import { useLanguage } from '@/lib/language';
import { DEMO, localize } from '@/mocks/demo-family';

export function useDemoNames() {
  const { language } = useLanguage();
  return {
    childName: localize(DEMO.child.name, language),
    caregiverName: localize(DEMO.caregiver.name, language),
  };
}
