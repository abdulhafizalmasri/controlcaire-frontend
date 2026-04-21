import { useState } from "react";
import Step1Form from "./wizard/Step1Form";
import Step2Review from "./wizard/Step2Review";
import Step3InitialDispense from "./wizard/Step3InitialDispense";

export default function PrescriptionWizard({ onCancel }) {

  const [step, setStep] = useState(1);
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
      durationMonths: ""
    }
  ]
});

  return (
    <div>

      <div className="flex mb-6 space-x-4">
        <StepIndicator number={1} current={step} label="Details" />
        <StepIndicator number={2} current={step} label="Review" />
        <StepIndicator number={3} current={step} label="Dispense" />
      </div>

      {step === 1 && (
        <Step1Form
          formData={formData}
          setFormData={setFormData}
          onNext={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <Step2Review
          formData={formData}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <Step3InitialDispense
          formData={formData}
          onBack={() => setStep(2)}
          onCancel={onCancel}
        />
      )}

    </div>
  );
}

function StepIndicator({ number, current, label }) {
  return (
    <div className={`flex items-center space-x-2 ${current === number ? "font-bold text-blue-600" : "text-gray-400"}`}>
      <div className="w-6 h-6 rounded-full border flex items-center justify-center">
        {number}
      </div>
      <span>{label}</span>
    </div>
  );
}
