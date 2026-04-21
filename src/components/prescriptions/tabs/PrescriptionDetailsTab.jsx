import { useEffect, useState } from "react";
import api from "../../../api/api";

export default function PrescriptionDetailsTab({ prescriptionId }) {
  const [data, setData] = useState(null);
  const [remainingQty, setRemainingQty] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!prescriptionId) return;
    fetchPrescription();
    fetchRemaining();
  }, [prescriptionId]);

  /* -----------------------------------
     Helpers
  ----------------------------------- */

  function formatDate(dateString) {
    if (!dateString) return "-";

    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  /* -----------------------------------
     Fetch Data
  ----------------------------------- */

  const fetchPrescription = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/prescriptions/${prescriptionId}`);
      setData(res.data);
    } catch (err) {
      console.error("Failed to fetch prescription:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRemaining = async () => {
    try {
      const res = await api.get(
        `/prescriptions/${prescriptionId}/remaining-qty`
      );
      setRemainingQty(res.data.remaining_authorized_qty);
    } catch (err) {
      console.error("Failed to fetch remaining quantity:", err);
    }
  };

  /* -----------------------------------
     Loading State
  ----------------------------------- */

  if (loading || !data) {
    return <div className="text-gray-400">Loading...</div>;
  }

  const effective = data?.effective;

  /* -----------------------------------
     Status Logic
  ----------------------------------- */

  let status = "Active";
  let statusColor = "bg-green-100 text-green-700";

  const isExpired =
    effective?.expiry_date &&
    new Date(effective.expiry_date) < new Date();

  if (remainingQty === 0) {
    status = "Exhausted";
    statusColor = "bg-gray-200 text-gray-600";
  } else if (isExpired) {
    status = "Expired";
    statusColor = "bg-red-100 text-red-700";
  }

  /* -----------------------------------
     Render
  ----------------------------------- */

  return (
    <div className="space-y-6 w-full">

      {/* Header */}
      <div className="flex justify-between items-center border-b pb-4">

        <div>
          <h2 className="text-2xl font-semibold">
            {effective?.prescription_id}
          </h2>

          <span className={`text-xs px-3 py-1 rounded ${statusColor}`}>
            {status}
          </span>
        </div>

        <div className="text-sm text-gray-600">
          Remaining: <strong>{remainingQty ?? "-"}</strong> boxes
        </div>

      </div>

      {/* Details Table */}
      <div className="border rounded bg-white shadow-sm overflow-hidden">

        <table className="w-full text-sm border-collapse">

          <tbody>

            <TableRow label="Patient" value={effective?.patient_full_name} />
            <TableRow label="Doctor" value={effective?.doctor_name_pk} />
            <TableRow
              label="Medication"
              value={
                effective?.brand_name && effective?.strength_mg
                  ? `${effective.brand_name} ${effective.strength_mg} mg`
                  : "-"
              }
            />
            <TableRow label="Units per Day" value={effective?.units_per_day} />
            <TableRow label="Duration (Months)" value={effective?.duration_months} />
            <TableRow label="Authorized Quantity" value={effective?.total_qty_auth} />
            <TableRow label="Issue Date" value={formatDate(effective?.issue_date)} />
            <TableRow label="Expiry Date" value={formatDate(effective?.expiry_date)} />

          </tbody>

        </table>

      </div>

      {/* Usage Instructions */}
      {effective?.usage_text && (
        <div className="mt-6 border rounded bg-gray-50 p-4">
          <div className="text-gray-500 text-sm mb-2">
            Usage Instructions
          </div>
          <div className="font-medium text-gray-800">
            {effective.usage_text}
          </div>
        </div>
      )}

      {/* Corrections Notice */}
      {data?.corrections?.length > 0 && (
        <div className="bg-yellow-50 border p-3 rounded text-sm">
          This prescription has {data.corrections.length} correction(s).
        </div>
      )}

    </div>
  );
}

/* -----------------------------------
   Reusable Table Row
----------------------------------- */

function TableRow({ label, value }) {
  return (
    <tr className="border-b last:border-none hover:bg-gray-50">
      <td className="py-3 px-4 font-medium text-gray-600 w-1/3">
        {label}
      </td>
      <td className="py-3 px-4 text-gray-900">
        {value ?? "-"}
      </td>
    </tr>
  );
}