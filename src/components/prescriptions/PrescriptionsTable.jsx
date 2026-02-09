/**
 * Controlcaire – Prescriptions Table
 *
 * Displays a list of prescriptions in a tabular format.
 * No business logic. No API calls.
 */

export default function PrescriptionsTable({
  prescriptions = [],
  loading = false,
  selectedId = null,
  onSelect,
}) {
  if (loading) {
    return <p>Loading prescriptions…</p>;
  }

  if (!prescriptions.length) {
    return <p>No prescriptions found.</p>;
  }

  return (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th align="left">Patient</th>
          <th align="left">Medication</th>
          <th align="left">Doctor</th>
          <th align="left">Issue Date</th>
          <th align="left">Expiry Date</th>
          <th align="left">Status</th>
        </tr>
      </thead>

      <tbody>
        {prescriptions.map((rx) => (
          <tr
            key={rx.prescription_id}
            onClick={() => onSelect?.(rx.prescription_id)}
            style={{
              cursor: "pointer",
              backgroundColor:
                rx.prescription_id === selectedId
                  ? "#eef4ff"
                  : "transparent",
            }}
          >
            <td>{rx.patient_full_name}</td>
            <td>{rx.medication_name}</td>
            <td>{rx.doctor_name_pk}</td>
            <td>{rx.issue_date}</td>
            <td>{rx.expiry_date}</td>
            <td>{rx.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
