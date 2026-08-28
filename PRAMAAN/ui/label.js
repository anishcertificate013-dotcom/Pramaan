/* ============================================================
   PRAMAAN — synthetic label renderer + caliper
   ------------------------------------------------------------
   The SVG viewBox IS the physical panel in millimetres. Nothing is
   in pixels, so a measurement taken off the render is a measurement
   in mm — the same quantity Rule 7(3) speaks about.

   Cap height is MEASURED, not assumed: canvas
   actualBoundingBoxAscent/Descent gives the tight ink box of the
   rendered numerals, which is exactly what the production pipeline
   recovers after rectifying a photograph against a scale reference.
   ============================================================ */
(function (P) {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  /* nominal cap-to-em ratio used to turn a target cap height into a
     font-size. Measurement afterwards is independent of this. */
  var CAP_RATIO = 0.715;
  var PROBE_SCALE = 24; /* px per mm when measuring — high enough for 0.01 mm */

  /* The pack occupies 0..W. Beyond it sits a dimension gutter, the way a
     drawing keeps its callouts off the object being measured. Both are in
     millimetres, so the caliper reads the same scale either side of the edge. */
  var GUT_L = 8, GUT_R = 36;

  var probe = null;
  function ctx() {
    if (!probe) {
      probe = document.createElement("canvas").getContext("2d");
    }
    return probe;
  }

  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    return n;
  }

  /* ---------------------------------------------------------
     measure the tight ink height of a glyph run, in mm
     --------------------------------------------------------- */
  function measureInkMm(text, fontSizeMm, weight) {
    var c = ctx();
    c.font = (weight || 400) + " " + (fontSizeMm * PROBE_SCALE) + 'px Archivo, "Segoe UI", system-ui, sans-serif';
    var m = c.measureText(text);
    if (m.actualBoundingBoxAscent == null) {
      /* older engine: fall back to the nominal ratio and say so */
      return { mm: +(fontSizeMm * CAP_RATIO).toFixed(2), method: "nominal" };
    }
    var ink = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    return { mm: +(ink / PROBE_SCALE).toFixed(2), method: "ink" };
  }

  /* digits and decimal separators only — the glyphs Rule 7(3) sizes */
  function numeralsOf(s) {
    var m = String(s).match(/[\d.,]+/g);
    return m ? m.join("") : "";
  }

  /* ---------------------------------------------------------
     motifs — a pack has a picture on it; these keep the labels
     reading as packaging rather than as forms
     --------------------------------------------------------- */
  function motif(kind, e, pal) {
    var g = el("g", { opacity: 0.9 });
    var cx = e.cx, cy = e.cy, r = e.r;

    if (kind === "sun") {
      for (var i = 0; i < 16; i++) {
        var a = (i / 16) * Math.PI * 2;
        g.appendChild(el("line", {
          x1: cx + Math.cos(a) * r * 0.62, y1: cy + Math.sin(a) * r * 0.62,
          x2: cx + Math.cos(a) * r, y2: cy + Math.sin(a) * r,
          stroke: pal.accent, "stroke-width": 0.9, "stroke-linecap": "round"
        }));
      }
      g.appendChild(el("circle", { cx: cx, cy: cy, r: r * 0.5, fill: pal.band }));
      g.appendChild(el("circle", { cx: cx, cy: cy, r: r * 0.5, fill: "none", stroke: pal.accent, "stroke-width": 0.7 }));
    } else if (kind === "cookie") {
      g.appendChild(el("circle", { cx: cx, cy: cy, r: r, fill: pal.soft, stroke: pal.accent, "stroke-width": 0.8 }));
      var pts = [[-0.42, -0.3], [0.3, -0.42], [0.44, 0.2], [-0.2, 0.44], [0, 0.02], [-0.5, 0.14], [0.16, -0.06]];
      pts.forEach(function (p) {
        g.appendChild(el("circle", { cx: cx + p[0] * r, cy: cy + p[1] * r, r: r * 0.11, fill: pal.band }));
      });
    } else if (kind === "leaf") {
      g.appendChild(el("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: pal.accent, "stroke-width": 0.6, "stroke-dasharray": "2 1.6" }));
      g.appendChild(el("path", {
        d: "M" + cx + " " + (cy + r * 0.7) + " C " + (cx - r * 0.8) + " " + (cy + r * 0.1) + ", " + (cx - r * 0.3) + " " + (cy - r * 0.8) + ", " + cx + " " + (cy - r * 0.72) +
          " C " + (cx + r * 0.3) + " " + (cy - r * 0.8) + ", " + (cx + r * 0.8) + " " + (cy + r * 0.1) + ", " + cx + " " + (cy + r * 0.7) + " Z",
        fill: pal.band, opacity: 0.85
      }));
      g.appendChild(el("line", { x1: cx, y1: cy + r * 0.62, x2: cx, y2: cy - r * 0.6, stroke: pal.soft, "stroke-width": 0.7 }));
    } else if (kind === "spice") {
      g.appendChild(el("path", {
        d: "M" + (cx - r) + " " + (cy + r * 0.55) + " Q " + cx + " " + (cy - r) + " " + (cx + r) + " " + (cy + r * 0.55) + " Z",
        fill: pal.band
      }));
      for (var j = 0; j < 5; j++) {
        g.appendChild(el("circle", { cx: cx - r * 0.6 + j * r * 0.3, cy: cy + r * 0.75, r: r * 0.08, fill: pal.accent }));
      }
    } else if (kind === "olive") {
      g.appendChild(el("ellipse", { cx: cx, cy: cy + r * 0.15, rx: r * 0.44, ry: r * 0.66, fill: pal.band }));
      g.appendChild(el("ellipse", { cx: cx, cy: cy + r * 0.15, rx: r * 0.16, ry: r * 0.3, fill: pal.soft, opacity: 0.6 }));
      g.appendChild(el("path", {
        d: "M" + cx + " " + (cy - r * 0.5) + " C " + (cx + r * 0.5) + " " + (cy - r * 0.95) + ", " + (cx + r * 0.95) + " " + (cy - r * 0.6) + ", " + (cx + r * 0.45) + " " + (cy - r * 0.32) + " Z",
        fill: pal.accent
      }));
      g.appendChild(el("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: pal.accent, "stroke-width": 0.5, opacity: 0.6 }));
    }
    return g;
  }

  /* ---------------------------------------------------------
     render a package label
     --------------------------------------------------------- */
  function render(pkg) {
    var W = pkg.pdp.width_mm, H = pkg.pdp.height_mm, pal = pkg.palette;

    var VW = W + GUT_L + GUT_R;
    var svg = el("svg", {
      class: "stage-svg",
      viewBox: -GUT_L + " 0 " + VW + " " + H,
      width: VW * 2.35, height: H * 2.35,
      role: "img",
      "aria-label": pkg.brand + " " + pkg.product + " — principal display panel, " + W + " by " + H + " millimetres"
    });

    var defs = el("defs");
    var grad = el("linearGradient", { id: "sheen-" + pkg.id, x1: "0", y1: "0", x2: "1", y2: "1" });
    grad.appendChild(el("stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": "0.20" }));
    grad.appendChild(el("stop", { offset: "0.45", "stop-color": "#ffffff", "stop-opacity": "0" }));
    grad.appendChild(el("stop", { offset: "1", "stop-color": "#000000", "stop-opacity": "0.10" }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    /* pack body */
    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: pal.body }));

    var content = el("g", { "data-layer": "content" });
    svg.appendChild(content);

    pkg.layout.forEach(function (e) {
      if (e.t === "band") {
        content.appendChild(el("rect", { x: 0, y: e.y, width: W, height: e.h, fill: pal[e.fill] || e.fill }));
      } else if (e.t === "rule") {
        content.appendChild(el("line", { x1: e.x1, y1: e.y, x2: e.x2, y2: e.y, stroke: pal.ink, "stroke-width": 0.35, opacity: 0.45 }));
      } else if (e.t === "sticker") {
        var st = el("g", { transform: "rotate(-2.4 " + (e.x + e.w / 2) + " " + (e.y + e.h / 2) + ")" });
        st.appendChild(el("rect", { x: e.x, y: e.y, width: e.w, height: e.h, fill: "#FDF6E3", stroke: "#C9B27A", "stroke-width": 0.4 }));
        st.appendChild(el("rect", { x: e.x, y: e.y, width: e.w, height: e.h, fill: "none", stroke: "#00000022", "stroke-width": 1.2 }));
        content.appendChild(st);
      } else if (e.t === "text") {
        var fs = +(e.cap / CAP_RATIO).toFixed(3);
        var t = el("text", {
          x: e.x, y: e.y,
          "font-size": fs,
          "font-weight": e.w || 400,
          "font-family": 'Archivo, "Segoe UI", system-ui, sans-serif',
          "text-anchor": e.align === "middle" ? "middle" : e.align === "end" ? "end" : "start",
          fill: pal[e.fill] || e.fill,
          "letter-spacing": e.track ? +(e.track * fs).toFixed(3) : null,
          "text-decoration": e.strike ? "line-through" : null,
          "data-key": e.key || null,
          "data-numerals": e.numerals ? "1" : null,
          "data-cap": e.cap,
          "data-fs": fs
        });
        t.textContent = e.s;
        content.appendChild(t);
      } else {
        content.appendChild(motif(e.t, e, pal));
      }
    });

    /* material sheen, so it reads as a physical pack under lab light */
    svg.appendChild(el("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#sheen-" + pkg.id + ")", "pointer-events": "none" }));
    svg.appendChild(el("rect", { x: 0.2, y: 0.2, width: W - 0.4, height: H - 0.4, fill: "none", stroke: "#00000030", "stroke-width": 0.4 }));

    /* annotation layers, drawn on top */
    svg.appendChild(el("g", { "data-layer": "boxes" }));
    svg.appendChild(el("g", { "data-layer": "caliper" }));
    return svg;
  }

  function layer(svg, name) {
    var g = svg.querySelector('[data-layer="' + name + '"]');
    while (g.firstChild) g.removeChild(g.firstChild);
    return g;
  }

  function nodeFor(svg, key) {
    return svg.querySelector('[data-key="' + key + '"]');
  }

  /* ---------------------------------------------------------
     bounding boxes over every extracted field — the provenance
     layer. Every claim the engine makes points at a region.
     --------------------------------------------------------- */
  function drawBoxes(svg, pkg, activeKey) {
    var g = layer(svg, "boxes");
    var pad = 0.9;

    pkg.layout.forEach(function (e) {
      if (!e.key) return;
      var n = nodeFor(svg, e.key);
      if (!n) return;
      var b;
      try { b = n.getBBox(); } catch (_) { return; }
      var on = e.key === activeKey;
      g.appendChild(el("rect", {
        x: b.x - pad, y: b.y - pad, width: b.width + pad * 2, height: b.height + pad * 2,
        fill: on ? "#D9A94C22" : "none",
        stroke: on ? "#D9A94C" : "#8C7CF0",
        "stroke-width": on ? 0.42 : 0.26,
        "stroke-dasharray": on ? null : "1.4 1.1",
        opacity: on ? 1 : 0.62
      }));
      if (on) {
        /* corner ticks — a survey mark, not a rounded highlight */
        var L = Math.min(2.6, b.width / 3);
        [[b.x - pad, b.y - pad, 1, 1], [b.x + b.width + pad, b.y - pad, -1, 1],
         [b.x - pad, b.y + b.height + pad, 1, -1], [b.x + b.width + pad, b.y + b.height + pad, -1, -1]]
          .forEach(function (c) {
            g.appendChild(el("path", {
              d: "M" + (c[0] + c[2] * L) + " " + c[1] + " L" + c[0] + " " + c[1] + " L" + c[0] + " " + (c[1] + c[3] * L),
              stroke: "#D9A94C", "stroke-width": 0.5, fill: "none"
            }));
          });
      }
    });
    return g;
  }

  /* ---------------------------------------------------------
     THE CALIPER
     Measures the numerals of a field and stages the result against
     the Rule 7(3) minimum for this panel area.
     --------------------------------------------------------- */
  function caliper(svg, pkg, key) {
    var g = layer(svg, "caliper");
    var n = nodeFor(svg, key);
    if (!n) return null;

    var digits = numeralsOf(n.textContent);
    if (!digits) return null;

    var fs = parseFloat(n.getAttribute("data-fs"));
    var weight = parseFloat(n.getAttribute("font-weight")) || 400;
    var m = measureInkMm(digits, fs, weight);

    var b = n.getBBox();
    var W = pkg.pdp.width_mm;
    var area = (pkg.pdp.width_mm * pkg.pdp.height_mm) / 100;
    var relaxed = pkg.pdp.kind === "sachet" || pkg.pdp.kind === "blister";
    var need = P.TABLES.minNumeralHeightMm(area, relaxed);
    var pass = m.mm >= need;
    var C = pass ? "#2E9E76" : "#C4362B";

    /* baseline of the numerals; ink sits above it */
    var base = parseFloat(n.getAttribute("y"));
    var top = base - m.mm;

    /* the caliper lives in the gutter, never over the pack: extension lines
       carry the two measured heights out past the edge, and the jaws close
       on them there. Standard dimensioning practice, and it means the
       annotation never hides a declaration it might be quoting. */
    var stem = W + 9;
    var label = m.mm.toFixed(2) + " mm";
    var lw = label.length * 1.55 + 3.5;
    var lx = stem + 4;
    var gx = lx + lw + 4;

    /* extension lines from the glyph edges out to the jaws */
    [top, base].forEach(function (y) {
      g.appendChild(el("line", {
        x1: b.x + b.width + 0.6, y1: y, x2: stem + 2, y2: y,
        stroke: C, "stroke-width": 0.22, "stroke-dasharray": "1.2 1", opacity: 0.7
      }));
    });
    /* short witness ticks on the glyph itself, so the reading is anchored
       to the ink and not to the callout */
    [top, base].forEach(function (y) {
      g.appendChild(el("line", {
        x1: b.x, y1: y, x2: b.x + b.width, y2: y,
        stroke: C, "stroke-width": 0.16, opacity: 0.55
      }));
    });

    /* the jaws */
    g.appendChild(el("path", {
      d: "M" + (stem - 2.4) + " " + top + " L" + (stem + 2.4) + " " + top +
         " M" + stem + " " + top + " L" + stem + " " + base +
         " M" + (stem - 2.4) + " " + base + " L" + (stem + 2.4) + " " + base,
      stroke: C, "stroke-width": 0.5, fill: "none", "stroke-linecap": "square"
    }));
    /* arrowheads pointing in at the measured span */
    g.appendChild(el("path", {
      d: "M" + stem + " " + (top + 0.15) + " l-0.75 1.5 l1.5 0 Z M" + stem + " " + (base - 0.15) + " l-0.75 -1.5 l1.5 0 Z",
      fill: C
    }));

    /* dimension label, on a plate so it survives any background */
    var ly = (top + base) / 2;
    var plate = el("g", {});
    plate.appendChild(el("rect", {
      x: lx, y: ly - 3.2, width: lw, height: 6.4,
      fill: "#06070A", stroke: C, "stroke-width": 0.3
    }));
    var txt = el("text", {
      x: lx + lw / 2, y: ly + 1.5,
      "font-size": 3.4, "font-weight": 600,
      "font-family": 'JetBrains Mono, Consolas, monospace',
      "text-anchor": "middle", fill: C
    });
    txt.textContent = label;
    plate.appendChild(txt);
    g.appendChild(plate);

    /* the statutory minimum, drawn to the same scale beside the
       measurement. The comparison is the finding. */
    g.appendChild(el("rect", { x: gx, y: base - need, width: 2.6, height: need, fill: "#D9A94C", opacity: 0.28 }));
    g.appendChild(el("line", { x1: gx - 1, y1: base - need, x2: gx + 3.6, y2: base - need, stroke: "#D9A94C", "stroke-width": 0.4 }));
    g.appendChild(el("line", { x1: gx - 1, y1: base, x2: gx + 3.6, y2: base, stroke: "#D9A94C", "stroke-width": 0.4 }));
    var mn = el("text", {
      x: gx + 1.3, y: base - need - 1.6,
      "font-size": 2.5, "font-family": 'JetBrains Mono, Consolas, monospace',
      "text-anchor": "middle", fill: "#D9A94C"
    });
    mn.textContent = need.toFixed(1);
    g.appendChild(mn);

    return {
      measured_mm: m.mm,
      method: m.method,
      required_mm: need,
      pdp_area_cm2: Math.round(area),
      relaxed_band: relaxed,
      pass: pass,
      glyphs: digits,
      font_size_mm: +fs.toFixed(2)
    };
  }

  /* the mm scale bar shown under the stage — states the calibration
     the measurement depends on, rather than hiding it */
  function scaleBar(pkg) {
    var s = document.createElement("div");
    s.className = "stage-scale";
    s.textContent = "PANEL " + pkg.pdp.width_mm + " × " + pkg.pdp.height_mm + " mm  ·  " +
      Math.round(pkg.pdp.width_mm * pkg.pdp.height_mm / 100) + " cm² PDP  ·  " + pkg.pdp.kind;
    return s;
  }

  P.label = {
    render: render,
    drawBoxes: drawBoxes,
    caliper: caliper,
    clearCaliper: function (svg) { layer(svg, "caliper"); },
    scaleBar: scaleBar,
    measureInkMm: measureInkMm,
    numeralsOf: numeralsOf
  };
})(window.P = window.P || {});
