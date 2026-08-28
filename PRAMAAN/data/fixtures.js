/* ============================================================
   PRAMAAN — fixtures
   ============================================================ */
(function (P) {
  "use strict";

  var AS_OF = "2026-08-27T09:14:00+05:30";

  function mk(spec) {
    var byKey = {};
    spec.layout.forEach(function (el) { if (el.key) byKey[el.key] = el; });
    Object.keys(spec.fields).forEach(function (k) {
      var f = spec.fields[k];
      if (f && typeof f === "object" && "value" in f && byKey[k]) {
        if (f.numeral_height_mm == null && byKey[k].cap != null) f.numeral_height_mm = byKey[k].cap;
        if (f.on_pdp == null) f.on_pdp = byKey[k].off_pdp !== true;
      }
    });
    spec.assessed_at = spec.assessed_at || AS_OF;
    spec.package_type = spec.package_type || "retail";
    return spec;
  }

  var PACKAGES = [
    mk({
      id: "PKG-2026-0418", brand: "Krisp & Co.", product: "Butter Cookies 250 g",
      category: "Bakery & biscuits", channel: "physical", gtin: "8901234567890",
      fields: {
        generic_name: { value: "Butter Cookies", confidence: 0.96 },
        net_quantity: { value: "250 g", confidence: 0.83 },
        retail_sale_price: { value: "Rs. 85", confidence: 0.95 },
        date_of_manufacture: { value: "07/2026", confidence: 0.90 },
        manufacturer_packer_importer: { value: "Krisp & Co. Bakers, Survey 88/2, Makarpura GIDC, Vadodara 390010, Gujarat", confidence: 0.92 },
        consumer_care: { value: { name: "Ms. R. Iyer", phone: "079 4455 2200", email: "desk@krispco.in" }, confidence: 0.90 },
        country_of_origin: { value: "India", confidence: 0.94 }
      },
      layout: [
        { key: "generic_name", x: 18, y: 22, w: 108, h: 14, cap: 6.5 },
        { key: "net_quantity", x: 18, y: 118, w: 60, h: 10, cap: 1.67 },
        { key: "retail_sale_price", x: 90, y: 108, w: 44, h: 12, cap: 4.5 },
        { key: "date_of_manufacture", x: 18, y: 130, w: 50, h: 10, cap: 3.2 },
        { key: "manufacturer_packer_importer", x: 18, y: 90, w: 108, h: 10, cap: 2.4 },
        { key: "consumer_care", x: 18, y: 70, w: 108, h: 12, cap: 2.2 },
        { key: "country_of_origin", x: 90, y: 70, w: 36, h: 10, cap: 2.2 }
      ],
      panel_mm: { w: 142, h: 153 }
    }),
    mk({
      id: "PKG-2026-0420", brand: "Haldi Shakti", product: "Turmeric Powder 100 g",
      category: "Spices & condiments", channel: "physical", gtin: "8901234567891",
      fields: {
        generic_name: { value: "Turmeric Powder", confidence: 0.98 },
        net_quantity: { value: "94.2 g", confidence: 0.88, observed: true },
        retail_sale_price: { value: "MRP Rs. 45 (incl. of all taxes)", confidence: 0.92 },
        date_of_manufacture: { value: "06/2026", confidence: 0.85 },
        manufacturer_packer_importer: { value: "Shakti Masala Works, Plot 12, Nashik MH 422101", confidence: 0.90 },
        country_of_origin: { value: "India", confidence: 0.91 }
      },
      layout: [
        { key: "generic_name", x: 14, y: 18, w: 90, h: 12, cap: 5.5 },
        { key: "net_quantity", x: 14, y: 90, w: 50, h: 10, cap: 3.8 },
        { key: "retail_sale_price", x: 70, y: 90, w: 48, h: 10, cap: 4.0 },
        { key: "date_of_manufacture", x: 14, y: 110, w: 40, h: 8, cap: 2.8 },
        { key: "manufacturer_packer_importer", x: 14, y: 120, w: 104, h: 8, cap: 2.0 },
        { key: "country_of_origin", x: 70, y: 110, w: 48, h: 8, cap: 2.0 }
      ],
      panel_mm: { w: 118, h: 130 }
    }),
    mk({
      id: "LST-2026-8802", brand: "Oliva Prima", product: "Extra Virgin Olive Oil 500 ml",
      category: "Imported gourmet", channel: "ecommerce", gtin: "8012345678901",
      fields: {
        generic_name: { value: "Extra Virgin Olive Oil", confidence: 0.97 },
        net_quantity: { value: "500 ml", confidence: 0.91 },
        retail_sale_price: { value: "Rs. 1299", confidence: 0.88 },
        date_of_manufacture: { value: "01/2026", confidence: 0.82 },
        manufacturer_packer_importer: { value: "Olio di Firenze S.r.l., Florence, Italy", confidence: 0.86 },
        country_of_origin: { value: "Italy", confidence: 0.93 }
      },
      layout: [
        { key: "generic_name", x: 16, y: 14, w: 100, h: 14, cap: 6.0 },
        { key: "net_quantity", x: 16, y: 100, w: 50, h: 10, cap: 3.5 },
        { key: "retail_sale_price", x: 72, y: 100, w: 44, h: 10, cap: 4.0 },
        { key: "date_of_manufacture", x: 16, y: 118, w: 40, h: 8, cap: 2.5 },
        { key: "manufacturer_packer_importer", x: 16, y: 78, w: 100, h: 10, cap: 2.0 },
        { key: "country_of_origin", x: 72, y: 118, w: 44, h: 8, cap: 2.0 }
      ],
      panel_mm: { w: 116, h: 130 }
    }),
    mk({
      id: "PKG-2026-0421", brand: "Nirmal", product: "Detergent Bar 250 g",
      category: "Home care", channel: "physical", gtin: "8901234567892",
      fields: {
        generic_name: { value: "Detergent Bar", confidence: 0.95 },
        net_quantity: { value: "250 g", confidence: 0.90 },
        retail_sale_price: { value: "Rs. 55", confidence: 0.87 },
        date_of_manufacture: { value: "03/2026", confidence: 0.84 },
        manufacturer_packer_importer: { value: "Nirmal Home Products Ltd, Bhiwandi MH 421102", confidence: 0.89 },
        consumer_care: { value: { name: "Helpline", phone: "1800-123-4567", email: "care@nirmal.in" }, confidence: 0.88 },
        country_of_origin: { value: "India", confidence: 0.92 }
      },
      layout: [
        { key: "generic_name", x: 12, y: 16, w: 96, h: 14, cap: 6.0 },
        { key: "net_quantity", x: 12, y: 104, w: 50, h: 10, cap: 3.5 },
        { key: "retail_sale_price", x: 68, y: 104, w: 40, h: 10, cap: 3.8 },
        { key: "date_of_manufacture", x: 12, y: 120, w: 36, h: 8, cap: 2.6 },
        { key: "manufacturer_packer_importer", x: 12, y: 84, w: 96, h: 10, cap: 2.0 },
        { key: "consumer_care", x: 12, y: 68, w: 96, h: 12, cap: 2.0 },
        { key: "country_of_origin", x: 68, y: 120, w: 40, h: 8, cap: 2.0 }
      ],
      panel_mm: { w: 108, h: 130 }
    }),
    mk({
      id: "PKG-2026-0417", brand: "Suryan Gold", product: "Refined Sunflower Oil 1 L",
      category: "Edible oils", channel: "physical", gtin: "8901234567893",
      fields: {
        generic_name: { value: "Refined Sunflower Oil", confidence: 0.97 },
        net_quantity: { value: "1 L", confidence: 0.92 },
        retail_sale_price: { value: "MRP Rs. 185 (incl. of all taxes)", confidence: 0.90 },
        date_of_manufacture: { value: "05/2026", confidence: 0.86 },
        manufacturer_packer_importer: { value: "Suryan Direct, Sector 45, Noida UP 201301", confidence: 0.88 },
        consumer_care: { value: { name: "Customer Care", phone: "0120-4567890", email: "support@suryan.in" }, confidence: 0.87 },
        country_of_origin: { value: "India", confidence: 0.93 }
      },
      layout: [
        { key: "generic_name", x: 14, y: 16, w: 100, h: 14, cap: 6.2 },
        { key: "net_quantity", x: 14, y: 98, w: 44, h: 10, cap: 3.6 },
        { key: "retail_sale_price", x: 64, y: 98, w: 52, h: 10, cap: 4.0 },
        { key: "date_of_manufacture", x: 14, y: 114, w: 36, h: 8, cap: 2.8 },
        { key: "manufacturer_packer_importer", x: 14, y: 80, w: 100, h: 10, cap: 2.0 },
        { key: "consumer_care", x: 14, y: 64, w: 100, h: 12, cap: 2.0 },
        { key: "country_of_origin", x: 64, y: 114, w: 52, h: 8, cap: 2.0 }
      ],
      panel_mm: { w: 116, h: 124 }
    }),
    mk({
      id: "PKG-2026-0419", brand: "Vanam Herbals", product: "Neem Hand Wash Refill 750 ml",
      category: "Personal care", channel: "physical", gtin: "8901234567894",
      fields: {
        generic_name: { value: "Neem Hand Wash Refill", confidence: 0.96 },
        net_quantity: { value: "750 ml", confidence: 0.93 },
        retail_sale_price: { value: "MRP Rs. 299 (incl. of all taxes)", confidence: 0.94 },
        date_of_manufacture: { value: "04/2026", confidence: 0.89 },
        manufacturer_packer_importer: { value: "Vanam Herbals Pvt Ltd, Whitefield Bengaluru 560066", confidence: 0.91 },
        consumer_care: { value: { name: "Grievance Cell", phone: "080-28451234", email: "grievance@vanamherbals.com" }, confidence: 0.90 },
        country_of_origin: { value: "India", confidence: 0.95 }
      },
      layout: [
        { key: "generic_name", x: 16, y: 18, w: 104, h: 14, cap: 5.8 },
        { key: "net_quantity", x: 16, y: 104, w: 48, h: 10, cap: 3.5 },
        { key: "retail_sale_price", x: 70, y: 104, w: 50, h: 10, cap: 3.8 },
        { key: "date_of_manufacture", x: 16, y: 120, w: 36, h: 8, cap: 2.8 },
        { key: "manufacturer_packer_importer", x: 16, y: 84, w: 104, h: 10, cap: 2.0 },
        { key: "consumer_care", x: 16, y: 68, w: 104, h: 12, cap: 2.0 },
        { key: "country_of_origin", x: 70, y: 120, w: 46, h: 8, cap: 2.0 }
      ],
      panel_mm: { w: 120, h: 132 }
    })
  ];

  var SWEEP = [
    { id: "LST-8844", pkg: "PKG-2026-0420", platform: "MARKETONE", seller: "Erode Spice Mart", state: "Tamil Nadu", product: "Haldi Shakti Turmeric Powder 100 g" },
    { id: "LST-8851", pkg: "PKG-2026-0421", platform: "SHOPNOVA", seller: "Bhiwandi Wholesalers Co.", state: "Maharashtra", product: "Nirmal Detergent Bar 250 g" },
    { id: "LST-8802", pkg: "LST-2026-8802", platform: "BAZAARLINK", seller: "GourmetHub Retail LLP", state: "Maharashtra", product: "Oliva Prima Extra Virgin Olive Oil 500 ml" },
    { id: "LST-8823", pkg: "PKG-2026-0418", platform: "MARKETONE", seller: "Krisp Official", state: "Gujarat", product: "Krisp & Co. Butter Cookies 250 g" },
    { id: "LST-8811", pkg: "PKG-2026-0417", platform: "SHOPNOVA", seller: "Suryan Direct", state: "Uttar Pradesh", product: "Suryan Gold Refined Sunflower Oil 1 L" },
    { id: "LST-8830", pkg: "PKG-2026-0419", platform: "BAZAARLINK", seller: "Vanam Store", state: "Karnataka", product: "Vanam Herbals Neem Hand Wash Refill 750 ml" }
  ];

  var TELEMETRY = {
    window_label: "14 Aug \u2013 27 Aug 2026",
    listings_assessed: 412873,
    throughput_per_hour: 8420,
    packs_measured: 1946,
    notices_issued: 312,
    review_queue: 48,
    series: [
      { d: "14 Aug", assessed: 12840, breach: 0.271 },
      { d: "15 Aug", assessed: 9210, breach: 0.264 },
      { d: "16 Aug", assessed: 13990, breach: 0.288 },
      { d: "17 Aug", assessed: 14210, breach: 0.281 },
      { d: "18 Aug", assessed: 15040, breach: 0.302 },
      { d: "19 Aug", assessed: 14880, breach: 0.294 },
      { d: "20 Aug", assessed: 15610, breach: 0.311 },
      { d: "21 Aug", assessed: 16020, breach: 0.298 },
      { d: "22 Aug", assessed: 15330, breach: 0.276 },
      { d: "23 Aug", assessed: 11440, breach: 0.268 },
      { d: "24 Aug", assessed: 10120, breach: 0.259 },
      { d: "25 Aug", assessed: 16880, breach: 0.247 },
      { d: "26 Aug", assessed: 17240, breach: 0.238 },
      { d: "27 Aug", assessed: 9910, breach: 0.231 }
    ],
    ticker: [
      { t: "LST-9188", m: "Rule 8 \u00b7 net quantity declared '250 gms'", k: "breach" },
      { t: "PKG-0418", m: "Rule 7(3) \u00b7 numerals measured below the 4.00 mm floor", k: "breach" },
      { t: "LST-9012", m: "assessed clean \u00b7 14 rules \u00b7 assurance 100%", k: "pass" },
      { t: "LST-8802", m: "Rule 18 \u00b7 one GTIN, 5 declared prices, 49.5% spread", k: "breach" },
      { t: "PKG-0420", m: "s.36(1) \u00b7 94.20 g against a 95.50 g floor", k: "breach" },
      { t: "LST-9104", m: "queued for review \u00b7 assurance 62%, 3 indeterminate", k: "" },
      { t: "PKG-0419", m: "assessed clean \u00b7 seal issued", k: "pass" },
      { t: "LST-8851", m: "Rule 6(3) \u00b7 sticker raises \u20b942.00 to \u20b955.00", k: "breach" },
      { t: "SWEEP-114", m: "crawl batch closed \u00b7 8,420 listings \u00b7 41 min", k: "" },
      { t: "LST-9220", m: "Rule 6(1)(f) \u00b7 consumer care email absent", k: "breach" }
    ]
  };

  /* ==========================================================
     inspectors — with area for auto-assignment
     ========================================================== */
  var INSPECTORS = [
    { id: "INS-001", name: "Officer Sharma", email: "sharma@lm.gov.in", area: "Mumbai", role: "inspector", products_scanned: 342, avg_score: 71, last_active: "2026-08-27T09:14:00+05:30", status: "active" },
    { id: "INS-002", name: "Officer Verma", email: "verma@lm.gov.in", area: "Delhi", role: "inspector", products_scanned: 218, avg_score: 65, last_active: "2026-08-26T16:30:00+05:30", status: "active" },
    { id: "INS-003", name: "Officer Patel", email: "patel@lm.gov.in", area: "Bangalore", role: "inspector", products_scanned: 156, avg_score: 82, last_active: "2026-08-27T08:45:00+05:30", status: "active" },
    { id: "INS-004", name: "Officer Gupta", email: "gupta@lm.gov.in", area: "Chennai", role: "inspector", products_scanned: 89, avg_score: 78, last_active: "2026-08-25T14:20:00+05:30", status: "inactive" }
  ];

  /* ==========================================================
     warnings — non-compliant products with deadlines
     ========================================================== */
  var WARNINGS = [
    { id: "WRN-001", product: "Haldi Shakti Turmeric Powder 100 g", company: "Shakti Masala Works", pkg: "PKG-2026-0420", violation: "Short measure \u2014 94.2g against 95.5g floor", severity: "critical", dateIssued: "2026-08-20", deadline: "2026-09-04", status: "issued", inspector: "Officer Sharma" },
    { id: "WRN-002", product: "Krisp & Co. Butter Cookies 250 g", company: "Krisp & Co. Bakers", pkg: "PKG-2026-0418", violation: "Rule 7(3) \u2014 numerals below 4.00mm floor", severity: "major", dateIssued: "2026-08-22", deadline: "2026-09-06", status: "issued", inspector: "Officer Verma" },
    { id: "WRN-003", product: "Nirmal Detergent Bar 250 g", company: "Nirmal Home Products", pkg: "PKG-2026-0421", violation: "Sticker raises MRP from \u20b942 to \u20b955", severity: "major", dateIssued: "2026-08-18", deadline: "2026-09-02", status: "overdue", inspector: "Officer Sharma" },
    { id: "WRN-004", product: "Oliva Prima Olive Oil 500 ml", company: "GourmetHub Retail LLP", pkg: "LST-2026-8802", violation: "Origin declared India but imported from Italy", severity: "major", dateIssued: "2026-08-25", deadline: "2026-09-09", status: "issued", inspector: "Officer Patel" }
  ];

  /* ==========================================================
     complaints — with status updates, assignedBy, priority
     ========================================================== */
  var COMPLAINTS = [
    {
      id: "CMP-001", location: "Andheri West, Mumbai", product: "Some detergent bar",
      company: "Nirmal", description: "MRP sticker looks tampered. Original price seems to be covered.",
      photo: null, status: "under_investigation", filedAt: "2026-08-24", assignedTo: "Officer Sharma",
      assignedBy: "auto", priority: "high",
      updates: [
        { date: "2026-08-24", by: "system", text: "Auto-assigned to Officer Sharma (Mumbai)" },
        { date: "2026-08-25", by: "Officer Sharma", text: "Visited site. Product confirmed tampered. Samples collected." }
      ]
    },
    {
      id: "CMP-002", location: "Koramangala, Bangalore", product: "Biscuit packet",
      company: "Krisp & Co.", description: "Net quantity seems less than stated on the pack.",
      photo: null, status: "received", filedAt: "2026-08-26", assignedTo: "Officer Patel",
      assignedBy: "auto", priority: "medium",
      updates: [
        { date: "2026-08-26", by: "system", text: "Auto-assigned to Officer Patel (Bangalore)" }
      ]
    },
    {
      id: "CMP-003", location: "Lajpat Nagar, Delhi", product: "Cooking oil pouch",
      company: "Suryan", description: "Date of manufacture only shows year, no month.",
      photo: null, status: "resolved", filedAt: "2026-08-15", assignedTo: "Officer Verma",
      assignedBy: "admin", priority: "low",
      updates: [
        { date: "2026-08-15", by: "system", text: "Auto-assigned to Officer Verma (Delhi)" },
        { date: "2026-08-16", by: "Officer Verma", text: "Visited retailer. Product confirmed non-compliant." },
        { date: "2026-08-18", by: "Officer Verma", text: "Warning issued to manufacturer. Compliance deadline set." },
        { date: "2026-08-22", by: "Officer Verma", text: "Manufacturer confirmed label reprint. Resolved." }
      ]
    }
  ];

  P.DATA = { PACKAGES: PACKAGES, SWEEP: SWEEP, TELEMETRY: TELEMETRY, AS_OF: AS_OF, INSPECTORS: INSPECTORS, WARNINGS: WARNINGS, COMPLAINTS: COMPLAINTS };
})(window.P = window.P || {});
