/**
 * Controlcaire – Prescription Actions
 *
 * Displays allowed actions for a selected prescription.
 * This component does NOT perform actions.
 * It only reflects backend authority & eligibility.
 */

export default function PrescriptionActions({
  prescription,
  refillEligibility,
}) {
  if (!prescription) {
    return null;
  }

  const canDispense =
    refillEligibility?.status === "OK";

  return (
    <div style={{ marginTop: "1rem" }}>
      <h3>Actions</h3>

      {/* Dispense */}
      <button
        disabled={!canDispense}
        style={{
          padding: "0.5rem 1rem",
          cursor: canDispense ? "pointer" : "not-allowed",
          opacity: canDispense ? 1 : 0.5,
        }}
      >
        Dispense Prescription
      </button>

      {!canDispense && refillEligibility && (
        <p style={{ color: "#a00", marginTop: "0.5rem" }}>
          Dispensing not allowed:{" "}
          {refillEligibility.message}
        </p>
      )}

      {/* Placeholder for future */}
      <div style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
        <em>
          New prescription creation and override
          actions will appear here (role-based).
        </em>
      </div>
    </div>
  );
}
