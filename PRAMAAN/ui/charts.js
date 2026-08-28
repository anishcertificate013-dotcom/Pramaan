/* ============================================================
   PRAMAAN — charts
   ------------------------------------------------------------
   Rules held to deliberately:
   · No dual-axis chart. Volume and breach rate are different
     measures, so they get two stacked panels sharing one x-axis
     and one crosshair — never two y-scales on one frame.
   · Magnitude uses a single-hue sequential brass ramp. Status
     colours (jade/amber/coral) are reserved for state and always
     ship with a text label, so identity is never colour-alone.
   · Every chart has a hover layer and a table view.
   · Grid and axes recede; marks are thin; data-ends are rounded
     and anchored to the baseline; stacked segments are separated
     by a 2px surface gap.
   ============================================================ */
(function (P) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var SURFACE = "#2C2B30";

  /* single-hue sequential ramp for magnitude, dark surface → bright = more */
  var SEQ = ["#7a5a4a", "#a07060", "#c08878", "#d9a090", "#F58F7C"];

  var STATUS = {
    critical: "#FF6B6B",
    major: "#F58F7C",
    minor: "#F2C4CE",
    advisory: "#9A9A9E"
  };

  function el(n, a) {
    var e = document.createElementNS(NS, n);
    for (var k in a) if (a[k] != null) e.setAttribute(k, a[k]);
    return e;
  }
  function svg(w, h) {
    var s = el("svg", { viewBox: "0 0 " + w + " " + h, width: "100%", role: "img" });
    s.style.display = "block";
    s.style.height = "auto";
    s.style.overflow = "visible";
    return s;
  }
  function txt(x, y, s, o) {
    o = o || {};
    var t = el("text", {
      x: x, y: y,
      "font-size": o.size || 9,
      "font-family": 'JetBrains Mono, Consolas, monospace',
      "font-weight": o.weight || 400,
      "text-anchor": o.anchor || "start",
      fill: o.fill || "#9A9A9E",
      "letter-spacing": o.track || null
    });
    t.textContent = s;
    return t;
  }
  function seqStep(t) {
    return SEQ[Math.min(SEQ.length - 1, Math.max(0, Math.round(t * (SEQ.length - 1))))];
  }

  /* ---------------------------------------------------------
     shared tooltip
     --------------------------------------------------------- */
  var tip = null;
  function tipEl() {
    if (!tip) {
      tip = document.createElement("div");
      tip.setAttribute("role", "status");
      tip.style.cssText =
        "position:fixed;z-index:60;pointer-events:none;opacity:0;transition:opacity 120ms;" +
        "background:#4F4F51;border:1px solid #5A5A5E;padding:7px 10px;" +
        "font:400 11px/1.55 JetBrains Mono,Consolas,monospace;color:#E8E8EA;" +
        "box-shadow:0 10px 30px rgba(0,0,0,.6);max-width:260px;border-radius:6px";
      document.body.appendChild(tip);
    }
    return tip;
  }
  function showTip(html, ev) {
    var t = tipEl();
    t.innerHTML = html;
    t.style.opacity = "1";
    var r = t.getBoundingClientRect();
    var x = Math.min(window.innerWidth - r.width - 10, ev.clientX + 14);
    var y = Math.max(8, ev.clientY - r.height - 12);
    t.style.left = x + "px";
    t.style.top = y + "px";
  }
  function hideTip() { if (tip) tip.style.opacity = "0"; }

  /* ---------------------------------------------------------
     time series — two panels, one x-axis, one crosshair
     --------------------------------------------------------- */
  function timeSeries(host, series) {
    host.innerHTML = "";
    var W = 660, HB = 118, HL = 92, PADL = 40, PADR = 12, PADT = 12, PADB = 20;
    var n = series.length;
    var iw = W - PADL - PADR;
    var step = iw / n;
    var maxV = Math.max.apply(null, series.map(function (d) { return d.assessed; }));
    var rates = series.map(function (d) { return d.breach; });
    var loR = Math.min.apply(null, rates), hiR = Math.max.apply(null, rates);
    var padR = (hiR - loR) * 0.35 || 0.02;
    var r0 = Math.max(0, loR - padR), r1 = hiR + padR;

    var wrap = document.createElement("div");

    /* --- legend: two panels, two measures, named --- */
    var lg = document.createElement("div");
    lg.className = "legend";
    lg.style.marginBottom = "10px";
    lg.innerHTML =
      '<span><i style="background:' + SEQ[3] + '"></i>Listings assessed per day</span>' +
      '<span><i style="background:#8c7cf0;height:2px;width:14px"></i>Share found in breach</span>';
    wrap.appendChild(lg);

    /* ===== panel 1: volume ===== */
    var s1 = svg(W, HB);
    s1.setAttribute("aria-label", "Listings assessed per day over 14 days");
    var yb = function (v) { return PADT + (HB - PADT - PADB) * (1 - v / maxV); };

    [0, 0.5, 1].forEach(function (f) {
      var v = maxV * f;
      s1.appendChild(el("line", { x1: PADL, y1: yb(v), x2: W - PADR, y2: yb(v), stroke: "#5A5A5E", "stroke-width": 1 }));
      s1.appendChild(txt(PADL - 6, yb(v) + 3, f === 0 ? "0" : Math.round(v / 1000) + "k", { anchor: "end", size: 8, fill: "#9A9A9E" }));
    });

    var bw = step - 3; /* 2px+ surface gap between adjacent bars */
    series.forEach(function (d, i) {
      var x = PADL + i * step + 1.5;
      var y = yb(d.assessed);
      var h = HB - PADB - y;
      /* 4px rounded data-end, square foot on the baseline */
      s1.appendChild(el("path", {
        d: "M" + x + " " + (HB - PADB) + " V" + (y + 4) + " q0 -4 4 -4 h" + (bw - 8) + " q4 0 4 4 V" + (HB - PADB) + " Z",
        fill: seqStep(d.assessed / maxV),
        "data-i": i
      }));
    });
    s1.appendChild(el("line", { x1: PADL, y1: HB - PADB, x2: W - PADR, y2: HB - PADB, stroke: "#5A5A5E", "stroke-width": 1 }));
    wrap.appendChild(s1);

    /* ===== panel 2: breach rate ===== */
    var s2 = svg(W, HL);
    s2.setAttribute("aria-label", "Share of assessed listings found in breach, over the same 14 days");
    var yl = function (v) { return PADT + (HL - PADT - PADB) * (1 - (v - r0) / (r1 - r0)); };
    var xc = function (i) { return PADL + i * step + step / 2; };

    [r0, (r0 + r1) / 2, r1].forEach(function (v) {
      s2.appendChild(el("line", { x1: PADL, y1: yl(v), x2: W - PADR, y2: yl(v), stroke: "#5A5A5E", "stroke-width": 1 }));
      s2.appendChild(txt(PADL - 6, yl(v) + 3, (v * 100).toFixed(0) + "%", { anchor: "end", size: 8, fill: "#9A9A9E" }));
    });

    var path = series.map(function (d, i) { return (i ? "L" : "M") + xc(i) + " " + yl(d.breach); }).join(" ");
    var area = path + " L" + xc(n - 1) + " " + (HL - PADB) + " L" + xc(0) + " " + (HL - PADB) + " Z";
    s2.appendChild(el("path", { d: area, fill: "#F58F7C", opacity: 0.1 }));
    s2.appendChild(el("path", { d: path, fill: "none", stroke: "#F58F7C", "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));

    /* direct-label the endpoints only — never a number on every point */
    [0, n - 1].forEach(function (i) {
      s2.appendChild(el("circle", { cx: xc(i), cy: yl(series[i].breach), r: 3, fill: "#F58F7C", stroke: SURFACE, "stroke-width": 2 }));
      s2.appendChild(txt(i === 0 ? xc(i) + 8 : xc(i) - 8, yl(series[i].breach) - 7,
        (series[i].breach * 100).toFixed(1) + "%", { anchor: i === 0 ? "start" : "end", size: 9, fill: "#E8E8EA", weight: 500 }));
    });

    /* x labels, thinned so they never collide */
    series.forEach(function (d, i) {
      if (i % 3 !== 0 && i !== n - 1) return;
      s2.appendChild(txt(xc(i), HL - 5, d.d, { anchor: "middle", size: 8, fill: "#9A9A9E" }));
    });
    wrap.appendChild(s2);

    /* ===== shared crosshair over both panels ===== */
    var cross1 = el("line", { y1: PADT - 4, y2: HB - PADB, stroke: "#E8E8EA", "stroke-width": 1, opacity: 0 });
    var cross2 = el("line", { y1: PADT - 4, y2: HL - PADB, stroke: "#E8E8EA", "stroke-width": 1, opacity: 0 });
    var dot = el("circle", { r: 4.5, fill: "#E8E8EA", stroke: SURFACE, "stroke-width": 2, opacity: 0 });
    s1.appendChild(cross1);
    s2.appendChild(cross2);
    s2.appendChild(dot);

    function hit(ev, s) {
      var box = s.getBoundingClientRect();
      var rel = (ev.clientX - box.left) / box.width * W;
      var i = Math.max(0, Math.min(n - 1, Math.floor((rel - PADL) / step)));
      var d = series[i];
      cross1.setAttribute("x1", xc(i)); cross1.setAttribute("x2", xc(i)); cross1.setAttribute("opacity", 0.35);
      cross2.setAttribute("x1", xc(i)); cross2.setAttribute("x2", xc(i)); cross2.setAttribute("opacity", 0.35);
      dot.setAttribute("cx", xc(i)); dot.setAttribute("cy", yl(d.breach)); dot.setAttribute("opacity", 1);
      showTip(
        '<b style="color:#E8E8EA">' + d.d + "</b><br>" +
        "assessed <b style=\"color:#F58F7C\">" + d.assessed.toLocaleString("en-IN") + "</b><br>" +
        "in breach <b style=\"color:#FF6B6B\">" + (d.breach * 100).toFixed(1) + "%</b> · " +
        Math.round(d.assessed * d.breach).toLocaleString("en-IN") + " listings", ev);
    }
    function off() {
      cross1.setAttribute("opacity", 0); cross2.setAttribute("opacity", 0); dot.setAttribute("opacity", 0);
      hideTip();
    }
    [s1, s2].forEach(function (s) {
      s.style.cursor = "crosshair";
      s.addEventListener("mousemove", function (ev) { hit(ev, s); });
      s.addEventListener("mouseleave", off);
    });

    host.appendChild(wrap);
    return { table: seriesTable(series) };
  }

  function seriesTable(series) {
    var t = document.createElement("table");
    t.className = "tbl";
    t.innerHTML = "<thead><tr><th>Day</th><th class='num'>Assessed</th><th class='num'>In breach</th><th class='num'>Count</th></tr></thead><tbody>" +
      series.map(function (d) {
        return "<tr style='cursor:default'><td class='mono'>" + d.d + "</td><td class='num'>" + d.assessed.toLocaleString("en-IN") +
          "</td><td class='num'>" + (d.breach * 100).toFixed(1) + "%</td><td class='num'>" +
          Math.round(d.assessed * d.breach).toLocaleString("en-IN") + "</td></tr>";
      }).join("") + "</tbody>";
    return t;
  }

  /* ---------------------------------------------------------
     stacked composition — one bar, direct labels, 2px gaps
     --------------------------------------------------------- */
  function severityStack(host, buckets) {
    host.innerHTML = "";
    var total = buckets.reduce(function (s, b) { return s + b.count; }, 0);
    var W = 660, H = 30, GAP = 2;

    var s = svg(W, H);
    s.setAttribute("aria-label", "Findings by severity");
    var x = 0;
    buckets.forEach(function (b, i) {
      var w = Math.max(3, (b.count / total) * (W - GAP * (buckets.length - 1)));
      var last = i === buckets.length - 1;
      var r = 4;
      /* rounded outer ends only; interior joins stay square */
      var d = i === 0
        ? "M" + (x + r) + " 0 h" + (w - r) + " v" + H + " h-" + (w - r) + " a" + r + " " + r + " 0 0 1 -" + r + " -" + r + " V" + r + " a" + r + " " + r + " 0 0 1 " + r + " -" + r + " Z"
        : last
          ? "M" + x + " 0 h" + (w - r) + " a" + r + " " + r + " 0 0 1 " + r + " " + r + " V" + (H - r) + " a" + r + " " + r + " 0 0 1 -" + r + " " + r + " h-" + (w - r) + " Z"
          : "M" + x + " 0 h" + w + " v" + H + " h-" + w + " Z";
      var seg = el("path", { d: d, fill: STATUS[b.key] });
      seg.style.cursor = "pointer";
      seg.addEventListener("mousemove", function (ev) {
        showTip('<b style="color:' + STATUS[b.key] + '">' + b.label + "</b><br>" +
          b.count.toLocaleString("en-IN") + " findings · " + (b.count / total * 100).toFixed(1) + "%<br>" +
          '<span style="color:#9A9A9E">' + b.action + "</span>", ev);
      });
      seg.addEventListener("mouseleave", hideTip);
      s.appendChild(seg);
      x += w + GAP;
    });
    host.appendChild(s);

    /* legend doubles as the direct-label row: colour never alone */
    var lg = document.createElement("div");
    lg.className = "legend";
    lg.style.marginTop = "12px";
    lg.innerHTML = buckets.map(function (b) {
      return '<span><i style="background:' + STATUS[b.key] + '"></i>' + b.label +
        ' <b style="color:#E8E8EA;font-weight:400">' + (b.count / total * 100).toFixed(0) + "%</b></span>";
    }).join("");
    host.appendChild(lg);
  }

  /* ---------------------------------------------------------
     ranked bars — sequential magnitude, built as DOM so the
     labels wrap and stay selectable
     --------------------------------------------------------- */
  function ranked(host, rows, opts) {
    opts = opts || {};
    host.innerHTML = "";
    var max = Math.max.apply(null, rows.map(function (r) { return r.v; }));
    var box = document.createElement("div");
    box.className = "rank";

    rows.forEach(function (r, i) {
      var row = document.createElement("div");
      row.className = "rank-row";
      var t = r.v / max;

      var lbl = document.createElement("div");
      lbl.className = "rank-lbl";
      lbl.textContent = r.k;
      lbl.title = r.k;

      var track = document.createElement("div");
      track.className = "rank-track";
      var fill = document.createElement("i");
      fill.className = "rank-fill";
      fill.style.width = (t * 100).toFixed(1) + "%";
      fill.style.background = opts.status ? STATUS[r.status] : seqStep(t);
      fill.style.animationDelay = (i * 40) + "ms";
      track.appendChild(fill);

      var v = document.createElement("div");
      v.className = "rank-val";
      v.textContent = opts.fmt ? opts.fmt(r.v) : r.v;

      row.appendChild(lbl); row.appendChild(track); row.appendChild(v);
      if (r.tip) {
        row.style.cursor = "pointer";
        row.addEventListener("mousemove", function (ev) { showTip(r.tip, ev); });
        row.addEventListener("mouseleave", hideTip);
      }
      box.appendChild(row);
    });
    host.appendChild(box);
  }

  /* ---------------------------------------------------------
     tolerance gauge — declared quantity, the permissible band,
     and where the drawn sample actually landed
     --------------------------------------------------------- */
  function tolerance(host, o) {
    host.innerHTML = "";
    var qn = o.qn, T = o.T, measured = o.measured, unit = o.unit;
    var floor = qn - T;
    /* frame the scale symmetrically around the nominal so the
       asymmetry of the law (underfill only) is visible */
    var span = Math.max(T * 3, Math.abs(qn - measured) * 1.6, qn * 0.02);
    var lo = qn - span, hi = qn + span;
    var pct = function (v) { return ((v - lo) / (hi - lo) * 100).toFixed(2) + "%"; };

    var w = document.createElement("div");
    w.className = "tol";
    var pass = measured >= floor;

    w.innerHTML =
      '<div class="tol-scale">' +
        '<div class="tol-band tol-band--fail" style="left:0;width:' + pct(floor) + '"></div>' +
        '<div class="tol-band tol-band--ok" style="left:' + pct(floor) + ';right:0"></div>' +
        '<div class="tol-tick" style="left:' + pct(floor) + '"><b>floor ' + floor.toFixed(1) + "</b></div>" +
        '<div class="tol-tick" style="left:' + pct(qn) + '"><b>declared ' + qn.toFixed(0) + " " + unit + "</b></div>" +
        '<div class="tol-needle' + (pass ? "" : " is-fail") + '" style="left:' + pct(measured) + '"></div>' +
      "</div>" +
      '<div class="tol-legend">' +
        "<span>measured <b>" + measured.toFixed(1) + " " + unit + "</b></span>" +
        "<span>tolerable negative error <b>" + T.toFixed(1) + " " + unit + "</b></span>" +
        "<span>deficiency <b style=\"color:" + (pass ? "#6BCB77" : "#FF6B6B") + '">' +
          (pass ? "none" : (qn - measured).toFixed(1) + " " + unit) + "</b></span>" +
      "</div>";
    host.appendChild(w);
  }

  /* small inline sparkline for tiles */
  function spark(host, values, color) {
    host.innerHTML = "";
    var W = 96, H = 24;
    var lo = Math.min.apply(null, values), hi = Math.max.apply(null, values);
    var s = svg(W, H);
    s.style.width = W + "px";
    var d = values.map(function (v, i) {
      return (i ? "L" : "M") + (i / (values.length - 1) * W).toFixed(1) + " " +
        (H - 2 - (hi === lo ? H / 2 : (v - lo) / (hi - lo) * (H - 4))).toFixed(1);
    }).join(" ");
    s.appendChild(el("path", { d: d, fill: "none", stroke: color || "#F58F7C", "stroke-width": 1.6, "stroke-linecap": "round" }));
    host.appendChild(s);
  }

  P.charts = {
    timeSeries: timeSeries,
    severityStack: severityStack,
    ranked: ranked,
    tolerance: tolerance,
    spark: spark,
    STATUS: STATUS,
    SEQ: SEQ,
    hideTip: hideTip
  };
})(window.P = window.P || {});
