/**
 * Submits a video link for scanning and polls until the result is ready.
 *
 * state.phase:  "idle" -> "checking" -> "safe" | "unsafe" | "error"
 *   safe:   { phase, url, result }
 *   unsafe: { phase, result }
 *   error:  { phase, message, timedOut }
 *
 * onDone(url, result) is called once each time a check finishes.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

import { getScan, submitScan } from './api';

const POLL_INTERVAL_MS = 1500;
const MAX_WAIT_MS = 3 * 60 * 1000;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function useVideoScan(childId, onDone) {
  const [state, setState] = useState({ phase: 'idle' });
  // Stops polling if the screen closes or the child starts over.
  const runId = useRef(0);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => () => {
    runId.current += 1;
  }, []);

  const start = useCallback(
    async (rawUrl) => {
      const url = rawUrl.trim();
      if (!url) return;
      const myRun = ++runId.current;
      setState({ phase: 'checking' });

      try {
        const { scan_id } = await submitScan(url, childId);
        const deadline = Date.now() + MAX_WAIT_MS;

        while (Date.now() < deadline) {
          await wait(POLL_INTERVAL_MS);
          if (runId.current !== myRun) return; // cancelled

          const scan = await getScan(scan_id);
          if (scan.status === 'done' && scan.result) {
            onDoneRef.current?.(url, scan.result);
            if (scan.result.verdict === 'safe') {
              setState({ phase: 'safe', url, result: scan.result });
            } else {
              // TODO: replace with a real caregiver notification (alerts module).
              console.log('[caregiver alert] blocked video', { childId, url, result: scan.result });
              setState({ phase: 'unsafe', result: scan.result });
            }
            return;
          }
          if (scan.status === 'failed') {
            setState({ phase: 'error', message: scan.error });
            return;
          }
        }
        setState({ phase: 'error', message: null, timedOut: true });
      } catch (error) {
        if (runId.current !== myRun) return;
        console.warn('Video scan failed', error);
        setState({ phase: 'error', message: null });
      }
    },
    [childId],
  );

  const reset = useCallback(() => {
    runId.current += 1;
    setState({ phase: 'idle' });
  }, []);

  // Re-open a video that was already checked and found safe.
  const watch = useCallback((url) => {
    runId.current += 1;
    setState({ phase: 'safe', url });
  }, []);

  return { state, start, reset, watch };
}
