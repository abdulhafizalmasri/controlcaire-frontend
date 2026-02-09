import { useState } from "react";

export default function PurchaseForm({ onSubmit }) {
  const [form, setForm] = useState({
    med_id: "",
    supplier_id: "",
    boxes_received: "",
    moph_slip_number: "",
    transaction_date: ""
  });

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  return (
    <form>
      <div style={{ marginBottom: "12px" }}>
        <label>Medication</label><br />
        <select name="med_id" value={form.med_id} onChange={handleChange}>
          <option value="">-- Select medication --</option>
          <option value="1">Example Med 10 mg</option>
        </select>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label>Supplier</label><br />
        <select name="supplier_id" value={form.supplier_id} onChange={handleChange}>
          <option value="">-- Select supplier --</option>
          <option value="1">Example Supplier</option>
        </select>
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label>Boxes Received</label><br />
        <input
          type="number"
          name="boxes_received"
          value={form.boxes_received}
          onChange={handleChange}
          min="1"
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label>MOPH Slip Number</label><br />
        <input
          type="text"
          name="moph_slip_number"
          value={form.moph_slip_number}
          onChange={handleChange}
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label>Transaction Date</label><br />
        <input
          type="date"
          name="transaction_date"
          value={form.transaction_date}
          onChange={handleChange}
        />
      </div>

      <button
  type="button"
  onClick={() => onSubmit(form)}
>
  Review Purchase
</button>
    </form>
  );
}
