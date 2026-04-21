import { useEffect, useState } from "react";
import api from "../api/api";
import "./dispenseDrawer.css";

type Props = {
  record: any;
  onClose: () => void;
};

export default function DispenseDrawer({ record, onClose }: Props) {
  const [prescription, setPrescription] = useState<any>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [chain, setChain] = useState<any[]>([]);
  const cumulativeDispensed = chain.reduce(
  (total, item) => total + item.dispensed_boxes,
  0
);


  useEffect(() => {
    if (!record) return;

    async function fetchDetails() {
      try {
        const presRes = await api.get(`/prescriptions/${record.prescription_id}`);
        setPrescription(presRes.data.effective);

        const remRes = await api.get(
          `/prescriptions/${record.prescription_id}/remaining-qty`
        );
        setRemaining(remRes.data.remaining_authorized_qty);

        const chainRes = await api.get(
          `/dispense-history?prescription_id=${record.prescription_id}`
        );
        const sortedChain = chainRes.data.data.sort(
  (a: any, b: any) => a.record_num - b.record_num
);

setChain(sortedChain);

      } catch (err) {
        console.error("Drawer fetch error:", err);
      }
    }

    fetchDetails();
  }, [record]);

  if (!record) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h2>Prescription Details</h2>
          <button onClick={onClose}>✕</button>
        </div>

        {prescription && (
          <>
            <div className="drawer-section">
              <h3>Prescription</h3>
              <p><strong>ID:</strong> {prescription.prescription_id}</p>
              <p><strong>Doctor:</strong> {prescription.doctor_name_pk}</p>
              <p>
  <strong>Issue Date:</strong>{" "}
  {new Date(prescription.issue_date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}
</p>

<p>
  <strong>Expiry Date:</strong>{" "}
  {new Date(prescription.expiry_date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}
</p>

            </div>

            <div className="drawer-section">
              <h3>Quantity</h3>
              <p><strong>Authorized:</strong> {prescription.total_qty_auth}</p>
              <p><strong>Remaining:</strong> {remaining}</p>
              <p>
    <strong>Cumulative Dispensed:</strong>{" "}
    {cumulativeDispensed} / {prescription.total_qty_auth}
  </p>
            </div>

            <div className="drawer-section">
              <h3>Dispense Chain</h3>
              <table className="chain-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Boxes</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {chain.map((c) => (
                    <tr key={c.record_num}>
                      <td>{new Date(c.dispensed_date).toLocaleDateString("en-GB")}</td>
                      <td>{c.dispensed_boxes}</td>
                      <td>
  <span
    className={`chain-badge ${
      c.is_correction
        ? "reversal"
        : c.correction_reference
        ? "corrected"
        : "original"
    }`}
  >
    {c.is_correction
      ? "Reversal"
      : c.correction_reference
      ? "Corrected"
      : "Original"}
  </span>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
