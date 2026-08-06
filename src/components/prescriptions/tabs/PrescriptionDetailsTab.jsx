import { useEffect, useState } from "react";
import api from "../../../api/api";

export default function PrescriptionDetailsTab({ prescriptionId }) {

  const [data, setData] = useState(null);
  const [remainingQty, setRemainingQty] = useState(null);

  const [loading, setLoading] = useState(false);

  const [qtyMap, setQtyMap] = useState({});
  const [loadingMap, setLoadingMap] = useState({});
  const [errorMap, setErrorMap] = useState({});
  const [successMap, setSuccessMap] = useState({});

  useEffect(() => {

    if (!prescriptionId) return;

    fetchPrescription();
    fetchRemaining();

  }, [prescriptionId]);

  /* -----------------------------------
     Helpers
  ----------------------------------- */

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

  /* -----------------------------------
     Fetch Data
  ----------------------------------- */

  const fetchPrescription = async () => {

    try {

      setLoading(true);

      const res = await api.get(
        `/prescriptions/${prescriptionId}`
      );

      setData(res.data);

    } catch (err) {

      console.error(
        "Failed to fetch prescription:",
        err
      );

    } finally {

      setLoading(false);

    }
  };

  const fetchRemaining = async () => {

    try {

      const res = await api.get(
        `/prescriptions/${prescriptionId}/remaining-qty`
      );

      setRemainingQty(res.data);

    } catch (err) {

      console.error(
        "Failed to fetch remaining quantity:",
        err
      );

    }
  };

  /* -----------------------------------
     Loading
  ----------------------------------- */

  if (loading || !data) {

    return (
      <div className="text-gray-400">
        Loading...
      </div>
    );
  }

  /* -----------------------------------
     Data
  ----------------------------------- */

  const header = data?.header || {};

  const items = data?.items || [];

  const remainingItems =
    remainingQty?.items || [];

  /* -----------------------------------
     Status
  ----------------------------------- */

  const today = new Date();

  const isExpired =
    header?.expiry_date &&
    new Date(header.expiry_date) < today;

  let globalStatus = "Active";

  let globalStatusColor =
    "bg-green-100 text-green-700";

  if (isExpired) {

    globalStatus = "Expired";

    globalStatusColor =
      "bg-red-100 text-red-700";
  }

  /* -----------------------------------
     Dispense
  ----------------------------------- */

  const handleDispense = async (
    prescriptionItemId
  ) => {

    try {

      setLoadingMap(prev => ({
        ...prev,
        [prescriptionItemId]: true
      }));

      setErrorMap(prev => ({
        ...prev,
        [prescriptionItemId]: null
      }));

      setSuccessMap(prev => ({
        ...prev,
        [prescriptionItemId]: null
      }));

      await api.post("/dispense", {

        prescriptionItemId,

        quantityToDispense:
          Number(
            qtyMap[prescriptionItemId]
          )

      });

      setSuccessMap(prev => ({
        ...prev,
        [prescriptionItemId]:
          "Dispensed successfully"
      }));

      setQtyMap(prev => ({
        ...prev,
        [prescriptionItemId]: ""
      }));

      fetchRemaining();

    } catch (err) {

      setErrorMap(prev => ({
        ...prev,
        [prescriptionItemId]:

          err.response?.data?.message ||

          err.message ||

          "Error during dispense"
      }));

    } finally {

      setLoadingMap(prev => ({
        ...prev,
        [prescriptionItemId]: false
      }));

    }
  };

  /* -----------------------------------
     Render
  ----------------------------------- */

  return (
    <div className="space-y-6 w-full">

      {/* ===================================
          RX HEADER
      =================================== */}

      <div className="
        border rounded-lg bg-white
        shadow-sm overflow-hidden
      ">

        <div className="
          flex justify-between items-center
          border-b px-6 py-4
          bg-gray-50
        ">

          <div>

            <h2 className="text-2xl font-semibold">

              {header?.prescription_id || "-"}

            </h2>

            <span
              className={`
                inline-block mt-2
                text-xs px-3 py-1 rounded
                ${globalStatusColor}
              `}
            >

              {globalStatus}

            </span>

          </div>

        </div>

        <table className="
          w-full text-sm
          border-collapse
        ">

          <tbody>

            <TableRow
              label="Patient"
              value={header?.patient_full_name}
            />

            <TableRow
              label="Doctor"
              value={header?.doctor_name_pk}
            />

            <TableRow
              label="Issue Date"
              value={formatDate(
                header?.issue_date
              )}
            />

            <tr className="
  border-b last:border-none
  hover:bg-gray-50
">

  <td className="
    py-3 px-4
    font-medium text-gray-600
    w-1/3
  ">

    Medication Expiries

  </td>

  <td className="
    py-3 px-4
    text-gray-900
  ">

    <div className="space-y-1">

      {items.map(item => (

        <div
          key={item.prescription_item_id}
        >

          • {item.brand_name}{" "}
          {item.strength_mg} mg
          {" → "}
          {formatDate(
            item.expiry_date
          )}

        </div>

      ))}

    </div>

  </td>

</tr>

          </tbody>

        </table>

      </div>

      {/* ===================================
          MEDICATIONS
      =================================== */}

      {items.map((item) => {

        const remainingItem =
          remainingItems.find(
            r =>
              r.prescription_item_id ===
              item.prescription_item_id
          ) || {};

        const remaining =
          Number(
            remainingItem?.remaining_qty ??
            remainingItem?.remaining_authorized_qty
          ) || 0;

        const issueDate =
          header?.issue_date
            ? new Date(header.issue_date)
            : null;

        const tooLateInitial =
          issueDate &&
          (today - issueDate) /
            (1000 * 60 * 60 * 24) >
            7 &&
          Number(
            remainingItem?.dispensed_qty || 0
          ) === 0;

        const noRemaining =
          remaining <= 0;

        const disabled =
          isExpired ||
          noRemaining ||
          tooLateInitial;

        let status = "Active";

        let statusColor =
          "bg-green-100 text-green-700";

        if (noRemaining) {

          status = "Exhausted";

          statusColor =
            "bg-gray-200 text-gray-600";

        } else if (isExpired) {

          status = "Expired";

          statusColor =
            "bg-red-100 text-red-700";
        }

        let statusMessage = "";

        if (isExpired) {

          statusMessage =
            "Prescription expired";

        } else if (noRemaining) {

          statusMessage =
            "No remaining quantity";

        } else if (tooLateInitial) {

          statusMessage =
            "Initial dispense window expired (7 days)";
        }

        return (

          <div
            key={
              item.prescription_item_id
            }
            className="
              border rounded-lg
              bg-white shadow-sm
              overflow-hidden
            "
          >

            {/* HEADER */}
            <div className="
              flex justify-between items-center
              border-b px-6 py-4
              bg-gray-50
            ">

              <div>

                <h3 className="
                  text-xl font-semibold
                ">

                  💊 {item.brand_name}{" "}

                  {item.strength_mg} mg

                </h3>

                <span
                  className={`
                    inline-block mt-2
                    text-xs px-3 py-1 rounded
                    ${statusColor}
                  `}
                >

                  {status}

                </span>

              </div>

              <div className="
                text-sm text-gray-600
              ">

                Remaining:{" "}

                <strong>
                  {remaining}
                </strong>{" "}

                boxes

              </div>

            </div>

            {/* DETAILS */}
            <table className="
              w-full text-sm
              border-collapse
            ">

              <tbody>

                <TableRow
                  label="Units per Day"
                  value={
                    item.units_per_day
                  }
                />

                <TableRow
                  label="Duration (Months)"
                  value={
                    item.duration_months
                  }
                />

                <TableRow
  label="Expiry Date"
  value={formatDate(
    item.expiry_date
  )}
/>

                <TableRow
                  label="Authorized Quantity"
                  value={
                    item.total_qty_auth
                  }
                />

              </tbody>

            </table>

            {/* STATUS */}
            {statusMessage && (

              <div className="
                bg-yellow-100
                text-yellow-700
                p-3 text-sm
              ">

                {statusMessage}

              </div>

            )}

            {/* DISPENSE */}
            <div className="
              border-t bg-gray-50
              p-4 space-y-3
            ">

              <h4 className="
                font-semibold
              ">

                Dispense Refill

              </h4>

              <div className="
                space-y-2
              ">

                <label className="
                  block text-sm
                  font-medium text-gray-700
                ">

                  Enter number of boxes
                  to dispense

                </label>

                <p className="
                  text-xs text-gray-500
                ">

                  Suggested refill quantities are dynamically recalculated
                  based on dispensing history.

                </p>

                <p className="
                  text-xs text-blue-600
                ">

                  Allowed quantity:{" "}

                  <strong>

                    {item.min_allowed}
                    {" - "}
                    {item.max_allowed}

                  </strong>{" "}

                  box(es)

                </p>

                <input
                  type="number"
                  min={1}
                  max={item.max_allowed}
                  value={
                    qtyMap[
                      item.prescription_item_id
                    ] || ""
                  }
                  onChange={(e) =>
                    setQtyMap(prev => ({
                      ...prev,
                      [item.prescription_item_id]:
                        e.target.value
                    }))
                  }
                  placeholder={
                    `${item.min_allowed} - ${item.max_allowed}`
                  }
                  disabled={disabled}
                  className="
                    border p-2 rounded
                    w-40
                  "
                />

              </div>

              {/* ACTIONS */}
              <div className="flex gap-2">

                <button
                  onClick={() =>
                    handleDispense(
                      item.prescription_item_id
                    )
                  }
                  disabled={
                    disabled ||

                    !qtyMap[
                      item.prescription_item_id
                    ] ||

                    loadingMap[
                      item.prescription_item_id
                    ]
                  }
                  className={`
                    px-4 py-2 rounded
                    text-white

                    ${
                      disabled
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700"
                    }
                  `}
                >

                  {
                    loadingMap[
                      item.prescription_item_id
                    ]
                      ? "Dispensing..."
                      : "💊 Dispense"
                  }

                </button>

              </div>

              {/* ERROR */}
              {errorMap[
                item.prescription_item_id
              ] && (

                <div className="
                  bg-red-100
                  text-red-700
                  p-2 rounded text-sm
                ">

                  {
                    errorMap[
                      item.prescription_item_id
                    ]
                  }

                </div>

              )}

              {/* SUCCESS */}
              {successMap[
                item.prescription_item_id
              ] && (

                <div className="
                  bg-green-100
                  text-green-700
                  p-2 rounded text-sm
                ">

                  {
                    successMap[
                      item.prescription_item_id
                    ]
                  }

                </div>

              )}

            </div>

          </div>

        );
      })}

    </div>
  );
}

/* -----------------------------------
   Table Row
----------------------------------- */

function TableRow({ label, value }) {

  return (

    <tr className="
      border-b last:border-none
      hover:bg-gray-50
    ">

      <td className="
        py-3 px-4
        font-medium text-gray-600
        w-1/3
      ">

        {label}

      </td>

      <td className="
        py-3 px-4
        text-gray-900
      ">

        {value ?? "-"}

      </td>

    </tr>

  );
}