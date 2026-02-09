export default function StockSummary() {
  return (
    <div style={{ marginTop: "20px" }}>
      <h2>Current Stock</h2>

      <table border="1" cellPadding="8" cellSpacing="0">
        <thead>
          <tr>
            <th>Medication</th>
            <th>Strength</th>
            <th>Current Boxes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Example Med</td>
            <td>10 mg</td>
            <td>15</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
