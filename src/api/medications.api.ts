import { apiFetch } from "./http";

/* -------------------------------------------------------
   Search Medications
-------------------------------------------------------- */
export function searchMedications(query: string) {
  return apiFetch(
    `/medications/search?q=${encodeURIComponent(query)}`
  );
}


/* -------------------------------------------------------
   Get Pill Unit Count
-------------------------------------------------------- */
export function getPillUnitCount(medId: number) {
  return apiFetch(
    `/medications/${medId}/pill-unit-count`
  );
}


/* -------------------------------------------------------
   Get Current Stock
-------------------------------------------------------- */
export function getCurrentStock(medId: number) {
  return apiFetch(
    "/medications/current-stock",
    {
      method: "POST",
      body: JSON.stringify({
        medId
      })
    }
  );
}


/* -------------------------------------------------------
   Get Dispense Options
-------------------------------------------------------- */
export function getDispenseOptions(
  prescribedMedicationId: number
) {
  return apiFetch(
    `/medications/dispense-options/${prescribedMedicationId}`
  );
}