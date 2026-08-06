export default function Step2Review({
  formData,
  onBack,
  onNext
}) {

  const {
    prescription_id,
    doctor_name_pk,
    patient_full_name,
    issue_date,
    usage_text,
    items = []
  } = formData;

  const hasInvalidItem =
    items.some(item => item.overlapMessage !== "OK");

  return (
    <div className="space-y-6">

      <h2 className="text-xl font-semibold">
        Review Prescription
      </h2>

      {/* HEADER REVIEW */}
      <div className="border rounded p-4 bg-gray-50 space-y-3">

        <ReviewRow label="Prescription ID" value={prescription_id} />
        <ReviewRow label="Doctor" value={doctor_name_pk} />
        <ReviewRow label="Patient" value={patient_full_name} />
        <ReviewRow label="Issue Date" value={issue_date} />

        {usage_text && (
          <ReviewRow label="Usage Instructions" value={usage_text} />
        )}

      </div>

      {/* MEDICATION ITEMS REVIEW */}
      <div className="space-y-4">

        <h3 className="font-semibold">Medications</h3>

        {items.map((item, index) => (

          <div key={index} className="border rounded p-4 bg-gray-50 space-y-2">

            <ReviewRow
    label="Medication"
    value={
        item.medication?.display_name ||
        `Medication #${item.medId}`
    }
/>
            <ReviewRow label="Units per Day" value={item.unitsPerDay} />
            <ReviewRow label="Duration (Months)" value={item.durationMonths} />
            <ReviewRow label="Authorized Boxes" value={item.calculatedQty} />

            {item.calculatedExpiry && (
              <ReviewRow
                label="Calculated Expiry"
                value={item.calculatedExpiry}
              />
            )}

            <div className={`p-2 rounded text-sm ${
              item.overlapMessage === "OK"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}>
              Overlap Check: {item.overlapMessage}
            </div>

          </div>

        ))}

      </div>

      {/* ACTION BUTTONS */}
      <div className="flex justify-between mt-6">

        <button
          onClick={onBack}
          className="px-4 py-2 border rounded"
        >
          Back
        </button>

        <button
          disabled={hasInvalidItem}
          onClick={onNext}
          className={`px-4 py-2 rounded ${
            hasInvalidItem
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-blue-600 text-white"
          }`}
        >
          Continue to Dispense
        </button>

      </div>

    </div>
  );
}


/* ------------------------------------------- */
function ReviewRow({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-600">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}