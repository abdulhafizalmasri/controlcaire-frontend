import { useEffect, useState } from "react";
import api from "../api/api";
import "./dispenseHistory.css";
import { useAuth } from "../auth/AuthContext";
import DispenseDrawer from "../components/DispenseDrawer";

type DispenseRecord = {
  record_num: number;
  prescription_id: string;
  dispensed_date: string;
  pharmacy_name: string;
  pharmacist_username: string;
  patient_name: string;
  medication_name: string;
  dispensed_boxes: number;
  is_correction: boolean;
  correction_reference: number | null;
  prev_record_num: number | null;
  correction_timestamp: string | null;
};

export default function DispenseHistory({
  prescriptionId
}: {
  prescriptionId?: string;
}) {

  const { user } = useAuth();
  const isEmbedded = !!prescriptionId;


  /* ================= DATA ================= */

  const [data, setData] = useState<DispenseRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedRecord, setSelectedRecord] =
    useState<DispenseRecord | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  /* ================= FILTERS ================= */

  // Pharmacy autocomplete
  const [pharmacySearch, setPharmacySearch] = useState("");
  const [pharmacySuggestions, setPharmacySuggestions] = useState<any[]>([]);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState<string | null>(null);
  const [showPharmacyDropdown, setShowPharmacyDropdown] = useState(false);

  // Medication autocomplete
  const [medSearch, setMedSearch] = useState("");
  const [medSuggestions, setMedSuggestions] = useState<any[]>([]);
  const [selectedMedId, setSelectedMedId] = useState<number | null>(null);
  const [showMedDropdown, setShowMedDropdown] = useState(false);

  const [status, setStatus] = useState("");

  const [singleDate, setSingleDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const isRangeActive = !!(startDate || endDate);
const isSingleActive = !!singleDate;

  /* ================= PAGINATION ================= */

  const [page, setPage] = useState(1);
  const [limit] = useState(25);
  const [totalPages, setTotalPages] = useState(1);

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    fetchData();
  }, [page, selectedPharmacyId, selectedMedId, status, singleDate, startDate, endDate, prescriptionId]);

 async function fetchData() {
  setLoading(true);

  try {

    if (!isEmbedded) {
      // Prevent typed-but-not-selected pharmacy returning all data
      if (pharmacySearch && !selectedPharmacyId) {
        setData([]);
        setTotalPages(1);
        setLoading(false);
        return;
      }

      // Prevent typed-but-not-selected medication returning all data
      if (medSearch && !selectedMedId) {
        setData([]);
        setTotalPages(1);
        setLoading(false);
        return;
      }
    }

    const res = await api.get("/dispense-history", {
      params: {
        page,
        limit,
        prescription_id: prescriptionId || undefined,
        pharmacy_id: selectedPharmacyId || undefined,
        med_id: selectedMedId || undefined,
        status: status || undefined,
        single_date: singleDate || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined
      }
    });

    setData(res.data.data);
    setTotalPages(res.data.meta.totalPages);

  } catch (err) {
    console.error("Failed to fetch dispense history:", err);
  } finally {
    setLoading(false);
  }
}

