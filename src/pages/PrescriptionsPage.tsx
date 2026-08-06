import { useState } from "react";
import PrescriptionListPanel from "../components/prescriptions/PrescriptionListPanel";
import PrescriptionWorkspace from "../components/prescriptions/PrescriptionWorkspace";
import PrescriptionWizard from "../components/prescriptions/PrescriptionWizard";
import PrescriptionCreateLayout from "../components/prescriptions/PrescriptionCreateLayout"; // ✅ ADD THIS
import { useAuth } from "../auth/AuthContext";

export default function PrescriptionsPage() {
  const { user } = useAuth();

  const [mode, setMode] = useState<"view" | "create">("view");
  const [selectedPrescriptionId, setSelectedPrescriptionId] =
    useState<string | null>(null);

  const handleSelectPrescription = (id: string) => {
    setSelectedPrescriptionId(id);
    setMode("view");
  };

  const handleNewPrescription = () => {
    setSelectedPrescriptionId(null);
    setMode("create");
  };

  // ✅ MUST be here (outside JSX)
  const USE_NEW_LAYOUT = true;

  return (
    <div className="flex h-screen overflow-hidden">

      {/* LEFT PANEL */}
      <PrescriptionListPanel
        onSelect={handleSelectPrescription}
        onNew={handleNewPrescription}
        role={user?.role}
      />

      {/* RIGHT PANEL */}
      <div className="flex-1 p-8 overflow-auto h-full">

        {mode === "create" && user?.role === "Pharmacist" && (
          USE_NEW_LAYOUT
            ? <PrescriptionCreateLayout onCancel={() => setMode("view")} />
            : <PrescriptionWizard onCancel={() => setMode("view")} />
        )}

        {mode === "view" && selectedPrescriptionId && (
          <PrescriptionWorkspace
            prescriptionId={selectedPrescriptionId}
            role={user?.role}
          />
        )}

        {mode === "view" && !selectedPrescriptionId && (
          <div className="text-gray-400 text-center mt-20">
            Select a prescription to view details
          </div>
        )}

      </div>
    </div>
  );
}