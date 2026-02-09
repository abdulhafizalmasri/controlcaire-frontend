export default function PrescriptionDiff({ correction }) {
  const {
    corrected_at,
    corrected_by,
    correction_reason,
    old_data,
    new_data
  } = correction;

  return (
    <div
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: 6,
        padding: 16,
        marginBottom: 16
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: 10 }}>
        <strong>Correction</strong>
        <div style={{ fontSize: 12, color: "#6b7280" }}>
          By {corrected_by} on {new Date(corrected_at).toLocaleString()}
        </div>
      </div>

      {/* Reason */}
      <div style={{ marginBottom: 12 }}>
        <strong>Reason:</strong>
        <div>{correction_reason}</div>
      </div>

      {/* Diff table */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse"
        }}
      >
        <thead>
          <tr>
            <th
              style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}
            >
              Field
            </th>
            <th
              style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}
            >
              Before
            </th>
            <th
              style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}
            >
              After
            </th>
          </tr>
        </thead>

        <tbody>
          {Object.keys(new_data).map(field => (
            <tr key={field}>
              <td style={{ padding: "6px 4px" }}>
                {field}
              </td>

              <td
                style={{
                  padding: "6px 4px",
                  color: "#b91c1c"
                }}
              >
                {String(old_data[field])}
              </td>

              <td
                style={{
                  padding: "6px 4px",
                  color: "#15803d"
                }}
              >
                {String(new_data[field])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
