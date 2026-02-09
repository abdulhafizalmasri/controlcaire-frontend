import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";
import PrescriptionDiff from "../components/PrescriptionDiff";
import { useAuth } from "../auth/AuthContext";

export default function PrescriptionDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reason, setReason] = useState("");
  const [editedFields, setEditedFields] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const EDITABLE_FIELDS = [
    "units_per_day",
    "duration_months",
    "total_qty_auth",
    "expiry_date"
  ];

  /* =====================
     LOAD PRESCRIPTION
  ===================== */
  useEffect(() => {
    setLoading(true);
    api
      .get(`/prescriptions/${id}`)
      .then(res => setData(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  /* =====================
     SUBMIT CORRECTION
  ===================== */
  const submitCorrection = async () => {
    if (!reason) {
      alert("Correction reason is required");
      return;
    }

    if (Object.keys(editedFields).length === 0) {
      alert("No changes to submit");
      return;
    }

    setSubmitting(true);

    try {
      await api.post(`/prescriptions/${id}/correct`, {
        correction_reason: reason,
        updated_fields: editedFields
      });

      alert("Correction submitted successfully");

      // Reload prescription after correction
      const res = await api.get(`/prescriptions/${id}`);
      setData(res.data);

      // Reset form
      setReason("");
      setEditedFields({});
    } catch (err) {
      console.error(err);
      alert("Failed to submit correction");
    } finally {
      setSubmitting(false);
    }
  };

  /* =====================
     RENDER STATES
  ===================== */
  if (loading) return <p>Loading prescription…</p>;
  if (!data) return <p>Prescription not found</p>;

  const { effective, corrections } = data;

  return (
    <div>
      <h2>Prescription Details</h2>

      {/* =====================
          CURRENT EFFECTIVE DATA
         ===================== */}
      <section style={{ marginBottom: 30 }}>
        <h3>Current Prescription</h3>

        <p><strong>Patient:</strong> {effective.patient_full_name}</p>
        <p><strong>Medication:</strong> {effective.med_id}</p>
        <p><strong>Units per day:</strong> {effective.units_per_day}</p>
        <p><strong>Duration (months):</strong> {effective.duration_months}</p>
        <p><strong>Total authorized:</strong> {effective.total_qty_auth}</p>
        <p><strong>Expiry date:</strong> {effective.expiry_date}</p>
      </section>

      {/* =====================
          CORRECTION HISTORY
         ===================== */}
      <section style={{ marginBottom: 40 }}>
        <h3>MOPH Corrections</h3>

        {corrections.length === 0 && (
          <p>No corrections applied.</p>
        )}

        {corrections.map(correction => (
          <PrescriptionDiff
            key={correction.correction_id}
            correction={correction}
          />
        ))}
      </section>

      {/* =====================
          MOPH CORRECTION FORM
         ===================== */}
      {user?.role === "MOPH_Auditor" && (
        <section>
          <h3>Correct Prescription (MOPH)</h3>

          {/* Reason */}
          <div style={{ marginBottom: 15 }}>
            <label>
              <strong>Correction reason</strong>
            </label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={3}
              style={{ width: "100%" }}
            />
          </div>

          {/* Editable fields */}
          {EDITABLE_FIELDS.map(field => (
            <div key={field} style={{ marginBottom: 10 }}>
              <label>
                {field} (current: {String(effective[field])})
              </label>

              <input
                type="text"
                value={editedFields[field] ?? ""}
                onChange={e =>
                  setEditedFields(prev => ({
                    ...prev,
                    [field]: e.target.value
                  }))
                }
                style={{ width: "100%" }}
              />
            </div>
          ))}

          {/* Preview diff */}
          {Object.keys(editedFields).length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h4>Preview Changes</h4>

              <PrescriptionDiff
                correction={{
                  corrected_at: new Date(),
                  corrected_by: user.username,
                  correction_reason: reason || "(no reason yet)",
                  old_data: Object.fromEntries(
                    Object.keys(editedFields).map(k => [k, effective[k]])
                  ),
                  new_data: editedFields
                }}
              />
            </div>
          )}

          {/* Submit */}
          <button
            disabled={!reason || submitting}
            onClick={submitCorrection}
            style={{ marginTop: 20 }}
          >
            {submitting ? "Submitting…" : "Submit Correction"}
          </button>
        </section>
      )}
    </div>
  );
}
