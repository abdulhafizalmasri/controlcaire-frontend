import { useState } from "react";
import Step1Form from "./wizard/Step1Form";
import Step2Review from "./wizard/Step2Review";
import Step3InitialDispense from "./wizard/Step3InitialDispense";

export default function PrescriptionCreateLayout({ onCancel }) {

  const [formData, setFormData] = useState({
    prescription_id: "",
    doctor_name_pk: "",
    patient_full_name: "",
    issue_date: "",
    usage_text: "",
    items: [
      {
        medId: "",
        unitsPerDay: "",
        durationMonths: "",
        calculatedExpiry: "",
        calculatedQty: "",
        overlapMessage: ""
      }
    ]
  });

  return (
    <div className="h-full flex flex-col">

      {/* 🔹 HEADER */}
      <div className="flex justify-between items-center mb-4 border-b pb-3">

        <div>
          <h1 className="text-2xl font-semibold">
            New Prescription
          </h1>
          <p className="text-sm text-gray-500">
            Create, review, and dispense in one place
          </p>
        </div>

        <button
          onClick={onCancel}
          className="px-4 py-2 border rounded hover:bg-gray-100"
        >
          Cancel
        </button>

      </div>

      {/* 🔹 3-COLUMN LAYOUT */}
      <div className="grid grid-cols-3 gap-6 flex-1 overflow-hidden">

        {/* 🧩 LEFT — FORM */}
        <div className="flex flex-col border rounded-lg bg-white shadow-sm overflow-hidden">

          <div className="px-4 py-3 border-b bg-gray-50 font-medium">
            Prescription Details
          </div>

          <div className="flex-1 overflow-auto p-4">
            <Step1Form
              formData={formData}
              setFormData={setFormData}
              onNext={() => {}}
            />
          </div>

        </div>

        {/* 📋 CENTER — LIVE REVIEW */}
        <div className="flex flex-col border rounded-lg bg-white shadow-sm overflow-hidden">

          <div className="px-4 py-3 border-b bg-gray-50 font-medium">
            Live Review
          </div>

          <div className="flex-1 overflow-auto p-4">
            <Step2Review
              formData={formData}
              onBack={() => {}}
              onNext={() => {}}
            />
          </div>

        </div>

        {/* 💊 RIGHT — DISPENSE */}
        <div className="flex flex-col border rounded-lg bg-white shadow-sm overflow-hidden">

          <div className="px-4 py-3 border-b bg-gray-50 font-medium">
            Initial Dispense
          </div>

          <div className="flex-1 overflow-auto p-4">
            <Step3InitialDispense
              formData={formData}
              onBack={() => {}}
              onCancel={onCancel}
            />
          </div>

        </div>

      </div>

    </div>
  );
}