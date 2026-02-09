export default function InventoryHistory() {
  return (
    <div style={{ marginTop: "40px" }}>
      <h2>Inventory History (Stock In)</h2>

      <table border="1" cellPadding="8" cellSpacing="0" width="100%">
        <thead>
          <tr>
            <th>Date</th>
            <th>Medication</th>
            <th>Type</th>
            <th>Boxes Received</th>
            <th>Supplier</th>
            <th>MOPH Slip</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>2026-02-01</td>
            <td>Example Med 10 mg</td>
            <td>INITIAL</td>
            <td>20</td>
            <td>Example Supplier</td>
            <td>MOPH-INIT-001</td>
          </tr>

          <tr>
            <td>2026-02-05</td>
            <td>Example Med 10 mg</td>
            <td>PURCHASE</td>
            <td>10</td>
            <td>Example Supplier</td>
            <td>MOPH-123</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
