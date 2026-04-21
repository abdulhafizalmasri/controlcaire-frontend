import { useState } from "react";
import PrescriptionDetailsTab from "./tabs/PrescriptionDetailsTab";
import DispenseHistory from "../../pages/DispenseHistory";
import RefillScheduleTab from "./tabs/RefillScheduleTab";
import CorrectionsTab from "./tabs/CorrectionsTab";

export default function PrescriptionWorkspace({ prescriptionId, role }) {
  const [activeTab, setActiveTab] = useState("details");

  return (
    <div className="bg-white w-full h-full p-6 rounded shadow-sm">

      <div className="flex border-b border-gray-300 mb-6 space-x-2">

        <TabButton label="Details" tab="details" activeTab={activeTab} setActiveTab={setActiveTab} />
        <TabButton label="Dispense History" tab="history" activeTab={activeTab} setActiveTab={setActiveTab} />
        <TabButton label="Refill Schedule" tab="schedule" activeTab={activeTab} setActiveTab={setActiveTab} />

        {role === "MOPH_Auditor" && (
          <TabButton label="Corrections" tab="corrections" activeTab={activeTab} setActiveTab={setActiveTab} />
        )}

      </div>

      {activeTab === "details" && <PrescriptionDetailsTab prescriptionId={prescriptionId} />}
      {activeTab === "history" && <DispenseHistory prescriptionId={prescriptionId} />}
      {activeTab === "schedule" && <RefillScheduleTab prescriptionId={prescriptionId} />}
      {activeTab === "corrections" && role === "MOPH_Auditor" && (
        <CorrectionsTab prescriptionId={prescriptionId} />
      )}

    </div>
  );
}

function TabButton({ label, tab, activeTab, setActiveTab }) {
  const isActive = activeTab === tab;

  return (
    <button
      onClick={() => setActiveTab(tab)}
      className={`
        px-6 py-3 text-sm font-semibold rounded-t-lg
        transition-all duration-200
        ${
          isActive
            ? "bg-white border border-b-0 border-gray-300 text-blue-600 shadow-sm"
            : "text-gray-600 hover:text-blue-600 hover:bg-gray-100"
        }
      `}
    >
      {label}
    </button>
  );
}
