/**
 * Demo data for the video check screen until the Node API exists.
 * Replace with real data from GET /children/:id/video-checks (or similar).
 *
 * verdict: "safe" (can watch) | "unsafe" (waiting for a grown-up)
 */
export const mockVideoCheck = {
  childId: 'demo-child',
  caregiverName: 'Mama',
  history: [
    { id: 'demo-1', title: 'Ocean animals song', url: 'https://example.com/ocean.mp4', verdict: 'safe' },
    { id: 'demo-2', title: 'Robot battle intro', url: 'https://example.com/robots.mp4', verdict: 'unsafe' },
  ],
};
