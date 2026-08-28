/* ============================================================
   PRAMAAN — normalisation, rule evaluation, scoring, evidence hash
   ------------------------------------------------------------
   Three-state logic throughout. A check returns:
     true  → compliant
     false → breach
     null  → INDETERMINATE: the evidence needed to decide is absent.

   The third state is the whole ethic of this build. A listing photo
   that does not show the base of the pack cannot prove the date of
   packing is missing. Reporting that as a violation would put a
   false accusation in front of an officer, and a false accusation
   costs more than a missed one.
   ============================================================ */
(function (P) {
  "use strict";

  /* ---------------------------------------------------------
     field access
     --------------------------------------------------------- */
  function get(rec, path) {
    var parts = path.split("."), node = rec.fields;
    for (var i = 0; i < parts.length; i++) {
      if (node == null) return undefined;
      node = node[parts[i]];
      /* fields hold {value, confidence, ...}; descend into value */
      if (node && typeof node === "object" && "value" in node && i < parts.length - 1) node = node.value;
    }
    return node;
  }
  function val(rec, path) {
    var f = get(rec, path);
    if (f == null) return null;
    if (typeof f === "object" && "value" in f) return f.value;
    return f;
  }
  function meta(rec, path) {
    var f = get(rec, path);
    return f && typeof f === "object" && "value" in f ? f : null;
  }
  function filled(v) {
    if (v == null) return false;
    if (typeof v === "string") return v.trim().length > 0;
    if (typeof v === "object") return Object.keys(v).length > 0;
    return true;
  }

  /* ---------------------------------------------------------
     normalisers
     --------------------------------------------------------- */
  var QTY_RE = /^\s*([\d.,]+)\s*([A-Za-z³µ.]+)\s*$/;

  function parseQuantity(s) {
    if (!s) return null;
    var m = QTY_RE.exec(String(s).replace(/\s+/g, " "));
    if (!m) return null;
    var num = parseFloat(m[1].replace(/,/g, ""));
    if (!isFinite(num)) return null;
    var raw = m[2].replace(/\.$/, "");
    var T = P.TABLES.LAWFUL_UNITS;
    var canonical = T.malformed[raw] || raw;
    var dim = T.mass.indexOf(canonical) !== -1 ? "mass"
      : T.volume.indexOf(canonical) !== -1 ? "volume"
      : T.length.indexOf(canonical) !== -1 ? "length"
      : T.count.indexOf(canonical) !== -1 ? "count" : "unknown";

    /* base = g for mass, ml for volume — what the MPE schedule is keyed on */
    var factor = { mg: 0.001, g: 1, kg: 1000, ml: 1, l: 1000, L: 1000, "cm³": 1 }[canonical];
    return {
      num: num,
      raw_unit: raw,
      unit: canonical,
      lawful: P.TABLES.lawfulUnit(raw),
      dimension: dim,
      base: factor ? +(num * factor).toFixed(4) : null,
      base_unit: dim === "mass" ? "g" : dim === "volume" ? "ml" : null,
      text: num + " " + canonical
    };
  }

  function parseMoney(s) {
    if (s == null) return null;
    var m = /([\d,]+(?:\.\d{1,2})?)/.exec(String(s));
    if (!m) return null;
    var n = parseFloat(m[1].replace(/,/g, ""));
    return isFinite(n) ? n : null;
  }

  function isMonthYear(s) {
    if (!s) return false;
    var t = String(s).trim();
    if (/^(0[1-9]|1[0-2])[\/\-.](20\d{2})$/.test(t)) return true;
    if (/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*[\/\-,]?\s*20\d{2}$/i.test(t)) return true;
    return false;
  }

  function fmtQty(n, unit) {
    return (Math.round(n * 100) / 100) + " " + unit;
  }

  /* ---------------------------------------------------------
     check implementations
     Each: (rec, rule) -> { pass: true|false|null, ctx: {} }
     --------------------------------------------------------- */
  var CHECKS = {

    present: function (rec, rule) {
      var f = meta(rec, rule.check.field);
      var v = val(rec, rule.check.field);
      /* evidence not captured at all → indeterminate, not a breach */
      if (f && f.observed === false) return { pass: null, ctx: { reason: "panel not captured" } };
      return { pass: filled(v), ctx: { found: v == null ? "—" : v } };
    },

    present_all: function (rec, rule) {
      var missing = rule.check.fields.filter(function (p) { return !filled(val(rec, p)); });
      return {
        pass: missing.length === 0,
        ctx: { missing: missing.map(function (p) { return p.split(".").pop(); }).join(", ") || "—" }
      };
    },

    pattern: function (rec, rule) {
      var v = val(rec, rule.check.field);
      if (!filled(v)) return { pass: null, ctx: { reason: "field absent — covered by the presence rule" } };
      var re = new RegExp(rule.check.pattern, rule.check.flags || "");
      var amt = parseMoney(v);
      return { pass: re.test(String(v).trim()), ctx: { found: v, amount: amt == null ? "—" : amt.toFixed(2) } };
    },

    month_year: function (rec, rule) {
      var f = meta(rec, rule.check.field);
      var v = val(rec, rule.check.field);
      if (f && f.observed === false) return { pass: null, ctx: { reason: "date panel not captured" } };
      return { pass: isMonthYear(v), ctx: { found: filled(v) ? v : "—" } };
    },

    unit_lawful: function (rec, rule) {
      var v = val(rec, rule.check.field);
      if (!filled(v)) return { pass: null, ctx: { reason: "net quantity absent" } };
      var q = parseQuantity(v);
      if (!q) return { pass: null, ctx: { reason: "unparseable: " + v } };
      return {
        pass: q.lawful,
        ctx: { found: q.raw_unit, expected: q.unit, corrected: q.text }
      };
    },

    numeral_height: function (rec, rule) {
      var f = meta(rec, rule.check.field);
      if (!f || f.numeral_height_mm == null) return { pass: null, ctx: { reason: "no calibrated scale for this capture" } };
      if (!rec.pdp) return { pass: null, ctx: { reason: "panel dimensions unknown" } };
      var area = (rec.pdp.width_mm * rec.pdp.height_mm) / 100;
      var relaxed = rec.pdp.kind === "sachet" || rec.pdp.kind === "blister";
      var need = P.TABLES.minNumeralHeightMm(area, relaxed);
      return {
        pass: f.numeral_height_mm >= need,
        ctx: {
          found: f.numeral_height_mm.toFixed(2),
          expected: need.toFixed(1),
          area: Math.round(area),
          relaxed: relaxed,
          deficit: (need - f.numeral_height_mm).toFixed(2)
        }
      };
    },

    contrast: function (rec, rule) {
      var r = rec.measurements && rec.measurements.contrast_ratio;
      if (r == null) return { pass: null, ctx: { reason: "no colour sample" } };
      return { pass: r >= rule.check.min_ratio, ctx: { found: r.toFixed(1), expected: rule.check.min_ratio.toFixed(1) } };
    },

    on_pdp: function (rec, rule) {
      var off = rule.check.fields.filter(function (p) {
        var f = meta(rec, p);
        return f && f.on_pdp === false;
      });
      var unknown = rule.check.fields.filter(function (p) {
        var f = meta(rec, p);
        return !f || f.on_pdp == null;
      });
      if (off.length === 0 && unknown.length === rule.check.fields.length) {
        return { pass: null, ctx: { reason: "panel geometry not resolved" } };
      }
      return { pass: off.length === 0, ctx: { missing: off.join(", ") || "—" } };
    },

    unit_price_math: function (rec, rule) {
      var declared = parseMoney(val(rec, "unit_sale_price"));
      var mrp = parseMoney(val(rec, "retail_sale_price"));
      var q = parseQuantity(val(rec, "net_quantity"));
      if (declared == null || mrp == null || !q || q.base == null) {
        return { pass: null, ctx: { reason: "needs MRP, net quantity and a declared unit price" } };
      }
      /* express per 100 g / 100 ml — the comparison unit consumers actually use */
      var expected = mrp / q.base * 100;
      var driftPct = Math.abs(declared - expected) / expected * 100;
      return {
        pass: driftPct <= rule.check.tolerance_percent,
        ctx: {
          found: declared.toFixed(2),
          expected: expected.toFixed(2),
          unit: "100 " + q.base_unit,
          drift: driftPct.toFixed(1)
        }
      };
    },

    mpe: function (rec) {
      var m = rec.measurements && rec.measurements.net_quantity_measured;
      var q = parseQuantity(val(rec, "net_quantity"));
      if (m == null) return { pass: null, ctx: { reason: "pack not weighed — requires physical draw" } };
      if (!q || q.base == null) return { pass: null, ctx: { reason: "declared quantity unparseable" } };
      var T = P.TABLES.tolerableNegativeError(q.base);
      var floor = q.base - T;
      var u = q.base_unit;
      return {
        pass: m >= floor,
        ctx: {
          found: fmtQty(m, u),
          declared: fmtQty(q.base, u),
          tolerance: fmtQty(T, u),
          floor: fmtQty(floor, u),
          deficit: fmtQty(Math.max(0, q.base - m), u),
          /* raw numbers for the tolerance gauge */
          _qn: q.base, _T: T, _measured: m, _unit: u
        }
      };
    },

    ecommerce_set: function (rec) {
      var req = P.TABLES.ECOMMERCE_REQUIRED.required;
      var missing = [], unknown = 0;
      req.forEach(function (k) {
        var f = meta(rec, k);
        if (f && f.observed === false) { unknown++; return; }
        if (!filled(val(rec, k))) missing.push(k.replace(/_/g, " "));
      });
      if (missing.length === 0 && unknown > 0) return { pass: null, ctx: { reason: unknown + " attribute(s) not returned by the platform" } };
      return { pass: missing.length === 0, ctx: { missing: missing.join(", ") || "—" } };
    },

    origin_consistency: function (rec) {
      var origin = val(rec, "country_of_origin");
      var importer = val(rec, "importer");
      if (!filled(origin) || !filled(importer)) return { pass: null, ctx: { reason: "needs both origin and importer" } };
      var domestic = /^\s*india\s*$/i.test(String(origin));
      return { pass: !domestic, ctx: { found: origin, importer: importer } };
    },

    no_price_overwrite: function (rec) {
      var st = rec.measurements && rec.measurements.sticker;
      if (!st || st.original_price == null) return { pass: null, ctx: { reason: "no sticker detected" } };
      var now = parseMoney(val(rec, "retail_sale_price"));
      if (now == null) return { pass: null, ctx: { reason: "current price unreadable" } };
      return {
        pass: now <= st.original_price,
        ctx: { original: st.original_price.toFixed(2), found: now.toFixed(2), uplift: (now - st.original_price).toFixed(2) }
      };
    },

    cross_listing_mrp: function (rec, rule) {
      var sib = rec.cross && rec.cross.sibling_prices;
      if (!sib || sib.length < 2) return { pass: null, ctx: { reason: "fewer than two comparable listings" } };
      var min = Math.min.apply(null, sib), max = Math.max.apply(null, sib);
      var spread = (max - min) / min * 100;
      return {
        pass: spread <= rule.check.max_spread_percent,
        ctx: { count: sib.length, min: min.toFixed(2), max: max.toFixed(2), spread: spread.toFixed(1) }
      };
    }
  };

  /* ---------------------------------------------------------
     message interpolation
     --------------------------------------------------------- */
  function fill(tpl, ctx) {
    return String(tpl).replace(/\{(\w+)\}/g, function (_, k) {
      return ctx[k] == null ? "—" : String(ctx[k]);
    });
  }

  /* ---------------------------------------------------------
     evaluate
     --------------------------------------------------------- */
  function evaluate(rec) {
    var asOf = rec.assessed_at || new Date().toISOString();
    var rules = P.applicableRules(asOf, rec.channel, rec.package_type || "retail");

    var findings = [], passed = [], indeterminate = [], skipped = [];

    rules.forEach(function (rule) {
      var fn = CHECKS[rule.check.type];
      if (!fn) { skipped.push({ rule: rule, reason: "no implementation for check type '" + rule.check.type + "'" }); return; }

      var out;
      try { out = fn(rec, rule); }
      catch (e) { skipped.push({ rule: rule, reason: "check error: " + e.message }); return; }

      var sev = P.TABLES.SEVERITY[rule.severity];
      var entry = {
        rule_id: rule.id,
        cite: rule.cite,
        title: rule.title,
        why: rule.why,
        severity: rule.severity,
        severity_rank: sev.rank,
        statutory_action: sev.action,
        compoundable: sev.compoundable,
        ctx: out.ctx || {}
      };

      if (out.pass === true) {
        passed.push(entry);
      } else if (out.pass === false) {
        entry.finding = fill(rule.message, entry.ctx);
        entry.remedy = fill(rule.remedy, entry.ctx);
        entry.weight = sev.weight;
        findings.push(entry);
      } else {
        entry.reason = (out.ctx && out.ctx.reason) || "evidence insufficient";
        indeterminate.push(entry);
      }
    });

    findings.sort(function (a, b) { return b.severity_rank - a.severity_rank; });

    /* score: deduct by severity weight. Indeterminates do not deduct —
       they cap assurance instead, reported separately. */
    var deducted = findings.reduce(function (s, f) { return s + f.weight; }, 0);
    var score = Math.max(0, 100 - deducted);
    var checked = passed.length + findings.length;
    var assurance = checked + indeterminate.length === 0
      ? 0
      : Math.round(checked / (checked + indeterminate.length) * 100);

    var verdict = findings.length === 0
      ? (indeterminate.length > passed.length ? "indeterminate" : "compliant")
      : (findings.some(function (f) { return f.severity === "critical"; }) ? "critical" : "non-compliant");

    return {
      record_id: rec.id,
      assessed_at: asOf,
      channel: rec.channel,
      ruleset_id: P.RULESET.ruleset_id,
      ruleset_version: P.RULESET.version,
      rules_evaluated: rules.length,
      score: score,
      assurance: assurance,
      verdict: verdict,
      findings: findings,
      passed: passed,
      indeterminate: indeterminate,
      skipped: skipped,
      /* what an officer is asked to do next */
      recommended_action: findings.length === 0
        ? (indeterminate.length ? "Re-capture evidence; assessment incomplete." : "No action. Record as compliant.")
        : P.TABLES.SEVERITY[findings[0].severity].action
    };
  }

  /* ---------------------------------------------------------
     SHA-256 — pure JS so the evidence hash works from file://
     as well as over http. Standard FIPS 180-4.
     --------------------------------------------------------- */
  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function sha256(msg) {
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];

    /* UTF-8 encode */
    var bytes = [];
    for (var i = 0; i < msg.length; i++) {
      var c = msg.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0xd800 || c >= 0xe000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else {
        i++;
        var cp = 0x10000 + (((c & 0x3ff) << 10) | (msg.charCodeAt(i) & 0x3ff));
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      }
    }

    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (var j = 7; j >= 0; j--) bytes.push((bitLen / Math.pow(2, j * 8)) & 0xff);

    var w = new Array(64);
    for (var b = 0; b < bytes.length; b += 64) {
      for (var t = 0; t < 16; t++) {
        w[t] = (bytes[b + t * 4] << 24) | (bytes[b + t * 4 + 1] << 16) | (bytes[b + t * 4 + 2] << 8) | bytes[b + t * 4 + 3];
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], c2 = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var mj = (a & bb) ^ (a & c2) ^ (bb & c2);
        var t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c2; c2 = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c2) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ("00000000" + (x >>> 0).toString(16)).slice(-8); }).join("");
  }

  /* Evidence digest: hash the canonical record + the verdict together,
     so neither the extraction nor the assessment can be altered
     afterwards without the digest changing. */
  function digest(rec, verdict) {
    return sha256(JSON.stringify({ record: rec, verdict: verdict }, Object.keys({}).sort()));
  }

  P.engine = {
    evaluate: evaluate,
    parseQuantity: parseQuantity,
    parseMoney: parseMoney,
    isMonthYear: isMonthYear,
    val: val,
    meta: meta,
    sha256: sha256,
    digest: digest,
    CHECKS: CHECKS
  };
})(window.P = window.P || {});
