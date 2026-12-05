import React, { useCallback, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../../lib/i18n';
import { Feather } from '../../lib/icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { colors, fonts, shadow } from '../../theme';
import { T } from '../../components/ui';
import { ScreenHeader } from '../../components/diary';
import { DOCK_SPACE, TrainingDock } from '../../components/TrainingDock';
import { LessonVideo } from '../../components/LessonVideo';
import { content, lastActivity, lessonById, markLessonDone } from '../../data/training';
import { lessonMedia } from '../../data/lessons';

export default function LessonScreen() {
  const { id, t } = useLocalSearchParams<{ id: string; t?: string }>();
  const found = lessonById(String(id));
  const media = useMemo(() => lessonMedia[String(id)], [id]);
  const lastSaved = useRef(0);

  const onPosition = useCallback((pos: number) => {
    if (!found || Math.abs(pos - lastSaved.current) < 2) return;
    lastSaved.current = pos;
    lastActivity.set({ kind: 'lesson', moduleId: found.moduleId, lessonId: found.lesson.id, position: pos, title: found.lesson.title });
  }, [found]);

  const onEnd = useCallback(() => {
    if (!found) return;
    markLessonDone(found.moduleId, found.lesson.id);
    lastActivity.set({ kind: 'lesson', moduleId: found.moduleId, lessonId: found.lesson.id, position: 0, title: found.lesson.title });
  }, [found]);

  const keyPoints = found ? content[found.moduleId]?.keyPoints.slice(0, 4) ?? [] : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScreenHeader title="Lesson" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 16, paddingBottom: DOCK_SPACE + 20 }}>
        {!found ? (
          <T>This lesson could not be found.</T>
        ) : (
          <>
            {found.lesson.video && found.lesson.status === 'published' ? (
              <LessonVideo source={found.lesson.video} media={media} startAt={Number(t ?? 0) || 0} onPosition={onPosition} onEnd={onEnd} />
            ) : (
              <View style={[s.pending]}>
                <Feather name="film" size={30} color={colors.lavDark} />
                <Text style={s.pendingText}>This lesson video is awaiting approval by the reviewing neurologist</Text>
              </View>
            )}
            <View style={{ gap: 6 }}>
              <Text style={s.title}>{found.lesson.title}</Text>
              <View style={s.meta}>
                <Feather name="clock" size={14} color={colors.muted} />
                <T variant="small">{found.lesson.minutes} min</T>
                {media ? <><Text style={s.dot}>·</Text><Feather name="help-circle" size={14} color={colors.muted} /><T variant="small">{media.questions.length} quick checks</T></> : null}
                <Text style={s.dot}>·</Text>
                <T variant="small">Captions EN / عربي</T>
              </View>
            </View>
            {keyPoints.length ? (
              <View style={[s.card, shadow]}>
                <Text style={s.cardTitle}>In this lesson</Text>
                {keyPoints.map((k, i) => (
                  <View key={i} style={{ flexDirection: 'row', gap: 10, paddingTop: 8 }}>
                    <View style={s.bullet} />
                    <Text style={s.point}>{k.text}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
      <TrainingDock />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: fonts.heading, fontSize: 21, lineHeight: 28, color: colors.ink },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  dot: { color: colors.muted },
  pending: { borderRadius: 20, aspectRatio: 16 / 9, backgroundColor: colors.lav2, alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderColor: colors.lavDark },
  pendingText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.plum, textAlign: 'center', paddingHorizontal: 20 },
  card: { backgroundColor: colors.card, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.ink },
  bullet: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.purple, marginTop: 8 },
  point: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
});
