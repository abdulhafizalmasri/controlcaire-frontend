import { useEffect } from "react";
import api from "../../../api/api";
import DoctorSearch from "./DoctorSearch";
import MedicationSearch from "./MedicationSearch";

export default function Step1Form({ formData, setFormData, onNext }) {

  const {
    prescription_id,
    doctor_name_pk,
    patient_full_name,
    issue_date,
    usage_text,
    items = []
  } = formData;

  

  /* --------------------------------------------------
     🔹 SAFE Update Item (FIXED - FUNCTIONAL)
  -------------------------------------------------- */
  const updateItem = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  /* --------------------------------------------------
     🔹 Add / Remove Item
  -------------------------------------------------- */
  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          medId: "",
          unitsPerDay: "",
          durationMonths: "",
          calculatedExpiry: "",
          calculatedQty: "",
          overlapMessage: ""
        }
      ]
    }));
  };

  const removeItem = (index) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  /* --------------------------------------------------
     🔹 Calculate Fields (RUN ONCE ONLY)
  -------------------------------------------------- */
  useEffect(() => {
    items.forEach((item, index) => {
      if (
        issue_date &&
        item.medId &&
        item.unitsPerDay &&
        item.durationMonths &&
        !item.calculatedQty
      ) {
        calculateFields(index);
      }
    });
  }, [issue_date, items]);

  const calculateFields = async (index) => {
    const item = items[index];

    try {
      const res = await api.post("/prescriptions/calculate-fields", {
        issueDate: issue_date,
        durationMonths: item.durationMonths,
        unitsPerDay: item.unitsPerDay,
        medId: item.medId
      });

      const calculatedQty = res.data.calculatedTotalQtyAuth;
      const calculatedExpiry = res.data.calculatedExpiryDate;

      // ✅ SAFE UPDATE (NO OVERWRITE)
      setFormData(prev => ({
        ...prev,
        items: prev.items.map((it, i) =>
          i === index
            ? { ...it, calculatedExpiry, calculatedQty }
            : it
        )
      }));

      // ✅ CALL OVERLAP ONCE AFTER CALC
      await checkOverlap(index, {
        ...item,
        calculatedQty,
        calculatedExpiry
      });

    } catch (err) {
      console.error("CALC ERROR:", err);
    }
  };

  /* --------------------------------------------------
     🔹 Overlap Check (SAFE + NO LOOP)
  -------------------------------------------------- */
  const checkOverlap = async (index, overrideItem = null) => {
    const item = overrideItem || items[index];

    // ❌ DO NOT RUN IF ALREADY CALCULATED
    if (item.overlapMessage === "OK") return;

    if (
      !doctor_name_pk ||
      !patient_full_name ||
      !issue_date ||
      !item.medId
    ) return;

    try {
      const res = await api.post("/prescriptions/check-overlap", {
        doctorNamePk: doctor_name_pk,
        patientFullName: patient_full_name,
        medId: Number(item.medId),
        newIssueDate: issue_date
      });

      // ✅ SAFE UPDATE (NO STATE LOSS)
      setFormData(prev => ({
        ...prev,
        items: prev.items.map((it, i) =>
          i === index
            ? { ...it, overlapMessage: res.data.message }
            : it
        )
      }));

    } catch (err) {
      console.error("OVERLAP ERROR:", err.response?.data || err.message);
    }
  };

  /* --------------------------------------------------
     🔹 Validation
  -------------------------------------------------- */
  const hasDuplicateMed =
    new Set(items.map(i => i.medId)).size !== items.length;

  const canProceed =
    prescription_id &&
    doctor_name_pk &&
    patient_full_name &&
    issue_date &&
    items.length > 0 &&
    !hasDuplicateMed &&
    items.every(item =>
      item.medId &&
      item.unitsPerDay &&
      item.durationMonths &&
      item.calculatedQty &&
      item.overlapMessage === "OK"
    );

  return (
    <div className="space-y-6">

      <h2 className="text-xl font-semibold">
        Prescription Details
      </h2>

      {/* HEADER */}

      <Input
        label="Prescription ID"
        value={prescription_id || ""}
        onChange={(val) =>
          setFormData(prev => ({ ...prev, prescription_id: val }))
        }
      />

      <DoctorSearch
        value={doctor_name_pk || ""}
        onSelect={(doctorNamePk) =>
          setFormData(prev => ({ ...prev, doctor_name_pk: doctorNamePk }))
        }
      />

      <Input
        label="Patient Full Name"
        value={patient_full_name || ""}
        onChange={(val) =>
          setFormData(prev => ({ ...prev, patient_full_name: val }))
        }
      />

      <Input
        label="Issue Date"
        type="date"
        value={issue_date || ""}
        onChange={(val) =>
          setFormData(prev => ({ ...prev, issue_date: val }))
        }
      />

      <Input
        label="Usage Instructions (Optional)"
        value={usage_text || ""}
        onChange={(val) =>
          setFormData(prev => ({ ...prev, usage_text: val }))
        }
      />

      {/* MEDICATIONS */}

      <div className="space-y-4">
        <h3 className="font-semibold">Medications</h3>

        {items.map((item, index) => (
          <div key={index} className="border p-4 rounded space-y-3">

            <MedicationSearch
  onSelect={(med) => {

    setFormData(prev => ({

      ...prev,

      items: prev.items.map((item, i) =>

        i === index
          ? {
              ...item,

              medId: med.med_id,

              medication: med
            }

          : item
      )

    }));

  }}
/>

            <Input
              label="Units per Day"
              type="number"
              value={item.unitsPerDay || ""}
              onChange={(val) =>
                updateItem(index, "unitsPerDay", Number(val))
              }
            />

            <Input
              label="Duration (Months)"
              type="number"
              min={1}
              max={6}
              value={item.durationMonths || ""}
              onChange={(val) =>
                updateItem(index, "durationMonths", Number(val))
              }
            />

            {item.calculatedQty && (
              <div className="bg-gray-100 p-3 rounded text-sm">
                <p><strong>Authorized Boxes:</strong> {item.calculatedQty}</p>
              </div>
            )}

            {item.overlapMessage && (
              <div className={`p-2 rounded text-sm ${
                item.overlapMessage === "OK"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}>
                Overlap: {item.overlapMessage}
              </div>
            )}

          </div>
        ))}

        <button
          type="button"
          onClick={addItem}
          className="text-blue-600 text-sm"
        >
          + Add Medication
        </button>

        {hasDuplicateMed && (
          <div className="text-red-600 text-sm">
            Duplicate medication is not allowed.
          </div>
        )}

      </div>

      {/* SUBMIT */}

      <div className="flex justify-end mt-6">
        <button
          disabled={!canProceed}
          onClick={onNext}
          className={`px-4 py-2 rounded ${
            canProceed
              ? "bg-blue-600 text-white"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          Continue
        </button>
      </div>

    </div>
  );
}

/* -------------------------------------------------- */
function Input({ label, type = "text", value, onChange }) {
  return (
    <div>
      <label className="block text-sm mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border p-2 rounded w-full"
      />
    </div>
  );
}