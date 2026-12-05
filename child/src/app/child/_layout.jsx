/**
 * Child area: five tabs from the template, with "Feel funny" raised in the middle.
 * Only open in child mode (child PIN, or a caregiver's "open child view").
 */
import { BookOpen, House, ShieldCheck, Sprout } from 'lucide-react-native';
import { Redirect } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';

import { ChildFeelButton, ChildTabBar, ChildTabButton } from '@/components/child';
import { StoriesProvider } from '@/features/story-companion/stories-context';
import { useLanguage } from '@/lib/language';
import { useSession } from '@/lib/session';
import { colors } from '@/theme';

export default function ChildLayout() {
  const { t } = useLanguage();
  const { session } = useSession();
  if (session?.role !== 'child') return <Redirect href="/auth/welcome" />;

  return (
    <StoriesProvider>
      <Tabs style={{ flex: 1, backgroundColor: colors.background }}>
        <TabSlot style={{ flex: 1 }} />
        <TabList asChild>
          <ChildTabBar>
            <TabTrigger name="home" href="/child" asChild>
              <ChildTabButton icon={House} label={t('tabs.home')} />
            </TabTrigger>
            <TabTrigger name="stories" href="/child/stories" asChild>
              <ChildTabButton icon={BookOpen} label={t('tabs.stories')} />
            </TabTrigger>
            <TabTrigger name="aura" href="/child/aura" asChild>
              <ChildFeelButton label={t('tabs.feel')} />
            </TabTrigger>
            <TabTrigger name="my-world" href="/child/my-world" asChild>
              <ChildTabButton icon={Sprout} label={t('tabs.world')} />
            </TabTrigger>
            <TabTrigger name="videos" href="/child/videos" asChild>
              <ChildTabButton icon={ShieldCheck} label={t('tabs.videos')} />
            </TabTrigger>
          </ChildTabBar>
        </TabList>
      </Tabs>
    </StoriesProvider>
  );
}
