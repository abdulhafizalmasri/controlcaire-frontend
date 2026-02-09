import { useState } from "react";
import PurchaseForm from "./PurchaseForm";
import PurchaseConfirmModal from "./PurchaseConfirmModal";

export default function AddPurchasePanel() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleFormSubmit(formData) {
    setDraft(formData);
    setConfirmOpen(true);
  }

  function handleConfirm() {
    alert("Purchase would be recorded here (API later)");
    setConfirmOpen(false);
    setDraft(null);
    setOpen(false);
  }

  return (
    <div style={{ marginTop: "40px" }}>
      <button onClick={() => setOpen(!open)}>
        ➕ Record New Purchase
      </button>

      {open && (
        <div
          style={{
            marginTop: "20px",
            padding: "20px",
            border: "1px solid #ccc",
            background: "#f9f9f9"
          }}
        >
          <h3>New Purchase Entry</h3>

          <PurchaseForm onSubmit={handleFormSubmit} />
        </div>
      )}

      {confirmOpen && (
        <PurchaseConfirmModal
          data={draft}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
}
