/**
 * Clinical vocabularies used in the dashboard. Each value has a translation
 * key "<group>.<value>" in src/i18n.
 */

/** Seizure types a neurologist can choose, based on the ILAE 2017 classification. */
export const SEIZURE_TYPES = [
  "focal_aware",
  "focal_impaired",
  "focal_to_bilateral",
  "generalized_tonic_clonic",
  "absence",
  "myoclonic",
  "unknown",
  "not_epileptic",
];

export const DIAGNOSES = ["focal", "absence", "jme", "temporal", "generalized"];

/** The feelings a child can tap in Aura mode (same as the mobile app). */
export const AURA_FEELINGS = ["dizzy", "tummy", "tingly", "smell", "spots", "scared"];
