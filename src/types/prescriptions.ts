/**
 * Controlcaire – Prescription Types
 *
 * This file defines the authoritative frontend data contracts
 * for prescriptions and related entities.
 *
 * IMPORTANT RULES:
 * - These types must reflect database & API truth
 * - No business logic lives here
 * - No derived or calculated fields unless explicitly returned by API
 * - DB messages must never be altered
 */

/* =========================================================
   Prescription Status (Computed by backend)
========================================================= */

export type PrescriptionStatus =
  | 'ACTIVE_ELIGIBLE'
  | 'ACTIVE_BLOCKED'
  | 'EXPIRED'
  | 'EXHAUSTED';

/* =========================================================
   Prescription List Item (Table View)
========================================================= */

export interface PrescriptionSummary {
  /** Legal prescription identifier */
  prescription_id: string;

  /** Patient name as written on prescription */
  patient_full_name: string;

  /** Case-insensitive prescriber identifier */
  doctor_name_pk: string;

  /** Medication identifiers */
  med_id: number;
  medication_name: string; // e.g. "Brand X 10 mg"

  /** Prescription dates (ISO strings) */
  issue_date: string;
  expiry_date: string;

  /** Quantity authority */
  total_qty_auth: number;
  total_qty_dispensed: number;

  /** Computed legal status */
  status: PrescriptionStatus;

  /**
   * Exact database explanation for status
   * (e.g. refill blocked reason)
   */
  status_reason?: string;
}

/* =========================================================
   Full Prescription Detail (Legal Dossier)
========================================================= */

export interface PrescriptionDetail {
  /** Legal identifier */
  prescription_id: string;

  /* ---------- Patient & Prescriber ---------- */

  patient_full_name: string;
  doctor_name_pk: string;

  /* ---------- Medication ---------- */

  med_id: number;
  medication_name: string;
  strength_mg: number;
  pill_unit_count: number;

  /* ---------- Prescription Parameters ---------- */

  units_per_day: number;
  duration_months: number;
  total_qty_auth: number;

  /* ---------- Dates ---------- */

  issue_date: string;
  expiry_date: string;

  /* ---------- Optional Instructions ---------- */

  usage_text?: string;
}

/* =========================================================
   Dispensing Events (Timeline / Chain)
========================================================= */

export interface DispensingEvent {
  /** Unique dispensing record number */
  record_num: number;

  /** Foreign keys */
  prescription_id: string;
  pharmacy_id: string;
  user_id: number;

  /** Medication tracking */
  med_id: number;
  prescribed_med_id: number;

  /** Dispensing details */
  dispensed_boxes: number;
  dispensed_date: string;

  /** Chain integrity */
  prev_record_num: number | null;
  is_initial_dispense: boolean;
}

/* =========================================================
   Refill Eligibility (Database Verdict)
========================================================= */

export interface RefillEligibilityResult {
  /**
   * OK    → refill allowed
   * ERROR → refill blocked
   */
  status: 'OK' | 'ERROR';

  /**
   * Exact message returned by database function.
   * MUST be displayed verbatim.
   */
  message: string;
}

/* =========================================================
   Prescription Filters (Search & Query)
========================================================= */

export interface PrescriptionFilters {
  patient_full_name?: string;
  doctor_name_pk?: string;
  med_id?: number;

  status?: PrescriptionStatus;

  issue_date_from?: string;
  issue_date_to?: string;

  expiry_date_from?: string;
  expiry_date_to?: string;
}
