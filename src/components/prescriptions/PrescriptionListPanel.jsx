import { useEffect, useState } from "react";
import api from "../../api/api";
export default function PrescriptionListPanel({
  onSelect,
  onNew,
  role
}) {

  const [prescriptions, setPrescriptions] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);

      const res = await api.get("/prescriptions");

      setPrescriptions(res.data.prescriptions);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = prescriptions.filter(p =>
    p.prescription_id.toLowerCase().includes(search.toLowerCase()) ||
    p.patient_full_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-80 border-r bg-gray-50 p-4 flex flex-col">

      <h2 className="text-lg font-semibold mb-4">
        Prescriptions
      </h2>

      {role === "Pharmacist" && (
        <button
          onClick={onNew}
          className="bg-blue-600 text-white py-2 px-3 rounded mb-4"
        >
          + New Prescription
        </button>
      )}

      <input
        type="text"
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border p-2 rounded mb-4"
      />

      <div className="flex-1 overflow-auto space-y-2">

        {loading && (
          <div className="text-gray-400">Loading...</div>
        )}

        {!loading && filtered.map(p => (
          <div
            key={p.prescription_id}
            onClick={() => onSelect(p.prescription_id)}
            className="p-3 rounded border hover:bg-gray-200 cursor-pointer"
          >
            <div className="font-medium">
              {p.prescription_id}
            </div>

            <div className="text-sm text-gray-600">
              {p.patient_full_name}
            </div>

            <StatusBadge
              expiry={p.expiry_date}
              remaining={p.remaining_qty}
            />
          </div>
        ))}

      </div>
    </div>
  );
}

/* ---------------------------------------
   Status Badge Logic
--------------------------------------- */
function StatusBadge({ expiry, remaining }) {

  const today = new Date().toISOString().split("T")[0];

  let label = "Active";
  let color = "bg-green-100 text-green-700";

  if (remaining === 0) {
    label = "Exhausted";
    color = "bg-gray-200 text-gray-600";
  } else if (expiry < today) {
    label = "Expired";
    color = "bg-red-100 text-red-700";
  } else if (remaining > 0) {
    label = "Partially Dispensed";
    color = "bg-yellow-100 text-yellow-700";
  }

  return (
    <span className={`text-xs px-2 py-1 rounded mt-2 inline-block ${color}`}>
      {label}
    </span>
  );
}