/* ================= EXPORT ================= */

  async function handleExport() {
    try {
      const response = await api.get("/dispense-history/export", {
        params: {
          pharmacy_id: selectedPharmacyId || undefined,
          med_id: selectedMedId || undefined,
          status: status || undefined,
          single_date: singleDate || undefined,
          start_date: startDate || undefined,
          end_date: endDate || undefined
        },
        responseType: "blob"
      });

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "dispense_history.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Export failed:", err);
      alert("Failed to export Excel file.");
    }
  }
  /* ================= CLEAR FILTERS ================= */

  function clearFilters() {
    setPharmacySearch("");
    setSelectedPharmacyId(null);
    setPharmacySuggestions([]);
    setShowPharmacyDropdown(false);

    setMedSearch("");
    setSelectedMedId(null);
    setMedSuggestions([]);
    setShowMedDropdown(false);

    setStatus("");
    setSingleDate("");
    setStartDate("");
    setEndDate("");

    setPage(1);
  }

  /* ================= AUTOCOMPLETE ================= */

  // Pharmacy search
  useEffect(() => {
    if (pharmacySearch.length < 2) {
      setPharmacySuggestions([]);
      return;
    }

    const delay = setTimeout(async () => {
      try {
        const res = await api.get("/pharmacies/search", {
          params: { q: pharmacySearch }
        });
        setPharmacySuggestions(res.data.data);
        setShowPharmacyDropdown(true);
      } catch (err) {
        console.error("Pharmacy search failed:", err);
      }
    }, 300);

    return () => clearTimeout(delay);
  }, [pharmacySearch]);

  // Medication search
  useEffect(() => {
    if (medSearch.length < 2) {
      setMedSuggestions([]);
      return;
    }

    const delay = setTimeout(async () => {
      try {
        const res = await api.get("/medications/search", {
          params: { q: medSearch }
        });
        setMedSuggestions(res.data.data);
        setShowMedDropdown(true);
      } catch (err) {
        console.error("Medication search failed:", err);
      }
    }, 300);

    return () => clearTimeout(delay);
  }, [medSearch]);

  /* ================= STATUS ================= */

  function getStatus(record: DispenseRecord) {
    if (record.is_correction) return "Reversal";
    if (record.correction_reference && record.dispensed_boxes > 0)
      return "Corrected";
    return "Normal";
  }

  /* ================= UI ================= */

  return (
    <div className="history-container">
      <h1>{isEmbedded
    ? `Dispense History — ${prescriptionId}`
    : "Dispense History"}</h1>

{/* FILTER BAR */}
{!isEmbedded && (
  <div className="filter-container">
    <div className="filter-row">

      {/* PHARMACY */}
      {user?.role === "MOPH_Auditor" && (
        <div className="filter-group autocomplete">
          <label>Pharmacy</label>
          <input
            type="text"
            value={pharmacySearch}
            placeholder="Search pharmacy..."
            onChange={(e) => {
              setPharmacySearch(e.target.value);
              setSelectedPharmacyId(null);
            }}
          />

          {showPharmacyDropdown && pharmacySuggestions.length > 0 && (
            <div className="autocomplete-dropdown">
              {pharmacySuggestions.map((ph) => (
                <div
                  key={ph.pharmacy_id}
                  className="autocomplete-item"
                  onClick={() => {
                    setPharmacySearch(ph.name);
                    setSelectedPharmacyId(ph.pharmacy_id);
                    setShowPharmacyDropdown(false);
                    setPage(1);
                  }}
                >
                  {ph.name}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MEDICATION */}
      <div className="filter-group autocomplete">
        <label>Medication</label>
        <input
          type="text"
          value={medSearch}
          placeholder="Search medication..."
          onChange={(e) => {
            setMedSearch(e.target.value);
            setSelectedMedId(null);
          }}
        />

        {showMedDropdown && medSuggestions.length > 0 && (
          <div className="autocomplete-dropdown">
            {medSuggestions.map((med) => (
              <div
                key={med.med_id}
                className="autocomplete-item"
                onClick={() => {
                  setMedSearch(med.display_name);
                  setSelectedMedId(med.med_id);
                  setShowMedDropdown(false);
                  setPage(1);
                }}
              >
                {med.display_name}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* STATUS */}
      <div className="filter-group">
        <label>Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          <option value="normal">Normal</option>
          <option value="reversal">Reversal</option>
          <option value="corrected">Corrected</option>
        </select>
      </div>

      {/* SINGLE DATE */}
      <div className="filter-group">
        <label>Single Date</label>
        <input
          type="date"
          value={singleDate}
          disabled={isRangeActive}
          onChange={(e) => {
            setSingleDate(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* FROM */}
      <div className="filter-group">
        <label>From</label>
        <input
          type="date"
          value={startDate}
          disabled={isSingleActive}
          onChange={(e) => {
            setStartDate(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* TO */}
      <div className="filter-group">
        <label>To</label>
        <input
          type="date"
          value={endDate}
          disabled={isSingleActive}
          onChange={(e) => {
            setEndDate(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {/* CLEAR + EXPORT */}
      <div className="filter-actions">
        <button className="clear-btn" onClick={clearFilters}>
          Clear
        </button>

        <button className="export-btn" onClick={handleExport}>
          Export Excel
        </button>
      </div>

    </div>
  </div>
)}


      {/* TABLE */}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Pharmacy</th>
                <th>Pharmacist</th>
                <th>Patient</th>
                <th>Medication</th>
                <th className="center-cell">Boxes</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "20px" }}>
                    No records found
                  </td>
                </tr>
              ) : (
                data.map((record) => (
                  <tr
                    key={record.record_num}
                    className="clickable-row"
                    onClick={() => {
                      setSelectedRecord(record);
                      setDrawerOpen(true);
                    }}
                  >
                    <td>
                      {new Date(record.dispensed_date).toLocaleDateString(
                        "en-GB",
                        { day: "2-digit", month: "short", year: "numeric" }
                      )}
                    </td>
                    <td>{record.pharmacy_name}</td>
                    <td>{record.pharmacist_username}</td>
                    <td>{record.patient_name}</td>
                    <td>{record.medication_name}</td>
                    <td className="center-cell">{record.dispensed_boxes}</td>
                    <td>{getStatus(record)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* PAGINATION */}
          {!isEmbedded && (
          <div className="pagination-container">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              ◀ Prev
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next ▶
            </button>
          </div>
          )}

          {drawerOpen && selectedRecord && (
            <DispenseDrawer
              record={selectedRecord}
              onClose={() => setDrawerOpen(false)}
            />
          )}
        </>
      )}
    </div>
  );
}
