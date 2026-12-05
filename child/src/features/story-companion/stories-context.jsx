/**
 * The child's story library (mock, in memory).
 *
 *   const { stories, latest, addStory, getStory } = useStories();
 *
 * A story is { id, topic, createdAt }. Its text comes from STORY_TEMPLATES in
 * the current language, so switching language also switches the story.
 * TODO: load and save stories through the API.
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { SEED_STORY, STORY_TEMPLATES } from './mock';

const StoriesContext = createContext(null);

export function StoriesProvider({ children }) {
  const [stories, setStories] = useState([SEED_STORY]);

  const addStory = useCallback((topic) => {
    const story = { id: `story-${Date.now()}`, topic, createdAt: new Date().toISOString() };
    setStories((list) => [story, ...list]);
    return story;
  }, []);

  const value = useMemo(
    () => ({
      stories,
      latest: stories[0] ?? null,
      addStory,
      getStory: (id) => stories.find((s) => s.id === id) ?? null,
    }),
    [stories, addStory],
  );

  return <StoriesContext.Provider value={value}>{children}</StoriesContext.Provider>;
}

export function useStories() {
  const context = useContext(StoriesContext);
  if (!context) throw new Error('useStories must be used inside <StoriesProvider>');
  return context;
}

/** Title and paragraphs of a story in a language, with the child's name filled in. */
export function storyText(story, language, childName) {
  const template = STORY_TEMPLATES[story.topic] ?? STORY_TEMPLATES.general;
  const t = template[language] ?? template.en;
  const fill = (s) => s.replaceAll('{name}', childName);
  return { title: fill(t.title), paragraphs: t.paragraphs.map(fill) };
}
