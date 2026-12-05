/**
 * Talks to the Rafeeq ML service (services/ml).
 *
 * The server address comes from EXPO_PUBLIC_ML_API_URL in apps/mobile/.env
 * (your laptop's local IP while developing, e.g. http://192.168.1.20:8000).
 *
 * A scan returned by the API looks like:
 * {
 *   scan_id: "uuid", child_id: "demo-child", url: "http://...",
 *   status: "pending" | "downloading" | "scanning" | "done" | "failed",
 *   result: null | {
 *     verdict: "safe" | "unsafe",
 *     reasons: ["..."],
 *     max_flashes_per_second: 5,
 *     max_red_flashes_per_second: 0,
 *     flagged_segments: [{ start: 2.0, end: 4.0, type: "general_flash" | "red_flash" }],
 *     duration_s: 6.0, fps: 30.0, frames_analysed: 180
 *   },
 *   error: null | "message",
 *   created_at: "ISO date", finished_at: null | "ISO date"
 * }
 */
const BASE_URL = process.env.EXPO_PUBLIC_ML_API_URL;

/**
 * MOCK mode: if EXPO_PUBLIC_ML_API_URL is not set, scans are faked here so the
 * screen can be demoed without the ML service. A link containing "flash"
 * comes back unsafe; anything else comes back safe after ~2 seconds.
 */
export const USE_MOCK_SCANNER = !BASE_URL;
const mockScans = new Map();

function mockSubmit(url, childId) {
  const scan = {
    scan_id: `mock-${Date.now()}`,
    child_id: childId,
    url,
    status: 'pending',
    result: null,
    error: null,
    created_at: new Date().toISOString(),
    finished_at: null,
    readyAt: Date.now() + 2000,
  };
  mockScans.set(scan.scan_id, scan);
  return Promise.resolve(scan);
}

function mockGet(scanId) {
  const scan = mockScans.get(scanId);
  if (!scan) return Promise.reject(new Error('Request failed with status 404'));
  if (Date.now() < scan.readyAt) return Promise.resolve({ ...scan, status: 'scanning' });
  const unsafe = /flash/i.test(scan.url);
  return Promise.resolve({
    ...scan,
    status: 'done',
    finished_at: new Date().toISOString(),
    result: {
      verdict: unsafe ? 'unsafe' : 'safe',
      reasons: unsafe ? ['Flashing at up to 5 flashes per second (limit is 3).'] : [],
      max_flashes_per_second: unsafe ? 5 : 0,
      max_red_flashes_per_second: 0,
      flagged_segments: unsafe ? [{ start: 2, end: 4, type: 'general_flash' }] : [],
      duration_s: 6,
      fps: 30,
      frames_analysed: 180,
    },
  });
}

async function request(path, init = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

export function submitScan(url, childId) {
  if (USE_MOCK_SCANNER) return mockSubmit(url, childId);
  return request('/photosensitivity/scans', {
    method: 'POST',
    body: JSON.stringify({ url, child_id: childId }),
  });
}

export function getScan(scanId) {
  if (USE_MOCK_SCANNER) return mockGet(scanId);
  return request(`/photosensitivity/scans/${scanId}`);
}
