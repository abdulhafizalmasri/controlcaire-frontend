import { useEffect, useState } from "react";
import api from "../../../api/api";
import { useAuth } from "../../../auth/AuthContext";
import MedicationDispenseCard from "../../dispense/MedicationDispenseCard";

export default function RefillScheduleTab({
  prescriptionId
}) {

  const { user } = useAuth();

  const [data, setData] = useState(null);

  const [loading, setLoading] =
    useState(true);

    const [selectedRefill, setSelectedRefill] =
  useState(null);


const [dispenseLoading, setDispenseLoading] =
  useState(false);

const [boxes, setBoxes] = useState(0);

const [selectedMedication, setSelectedMedication] =
  useState(null);

const [hasValidationError, setHasValidationError] =
  useState(false);    

  useEffect(() => {

    if (!prescriptionId) return;

    fetchData();

  }, [prescriptionId]);

  async function fetchData() {
    

    try {

      setLoading(true);

      const res = await api.post(
        "/prescriptions/refill-schedule",
        { prescriptionId }
      );

      

      setData(res.data);

    } catch (err) {

      console.error(
        "Failed to fetch refill schedule:",
        err
      );

    } finally {

      setLoading(false);

    }
  }

  async function handleRefillDispense() {

  try {

    setDispenseLoading(true);

    await api.post("/dispense", {

      prescriptionItemId:
        selectedRefill.medication.prescription_item_id,

      quantityToDispense:
        boxes,

      dispensedMedId:
        selectedMedication

    });

    await fetchData();

    setSelectedRefill(null);

    setBoxes(0);

    setSelectedMedication(null);

    alert("Refill dispensed successfully.");

  } catch (err) {

    console.error(err);

    alert(
      err.response?.data?.message ??
      "Unable to dispense refill."
    );

  } finally {

    setDispenseLoading(false);

  }

}

  function formatDate(dateString) {

    if (!dateString) return "-";

    const date = new Date(dateString);

    if (isNaN(date.getTime()))
      return "-";

    return date.toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );
  }

  function getStatusColor(status) {

    if (status === "late") {

      return "text-red-600 font-semibold";
    }

    if (
      status === "collectable"
    ) {

      return "text-orange-600 font-semibold";
    }

    if (
      status === "upcoming"
    ) {

      return "text-green-600 font-semibold";
    }

    return "";
  }

  function handlePrint() {

    const content =
      document.querySelector(
        ".print-document"
      ).innerHTML;

    const printWindow = window.open(
      "",
      "_blank",
      "width=900,height=700"
    );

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

            h2 {
              margin-top: 40px;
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

    printWindow.onafterprint =
      () => printWindow.close();

    printWindow.focus();

    printWindow.print();
  }

  if (loading) {

    return <p>Loading...</p>;
  }

  const prescription =
    data?.prescription || {};

  const items =
    data?.items || [];

  return (

    <div className="
      bg-white max-w-[900px]
      mx-auto p-8 shadow-sm
    ">

      {/* HEADER */}

      <div className="
        flex justify-between
        items-center mb-8
      ">

        <h2 className="
          text-2xl font-semibold
        ">

          Refill Schedule

        </h2>

        <button
          onClick={handlePrint}
          className="
            bg-blue-600 text-white
            px-6 py-2 rounded
            hover:bg-blue-700
          "
        >

          Print Schedule

        </button>

      </div>

      {/* PRINT DOCUMENT */}

      <div className="
        print-document
      ">

        {/* DOCUMENT HEADER */}

        <div className="
          text-center mb-6
          border-b pb-4
        ">

          {
            user.role === "Pharmacist"
            &&
            user.pharmacy_name
              ? (
                <h1>
                  {user.pharmacy_name}
                </h1>
              )
              : (
                <>
                  <h1>
                    Ministry of Public Health (MOPH)
                  </h1>

                  <div className="
                    subtitle
                  ">

                    Printed by MOPH Auditor

                  </div>
                </>
              )
          }

          <div className="
            subtitle
          ">

            Refill Schedule Document

          </div>

        </div>

        {/* RX INFO */}

        <div className="
          info mb-8
        ">

          <div>

            <strong>
              Patient:
            </strong>{" "}

            {
              prescription.patient_full_name
            }

          </div>

          <div>

            <strong>
              Doctor:
            </strong>{" "}

            {
              prescription.doctor_name_pk
            }

          </div>

          <div>

            <strong>
              Prescription #:
            </strong>{" "}

            {
              prescription.prescription_id
            }

          </div>

          

        </div>

        {/* MEDICATION SECTIONS */}

        {
          items.map((med, idx) => (

            <div
              key={idx}
              className="
                mb-10 border rounded
                p-4
              "
            >

  {/* MED HEADER */}

<div className="
  mb-4
">

  <h3 className="
    text-xl font-semibold
  ">

    💊 {med.medication}

  </h3>

  <div
    className="
      text-sm text-gray-500
    "
  >

    Duration: {med.duration_months} month(s)

  </div>

  <div
    className="
      text-sm text-gray-600
      mt-1
    "
  >

    Expiry Date:{" "}

    <strong>

      {formatDate(
        med.expiry_date
      )}

    </strong>

  </div>

  <div
    className="
      text-sm text-gray-600
      mt-1
    "
  >

    Total Authorized:{" "}

    <strong>

      {med.total_qty_auth}

    </strong>{" "}

    boxes

  </div>

</div>

              {/* TABLE */}

              {
                med.schedule?.length > 0
                  ? (

                    <table>

                      <thead>

                        <tr>

                          <th>
                            Refill #
                          </th>

                          <th>
                            Refill Date
                          </th>

                          <th>
                            Boxes
                          </th>

                          <th>
                            Grace Until
                          </th>

                          <th>
                            Status
                          </th>

                          <th>
  Action
</th>

                        </tr>

                      </thead>

                      <tbody>

                        {
                          med.schedule.map(
                            (
                              item,
                              index
                            ) => (

                              <tr
                                key={index}
                              >

                                <td>
                                  {
                                    item.refill_number
                                  }
                                </td>

                                <td>
                                  {
                                    formatDate(
                                      item.refill_date
                                    )
                                  }
                                </td>

                                <td>
                                  {
                                    item.boxes
                                  }
                                </td>

                                <td>
                                  {
                                    formatDate(
                                      item.grace_until
                                    )
                                  }
                                </td>

                                <td
                                  className={
                                    getStatusColor(
                                      item.status
                                    )
                                  }
                                >

                                  {
                                    item.status
                                  }

                                </td>

                                <td>

  {item.status === "collectable" ? (

    <button
      className="
        bg-blue-600
        hover:bg-blue-700
        text-white
        px-3
        py-1
        rounded
        text-sm
      "
      onClick={() => {
            setSelectedRefill({

    medication: med,

    refill: item

  });

}}
    >

      Dispense

    </button>

  ) : (

    <span className="text-gray-400">

      —

    </span>

  )}

</td>

                              </tr>
                            )
                          )
                        }

                      </tbody>

                    </table>

                  )
                  : (

                    <div className="
                      text-center mt-4
                      text-gray-500
                    ">

                      No remaining refills.

                    </div>

                  )
              }

            </div>
          ))
        }

    {selectedRefill && (

  <div className="mt-10 rounded-lg border bg-blue-50 p-5">

    <h3 className="mb-4 text-xl font-semibold">

      Dispense Refill

    </h3>

    <MedicationDispenseCard

  item={{

    med_id:
      selectedRefill.medication.med_id,

    brand_name:
      selectedRefill.medication.brand_name,

    strength_mg:
      selectedRefill.medication.strength_mg,

    duration_months:
      selectedRefill.medication.duration_months,

    min_allowed:
      selectedRefill.refill.boxes,

    max_allowed:
      selectedRefill.refill.boxes

  }}

  value={boxes}

  onChange={setBoxes}

  onMedicationChange={setSelectedMedication}

  onValidationChange={setHasValidationError}

/>

<div className="mt-6 flex justify-end">

  <button

    onClick={handleRefillDispense}

    disabled={
      dispenseLoading ||
      hasValidationError
    }

    className={`
      px-6
      py-2
      rounded
      text-white
      ${
        dispenseLoading || hasValidationError
          ? "bg-gray-400 cursor-not-allowed"
          : "bg-blue-600 hover:bg-blue-700"
      }
    `}

  >

    {dispenseLoading
      ? "Dispensing..."
      : "Confirm Refill Dispense"}

  </button>

  </div>

</div>
    

)}

        {/* FOOTER */}

        <div className="
          footer mt-10
        ">

          <p>

            ⚠️ Each refill must be collected
            within <strong>7 days</strong>
            after the scheduled refill date.

          </p>

          <p className="
            rtl
          ">

            ⚠️ يجب استلام كل إعادة تعبئة
            خلال ٧ أيام من تاريخها المحدد.

          </p>

        </div>

      </div>

    </div>
  );
}