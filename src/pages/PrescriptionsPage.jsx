/**
 * Controlcaire – Prescriptions Page
 *
 * Role:
 * - Orchestrates prescription list + detail view
 * - Owns page-level state
 * - Delegates rendering to child components
 *
 * IMPORTANT:
 * - No business logic here
 * - Backend is the authority
 */

import PrescriptionActions from "../components/prescriptions/PrescriptionActions";
import { useEffect, useState } from "react";
import PrescriptionsTable from "../components/prescriptions/PrescriptionsTable";

import {
  getPrescriptions,
  getPrescriptionById,
  getRefillEligibility,
  getDispensingEvents,
} from "../api/prescriptions";

export default function PrescriptionsPage() {
  console.log("PrescriptionsPage mounted");

  /* ---------------- Page State ---------------- */

  const [prescriptions, setPrescriptions] = useState([]);
  const [filters, setFilters] = useState({});

  const [selectedRxId, setSelectedRxId] = useState(null);
  const [selectedRx, setSelectedRx] = useState(null);

  const [refillEligibility, setRefillEligibility] = useState(null);
  const [dispensingEvents, setDispensingEvents] = useState([]);

  const [loadingList, setLoadingList] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  /* ---------------- Fetch Prescription List ---------------- */

  useEffect(() => {
    async function loadPrescriptions() {
      setLoadingList(true);

      try {
        const data = await getPrescriptions(filters);
        setPrescriptions(data);
      } catch (err) {
        console.warn("Prescriptions not loaded (dev mode)", err);
        setPrescriptions([]); // DEV: ignore auth errors
      } finally {
        setLoadingList(false);
      }
    }

    loadPrescriptions();
  }, [filters]);

  /* ---------------- Fetch Selected Prescription ---------------- */

  useEffect(() => {
    if (!selectedRxId) return;

    async function loadPrescriptionDetail() {
      setLoadingDetail(true);

      try {
        const [detail, eligibility, events] = await Promise.all([
          getPrescriptionById(selectedRxId),
          getRefillEligibility(selectedRxId),
          getDispensingEvents(selectedRxId),
        ]);

        setSelectedRx(detail);
        setRefillEligibility(eligibility);
        setDispensingEvents(events);
      } catch (err) {
        console.warn("Prescription detail not loaded (dev mode)", err);
        setSelectedRx(null);
        setRefillEligibility(null);
        setDispensingEvents([]);
      } finally {
        setLoadingDetail(false);
      }
    }

    loadPrescriptionDetail();
  }, [selectedRxId]);

  /* ---------------- Render ---------------- */

  return (
    <div className="prescriptions-page">
      <h1>Prescriptions</h1>

      <div className="prescriptions-layout">
        {/* ---------- List ---------- */}
        <div className="prescriptions-list">
          <PrescriptionsTable
            prescriptions={prescriptions}
            loading={loadingList}
            selectedId={selectedRxId}
            onSelect={setSelectedRxId}
          />
        </div>

        {/* ---------- Detail ---------- */}
        <div className="prescription-detail">
          {!selectedRxId && (
            <p>Select a prescription to view details.</p>
          )}

          {loadingDetail && <p>Loading prescription…</p>}

          {selectedRx && !loadingDetail && (
            <>
              <h2>Prescription Details</h2>

              <p>
                <strong>Patient:</strong>{" "}
                {selectedRx.patient_full_name}
              </p>
              <p>
                <strong>Doctor:</strong>{" "}
                {selectedRx.doctor_name_pk}
              </p>
              <p>
                <strong>Medication:</strong>{" "}
                {selectedRx.medication_name}
              </p>
              <p>
                <strong>Issue Date:</strong>{" "}
                {selectedRx.issue_date}
              </p>
              <p>
                <strong>Expiry Date:</strong>{" "}
                {selectedRx.expiry_date}
              </p>

              <hr />

              <h3>Refill Eligibility</h3>
              {refillEligibility && (
                <p>
                  {refillEligibility.status}:{" "}
                  {refillEligibility.message}
                </p>
              )}

              <hr />

              <h3>Dispensing Timeline</h3>
              {dispensingEvents.length === 0 && (
                <p>No dispensing events.</p>
              )}

              <ul>
                {dispensingEvents.map((ev) => (
                  <li key={ev.record_num}>
                    {ev.dispensed_date} – {ev.dispensed_boxes} box(es)
                  </li>
                ))}
              </ul>
 <PrescriptionActions
    prescription={selectedRx}
    refillEligibility={refillEligibility}
  />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
