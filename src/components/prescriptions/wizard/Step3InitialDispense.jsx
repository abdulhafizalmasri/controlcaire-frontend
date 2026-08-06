import { useState } from "react";
import api from "../../../api/api";
import MedicationDispenseCard from "../../dispense/MedicationDispenseCard";

export default function Step3InitialDispense({
  formData,
  onBack,
  onCancel
}) {

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // map: index → qty
  const [dispenseMap, setDispenseMap] = useState({});
  const [dispensedMedicationMap, setDispensedMedicationMap] =
  useState({});
  const [validationMap, setValidationMap] = useState({});
  const updateValidation = (index, invalid) => {

  setValidationMap(prev => {

    // No change → don't trigger another render
    if (prev[index] === invalid) {
      return prev;
    }

    return {
      ...prev,
      [index]: invalid
    };

  });

};

  const { items = [] } = formData;

  const updateDispenseQty = (index, value) => {
    setDispenseMap(prev => ({
      ...prev,
      [index]: Number(value)
    }));
  };

  const updateDispensedMedication = (index, medId) => {

  setDispensedMedicationMap(prev => ({
    ...prev,
    [index]: medId
  }));

};
  const handleSubmit = async () => {

    try {
      setLoading(true);
      setError(null);

      
      await api.post("/prescriptions/create-and-dispense", {
        prescription_id: formData.prescription_id,
        doctor_name_pk: formData.doctor_name_pk,
        patient_full_name: formData.patient_full_name,
        issue_date: formData.issue_date,
        usage_text: formData.usage_text,

        items: formData.items.map((item, i) => ({
  medId:
    dispensedMedicationMap[i] ??
    item.medId,

  prescribedMedId:
    item.medId,

  unitsPerDay:
    item.unitsPerDay,

  durationMonths:
    item.durationMonths,

  initialQty:
    dispenseMap[i] || 0
}))
      });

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
const hasValidationErrors =
  Object.values(validationMap)
    .some(Boolean);

  return (
    <div className="space-y-6">

      <h2 className="text-xl font-semibold">
        Initial Dispense (Optional)
      </h2>

      <div className="space-y-4">

        {items.map((item, index) => (

  <MedicationDispenseCard

  item={item}

  value={dispenseMap[index] || 0}

  onChange={(value) =>
    updateDispenseQty(index, value)
  }

  onMedicationChange={(medId) =>
    updateDispensedMedication(
      index,
      medId
    )
  }

  onValidationChange={(invalid) =>
    updateValidation(index, invalid)
  }

/>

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
          disabled={
  loading ||
  hasValidationErrors
}
          onClick={handleSubmit}
          className={`px-4 py-2 rounded ${
            !loading && !hasValidationErrors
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