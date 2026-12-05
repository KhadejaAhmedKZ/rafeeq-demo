/**
 * MOCK habit tracker data. Replace with GET /children/:id/growth (or similar).
 *
 * theme matches the database enum GrowthTheme: plant | car | dinosaur
 * stage: 1–5 (grows as the caregiver confirms medicine and sleep)
 * week: one entry per day starting Sunday: done | today | later
 */
export const mockWorld = {
  day: 5,
  stage: 3,
  theme: 'plant',
  today: {
    medicine: 'confirmed', // confirmed | waiting
    sleep: 'waiting',
  },
  week: ['done', 'done', 'done', 'done', 'done', 'today', 'later'],
};
