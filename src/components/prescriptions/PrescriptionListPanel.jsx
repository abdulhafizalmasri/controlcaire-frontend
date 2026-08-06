import { useEffect, useMemo, useState } from "react";
import api from "../../api/api";

const PAGE_SIZE = 5;

export default function PrescriptionListPanel({
  onSelect,
  onNew,
  role
}) {

  const [prescriptions, setPrescriptions] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {

    try {

      setLoading(true);

      const res = await api.get("/prescriptions");

      setPrescriptions(res.data.prescriptions || []);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }
  };

  /* ---------------------------------------
     Filtering
  --------------------------------------- */

  const filtered = useMemo(() => {

    return prescriptions.filter(p =>

      p.prescription_id
        ?.toLowerCase()
        .includes(search.toLowerCase())

      ||

      p.patient_full_name
        ?.toLowerCase()
        .includes(search.toLowerCase())

    );

  }, [prescriptions, search]);

  /* ---------------------------------------
     Pagination
  --------------------------------------- */

  const totalPages = Math.ceil(
    filtered.length / PAGE_SIZE
  );

  const startIndex =
    (page - 1) * PAGE_SIZE;

  const paginated =
    filtered.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );

  useEffect(() => {
    setPage(1);
  }, [search]);

  /* ---------------------------------------
     Render
  --------------------------------------- */

  return (
    <div className="w-[420px] border-r bg-white flex flex-col h-full">

      {/* HEADER */}
      <div className="p-4 border-b bg-gray-50">

        <div className="flex items-center justify-between mb-4">

          <h2 className="text-lg font-semibold">
            Prescriptions
          </h2>

          {role === "Pharmacist" && (

            <button
              onClick={onNew}
              className="
                bg-blue-600 text-white
                px-3 py-2 rounded-lg
                text-sm font-medium
                hover:bg-blue-700
              "
            >
              + New
            </button>

          )}

        </div>

        {/* SEARCH */}
        <input
          type="text"
          placeholder="Search prescription or patient..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          className="
            w-full border rounded-lg
            p-2 text-sm
            focus:outline-none
            focus:ring-2 focus:ring-blue-500
          "
        />

      </div>

      {/* TABLE HEADER */}
      <div className="grid grid-cols-12 gap-2 px-4 py-3 text-xs font-semibold text-gray-500 border-b bg-gray-100">

        <div className="col-span-4">
          RX #
        </div>

        <div className="col-span-4">
          Patient
        </div>

        <div className="col-span-2 text-center">
          Rem.
        </div>

        <div className="col-span-2 text-center">
          Status
        </div>

      </div>

      {/* LIST */}
      <div className="flex-1 overflow-auto">

        {loading && (

          <div className="p-4 text-gray-400">
            Loading...
          </div>

        )}

        {!loading && paginated.length === 0 && (

          <div className="p-4 text-gray-400">
            No prescriptions found.
          </div>

        )}

        {!loading && paginated.map((p) => (

          <button
            key={p.prescription_id}
            onClick={() =>
              onSelect(p.prescription_id)
            }
            className="
              w-full text-left
              grid grid-cols-12 gap-2
              px-4 py-3
              border-b
              hover:bg-blue-50
              transition-colors
            "
          >

            {/* RX */}
            <div className="col-span-4">

              <div className="font-medium text-sm truncate">
                {p.prescription_id}
              </div>

            </div>

            {/* PATIENT */}
            <div className="col-span-4">

              <div className="text-sm text-gray-700 truncate">
                {p.patient_full_name}
              </div>

            </div>

            {/* REMAINING */}
            <div className="col-span-2 flex items-center justify-center">

              <span className="text-sm font-medium">
                {p.remaining_qty}
              </span>

            </div>

            {/* STATUS */}
            <div className="col-span-2 flex items-center justify-center">

              <CompactStatusBadge
                expiry={p.expiry_date}
                remaining={p.remaining_qty}
              />

            </div>

          </button>

        ))}

      </div>

      {/* PAGINATION */}
      <div className="border-t bg-gray-50 px-4 py-3 flex items-center justify-between text-sm">

        <div className="text-gray-500">

          Showing{" "}
          <strong>
            {filtered.length === 0
              ? 0
              : startIndex + 1}
          </strong>

          -

          <strong>
            {Math.min(
              startIndex + PAGE_SIZE,
              filtered.length
            )}
          </strong>

          {" "}of{" "}

          <strong>
            {filtered.length}
          </strong>

        </div>

        <div className="flex gap-2">

          <button
            onClick={() =>
              setPage(p =>
                Math.max(p - 1, 1)
              )
            }
            disabled={page === 1}
            className="
              px-3 py-1 rounded border
              disabled:opacity-40
            "
          >
            Prev
          </button>

          <div className="px-2 py-1 text-gray-600">

            {page} / {Math.max(totalPages, 1)}

          </div>

          <button
            onClick={() =>
              setPage(p =>
                Math.min(
                  p + 1,
                  totalPages
                )
              )
            }
            disabled={
              page === totalPages ||
              totalPages === 0
            }
            className="
              px-3 py-1 rounded border
              disabled:opacity-40
            "
          >
            Next
          </button>

        </div>

      </div>

    </div>
  );
}

/* ---------------------------------------
   Compact Status Badge
--------------------------------------- */

function CompactStatusBadge({
  expiry,
  remaining
}) {

  const today =
    new Date()
      .toISOString()
      .split("T")[0];

  let label = "A";
  let color =
    "bg-green-100 text-green-700";

  if (remaining === 0) {

    label = "EX";

    color =
      "bg-gray-200 text-gray-600";

  } else if (expiry < today) {

    label = "EXP";

    color =
      "bg-red-100 text-red-700";

  } else if (remaining > 0) {

    label = "PD";

    color =
      "bg-yellow-100 text-yellow-700";
  }

  return (

    <span
      className={`
        text-[10px]
        px-2 py-1 rounded-full
        font-semibold
        ${color}
      `}
    >

      {label}

    </span>

  );
}