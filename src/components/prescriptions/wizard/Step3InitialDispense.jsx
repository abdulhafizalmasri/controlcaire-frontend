
import { useState } from "react";
import api from "../../../api/api";

export default function Step3InitialDispense({
  formData,
  onBack,
  onCancel
}) {

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // map: index → qty
  const [dispenseMap, setDispenseMap] = useState({});

  const { items = [] } = formData;

  const updateDispenseQty = (index, value) => {
    setDispenseMap(prev => ({
      ...prev,
      [index]: Number(value)
    }));
  };

  const handleSubmit = async () => {

    try {
      setLoading(true);
      setError(null);

      /* --------------------------------------------------
         1️⃣ Create Prescription (NOW RETURNS ITEM IDs)
      -------------------------------------------------- */
      const createRes = await api.post("/prescriptions/create", {
        prescription_id: formData.prescription_id,
        doctor_name_pk: formData.doctor_name_pk,
        patient_full_name: formData.patient_full_name,
        issue_date: formData.issue_date,
        usage_text: formData.usage_text,
        items: formData.items.map(item => ({
          medId: item.medId,
          unitsPerDay: item.unitsPerDay,
          durationMonths: item.durationMonths
        }))
      });

      const createdItems = createRes.data.items;

      if (!createdItems || createdItems.length === 0) {
        throw new Error("No prescription items returned from server");
      }

      console.log("Created Items:", createdItems);

      /* --------------------------------------------------
         2️⃣ Dispense per item (SAFE + CORRECT IDS)
      -------------------------------------------------- */
      for (let i = 0; i < createdItems.length; i++) {

        const qty = dispenseMap[i];

        if (!qty || qty <= 0) continue;

        const item = createdItems[i];

        console.log("Dispensing with item:", item);

        await api.post("/dispense", {
          prescriptionItemId: item.prescription_item_id, // 🔥 CORRECT
          quantityToDispense: qty,
          dispensedMedId: item.med_id
        });
      }

      alert("Prescription created and dispensed successfully.");
      onCancel();

    } catch (err) {

      console.error("ERROR:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "An error occurred during processing."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      <h2 className="text-xl font-semibold">
        Initial Dispense (Optional)
      </h2>

      <div className="space-y-4">

        {items.map((item, index) => (

          <div key={index} className="border p-4 rounded bg-gray-50">

            <p>
              <strong>Medication ID:</strong> {item.medId}
            </p>

            <p>
              <strong>Authorized:</strong> {item.calculatedQty} boxes
            </p>

            <div className="mt-2">
              <label className="block text-sm mb-1">
                Boxes to dispense now:
              </label>

              <input
                type="number"
                min={0}
                max={item.calculatedQty}
                value={dispenseMap[index] || ""}
                onChange={(e) =>
                  updateDispenseQty(index, e.target.value)
                }
                className="border p-2 rounded w-32"
              />
            </div>

          </div>

        ))}

      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-between mt-6">

        <button
          onClick={onBack}
          className="px-4 py-2 border rounded"
        >
          Back
        </button>

        <button
          disabled={loading}
          onClick={handleSubmit}
          className={`px-4 py-2 rounded ${
            !loading
              ? "bg-blue-600 text-white"
              : "bg-gray-300 text-gray-500"
          }`}
        >
          {loading ? "Processing..." : "Confirm"}
        </button>

      </div>

    </div>
  );
}

