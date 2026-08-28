/* ============================================================
   PRAMAAN — LMPC 2011 ruleset, as versioned data
   ------------------------------------------------------------
   The whole point of this file: an amendment must be a DATA edit,
   not a code change. Every rule is JSON-serialisable so the same
   ruleset can be shipped to a Python/FastAPI service unchanged
   (use "Export ruleset" in the Ruleset view).

   Each rule declares when it was in force. A listing crawled in
   2019 is judged against the 2019 ruleset, not today's — this is
   what makes a finding defensible rather than merely correct.
   ============================================================ */
(function (P) {
  "use strict";

  var RULESET = {
    ruleset_id: "LMPC-2011",
    version: "2022-10-01",
    published: "2022-10-01",
    instrument: "Legal Metrology (Packaged Commodities) Rules, 2011",
    parent_act: "Legal Metrology Act, 2009",
    amendments_applied: [
      { date: "2017-01-01", summary: "Consumer care details, country of origin, e-commerce declarations (Rule 6(10))." },
      { date: "2022-10-01", summary: "Unit sale price mandatory; prescribed pack sizes (Schedule II) largely withdrawn." }
    ],
    verification: {
      status: "prototype",
      note: "Rule text is paraphrased for readability and numeric schedules are unverified. Confirm against the eGazette before enforcement use."
    },

    rules: [
      /* ===== presence: the Rule 6(1) mandatory declarations ===== */
      {
        id: "R6_1_A_DECLARANT",
        cite: "Rule 6(1)(a)",
        title: "Declarant identity",
        why: "A consumer must be able to identify who is answerable for the pack.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "major",
        check: { type: "present", field: "manufacturer_packer_importer" },
        message: "Name and complete address of the manufacturer, packer or importer is not declared.",
        remedy: "Print the full registered name and address on the principal display panel."
      },
      {
        id: "R6_1_B_GENERIC",
        cite: "Rule 6(1)(b)",
        title: "Common or generic name",
        why: "A brand name is not a description. 'Sunfeast' is not 'biscuits'.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "major",
        check: { type: "present", field: "generic_name" },
        message: "Common or generic name of the commodity is not declared.",
        remedy: "Declare the generic commodity name distinctly from the brand name."
      },
      {
        id: "R6_1_C_NETQTY",
        cite: "Rule 6(1)(c), Rule 8",
        title: "Net quantity declared",
        why: "The single most-litigated declaration; underpins the entire Act.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail", "wholesale"] },
        severity: "major",
        check: { type: "present", field: "net_quantity" },
        message: "Net quantity is not declared.",
        remedy: "Declare net quantity in SI units on the principal display panel."
      },
      {
        id: "R8_UNIT_SI",
        cite: "Rule 8 r/w LM Act s.10",
        title: "Net quantity in lawful SI symbols",
        why: "Only SI symbols are lawful. 'gms', 'Ltr' and 'pcs' are not units.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail", "wholesale"] },
        severity: "minor",
        check: { type: "unit_lawful", field: "net_quantity" },
        message: "Net quantity uses '{found}', which is not a lawful unit symbol. The lawful symbol is '{expected}'.",
        remedy: "Reprint the net quantity as {corrected}."
      },
      {
        id: "R6_1_D_DATE",
        cite: "Rule 6(1)(d)",
        title: "Month and year of manufacture or packing",
        why: "Both month AND year are required. A year alone is non-compliant.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical"], package_types: ["retail"] },
        severity: "major",
        check: { type: "month_year", field: "date_of_manufacture" },
        message: "Date of manufacture/packing is absent or does not state both month and year (found: '{found}').",
        remedy: "Declare as MM/YYYY, e.g. 06/2026."
      },
      {
        id: "R6_1_E_MRP_PRESENT",
        cite: "Rule 6(1)(e), Rule 18",
        title: "Retail sale price declared",
        why: "Anchors the entire anti-overcharging regime.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "major",
        check: { type: "present", field: "retail_sale_price" },
        message: "Retail sale price is not declared.",
        remedy: "Declare as: MRP ₹ <amount> (incl. of all taxes)."
      },
      {
        id: "R18_MRP_FORM",
        cite: "Rule 18 r/w Rule 6(1)(e)",
        title: "Retail sale price wording",
        why: "The statute prescribes the exact form of words. 'Rs. 120/-' alone leaves the tax position ambiguous.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "minor",
        check: {
          type: "pattern",
          field: "retail_sale_price",
          pattern: "^(MRP|M\\.R\\.P\\.?|Maximum Retail Price)\\s*:?\\s*(₹|Rs\\.?|INR)\\s*[\\d,]+(\\.\\d{1,2})?\\s*\\(?\\s*incl(usive)?\\.?\\s*(of)?\\s*all\\s*taxes\\s*\\)?$",
          flags: "i"
        },
        message: "Retail sale price is declared as '{found}', which omits the prescribed prefix or the 'inclusive of all taxes' statement.",
        remedy: "Reprint as: MRP ₹ {amount} (incl. of all taxes)."
      },
      {
        id: "R6_1_CONSUMER_CARE",
        cite: "Rule 6(1)(f)",
        title: "Consumer care contact",
        why: "A grievance route that does not exist is the same as no route.",
        effective_from: "2017-01-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "major",
        check: { type: "present_all", fields: ["consumer_care.name", "consumer_care.phone", "consumer_care.email"] },
        message: "Consumer care details are incomplete — missing: {missing}.",
        remedy: "Declare the consumer care executive's name, a telephone number and an email address."
      },
      {
        id: "R6_1_UNIT_PRICE",
        cite: "Rule 6(1) (unit sale price, ins. 2022)",
        title: "Unit sale price",
        why: "Lets a consumer compare a 480 g pack against a 500 g pack without arithmetic.",
        effective_from: "2022-10-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "minor",
        check: { type: "present", field: "unit_sale_price" },
        message: "Unit sale price is not declared.",
        remedy: "Declare unit sale price, e.g. ₹ {suggested} per {unit}."
      },
      {
        id: "R6_1_UNIT_PRICE_MATH",
        cite: "Rule 6(1) (unit sale price, ins. 2022)",
        title: "Unit sale price arithmetic",
        why: "A declared-but-wrong unit price is more misleading than none at all.",
        effective_from: "2022-10-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "minor",
        check: { type: "unit_price_math", tolerance_percent: 2 },
        message: "Declared unit sale price ₹{found} does not follow from MRP and net quantity (expected ₹{expected}).",
        remedy: "Correct the unit sale price to ₹{expected} per {unit}."
      },

      /* ===== geometry: Rule 7 legibility. The check nobody runs. ===== */
      {
        id: "R7_3_NUMERAL_HEIGHT",
        cite: "Rule 7(3)",
        title: "Minimum numeral height",
        why: "A declaration that cannot be read has not been made. This is measurable, and almost never measured.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical"], package_types: ["retail"] },
        severity: "minor",
        check: { type: "numeral_height", field: "net_quantity" },
        message: "Net quantity numerals measure {found} mm. Minimum for a {area} cm² principal display panel is {expected} mm.",
        remedy: "Increase the net quantity numerals to at least {expected} mm cap height."
      },
      {
        id: "R7_1_CONTRAST",
        cite: "Rule 7(1)",
        title: "Conspicuous contrast",
        why: "'Conspicuous' is testable: measure the contrast ratio against the panel behind it.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical"], package_types: ["retail"] },
        severity: "advisory",
        check: { type: "contrast", min_ratio: 3 },
        message: "Declaration block contrasts at {found}:1 against the panel. Below the {expected}:1 legibility floor applied by this system.",
        remedy: "Darken the type or lighten the panel behind the declaration block."
      },
      {
        id: "R7_2_PDP_PLACEMENT",
        cite: "Rule 7(2)",
        title: "Declarations on the principal display panel",
        why: "Declarations pushed to the base of the pack defeat the purpose.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical"], package_types: ["retail"] },
        severity: "minor",
        check: { type: "on_pdp", fields: ["net_quantity", "retail_sale_price"] },
        message: "These declarations are not on the principal display panel: {missing}.",
        remedy: "Relocate the declarations to the principal display panel."
      },

      /* ===== quantity integrity: the classic Legal Metrology offence ===== */
      {
        id: "S36_SHORT_MEASURE",
        cite: "LM Act 2009 s.36(1) r/w MPE schedule",
        title: "Net quantity within maximum permissible error",
        why: "Selling less than declared is the offence the Act exists for.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical"], package_types: ["retail", "wholesale"] },
        severity: "critical",
        check: { type: "mpe" },
        message: "Measured net quantity {found} is short of the declared {declared}. Tolerable negative error is {tolerance}, so the floor is {floor}.",
        remedy: "Withdraw the lot and recalibrate the filling line. Deficiency: {deficit}."
      },

      /* ===== provenance and price integrity ===== */
      {
        id: "R6_10_ECOM_SET",
        cite: "Rule 6(10)",
        title: "Declarations on the e-commerce listing",
        why: "A listing is a package for the purposes of the Rules.",
        effective_from: "2017-01-01", effective_to: null,
        applies_to: { channels: ["ecommerce"], package_types: ["retail"] },
        severity: "major",
        check: { type: "ecommerce_set" },
        message: "Listing omits declarations required on the digital platform: {missing}.",
        remedy: "Populate the missing declarations in the listing's structured attributes, not only in the pack image."
      },
      {
        id: "R6_COUNTRY_ORIGIN_CONSIST",
        cite: "Rule 6 r/w Customs declarations",
        title: "Country of origin consistent with importer",
        why: "An importer's address and a claimed origin that contradict each other indicate a false declaration.",
        effective_from: "2017-01-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "major",
        check: { type: "origin_consistency" },
        message: "Country of origin is declared '{found}' but an importer is named, which implies the goods were imported.",
        remedy: "Correct the country of origin, or remove the importer declaration if the goods are domestically manufactured."
      },
      {
        id: "R18_NO_MRP_OVERWRITE",
        cite: "Rule 6(3) r/w Rule 18",
        title: "No upward alteration of retail sale price",
        why: "A sticker may only reduce the price. Anything else is overcharging.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["physical", "ecommerce"], package_types: ["retail"] },
        severity: "critical",
        check: { type: "no_price_overwrite" },
        message: "A price sticker raises the declared price from ₹{original} to ₹{found}.",
        remedy: "Remove the sticker. Only a reduction in retail sale price may be stickered."
      },
      {
        id: "XL_MRP_DISPERSION",
        cite: "Rule 18 (cross-listing analysis)",
        title: "Retail sale price consistent across sellers",
        why: "One GTIN cannot lawfully carry several maximum retail prices at once.",
        effective_from: "2011-04-01", effective_to: null,
        applies_to: { channels: ["ecommerce"], package_types: ["retail"] },
        severity: "major",
        check: { type: "cross_listing_mrp", max_spread_percent: 10 },
        message: "The same GTIN is listed at {count} different declared prices spanning {spread}% (₹{min}–₹{max}).",
        remedy: "Reconcile the declared MRP across sellers; investigate the outlying listings."
      }
    ]
  };

  /* Rules in force on a given ISO date, for a given channel + package type. */
  function applicable(iso, channel, packageType) {
    var t = Date.parse(iso);
    return RULESET.rules.filter(function (r) {
      if (Date.parse(r.effective_from) > t) return false;
      if (r.effective_to && Date.parse(r.effective_to) <= t) return false;
      if (r.applies_to.channels.indexOf(channel) === -1) return false;
      if (r.applies_to.package_types.indexOf(packageType) === -1) return false;
      return true;
    });
  }

  P.RULESET = RULESET;
  P.applicableRules = applicable;
})(window.P = window.P || {});
