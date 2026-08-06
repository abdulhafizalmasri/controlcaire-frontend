import { apiFetch } from "./http";

export function validateDispense(
  prescriptionItemId: number,
  quantityToDispense: number,
  dispensedMedId: number
) {
  return apiFetch(
    "/api/v1/dispense/validate",
    {
      method: "POST",
      body: JSON.stringify({
        prescriptionItemId,
        quantityToDispense,
        dispensedMedId,
      }),
    }
  );
}