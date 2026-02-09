/**
 * Controlcaire – Prescriptions API Adapter
 *
 * Centralized access to prescription-related API endpoints.
 * No UI logic. No business logic.
 * Backend remains the authority.
 */

import api from "./http";

/* =========================================================
   Helpers
========================================================= */

/**
 * Remove undefined / empty filters before sending to API
 */
function cleanFilters(filters = {}) {
  return Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== undefined && value !== ""
    )
  );
}

/* =========================================================
   API Calls
========================================================= */

/**
 * Fetch list of prescriptions (with optional filters)
 * Always returns an array.
 * Accepts HTTP 304 as success (cached response).
 */
export async function getPrescriptions(filters) {
  const res = await api.get("/api/v1/prescriptions", {
    params: cleanFilters(filters),
    validateStatus: (status) => status >= 200 && status < 400,
  });

  const payload = res.data;

  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.prescriptions)) {
    return payload.prescriptions;
  }

  console.error("Unexpected prescriptions response:", payload);
  return [];
}

/**
 * Fetch full prescription detail by ID
 */
export async function getPrescriptionById(prescriptionId) {
  const res = await api.get(
    `/api/v1/prescriptions/${prescriptionId}`
  );
  return res.data;
}

/**
 * Check refill eligibility (database verdict)
 */
export async function getRefillEligibility(prescriptionId) {
  const res = await api.get(
    `/api/v1/prescriptions/${prescriptionId}/refill-eligibility`
  );
  return res.data;
}

/**
 * Fetch dispensing events (timeline / chain)
 */
export async function getDispensingEvents(prescriptionId) {
  const res = await api.get(
    `/api/v1/prescriptions/${prescriptionId}/dispensing-events`
  );
  return res.data;
}
