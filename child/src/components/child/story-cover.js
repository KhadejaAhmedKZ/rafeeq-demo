/** Cover pictures for each story topic (same cartoon world as the welcome screen). */
export const STORY_COVERS = {
  school: require('../../../assets/images/story-school.webp'),
  bedtime: require('../../../assets/images/story-bedtime.webp'),
  test: require('../../../assets/images/story-test.webp'),
  doctor: require('../../../assets/images/story-doctor.webp'),
  general: require('../../../assets/images/tell-storybook.webp'),
};

export const storyCover = (topic) => STORY_COVERS[topic] ?? STORY_COVERS.general;
