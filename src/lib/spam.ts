/**
 * Minimum time between a lead form appearing and being submitted. Faster submissions are
 * treated as automated. The form itself waits out any remainder before sending, so a
 * person using autofill is never caught by it.
 */
export const LEAD_MIN_FILL_MS = 2500;
