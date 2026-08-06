import { useEffect, useState } from "react";
import { getDispenseOptions } from "../../api/medications.api";


type MedicationDispenseCardProps = {
  item: any;
  value: number;
  onChange: (value: number) => void;

  onMedicationChange?: (
    medId: number
  ) => void;

  onValidationChange?: (
    invalid: boolean
  ) => void;
};

export default function MedicationDispenseCard({
  item,
  value,
  onChange,
  onMedicationChange,
  onValidationChange,
}: MedicationDispenseCardProps){

  /* ==========================================
   NORMALIZE INITIAL + REFILL DATA
========================================== */

const prescribedMedId =
  Number(
    item.medId ??
    item.medication?.med_id ??
    item.med_id
  ) || null;

const displayName =
  item.medication?.display_name ??
  `${item.brand_name} ${item.strength_mg} mg`;
  

const suggestedBoxes =
  item.suggestedBoxes ??
  Math.floor(
    (item.calculatedQty ?? 0) /
    (item.durationMonths ?? item.duration_months ?? 1)
  );

const minAllowed =
  item.min_allowed ?? suggestedBoxes;

const maxAllowed =
  item.max_allowed ?? suggestedBoxes;
    useEffect(() => {

  if (value === 0 && minAllowed > 0) {

    onChange(minAllowed);

  }

}, [value, minAllowed, onChange]);

  const [dispenseOptions, setDispenseOptions] =
  useState<any[]>([]);

const [selectedMedication, setSelectedMedication] =
  useState<any | null>(null);

  // NEW
const [backendValidation, setBackendValidation] =
  useState<any | null>(null);

const [validating, setValidating] =
  useState(false);

useEffect(() => {

  const loadOptions = async () => {

    if (!prescribedMedId) {
    return;
}

    try {

      const res =
        await getDispenseOptions(
          prescribedMedId
        );

      setDispenseOptions(
        res.dispense_options
      );

      const prescribed =
        res.dispense_options.find(
          (m: any) => m.is_prescribed
        );

      setSelectedMedication(
        prescribed
      );

      if (prescribed) {

        onMedicationChange?.(
          prescribed.med_id
        );

      }

    } catch (err) {

      console.error(
        "Dispense options failed",
        err
      );

    }

  };

  loadOptions();

}, [prescribedMedId]);
const stock =
  selectedMedication?.usable_stock ?? null;

const suggestedQty = suggestedBoxes;


const hasStock =
  stock !== null && stock > 0;


const insufficientStock =
  stock !== null && stock < suggestedQty;
  const requestedTooMuch =
    (stock !== null && value > stock) ||
    value > maxAllowed ||
    value < minAllowed;
  useEffect(() => {

    onValidationChange?.(
        requestedTooMuch
    );

}, [
    requestedTooMuch,
    onValidationChange
]);
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">

      {/* Medication Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900">
          {displayName}
        </h3>

        
      </div>


      {/* Prescribed medication section */}
      <div className="rounded-lg bg-gray-50 p-3">

        <p className="text-xs uppercase tracking-wide text-gray-500">
          Prescribed Medication
        </p>

        <p className="mt-1 font-medium text-gray-800">
          {displayName}
        </p>

      </div>

      {/* Dispensed medication section */}
<div className="rounded-lg border border-blue-100 bg-blue-50 p-3">

  <p className="text-xs uppercase tracking-wide text-blue-600">
    Dispensed Medication
  </p>


  <select
  className="
    mt-2
    w-full
    rounded-md
    border
    border-blue-200
    bg-white
    px-3
    py-2
    font-medium
    text-gray-800
  "

  value={
    selectedMedication?.med_id ?? ""
  }

  onChange={(e) => {

    const selected =
      dispenseOptions.find(
        (m) =>
          m.med_id ===
          Number(e.target.value)
      );

setSelectedMedication(
  selected
);

onMedicationChange?.(
  selected.med_id
);

  }}
>

  {dispenseOptions.map((med) => (

    <option
      key={med.med_id}
      value={med.med_id}
    >

      {med.brand_name}
      {" "}
      {med.strength_mg}mg
      {" "}
      {med.is_brand
        ? "(Brand)"
        : "(Generic)"
      }
      {" - "}
      {med.usable_stock} boxes

    </option>

  ))}

</select>

   

</div>

{/* Inventory status */}
<div className="rounded-lg border border-green-100 bg-green-50 p-3">

  <p className="text-xs uppercase tracking-wide text-green-600">
    Inventory Status
  </p>


 <div className="mt-2 flex items-center gap-3">

 <span className="font-medium text-gray-800 ">
    Available Stock:
  </span>


  <span
  className={`
    rounded-full
    px-3
    py-1
    text-sm
    font-semibold

    ${
      stock === null
        ? "bg-gray-100 text-gray-700"
        : hasStock
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700"
    }
  `}
>

  {stock === null
    ? "Checking..."
    : stock === 0
      ? "Out of stock"
      : `${stock} ${stock === 1 ? "box" : "boxes"}`
  }

</span>

</div>


  {insufficientStock ? (

  <p className="mt-2 text-sm text-orange-600 font-medium">

    ⚠ Available stock is below suggested dispense quantity.

  </p>

) : (

  <p className="mt-2 text-xs text-gray-500">

    Stock available for dispensing.

  </p>

)}

</div>

      {/* Dispense quantity */}
      <div>

        <label className="block text-sm font-medium text-gray-700 mb-1">
          Boxes to Dispense
        </label>


        <input
          type="number"
          min={minAllowed}
max={maxAllowed}
          value={value}
          onChange={(e) =>
            onChange(Number(e.target.value))
          }
          className="
            w-32
            rounded-md
            border
            border-gray-300
            px-3
            py-2
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
          "
        />

        {requestedTooMuch && (

  <p className="mt-2 text-sm text-red-600 font-medium">

  ⚠ Allowed range: {minAllowed}

  {minAllowed === maxAllowed
    ? ""
    : `–${maxAllowed}`
  }

  {" box"}

  {maxAllowed > 1 ? "es" : ""}

  {stock !== null &&
    value > stock &&
    ` • Only ${stock} in stock.`}

</p>

)}
<p className="mt-2 text-xs text-gray-500">

  Allowed quantity:

  <span className="font-semibold">

    {" "}

    {minAllowed}

    {minAllowed === maxAllowed
      ? ` ${minAllowed === 1 ? "box" : "boxes"}`
      : `–${maxAllowed} boxes`
    }

  </span>

</p>

      </div>


    </div>
  );
}