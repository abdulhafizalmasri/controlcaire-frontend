import { useEffect, useState } from "react";
import api from "../../../api/api";
import { useAuth } from "../../../auth/AuthContext";

export default function RefillScheduleTab({ prescriptionId }) {

  const { user } = useAuth();

  const [schedule, setSchedule] = useState([]);
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!prescriptionId) return;
    fetchData();
  }, [prescriptionId]);

  async function fetchData() {
    try {
      setLoading(true);

      const schedRes = await api.post(
        "/prescriptions/refill-schedule",
        { prescriptionId }
      );

      const presRes = await api.get(
        `/prescriptions/${prescriptionId}`
      );

      setSchedule(schedRes.data?.schedule || []);
      setDetails(presRes.data?.effective || null);

    } catch (err) {
      console.error("Failed to fetch refill schedule:", err);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateString) {
    if (!dateString) return "-";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function calculateGraceDate(refillDate) {
    if (!refillDate) return "-";

    const date = new Date(refillDate);
    if (isNaN(date.getTime())) return "-";

    date.setDate(date.getDate() + 7);

    return formatDate(date);
  }

 function handlePrint() {

  const content = document.querySelector(".print-document").innerHTML;

  const printWindow = window.open("", "_blank", "width=900,height=700");

  printWindow.document.write(`
    <html>
      <head>
        <title>Refill Schedule</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            color: #000;
          }

          h1 {
            text-align: center;
            margin-bottom: 5px;
          }

          .subtitle {
            text-align: center;
            font-size: 14px;
            margin-bottom: 25px;
          }

          .info {
            margin-bottom: 25px;
            font-size: 14px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }

          th, td {
            border: 1px solid #000;
            padding: 8px;
            text-align: center;
          }

          th {
            background: #f2f2f2;
          }

          .footer {
            margin-top: 40px;
            font-size: 12px;
          }

          .rtl {
            direction: rtl;
            text-align: right;
            margin-top: 15px;
          }
        </style>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `);

  printWindow.document.close();

  // SAFELY close AFTER print finishes
  printWindow.onafterprint = function () {
    printWindow.close();
  };

  printWindow.focus();
  printWindow.print();
}

  if (loading) return <p>Loading...</p>;
  if (!details) return <p>No data found.</p>;

  return (
    <div className="bg-white max-w-[700px] mx-auto p-8 shadow-sm">

      {/* NON-PRINT HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-semibold">
          Refill Schedule
        </h2>

        <button
          onClick={handlePrint}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Print Schedule
        </button>
      </div>

      {/* PRINT DOCUMENT ONLY */}
      <div className="print-document">

        {/* Header */}
        <div className="text-center mb-6 border-b pb-4">

          {user.role === "Pharmacist" && user.pharmacy_name ? (
            <h1>{user.pharmacy_name}</h1>
          ) : (
            <>
              <h1>Ministry of Public Health (MOPH)</h1>
              <div className="subtitle">
                Printed by MOPH Auditor
              </div>
            </>
          )}

          <div className="subtitle">
            Refill Schedule Document
          </div>

        </div>

        {/* Info Section */}
        <div className="info">
          <div><strong>Patient:</strong> {details.patient_full_name}</div>
          <div><strong>Doctor:</strong> {details.doctor_name_pk}</div>
          <div><strong>Prescription #:</strong> {details.prescription_id}</div>
          <div>
            <strong>Medication:</strong>{" "}
            {details.brand_name} {details.strength_mg} mg
          </div>
          <div>
            <strong>Total Authorized:</strong>{" "}
            {details.total_qty_auth} boxes
          </div>
          <div>
            <strong>Expiry Date:</strong>{" "}
            {formatDate(details.expiry_date)}
          </div>
        </div>

        {/* Refill Table */}
        {schedule.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Refill #</th>
                <th>Refill Date</th>
                <th>Boxes</th>
                <th>Grace Until</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((item, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{formatDate(item.refill_date)}</td>
                  <td>{item.boxes_allowed}</td>
                  <td>{calculateGraceDate(item.refill_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ textAlign: "center", marginTop: "20px" }}>
            This prescription has no refills.
          </div>
        )}

        {/* Footer */}
        <div className="footer">
          <p>
            ⚠️ Each refill must be collected within <strong>7 days</strong> after
            the scheduled refill date. After this period, the refill is cancelled
            and the next scheduled refill date must be awaited.
          </p>

          <p className="rtl">
            ⚠️ يجب استلام كل إعادة تعبئة خلال ٧ أيام من تاريخها المحدد.
            بعد هذه المدة تُلغى إعادة التعبئة ويجب انتظار الموعد التالي.
          </p>
        </div>

      </div>

    </div>
  );
}