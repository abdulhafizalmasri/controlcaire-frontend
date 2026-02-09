export default function PurchaseConfirmModal({ data, onCancel, onConfirm }) {
  if (!data) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: 20,
          width: 500,
          borderRadius: 4
        }}
      >
        <h2>Confirm Inventory Purchase</h2>

        <p style={{ fontSize: 14, color: "#555" }}>
          This action will permanently add stock to inventory.
          Inventory records cannot be edited or deleted.
        </p>

        <table width="100%" cellPadding="6">
          <tbody>
            <tr>
              <td><strong>Medication</strong></td>
              <td>{data.med_id || "-"}</td>
            </tr>
            <tr>
              <td><strong>Supplier</strong></td>
              <td>{data.supplier_id || "-"}</td>
            </tr>
            <tr>
              <td><strong>Boxes Received</strong></td>
              <td>{data.boxes_received || "-"}</td>
            </tr>
            <tr>
              <td><strong>MOPH Slip</strong></td>
              <td>{data.moph_slip_number || "-"}</td>
            </tr>
            <tr>
              <td><strong>Date</strong></td>
              <td>{data.transaction_date || "-"}</td>
            </tr>
          </tbody>
        </table>

        <div style={{ marginTop: 20, textAlign: "right" }}>
          <button onClick={onCancel} style={{ marginRight: 10 }}>
            Cancel
          </button>
          <button onClick={onConfirm}>
            Confirm & Record
          </button>
        </div>
      </div>
    </div>
  );
}
