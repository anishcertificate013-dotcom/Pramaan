/* ============================================================
   PRAMAAN — app shell
   Role selection · 3D login · three dashboards · routing
   ============================================================ */
(function (P) {
  "use strict";

  var D = P.DATA;

  /* ---------------------------------------------------------
     role-based authorization
     --------------------------------------------------------- */
  var ROLES = {
    admin:      { label: "Administrator", canEditFindings: true,  canApprove: true,  canDelete: true,  canManage: true },
    inspector:  { label: "Inspector",     canEditFindings: true,  canApprove: false, canDelete: false, canManage: false },
    viewer:     { label: "Viewer",        canEditFindings: false, canApprove: false, canDelete: false, canManage: false }
  };

  var auditLog = [];

  P.auth = {
    currentUser: null,
    roles: ROLES,
    auditLog: auditLog,
    selectedRole: null,

    login: function (name, role, email) {
      if (!ROLES[role]) return false;
      this.currentUser = { name: name, role: role, email: email || "", loginTime: new Date().toISOString() };
      try { localStorage.setItem("pramaan_user", JSON.stringify(this.currentUser)); } catch (e) {}
      return true;
    },
    logout: function () {
      this.currentUser = null;
      try { localStorage.removeItem("pramaan_user"); } catch (e) {}
    },
    canEdit: function () {
      return this.currentUser && ROLES[this.currentUser.role] && ROLES[this.currentUser.role].canEditFindings;
    },
    canManage: function () {
      return this.currentUser && ROLES[this.currentUser.role] && ROLES[this.currentUser.role].canManage;
    },
    logChange: function (caseId, field, oldValue, newValue) {
      if (!this.currentUser) return;
      auditLog.push({
        timestamp: new Date().toISOString(),
        user: this.currentUser.name,
        role: this.currentUser.role,
        caseId: caseId,
        field: field,
        oldValue: oldValue,
        newValue: newValue
      });
    },
    restore: function () {
      try {
        var raw = localStorage.getItem("pramaan_user");
        if (raw) {
          var u = JSON.parse(raw);
          if (u && ROLES[u.role]) { this.currentUser = u; return true; }
        }
      } catch (e) {}
      return false;
    }
  };

  /* ---------------------------------------------------------
     user store
     --------------------------------------------------------- */
  var USER_KEY = "pramaan_users";

  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) || []; }
    catch (e) { return []; }
  }

  function saveUser(user) {
    var users = getUsers();
    var idx = -1;
    for (var i = 0; i < users.length; i++) { if (users[i].email === user.email) { idx = i; break; } }
    if (idx >= 0) users[idx] = user; else users.push(user);
    try { localStorage.setItem(USER_KEY, JSON.stringify(users)); } catch (e) {}
  }

  function findUser(email) {
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === email) return users[i];
    }
    return null;
  }

  /* ---------------------------------------------------------
     complaint + warning stores (localStorage)
     --------------------------------------------------------- */
  function getLocal(key, fallback) {
    try { var r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; }
    catch (e) { return fallback; }
  }
  function setLocal(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  P.complaints = {
    getAll: function () { return getLocal("pramaan_complaints", D.COMPLAINTS || []); },
    add: function (c) { var all = this.getAll(); c.id = "CMP-" + String(all.length + 1).padStart(3, "0"); c.status = "received"; c.filedAt = new Date().toISOString().slice(0, 10); c.assignedTo = null; c.assignedBy = null; c.updates = []; c.priority = "medium"; autoAssignComplaint(c); all.push(c); setLocal("pramaan_complaints", all); return c; },
    updateStatus: function (id, status) { var all = this.getAll(); for (var i = 0; i < all.length; i++) { if (all[i].id === id) { all[i].status = status; break; } } setLocal("pramaan_complaints", all); }
  };

  P.warnings = {
    getAll: function () { return getLocal("pramaan_warnings", D.WARNINGS || []); },
    add: function (w) { var all = this.getAll(); w.id = "WRN-" + String(all.length + 1).padStart(3, "0"); w.status = "issued"; w.dateIssued = new Date().toISOString().slice(0, 10); all.push(w); setLocal("pramaan_warnings", all); return w; },
    updateStatus: function (id, status) { var all = this.getAll(); for (var i = 0; i < all.length; i++) { if (all[i].id === id) { all[i].status = status; break; } } setLocal("pramaan_warnings", all); }
  };

  

  /* ---------------------------------------------------------
     notifications store
     --------------------------------------------------------- */
  var NOTIF_KEY = "pramaan_notifications";
  function getNotifs() {
    try { return JSON.parse(localStorage.getItem(NOTIF_KEY)) || []; } catch(e) { return []; }
  }
  function saveNotifs(arr) {
    try { localStorage.setItem(NOTIF_KEY, JSON.stringify(arr)); } catch(e) {}
  }
  P.notifications = {
    getAll: function() { return getNotifs(); },
    add: function(n) { var all = getNotifs(); n.id = "NTF-" + Date.now() + "-" + Math.random().toString(36).slice(2,6); n.read = false; n.timestamp = new Date().toISOString(); all.unshift(n); saveNotifs(all); return n; },
    markRead: function(viewId) { var all = getNotifs(); all.forEach(function(n) { if (n.view === viewId) n.read = true; }); saveNotifs(all); },
    unreadCount: function(viewId) { return getNotifs().filter(function(n) { return !n.read && n.view === viewId; }).length; },
    totalUnread: function() { return getNotifs().filter(function(n) { return !n.read; }).length; }
  };

  /* ---------------------------------------------------------
     auto-assign complaint to nearest inspector
     --------------------------------------------------------- */
  function autoAssignComplaint(complaint) {
    var loc = (complaint.location || "").toLowerCase();
    var inspectors = (D.INSPECTORS || []).filter(function(i) { return i.status === "active"; });
    var match = null;
    for (var i = 0; i < inspectors.length; i++) {
      var area = (inspectors[i].area || "").toLowerCase();
      if (loc.indexOf(area) > -1) { match = inspectors[i]; break; }
    }
    if (!match && inspectors.length) match = inspectors[0];
    if (match) {
      complaint.assignedTo = match.name;
      complaint.assignedBy = "auto";
      complaint.updates = [{ date: new Date().toISOString().slice(0,10), by: "system", text: "Auto-assigned to " + match.name + " (" + match.area + ")" }];
      P.notifications.add({ type: "assignment", message: "New complaint from " + complaint.location + ": " + complaint.product, view: "assignments", inspector: match.name });
    }
    return complaint;
  }
  /* ---------------------------------------------------------
     boot state
     --------------------------------------------------------- */
  function boot() {
    var byId = {}, verdicts = {};
    D.PACKAGES.forEach(function (p) {
      byId[p.id] = p;
      verdicts[p.id] = P.engine.evaluate(p);
    });
    P.state = { byId: byId, verdicts: verdicts, asOf: D.AS_OF };
  }

  /* ---------------------------------------------------------
     brand mark
     --------------------------------------------------------- */
  var MARK =
    '<svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<path d="M16 1.6 29 8.8v14.4L16 30.4 3 23.2V8.8Z" stroke="#F58F7C" stroke-width="1.4"/>' +
      '<path d="M16 5.4 25.6 10.7v10.6L16 26.6 6.4 21.3V10.7Z" stroke="#F2C4CE" stroke-width="0.9"/>' +
      '<path d="M11.4 11.6v8.8M20.6 11.6v8.8" stroke="#F58F7C" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M11.4 13.4h9.2M11.4 18.6h9.2" stroke="#F2C4CE" stroke-width="1.1"/>' +
      '<circle cx="16" cy="16" r="1.5" fill="#F58F7C"/>' +
    "</svg>";

  /* ---------------------------------------------------------
     navigation configs per role
     --------------------------------------------------------- */
  var NAV_ADMIN = [
    { id: "overview",   label: "Overview",   title: "Dashboard Overview" },
    { id: "inspectors", label: "Inspectors", title: "Inspector Management" },
    { id: "products",   label: "Products",   title: "Product Compliance" },
    { id: "complaints", label: "Complaints", title: "Complaint Management" },
    { id: "warnings",   label: "Warnings",   title: "Warning Management" },
    { id: "sweep",      label: "Sweep",      title: "Marketplace Sweep" },
    { id: "ruleset",    label: "Ruleset",    title: "Compliance Rules" }
  ];

  var NAV_INSPECTOR = [
    { id: "scanner",    label: "Scanner",    title: "Product Scanner" },
    { id: "assignments", label: "My Assignments", title: "My Assignments" },
    { id: "myscans",    label: "My Scans",   title: "My Scan History" },
    { id: "caliper",    label: "Caliper",    title: "Pack Analyser" },
    { id: "products",   label: "Products",   title: "Product Database" },
    { id: "rules",      label: "Rules",      title: "Rules Reference" }
  ];

  var NAV_VIEWER = [
    { id: "complaint",  label: "File Complaint",   title: "File a Complaint" },
    { id: "mycomplaints", label: "My Complaints",   title: "My Complaints" },
    { id: "track",      label: "Track Status",     title: "Track Complaint" }
  ];

  var NAV_ICONS = {
    overview:   '<path d="M3 20h18M6 20V11M11 20V5M16 20v-7M21 20v-4"/>',
    inspectors: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>',
    products:   '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"/>',
    warnings:   '<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    sweep:      '<path d="M3 5h18M3 10h18M3 15h11M3 20h7"/>',
    ruleset:    '<path d="M5 3h11l3 3v15H5zM9 8h6M9 12h6M9 16h4"/>',
    scanner:    '<circle cx="12" cy="12" r="3"/><path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2"/><path d="M3 12h2M19 12h2M12 3v2M12 19v2"/>',
    myscans:    '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    caliper:    '<path d="M8 2v20M16 2v20M8 6h8M8 18h8M12 9v6"/>',
    rules:      '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    complaint:  '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>',
    myassignments: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    complaints: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/>',
    track:      '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    assignments: '<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    complaints:  '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>'
  };

  function h(html) { return P.h ? P.h(html) : document.createTextNode(html); }
  function esc(s) { return P.esc ? P.esc(s) : String(s == null ? "" : s); }

  /* ==========================================================
     PARTICLES (for role selection + login backgrounds)
     ========================================================== */
  function createParticles(container, count) {
    for (var i = 0; i < count; i++) {
      var p = document.createElement("div");
      p.className = "particle";
      var size = 4 + Math.random() * 20;
      var isSquare = Math.random() > 0.5;
      p.style.cssText =
        "width:" + size + "px;height:" + size + "px;" +
        "left:" + (Math.random() * 100) + "%;" +
        "animation-duration:" + (12 + Math.random() * 20) + "s;" +
        "animation-delay:" + (-Math.random() * 20) + "s;" +
        (isSquare ? "border-radius:2px;" : "border-radius:50%;");
      container.appendChild(p);
    }
  }

  /* ==========================================================
     3D FLOATING SHAPES (for login page)
     ========================================================== */
  function createLoginShapes(container) {
    var shapes = [
      { cls: "login-shape login-shape--cube", style: "top:15%;left:10%;animation-delay:0s" },
      { cls: "login-shape login-shape--ring", style: "top:25%;right:15%;animation-delay:2s" },
      { cls: "login-shape login-shape--pyramid", style: "bottom:20%;left:20%;animation-delay:4s" },
      { cls: "login-shape login-shape--dot", style: "top:60%;left:5%;animation-delay:1s" },
      { cls: "login-shape login-shape--dot", style: "top:40%;right:8%;animation-delay:3s" },
      { cls: "login-shape login-shape--ring", style: "bottom:15%;right:25%;animation-delay:5s;width:50px;height:50px" },
      { cls: "login-shape login-shape--cube", style: "top:70%;right:12%;animation-delay:2.5s;width:40px;height:40px" },
      { cls: "login-shape login-shape--dot", style: "top:10%;left:45%;animation-delay:0.5s" },
      { cls: "login-shape login-shape--pyramid", style: "top:50%;left:40%;animation-delay:3.5s;transform:scale(0.6)" }
    ];
    shapes.forEach(function (s) {
      var el = document.createElement("div");
      el.className = s.cls;
      el.style.cssText = s.style;
      container.appendChild(el);
    });
  }

  /* ==========================================================
     ROLE SELECTION SCREEN
     ========================================================== */
  function showRoleSelection() {
    var app = document.getElementById("app");
    app.innerHTML = "";

    var screen = h('<div class="role-screen"></div>');

    /* particles background */
    var particles = h('<div class="particles"></div>');
    createParticles(particles, 25);
    screen.appendChild(particles);

    /* header */
    screen.appendChild(h('<div class="role-header">' +
      '<h1><span>P</span>RAMAAN</h1>' +
      '<p>Legal Metrology Compliance Platform</p>' +
    '</div>'));

    /* role cards */
    var cards = h('<div class="role-cards"></div>');

    var roles = [
      { id: "admin", icon: "⚙", title: "Administrator", desc: "Manage all data, monitor inspectors, and oversee compliance operations.", tag: "Full Access" },
      { id: "inspector", icon: "🔍", title: "Inspector", desc: "Analyse products, scan labels, review findings, and take action on violations.", tag: "Field Access" },
      { id: "viewer", icon: "👁", title: "Viewer", desc: "File complaints about non-compliant products and track their resolution.", tag: "Public Access" }
    ];

    roles.forEach(function (r) {
      var card = h('<div class="role-card" data-role="' + r.id + '">' +
        '<div class="role-card-icon">' + r.icon + '</div>' +
        '<h3>' + r.title + '</h3>' +
        '<p>' + r.desc + '</p>' +
        '<span class="role-tag">' + r.tag + '</span>' +
      '</div>');
      card.addEventListener("click", function () {
        P.auth.selectedRole = r.id;
        showLoginPage(r.id);
      });
      cards.appendChild(card);
    });

    screen.appendChild(cards);

    /* footer */
    screen.appendChild(h('<div style="position:absolute;bottom:20px;left:0;right:0;text-align:center;font-family:var(--font-mono);font-size:var(--text-xs);letter-spacing:0.1em;text-transform:uppercase;color:var(--text-muted);z-index:2">Prototype · Legal Metrology Compliance</div>'));

    app.appendChild(screen);
  }

  /* ==========================================================
     LOGIN PAGE (3D animated, per role)
     ========================================================== */
  function showLoginPage(role) {
    var app = document.getElementById("app");
    app.innerHTML = "";

    var page = h('<div class="login-page"></div>');

    /* floating 3D shapes */
    var shapes = h('<div class="login-shapes"></div>');
    createLoginShapes(shapes);
    page.appendChild(shapes);

    /* left branding */
    var left = h('<div class="login-left"></div>');
    left.innerHTML =
      '<div class="login-brand-mark">' + MARK + '</div>' +
      '<h1 class="login-title">P<span>RAMAAN</span></h1>' +
      '<p class="login-sub">Legal Metrology Compliance Platform</p>' +
      '<div class="login-features">' +
        '<div class="login-feat"><span class="login-dot"></span><span>In-browser rule engine</span></div>' +
        '<div class="login-feat"><span class="login-dot"></span><span>Geometry measurement</span></div>' +
        '<div class="login-feat"><span class="login-dot"></span><span>Camera label scanner + OCR</span></div>' +
        '<div class="login-feat"><span class="login-dot"></span><span>SHA-256 evidence digest</span></div>' +
      '</div>';
    page.appendChild(left);

    /* right form area */
    var right = h('<div class="login-right"></div>');

    var roleLabel = ROLES[role] ? ROLES[role].label : "User";
    right.appendChild(h('<span class="login-role-badge">' + esc(roleLabel) + '</span>'));

    /* SIGN IN card */
    var signIn = h('<div class="login-card" id="card-signin">' +
      '<h2>Sign in</h2>' +
      '<p class="login-hint">Welcome back to PRAMAAN</p>' +
      '<div class="login-field"><label>Email</label><input type="email" id="si-email" placeholder="you@example.com"></div>' +
      '<div class="login-field"><label>Password</label><input type="password" id="si-pass" placeholder="Enter your password"></div>' +
      '<div class="login-row"><label class="login-check"><input type="checkbox" checked> Remember me</label>' +
      '<a href="#" class="login-link" id="show-forgot">Forgot password?</a></div>' +
      '<button class="login-btn login-btn--accent" id="btn-signin">Sign in</button>' +
      '<div class="login-divider"><span>or</span></div>' +
      '<button class="login-btn login-btn--google" id="btn-google">' +
        '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>' +
        'Continue with Google</button>' +
      '<p class="login-switch">Don\'t have an account? <a href="#" id="go-signup">Sign up</a></p>' +
      '<p class="login-switch" style="margin-top:8px"><a href="#" id="go-back-role">← Choose a different role</a></p>' +
    '</div>');

    /* SIGN UP card */
    var signUp = h('<div class="login-card" id="card-signup" style="display:none">' +
      '<h2>Create account</h2>' +
      '<p class="login-hint">Join PRAMAAN as ' + esc(roleLabel) + '</p>' +
      '<div class="login-field"><label>Full name</label><input type="text" id="su-name" placeholder="Your name"></div>' +
      '<div class="login-field"><label>Email</label><input type="email" id="su-email" placeholder="you@example.com"></div>' +
      '<div class="login-field"><label>Password</label><input type="password" id="su-pass" placeholder="At least 4 characters"></div>' +
      '<button class="login-btn login-btn--accent" id="btn-signup">Create account</button>' +
      '<div class="login-divider"><span>or</span></div>' +
      '<button class="login-btn login-btn--google" id="btn-google-su">' +
        '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>' +
        'Sign up with Google</button>' +
      '<p class="login-switch">Already have an account? <a href="#" id="go-signin">Sign in</a></p>' +
    '</div>');

    /* FORGOT PASSWORD card */
    var forgot = h('<div class="login-card" id="card-forgot" style="display:none">' +
      '<h2>Reset password</h2>' +
      '<p class="login-hint">Enter your email and we\'ll send a reset link</p>' +
      '<div class="login-field"><label>Email</label><input type="email" id="fp-email" placeholder="you@example.com"></div>' +
      '<button class="login-btn login-btn--accent" id="btn-reset">Send reset link</button>' +
      '<p class="login-switch"><a href="#" id="go-signin-back">Back to sign in</a></p>' +
    '</div>');

    /* SUCCESS card */
    var success = h('<div class="login-card login-card--center" id="card-success" style="display:none">' +
      '<div class="login-ok">✓</div>' +
      '<h2>Check your email</h2>' +
      '<p class="login-hint">We\'ve sent a password reset link to your address.</p>' +
      '<p class="login-switch"><a href="#" id="go-signin-ok">Back to sign in</a></p>' +
    '</div>');

    right.appendChild(signIn);
    right.appendChild(signUp);
    right.appendChild(forgot);
    right.appendChild(success);

    var toast = h('<div class="login-toast" id="login-toast"></div>');
    right.appendChild(toast);

    page.appendChild(right);
    app.appendChild(page);

    /* --- card switching --- */
    function showOnly(id) {
      ["card-signin", "card-signup", "card-forgot", "card-success"].forEach(function (c) {
        var el = document.getElementById(c);
        if (el) el.style.display = c === id ? "" : "none";
      });
    }

    function toastError(msg) {
      toast.textContent = msg;
      toast.classList.add("visible");
      setTimeout(function () { toast.classList.remove("visible"); }, 4000);
    }

    function doLogin(name, email, loginRole) {
      saveUser({ name: name, email: email, password: "google", role: loginRole || role });
      P.auth.login(name, loginRole || role, email);
      showDashboard();
    }

    function googleSignIn() {
      var names = ["Officer Verma", "Officer Patel", "Officer Singh", "Officer Gupta", "Officer Kumar"];
      var name = names[Math.floor(Math.random() * names.length)];
      var email = name.toLowerCase().replace(/\s+/g, ".") + "@gov.in";
      doLogin(name, email, role);
    }

    /* wire events */
    document.getElementById("go-signup").addEventListener("click", function (e) { e.preventDefault(); showOnly("card-signup"); });
    document.getElementById("go-signin").addEventListener("click", function (e) { e.preventDefault(); showOnly("card-signin"); });
    document.getElementById("show-forgot").addEventListener("click", function (e) { e.preventDefault(); showOnly("card-forgot"); });
    document.getElementById("go-signin-back").addEventListener("click", function (e) { e.preventDefault(); showOnly("card-signin"); });
    document.getElementById("go-signin-ok").addEventListener("click", function (e) { e.preventDefault(); showOnly("card-signin"); });
    document.getElementById("go-back-role").addEventListener("click", function (e) { e.preventDefault(); showRoleSelection(); });

    document.getElementById("btn-signin").addEventListener("click", function () {
      var email = document.getElementById("si-email").value.trim();
      var pass = document.getElementById("si-pass").value;
      if (!email) { toastError("Please enter your email"); return; }
      if (!pass) { toastError("Please enter your password"); return; }
      var user = findUser(email);
      if (!user) {
        user = { name: email.split("@")[0], email: email, password: pass, role: role };
        saveUser(user);
      } else if (user.password !== pass) {
        toastError("Wrong password. Try again.");
        return;
      }
      P.auth.login(user.name, role, user.email);
      showDashboard();
    });

    document.getElementById("si-pass").addEventListener("keydown", function (e) {
      if (e.key === "Enter") document.getElementById("btn-signin").click();
    });

    document.getElementById("btn-signup").addEventListener("click", function () {
      var name = document.getElementById("su-name").value.trim();
      var email = document.getElementById("su-email").value.trim();
      var pass = document.getElementById("su-pass").value;
      if (!name) { toastError("Please enter your name"); return; }
      if (!email) { toastError("Please enter your email"); return; }
      if (pass.length < 4) { toastError("Password needs at least 4 characters"); return; }
      if (findUser(email)) { toastError("An account with this email already exists"); return; }
      saveUser({ name: name, email: email, password: pass, role: role });
      P.auth.login(name, role, email);
      showDashboard();
    });

    document.getElementById("su-pass").addEventListener("keydown", function (e) {
      if (e.key === "Enter") document.getElementById("btn-signup").click();
    });

    document.getElementById("btn-reset").addEventListener("click", function () {
      var email = document.getElementById("fp-email").value.trim();
      if (!email) { toastError("Please enter your email"); return; }
      showOnly("card-success");
    });

    document.getElementById("btn-google").addEventListener("click", googleSignIn);
    document.getElementById("btn-google-su").addEventListener("click", googleSignIn);
  }

  /* ==========================================================
     DASHBOARD (role-aware shell)
     ========================================================== */
  function showDashboard() {
    var app = document.getElementById("app");
    app.innerHTML = "";

    var role = P.auth.currentUser ? P.auth.currentUser.role : "viewer";
    var NAV = role === "admin" ? NAV_ADMIN : role === "inspector" ? NAV_INSPECTOR : NAV_VIEWER;
    var defaultHash = NAV[0].id;
    location.hash = "#/" + defaultHash;

    var sh = h('<div id="shell"></div>');

    /* sidebar */
    var sidebar = h('<nav class="sidebar" aria-label="Sections"></nav>');
    sidebar.appendChild(h('<div class="sidebar-brand">' + MARK + '<h2>PRAMAAN</h2></div>'));

    var sectionLabel = role === "admin" ? "Administration" : role === "inspector" ? "Inspector Tools" : "Public Portal";
    sidebar.appendChild(h('<div class="sidebar-section">' + sectionLabel + '</div>'));

    NAV.forEach(function (n) {
      var b = h('<button class="nav-btn" data-nav="' + n.id + '" aria-current="false">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        (NAV_ICONS[n.id] || "") + "</svg>" + n.label + "</button>");
      b.addEventListener("click", function () { location.hash = "#/" + n.id; });
      sidebar.appendChild(b);
    });

    sidebar.appendChild(h('<div class="sidebar-spacer"></div>'));

    /* role badge in sidebar */
    var roleInfo = ROLES[role];
    sidebar.appendChild(h('<div style="padding:12px 20px;border-top:1px solid var(--border)">' +
      '<div style="display:flex;align-items:center;gap:8px">' +
        '<span class="auth-avatar" style="width:24px;height:24px;font-size:var(--text-xs)">' + esc(P.auth.currentUser.name.charAt(0).toUpperCase()) + '</span>' +
        '<div style="min-width:0">' +
          '<div style="font-size:var(--text-xs);color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(P.auth.currentUser.name) + '</div>' +
          '<div style="font-family:var(--font-mono);font-size:0.6rem;color:var(--accent);text-transform:uppercase;letter-spacing:0.08em">' + esc(roleInfo.label) + '</div>' +
        '</div>' +
      '</div>' +
    '</div>'));

    sidebar.appendChild(h('<div class="sidebar-foot">Prototype · Legal Metrology</div>'));
    sh.appendChild(sidebar);

    /* header */
    var bar = h('<header class="header">' +
      '<div class="header-title"><h1>Pramaan</h1>' +
        "<span>Legal Metrology (Packaged Commodities) compliance</span></div>" +
      '<div class="header-spacer"></div>' +
      '<div class="header-stat"><span class="header-stat-k">Ruleset</span><span class="header-stat-v" style="color:var(--accent)">' +
        P.RULESET.ruleset_id + "@" + P.RULESET.version + "</span></div>" +
      '<div class="header-stat"><span class="header-stat-k">Engine</span><span class="header-stat-v"><span class="led">in-browser</span></span></div>' +
      '<div class="auth-bar" id="auth-bar"></div>' +
    "</header>");

    sh.appendChild(bar);
    sh.appendChild(h('<main class="main" id="main" tabindex="-1"></main>'));
    app.appendChild(sh);

    /* auth bar */
    updateAuthBar();

    /* wire logout (single delegated handler) */
    if (!P._logoutWired) {
      P._logoutWired = true;
      document.addEventListener("click", function (e) {
        if (e.target.id === "auth-logout" || e.target.closest("#auth-logout")) {
          P.auth.logout();
          window.removeEventListener("hashchange", route);
          showRoleSelection();
        }
      });
    }

    /* ensure hashchange listener is active */
    window.removeEventListener("hashchange", route);
    window.addEventListener("hashchange", route);

    route();
  }

  /* ---------------------------------------------------------
     auth bar in header
     --------------------------------------------------------- */
  function updateAuthBar() {
    var bar = document.getElementById("auth-bar");
    if (!bar || !P.auth.currentUser) return;
    var u = P.auth.currentUser;
    var roleInfo = ROLES[u.role];
    bar.innerHTML =
      '<span class="auth-user">' +
        '<span class="auth-avatar">' + esc(u.name.charAt(0).toUpperCase()) + '</span>' +
        '<span class="auth-name">' + esc(u.name) + '</span>' +
        '<span class="chip chip--accent">' + esc(roleInfo.label) + '</span>' +
      '</span>' +
      (roleInfo.canEditFindings ? '<span class="auth-perm" title="You can edit findings">✎ Edit authorised</span>' : '') +
      '<button class="btn btn--ghost" id="auth-logout" style="padding:5px 12px;font-size:var(--text-xs)">Sign out</button>';
  }

  /* ---------------------------------------------------------
     router
     --------------------------------------------------------- */
  function route() {
    var id = (location.hash.replace(/^#\/?/, "") || "").split("?")[0];
    var role = P.auth.currentUser ? P.auth.currentUser.role : "viewer";
    var NAV = role === "admin" ? NAV_ADMIN : role === "inspector" ? NAV_INSPECTOR : NAV_VIEWER;

    /* Check if view exists AND is in this role's nav */
    var allowed = NAV.some(function(n) { return n.id === id; });
    if (!id || !P.views[id] || !allowed) id = NAV[0].id;

    document.querySelectorAll(".nav-btn").forEach(function (b) {
      b.setAttribute("aria-current", b.dataset.nav === id ? "page" : "false");
    });

    var main = document.getElementById("main");
    if (!main) return;
    main.innerHTML = "";
    var view = P.h('<div class="view"></div>');
    main.appendChild(view);
    P.charts.hideTip();
    try {
      P.views[id](view);
    } catch (e) {
      view.appendChild(P.h('<div class="hint"><div><b>' + id + " failed to render.</b> " +
        String(e && e.message) + "</div></div>"));
      if (window.console) console.error(e);
    }
    main.scrollTop = 0;
    if (P.revealNewElements) setTimeout(P.revealNewElements, 50);
    var navItem = NAV.filter(function (n) { return n.id === id; })[0] || NAV[0];
    document.title = "PRAMAAN · " + navItem.title;
  }

  function keys(e) {
    if (e.target.matches("input, textarea, select")) return;
    var role = P.auth.currentUser ? P.auth.currentUser.role : "viewer";
    var NAV = role === "admin" ? NAV_ADMIN : role === "inspector" ? NAV_INSPECTOR : NAV_VIEWER;
    var i = parseInt(e.key) - 1;
    if (i >= 0 && i < NAV.length) location.hash = "#/" + NAV[i].id;
  }

  /* ---------------------------------------------------------
     scroll
     --------------------------------------------------------- */
  function initScroll() {
    var main = document.getElementById("main");
    if (!main) return;

    var topBtn = P.h('<button class="scroll-top" title="Scroll to top" aria-label="Scroll to top">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M18 15l-6-6-6 6"/></svg></button>');
    document.body.appendChild(topBtn);
    topBtn.addEventListener("click", function () { main.scrollTo({ top: 0, behavior: "smooth" }); });

    var progress = P.h('<div class="scroll-progress"><div class="scroll-progress-fill"></div></div>');
    document.body.appendChild(progress);
    var fill = progress.querySelector(".scroll-progress-fill");

    var ticking = false;
    main.addEventListener("scroll", function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          var scrollTop = main.scrollTop;
          var scrollHeight = main.scrollHeight - main.clientHeight;
          var pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
          fill.style.width = pct + "%";
          if (scrollTop > 200) topBtn.classList.add("visible");
          else topBtn.classList.remove("visible");
          ticking = false;
        });
        ticking = true;
      }
    });

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add("revealed");
        });
      }, { root: main, threshold: 0.08 });
      P.revealNewElements = function () {
        main.querySelectorAll(".reveal:not(.revealed)").forEach(function (el) { observer.observe(el); });
      };
    }
  }

  /* ---------------------------------------------------------
     entry point
     --------------------------------------------------------- */
  function start() {
    boot();

    if (P.auth.restore()) {
      showDashboard();
      var uRole = P.auth.currentUser ? P.auth.currentUser.role : "viewer";
      var uNAV = uRole === "admin" ? NAV_ADMIN : uRole === "inspector" ? NAV_INSPECTOR : NAV_VIEWER;
      location.hash = location.hash || "#/" + (uNAV[0].id);
      window.removeEventListener("hashchange", route);
      window.addEventListener("hashchange", route);
      document.addEventListener("keydown", keys);
      setTimeout(function () { if (P.state) initScroll(); }, 100);
    } else {
      showRoleSelection();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})(window.P = window.P || {});
