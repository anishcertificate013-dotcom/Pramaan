/* ============================================================
   PRAMAAN — statutory tables
   ------------------------------------------------------------
   These are the numeric schedules the rule engine reads. They are
   kept as DATA, never as code, because they change by amendment.

   !! EVERY TABLE BELOW CARRIES verification.status. Values marked
   "unverified" were transcribed from secondary sources and MUST be
   checked against the eGazette text before enforcement use. The UI
   surfaces this status — a compliance tool that hides the
   provenance of its thresholds is worse than no tool.
   ============================================================ */
(function (P) {
  "use strict";

  /* ---------------------------------------------------------
     Rule 7(3) — minimum height of numerals in declarations,
     banded by area of the principal display panel (PDP).
     Two columns because blister/strip packs and sachets get a
     relaxed threshold.
     --------------------------------------------------------- */
  var HEIGHT_BY_PDP_AREA = {
    id: "LMPC_SCHED_R7_3",
    cite: "Rule 7(3), LMPC Rules 2011",
    unit: "mm",
    keyed_on: "area of principal display panel (cm²)",
    verification: {
      status: "unverified",
      note: "Band edges (100 / 500 / 2500 cm²) and heights (1/2/4/6 mm) transcribed from secondary sources. Confirm against eGazette before issuing notices."
    },
    bands: [
      { max_area_cm2: 100, blister_or_sachet_mm: 1, other_mm: 2 },
      { max_area_cm2: 500, blister_or_sachet_mm: 2, other_mm: 4 },
      { max_area_cm2: 2500, blister_or_sachet_mm: 4, other_mm: 6 },
      { max_area_cm2: Infinity, blister_or_sachet_mm: 6, other_mm: 6 }
    ],
    /* minimum height of *letters* (as distinct from numerals) */
    letter_min_mm: 1,
    letter_min_mm_if_moulded: 2
  };

  /* ---------------------------------------------------------
     Maximum permissible error on net quantity.
     Adopted from OIML R87; the Rules reproduce it as a schedule.
     T is the tolerable NEGATIVE error only — overfill is not an
     offence, underfill is (LM Act 2009, s.36).
     --------------------------------------------------------- */
  var MPE_WEIGHT_VOLUME = {
    id: "LMPC_SCHED_MPE_WV",
    cite: "Maximum permissible error schedule, LMPC Rules 2011 (cf. OIML R87)",
    keyed_on: "nominal quantity Qn (g or ml)",
    verification: {
      status: "unverified",
      note: "OIML R87 band structure. Confirm the schedule as adopted by the Rules, including the treatment of band boundaries."
    },
    bands: [
      { min: 0, max: 50, type: "percent", value: 9 },
      { min: 50, max: 100, type: "absolute", value: 4.5 },
      { min: 100, max: 200, type: "percent", value: 4.5 },
      { min: 200, max: 300, type: "absolute", value: 9 },
      { min: 300, max: 500, type: "percent", value: 3 },
      { min: 500, max: 1000, type: "absolute", value: 15 },
      { min: 1000, max: 10000, type: "percent", value: 1.5 },
      { min: 10000, max: Infinity, type: "percent", value: 1.5 }
    ]
  };

  /* ---------------------------------------------------------
     Units the Rules permit for net quantity. Anything outside
     this set is a Rule 8 breach even if the number is right —
     "500 gms" and "1 Ltr" are both non-compliant.
     --------------------------------------------------------- */
  var LAWFUL_UNITS = {
    id: "LMPC_UNITS",
    cite: "Rule 8 + Legal Metrology Act 2009 s.10 (SI units)",
    verification: { status: "verified-structural", note: "SI symbol set; not a numeric threshold." },
    mass: ["g", "kg", "mg"],
    volume: ["ml", "l", "L", "cm³"],
    length: ["mm", "cm", "m"],
    count: ["N", "U"],
    /* common unlawful renderings seen in the field, mapped to the lawful symbol */
    malformed: {
      gms: "g", gm: "g", grams: "g", gram: "g", GMS: "g", Gms: "g",
      Kgs: "kg", kgs: "kg", KG: "kg",
      Ltr: "l", ltr: "l", ltrs: "l", litre: "l", litres: "l", Lt: "l",
      ML: "ml", Ml: "ml", mL: "ml",
      pcs: "N", Pcs: "N", pieces: "N", nos: "N", Nos: "N"
    }
  };

  /* ---------------------------------------------------------
     Declarations required on an e-commerce listing.
     Rule 6(10) extends the physical-label duty to the digital
     listing, with a narrow carve-out.
     --------------------------------------------------------- */
  var ECOMMERCE_REQUIRED = {
    id: "LMPC_R6_10_SET",
    cite: "Rule 6(10), LMPC Rules 2011 (ins. 2017)",
    verification: {
      status: "unverified",
      note: "Carve-out set differs across amendments. Confirm which declarations are excused on digital listings under the version in force."
    },
    required: [
      "manufacturer_packer_importer",
      "generic_name",
      "net_quantity",
      "retail_sale_price",
      "consumer_care",
      "country_of_origin"
    ],
    excused: ["date_of_manufacture"],
    note: "Date of manufacture/packing is not required on the listing because it varies per dispatched unit; it remains mandatory on the physical pack."
  };

  /* ---------------------------------------------------------
     Severity → statutory consequence. Drives the notice
     generator, so it is data, not a switch statement.
     --------------------------------------------------------- */
  var SEVERITY = {
    critical: { rank: 4, label: "Critical", action: "Prosecution u/s 36(1) LM Act 2009 — short measure", compoundable: false, weight: 40 },
    major: { rank: 3, label: "Major", action: "Notice u/s 27 r/w Rule 32 (compounding)", compoundable: true, weight: 20 },
    minor: { rank: 2, label: "Minor", action: "Advisory + rectification within 30 days", compoundable: true, weight: 8 },
    advisory: { rank: 1, label: "Advisory", action: "Recorded; no action", compoundable: true, weight: 2 }
  };

  /* --- lookups --- */

  function minNumeralHeightMm(areaCm2, isBlisterOrSachet) {
    var bands = HEIGHT_BY_PDP_AREA.bands;
    for (var i = 0; i < bands.length; i++) {
      if (areaCm2 <= bands[i].max_area_cm2) {
        return isBlisterOrSachet ? bands[i].blister_or_sachet_mm : bands[i].other_mm;
      }
    }
    return 6;
  }

  /* Returns the tolerable negative error in the same unit as qn. */
  function tolerableNegativeError(qn) {
    var bands = MPE_WEIGHT_VOLUME.bands;
    for (var i = 0; i < bands.length; i++) {
      if (qn > bands[i].min && qn <= bands[i].max) {
        return bands[i].type === "percent"
          ? +(qn * bands[i].value / 100).toFixed(3)
          : bands[i].value;
      }
    }
    return +(qn * 0.015).toFixed(3);
  }

  function lawfulUnit(sym) {
    var all = [].concat(LAWFUL_UNITS.mass, LAWFUL_UNITS.volume, LAWFUL_UNITS.length, LAWFUL_UNITS.count);
    return all.indexOf(sym) !== -1;
  }

  P.TABLES = {
    HEIGHT_BY_PDP_AREA: HEIGHT_BY_PDP_AREA,
    MPE_WEIGHT_VOLUME: MPE_WEIGHT_VOLUME,
    LAWFUL_UNITS: LAWFUL_UNITS,
    ECOMMERCE_REQUIRED: ECOMMERCE_REQUIRED,
    SEVERITY: SEVERITY,
    minNumeralHeightMm: minNumeralHeightMm,
    tolerableNegativeError: tolerableNegativeError,
    lawfulUnit: lawfulUnit
  };
})(window.P = window.P || {});
