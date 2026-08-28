/* PRAMAAN views (role-based) */
(function(P) {
  "use strict";
  var D = P.DATA, T = P.TABLES;
  function h(s) { var t = document.createElement("template"); t.innerHTML = s.trim(); return t.content.children.length === 1 ? t.content.firstElementChild : t.content; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function(c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function bay(t, n, o) { o = o || {}; var b = h('<section class="bay"><header class="bay-hd"><h3>' + esc(t) + '</h3><div class="grad"></div>' + (n ? "<em>" + esc(n) + "</em>" : "") + '</header><div class="bay-bd"></div></section>'); b.body = b.querySelector(".bay-bd"); b.head = b.querySelector(".bay-hd"); return b; }
  function nf(n) { return Number(n).toLocaleString("en-IN"); }
  function pct(x, d) { return (x * 100).toFixed(d == null ? 1 : d) + "%"; }
  var VC = { compliant: ["chip--pass","Compliant"], "non-compliant": ["chip--fail","Non-compliant"], critical: ["chip--fail","Critical"], indeterminate: ["chip--info","Indeterminate"] };
  function vc(v) { var c = VC[v] || ["chip", v]; return '<span class="chip ' + c[0] + '">' + c[1] + "</span>"; }
  function sealC(v) { return v === "compliant" ? "seal--pass" : v === "indeterminate" ? "seal--info" : "seal--fail"; }

  // === ADMIN ===
  function viewOverview(root) {
    var t = D.TELEMETRY;
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Administrator \u00b7 Dashboard</div><h2>Compliance Overview</h2><p>Monitor inspection activity, compliance, and enforcement.</p></div>'));
    var br = t.series[t.series.length-1].breach;
    var b = h('<div class="bento"></div>');
    [{k:"Products scanned",v:nf(t.listings_assessed),f:"at "+nf(t.throughput_per_hour)+"/hr",m:""},{k:"Compliance rate",v:pct(1-br,1),f:"target 80%+",m:" is-pass",d:"+7.1 pts"},{k:"Active inspectors",v:"3",f:"of 4 total",m:""},{k:"Warnings",v:"4",f:"2 overdue",m:" is-fail"}].forEach(function(d){
      b.appendChild(h('<div class="card"><div class="metric"><div class="metric-k">'+esc(d.k)+'</div><div class="metric-v'+d.m+'">'+esc(d.v)+'</div><div class="metric-foot">'+(d.d?'<span class="metric-delta up">'+esc(d.d)+'</span>':'')+esc(d.f)+'</div></div></div>'));
    });
    var cc = h('<div class="card span-2"><div class="card-hd"><h3>Breach trend</h3><em>14 days</em></div></div>');
    var pl = h("<div></div>"); cc.appendChild(pl); P.charts.timeSeries(pl, t.series); b.appendChild(cc);
    var sc = h('<div class="card"><div class="card-hd"><h3>Severity</h3></div></div>');
    var sb = h("<div></div>"); sc.appendChild(sb);
    P.charts.severityStack(sb,[{key:"critical",label:"Critical",count:4180},{key:"major",label:"Major",count:61240},{key:"minor",label:"Minor",count:88410},{key:"advisory",label:"Advisory",count:21960}]);
    b.appendChild(sc); root.appendChild(b);
    var ws = P.warnings ? P.warnings.getAll() : [];
    if (ws.length) {
      var wc = h('<div class="card" style="margin-top:14px"><div class="card-hd"><h3>Warnings</h3><em><a href="#/warnings">View all \u2192</a></em></div></div>');
      var wl = h("<div></div>");
      ws.slice(0,3).forEach(function(w){
        var sc2=w.status==="overdue"?"chip--fail":w.status==="resolved"?"chip--pass":"chip--warn";
        wl.appendChild(h('<div class="warning-card '+(w.status==="overdue"?"overdue":"")+'"><div class="warning-hd"><span class="chip '+sc2+'">'+esc(w.status)+'</span><h4>'+esc(w.product)+'</h4></div><div style="font-size:var(--text-sm);color:var(--text-secondary)">'+esc(w.violation)+'</div><div class="warning-meta"><span>'+esc(w.company)+'</span><span>Deadline: '+esc(w.deadline)+'</span></div></div>'));
      });
      wc.appendChild(wl); root.appendChild(wc);
    }
  }

  function viewInspectors(root) {
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Administrator \u00b7 Inspectors</div><h2>Inspector Management</h2><p>Monitor inspector activity and performance.</p></div>'));
    var g = h('<div class="bento bento-2"></div>');
    (D.INSPECTORS||[]).forEach(function(ins){
      var sc=ins.status==="active"?"chip--pass":"chip--info";
      g.appendChild(h('<div class="inspector-card"><div style="display:flex;align-items:center;gap:12px;margin-bottom:12px"><span class="auth-avatar" style="width:40px;height:40px;font-size:var(--text-lg)">'+esc(ins.name.charAt(0))+'</span><div><div style="font-weight:600;color:var(--text)">'+esc(ins.name)+'</div><div style="font-family:var(--font-mono);font-size:var(--text-xs);color:var(--text-muted)">'+esc(ins.email)+'</div></div><span class="chip '+sc+'" style="margin-left:auto">'+esc(ins.status)+'</span></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px"><div><div class="metric-k">Scanned</div><div style="font-family:var(--font-mono);font-size:var(--text-xl);color:var(--text)">'+ins.products_scanned+'</div></div><div><div class="metric-k">Score</div><div style="font-family:var(--font-mono);font-size:var(--text-xl);color:'+(ins.avg_score>=75?'var(--pass)':'var(--warn)')+'">'+ins.avg_score+'</div></div><div><div class="metric-k">Last active</div><div style="font-size:var(--text-xs);color:var(--text-muted)">'+ins.last_active.slice(0,10)+'</div></div></div></div>'));
    });
    root.appendChild(g);
  }

  function viewProducts(root) {
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Products</div><h2>Product Compliance</h2><p>Click any row to view case file.</p></div>'));
    var b = bay("Products", D.PACKAGES.length+" loaded",{pad0:true});
    var w = h('<div style="overflow:auto"><table class="tbl"><thead><tr><th>Product</th><th>Category</th><th>Score</th><th>Verdict</th><th>Finding</th></tr></thead><tbody></tbody></table></div>');
    var tb = w.querySelector("tbody"); b.body.appendChild(w); root.appendChild(b);
    D.PACKAGES.forEach(function(p){
      var v=P.state.verdicts[p.id]; var ld=v.findings[0];
      var tr=h("<tr><td><span class='t-main'>"+esc(p.brand)+" "+esc(p.product)+"</span><span class='t-sub'>"+esc(p.id)+"</span></td><td>"+esc(p.category)+"</td><td class='num' style='color:"+(v.score>=90?"var(--pass)":v.score>=60?"var(--warn)":"var(--fail)")+"'>"+v.score+"</td><td>"+vc(v.verdict)+"</td><td>"+(ld?"<span class='mono' style='color:var(--accent);font-size:var(--text-xs)'>"+esc(ld.cite)+"</span> "+esc(ld.title):"<span style='color:var(--text-muted)'>\u2014</span>")+"</td></tr>");
      tr.addEventListener("click",function(){P.caseFile(p,v);}); tb.appendChild(tr);
    });
  }

  function viewWarnings(root) {
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Administrator \u00b7 Warnings</div><h2>Warning Management</h2><p>Track warnings for non-compliance.</p></div>'));
    var ws=P.warnings?P.warnings.getAll():[];
    var sum=h('<div class="bento" style="margin-bottom:20px"></div>');
    [{k:"Issued",v:String(ws.filter(function(w){return w.status==="issued"}).length),m:""},{k:"Overdue",v:String(ws.filter(function(w){return w.status==="overdue"}).length),m:" is-fail"},{k:"Resolved",v:String(ws.filter(function(w){return w.status==="resolved"}).length),m:" is-pass"}].forEach(function(d){
      sum.appendChild(h('<div class="card"><div class="metric"><div class="metric-k">'+esc(d.k)+'</div><div class="metric-v'+d.m+'">'+esc(d.v)+'</div></div></div>'));
    });
    root.appendChild(sum);
    ws.forEach(function(w){
      var sc=w.status==="overdue"?"chip--fail":w.status==="resolved"?"chip--pass":"chip--warn";
      root.appendChild(h('<div class="warning-card '+(w.status==="overdue"?"overdue":w.status==="resolved"?"resolved":"")+'"><div class="warning-hd"><span class="chip '+sc+'">'+esc(w.status.toUpperCase())+'</span><h4>'+esc(w.product)+'</h4></div><div style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:8px">'+esc(w.violation)+'</div><div class="warning-meta"><span>Company: <b style="color:var(--text)">'+esc(w.company)+'</b></span><span>Issued: '+esc(w.dateIssued)+'</span><span>Deadline: <b style="color:'+(w.status==="overdue"?"var(--fail)":"var(--text)")+'">'+esc(w.deadline)+'</b></span></div>'+(w.status!=="resolved"?'<div class="warning-actions"><button class="btn btn--ghost btn-resolve" data-id="'+esc(w.id)+'">Mark resolved</button></div>':'')+'</div>'));
    });
    root.querySelectorAll(".btn-resolve").forEach(function(b){b.addEventListener("click",function(){P.warnings.updateStatus(b.dataset.id,"resolved");viewWarnings(root);});});
  }

  // === INSPECTOR ===
  function viewScanner(root) {
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Inspector \u00b7 Scanner</div><h2>Product Scanner</h2><p>Upload a photo or use camera. Review and correct fields before submitting.</p></div>'));
    var grid=h('<div class="grid g-sidebar"></div>');
    var ib=bay("Capture","upload or camera",{marked:true});
    ib.body.appendChild(h('<div class="upload-zone" id="scanner-upload-zone"><div class="upload-zone-icon">\ud83d\udcf7</div><div class="upload-zone-text">Drop an image here or click<small>JPG, PNG</small></div><input type="file" id="scanner-file-input" accept="image/*"></div>'));
    var cs=h('<div style="margin-top:14px"></div>');
    cs.appendChild(h('<div style="display:flex;gap:8px;margin-bottom:10px"><button class="btn btn--ghost" id="scanner-start-cam">Start Camera</button><button class="btn btn--ghost" id="scanner-capture" disabled>Capture</button></div>'));
    var vw=h('<div style="position:relative;background:#1a1a1e;border-radius:var(--radius);min-height:200px;display:none;align-items:center;justify-content:center" id="scanner-video-wrap"></div>');
    var vid=h('<video autoplay playsinline muted style="max-width:100%;max-height:300px;display:none"></video>');
    var cvs=h("<canvas style='display:none'></canvas>");
    var vph=h('<div style="text-align:center;color:var(--text-muted);font-family:var(--font-mono);font-size:var(--text-xs);padding:40px">Camera not started</div>');
    vw.appendChild(vid);vw.appendChild(cvs);vw.appendChild(vph);cs.appendChild(vw);ib.body.appendChild(cs);
    ib.body.appendChild(h('<button class="btn btn--primary" id="scanner-analyse" disabled style="margin-top:14px;width:100%">Analyse</button>'));
    grid.appendChild(ib);
    var rt=h("<div style='display:flex;flex-direction:column;gap:14px;min-width:0'></div>");
    var pb=bay("Captured image","", {pad0:true});
    var pB=h('<div style="min-height:160px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-family:var(--font-mono);font-size:var(--text-xs);text-transform:uppercase">No image</div>');
    pb.body.appendChild(pB);rt.appendChild(pb);
    var ob=bay("OCR","",{});
    var oB=h('<div style="padding:4px 0;font-family:var(--font-mono);font-size:var(--text-xs);color:var(--text-muted);white-space:pre-wrap;max-height:160px;overflow:auto"></div>');
    ob.body.appendChild(oB);rt.appendChild(ob);
    var fb=bay("Results","editable",{marked:true});
    var fB=h("<div></div>");fb.body.appendChild(fB);rt.appendChild(fb);
    grid.appendChild(rt);root.appendChild(grid);
    var stream=null,cd=null;
    var fi=document.getElementById("scanner-file-input");
    var zn=document.getElementById("scanner-upload-zone");
    zn.addEventListener("dragover",function(e){e.preventDefault();zn.classList.add("dragover");});
    zn.addEventListener("dragleave",function(){zn.classList.remove("dragover");});
    zn.addEventListener("drop",function(e){e.preventDefault();zn.classList.remove("dragover");if(e.dataTransfer.files[0]&&e.dataTransfer.files[0].type.startsWith("image/"))lf(e.dataTransfer.files[0]);});
    fi.addEventListener("change",function(){if(fi.files[0])lf(fi.files[0]);});
    function lf(file){var r=new FileReader();r.onload=function(e){cd=e.target.result;pB.innerHTML="";pB.appendChild(h('<img src="'+cd+'" style="max-width:100%;max-height:300px;border-radius:var(--radius-sm)">'));pB.style.minHeight="";document.getElementById("scanner-analyse").disabled=false;};r.readAsDataURL(file);}
    document.getElementById("scanner-start-cam").addEventListener("click",function(){
      if(stream){stream.getTracks().forEach(function(t){t.stop();});stream=null;vid.style.display="none";vw.style.display="none";document.getElementById("scanner-start-cam").textContent="Start Camera";document.getElementById("scanner-capture").disabled=true;return;}
      navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(s){stream=s;vid.srcObject=s;vid.style.display="";vph.style.display="none";vw.style.display="flex";document.getElementById("scanner-start-cam").textContent="Stop Camera";document.getElementById("scanner-capture").disabled=false;}).catch(function(e){vph.textContent="Camera denied: "+e.message;});
    });
    document.getElementById("scanner-capture").addEventListener("click",function(){if(!stream)return;cvs.width=vid.videoWidth;cvs.height=vid.videoHeight;cvs.getContext("2d").drawImage(vid,0,0);cd=cvs.toDataURL("image/jpeg",0.92);pB.innerHTML="";pB.appendChild(h('<img src="'+cd+'" style="max-width:100%;max-height:300px;border-radius:var(--radius-sm)">'));pB.style.minHeight="";document.getElementById("scanner-analyse").disabled=false;});
    document.getElementById("scanner-analyse").addEventListener("click",function(){
      if(!cd)return;var btn=document.getElementById("scanner-analyse");btn.disabled=true;btn.textContent="Analysing...";fB.innerHTML='<div class="empty">analysing...</div>';
      if(typeof Tesseract!=="undefined"){Tesseract.recognize(cd,"eng",{}).then(function(res){oB.textContent=res.data.text;doEditable(pf(res.data.text));btn.disabled=false;btn.textContent="Analyse";}).catch(function(e){oB.textContent="OCR failed: "+e.message;btn.disabled=false;btn.textContent="Analyse";});}else{oB.textContent="Tesseract.js not loaded.";btn.disabled=false;btn.textContent="Analyse";}
    });
    function pf(text){var fields={};var lines=text.split(/\n/).map(function(l){return l.trim();}).filter(Boolean);var j=lines.join(" ");var qm=j.match(/(?:Net(?:\s+|\s*[:.]*\s*)(?:Wt|Weight|Qty))\s*[:]?\s*(\d+(?:\.\d+)?)\s*(g|kg|ml|l|ltr)/i);if(qm)fields.net_quantity=qm[1]+" "+qm[2];var mm=j.match(/(?:MRP)\s*[:\u20B9Rs.\s]*?(\d+(?:[.,]\d+)?)/i);if(mm)fields.retail_sale_price="MRP \u20B9"+mm[1]+" (incl. of all taxes)";var dm=j.match(/(0[1-9]|1[0-2])[\/\.\-](20\d{2})/);if(dm)fields.date_of_manufacture=dm[1]+"/"+dm[2];var fm=j.match(/FSSAI\s*(?:License|Lic|No)\s*[:]?\s*(\d{14})/i);if(fm)fields.fssai_license=fm[1];var mgm=j.match(/(?:Manufactured|Packed)\s+by\s*[:]?\s*(.{10,80})/i);if(mgm)fields.manufacturer_packer_importer=mgm[1].trim();var om=j.match(/(?:Country of Origin|Origin)\s*[:]?\s*([A-Za-z\s]{3,30})/i);if(om)fields.country_of_origin=om[1].trim();if(!fields.generic_name&&lines.length)for(var bn=0;bn<Math.min(lines.length,5);bn++)if(lines[bn].length>2&&lines[bn].length<40){fields.generic_name=lines[bn];break;}return fields;}
    function doEditable(fields){
      fB.innerHTML="";
      var AF=[{key:"generic_name",label:"Product name",rule:"6(1)(b)"},{key:"net_quantity",label:"Net quantity",rule:"6(1)(c)"},{key:"retail_sale_price",label:"MRP",rule:"6(1)(e)"},{key:"date_of_manufacture",label:"Date",rule:"6(1)(d)"},{key:"manufacturer_packer_importer",label:"Manufacturer",rule:"6(1)(a)"},{key:"fssai_license",label:"FSSAI",rule:"FSSAI"},{key:"consumer_care",label:"Consumer care",rule:"6(1)(f)"},{key:"country_of_origin",label:"Origin",rule:"Origin"}];
      var det=AF.filter(function(f){return fields[f.key];}).length;var pv=Math.round((det/AF.length)*100);var bc=pv>=80?"seal--pass":pv>=50?"seal--info":"seal--fail";var bt=pv>=80?"GOOD":pv>=50?"PARTIAL":"POOR";
      fB.appendChild(h('<div style="display:flex;align-items:center;gap:12px;margin-bottom:14px"><div class="seal '+bc+'"><div class="seal-score">'+pv+'%</div><div class="seal-label">'+bt+'</div><div class="seal-sub">'+det+'/'+AF.length+' fields</div></div></div>'));
      var ef=h('<div class="edit-overlay"><h4>\u270e Review & Edit</h4><p style="font-size:var(--text-xs);color:var(--text-muted);margin:0 0 14px">Correct OCR errors before submitting.</p></div>');
      AF.forEach(function(f){var v=fields[f.key]||"";if(typeof v==="object")v=[v.name,v.phone,v.email].filter(Boolean).join(" \u00b7 ");ef.appendChild(h('<div class="edit-field"><label>'+esc(f.label)+' <span style="color:var(--accent);text-transform:none;letter-spacing:0">'+esc(f.rule)+'</span></label><input type="text" data-key="'+f.key+'" value="'+esc(String(v))+'"></div>'));});
      ef.appendChild(h('<div class="edit-field"><label>Officer notes</label><textarea rows="2" placeholder="Observations..."></textarea></div>'));
      var act=h('<div class="edit-actions"></div>');var sub=h('<button class="btn btn--primary">Submit</button>');var can=h('<button class="btn btn--ghost">Cancel</button>');
      act.appendChild(sub);act.appendChild(can);ef.appendChild(act);fB.appendChild(ef);
      sub.addEventListener("click",function(){
        var ed={};ef.querySelectorAll("input[data-key]").forEach(function(i){ed[i.dataset.key]=i.value.trim();});
        var rec={id:"SCAN-"+Date.now(),channel:"physical",package_type:"retail",assessed_at:new Date().toISOString(),fields:{}};
        AF.forEach(function(f){rec.fields[f.key]={value:ed[f.key]||null,confidence:ed[f.key]?0.85:null,observed:!!ed[f.key]};});
        try{var v=P.engine.evaluate(rec);
          if(v.findings.length>0&&P.auth.canEdit()){var ld=v.findings[0];var dl=new Date();dl.setDate(dl.getDate()+15);P.warnings.add({product:ed.generic_name||"Unknown",company:(ed.manufacturer_packer_importer||"").split(",")[0],pkg:rec.id,violation:ld.finding,severity:ld.severity,deadline:dl.toISOString().slice(0,10),inspector:P.auth.currentUser.name});}
          var vd=h('<div style="margin-top:14px"></div>');
          vd.appendChild(h('<div class="seal '+sealC(v.verdict)+'" style="margin-bottom:14px"><div class="seal-score">'+v.score+'</div><div class="seal-label">'+(v.verdict==="compliant"?"Compliant":"Non-compliant")+'</div><div class="seal-sub">'+v.findings.length+' findings</div></div>'));
          v.findings.forEach(function(f){vd.appendChild(h('<div class="find"><div class="find-hd"><span class="sev sev--'+f.severity+'"></span><span class="find-cite">'+esc(f.cite)+'</span><span class="chip chip--'+(f.severity==="minor"?"warn":"fail")+'">'+esc(T.SEVERITY[f.severity].label)+'</span></div><p class="find-txt">'+esc(f.finding)+'</p><p class="find-rem">'+esc(f.remedy)+'</p></div>'));});
          if(v.findings.length===0)vd.appendChild(h('<div class="hint" style="background:var(--pass-bg);border-left-color:var(--pass)"><div style="color:var(--pass)"><b>Compliant.</b> All '+v.passed.length+' rules cleared.</div></div>'));
          fB.appendChild(vd);ef.style.opacity="0.5";ef.style.pointerEvents="none";sub.textContent="Submitted \u2713";sub.disabled=true;
        }catch(e){fB.appendChild(h('<div class="hint"><div><b>Error.</b> '+esc(e.message)+'</div></div>'));}
      });
      can.addEventListener("click",function(){ef.remove();fB.innerHTML='<div class="empty">No results</div>';});
    }
  }

  function viewMyScans(root){
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Inspector \u00b7 My Scans</div><h2>Scan History</h2></div>'));
    var b=bay("Recent","", {pad0:true});var w=h('<div style="overflow:auto"><table class="tbl"><thead><tr><th>Product</th><th>Score</th><th>Verdict</th></tr></thead><tbody></tbody></table></div>');
    var tb=w.querySelector("tbody");b.body.appendChild(w);root.appendChild(b);
    D.PACKAGES.slice(0,4).forEach(function(p){var v=P.state.verdicts[p.id];tb.appendChild(h("<tr><td><span class='t-main'>"+esc(p.brand)+" "+esc(p.product)+"</span><span class='t-sub'>"+esc(p.id)+"</span></td><td class='num' style='color:"+(v.score>=90?"var(--pass)":v.score>=60?"var(--warn)":"var(--fail)")+"'>"+v.score+"</td><td>"+vc(v.verdict)+"</td></tr>"));});
  }

  function viewRules(root){
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Inspector \u00b7 Rules</div><h2>Compliance Rules</h2><p>Quick reference for key rules.</p></div>'));
    [{r:"Rule 6(1)(a)",t:"Manufacturer name & address",s:"major",c:"Must be on label"},{r:"Rule 6(1)(b)",t:"Generic name",s:"major",c:"Product must be named"},{r:"Rule 6(1)(c)",t:"Net quantity",s:"major",c:"Metric units required"},{r:"Rule 6(1)(d)",t:"Date of manufacture",s:"major",c:"Month AND year"},{r:"Rule 6(1)(e)",t:"MRP",s:"major",c:"All taxes included"},{r:"Rule 6(1)(f)",t:"Consumer care",s:"major",c:"Contact details required"},{r:"Rule 7(3)",t:"Numeral height",s:"minor",c:"Min font by panel area"},{r:"Section 36(1)",t:"Short measure",s:"critical",c:"Cannot underfill"}].forEach(function(r){
      var sc=r.s==="critical"?"chip--fail":r.s==="major"?"chip--warn":"chip--info";
      root.appendChild(h('<div class="find" style="margin-bottom:10px"><div class="find-hd"><span class="sev sev--'+r.s+'"></span><span class="find-cite">'+esc(r.r)+'</span><span class="chip '+sc+'">'+esc(r.s)+'</span><span style="flex:1;font-size:var(--text-sm);color:var(--text);font-weight:500">'+esc(r.t)+'</span></div><p class="find-txt">'+esc(r.c)+'</p></div>'));
    });
  }

  // === VIEWER ===
  function viewComplaint(root){
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Public Portal \u00b7 Complaint</div><h2>File a Complaint</h2><p>Report a non-compliant product. Inspectors will investigate.</p></div>'));
    var form=h('<div class="complaint-form"></div>');
    [{id:"cmp-location",label:"Location",ph:"e.g. Andheri West, Mumbai",req:true},{id:"cmp-product",label:"Product name",ph:"e.g. Surf detergent bar",req:true},{id:"cmp-company",label:"Company / Brand",ph:"e.g. HUL"},{id:"cmp-description",label:"Describe the issue",type:"textarea",ph:"What did you observe?",req:true}].forEach(function(f){
      var fd=h('<div class="complaint-field"><label>'+esc(f.label)+(f.req?' <span style="color:var(--accent)">*</span>':'')+'</label></div>');
      if(f.type==="textarea")fd.appendChild(h('<textarea id="'+f.id+'" placeholder="'+esc(f.ph)+'"></textarea>'));
      else fd.appendChild(h('<input type="text" id="'+f.id+'" placeholder="'+esc(f.ph)+'">'));
      form.appendChild(fd);
    });
    var sub=h('<button class="btn btn--primary" style="margin-top:14px">Submit complaint</button>');
    var ok=h('<div style="display:none;margin-top:14px;padding:16px;background:var(--pass-bg);border:1px solid var(--pass);border-radius:var(--radius);color:var(--pass);font-size:var(--text-sm)"></div>');
    form.appendChild(sub);form.appendChild(ok);
    sub.addEventListener("click",function(){
      var l=document.getElementById("cmp-location").value.trim(),p=document.getElementById("cmp-product").value.trim(),d=document.getElementById("cmp-description").value.trim();
      if(!l||!p||!d)return;
      var c=P.complaints.add({location:l,product:p,company:document.getElementById("cmp-company").value.trim(),description:d,photo:null});
      ok.style.display="";ok.innerHTML="<b>\u2713 Submitted!</b> ID: <b style='font-family:var(--font-mono)'>"+esc(c.id)+"</b>";sub.disabled=true;sub.textContent="Submitted \u2713";
    });
    root.appendChild(form);
  }

  function viewMyComplaints(root){
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Public Portal \u00b7 My Complaints</div><h2>My Complaints</h2></div>'));
    var cs=P.complaints?P.complaints.getAll():[];
    if(!cs.length){root.appendChild(h('<div class="empty"><div>No complaints yet</div><div style="margin-top:8px"><a href="#/complaint" class="btn btn--primary">File one</a></div></div>'));return;}
    cs.forEach(function(c){
      var sc=c.status==="resolved"?"chip--pass":c.status==="under_investigation"?"chip--info":"chip--warn";
      var card = h('<div class="assignment-card"><div class="assignment-hd"><span class="chip '+sc+'">' + esc(c.status.replace(/_/g, " ").toUpperCase()) + '</span><h4>' + esc(c.product) + '</h4></div><div style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:6px">' + esc(c.description) + '</div><div class="warning-meta"><span>\ud83d\udccd ' + esc(c.location) + '</span><span>\ud83d\udcc5 ' + esc(c.filedAt) + '</span><span>Assigned to: <b style="color:var(--accent)">' + esc(c.assignedTo || "Pending") + '</b></span></div></div>');
      if (c.updates && c.updates.length) {
        var timeline = h('<div class="timeline"></div>');
        c.updates.forEach(function(u) {
          timeline.appendChild(h('<div class="timeline-item"><span class="timeline-date">' + esc(u.date) + '</span><span class="timeline-text"><b>' + esc(u.by) + '</b>: ' + esc(u.text) + '</span></div>'));
        });
        card.appendChild(timeline);
      }
      root.appendChild(card);
    });
  }
  function viewTrack(root){
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Public Portal \u00b7 Track</div><h2>Track Complaint</h2><p>Enter your complaint ID.</p></div>'));
    var sd=h('<div style="display:flex;gap:10px;max-width:400px;margin-bottom:20px"></div>');
    var si=h('<input type="text" placeholder="e.g. CMP-001" style="flex:1">');var sb=h('<button class="btn btn--primary">Track</button>');
    sd.appendChild(si);sd.appendChild(sb);root.appendChild(sd);var rb=h("<div></div>");root.appendChild(rb);
    sb.addEventListener("click",function(){var id=si.value.trim().toUpperCase();if(!id)return;var cs=P.complaints?P.complaints.getAll():[];var f=null;for(var i=0;i<cs.length;i++)if(cs[i].id===id){f=cs[i];break;}rb.innerHTML="";if(!f){rb.innerHTML='<div class="hint"><div>Not found: <b>'+esc(id)+'</b></div></div>';return;}
      var sc=f.status==="resolved"?"chip--pass":f.status==="under_investigation"?"chip--info":"chip--warn";
      rb.appendChild(h('<div class="warning-card"><div class="warning-hd"><span class="chip '+sc+'">'+esc(f.status)+'</span><h4>'+esc(f.product)+'</h4></div><div style="font-size:var(--text-sm);color:var(--text-secondary)">'+esc(f.description)+'</div><div class="warning-meta"><span>'+esc(f.filedAt)+'</span><span>'+esc(f.location)+'</span>'+(f.assignedTo?'<span>Inspector: '+esc(f.assignedTo)+'</span>':'<span style="color:var(--warn)">Not assigned</span>')+'</div></div>'));
    });
    si.addEventListener("keydown",function(e){if(e.key==="Enter")sb.click();});
  }

  // === SHARED: CALIPER ===
  var STAGES=[{n:"Ingest",s:"crawl",ms:180},{n:"Rectify",s:"deskew",ms:320},{n:"Recognise",s:"OCR",ms:460},{n:"Extract",s:"fields",ms:380},{n:"Normalise",s:"units",ms:160},{n:"Measure",s:"cap height",ms:300},{n:"Evaluate",s:"ruleset",ms:240},{n:"Seal",s:"SHA-256",ms:140}];
  function viewCaliper(root){
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Inspector \u00b7 Caliper</div><h2>Pack Analyser</h2><p>Watch a product go through the full compliance pipeline.</p></div>'));
    var sb=h('<div class="sample-bar"><span>Try:</span></div>');
    D.PACKAGES.slice(0,4).forEach(function(p){var b=h('<button class="sample-btn">'+esc(p.brand)+' '+esc(p.product)+'</button>');b.addEventListener("click",function(){sb.querySelectorAll(".sample-btn").forEach(function(x){x.style.borderColor=""});b.style.borderColor="var(--accent)";load(p);pk.querySelectorAll(".pick").forEach(function(x,i){x.setAttribute("aria-current",String(D.PACKAGES[i].id===p.id));});});sb.appendChild(b);});
    root.appendChild(sb);
    var grid=h('<div class="grid g-caliper"></div>');
    var pkB=bay("Specimens",D.PACKAGES.length+" loaded",{pad0:true});
    var pk=h('<div class="picker"></div>');
    D.PACKAGES.forEach(function(p,i){var v=P.state.verdicts[p.id];var btn=h('<button class="pick" aria-current="'+(i===0)+'"><span class="pick-n">'+esc(p.brand)+' '+esc(p.product)+'</span><span class="pick-m">'+esc(p.id)+' \u00b7 '+esc(p.channel)+'</span><span style="grid-row:1/span 2;grid-column:2">'+vc(v.verdict)+'</span></button>');btn.addEventListener("click",function(){pk.querySelectorAll(".pick").forEach(function(x){x.setAttribute("aria-current","false")});btn.setAttribute("aria-current","true");load(p);});pk.appendChild(btn);});
    pkB.body.appendChild(pk);
    var pp=bay("Pipeline","",{});var pipe=h('<div class="pipe"></div>');
    STAGES.forEach(function(s,i){pipe.appendChild(h('<div class="pipe-row" data-state="idle" data-i="'+i+'"><span class="pipe-i">'+String(i+1).padStart(2,"0")+'</span><span class="pipe-n">'+esc(s.n)+'<small>'+esc(s.s)+'</small></span><span class="pipe-t">\u2014</span></div>'));});
    pp.body.appendChild(pipe);
    var left=h("<div style='display:flex;flex-direction:column;gap:14px;min-width:0'></div>");left.appendChild(pkB);left.appendChild(pp);grid.appendChild(left);
    var stB=bay("Principal display panel","", {marked:true});var stN=h("<em></em>");stB.head.appendChild(stN);var st=h('<div class="stage"></div>');stB.body.appendChild(st);
    var mid=h("<div style='display:flex;flex-direction:column;gap:14px;min-width:0'></div>");mid.appendChild(stB);
    var fB2=bay("Declarations","click to locate",{pad0:true});var fBx=h('<div class="fields" style="padding:0 16px 8px"></div>');fB2.body.appendChild(fBx);mid.appendChild(fB2);grid.appendChild(mid);
    var right=h("<div style='display:flex;flex-direction:column;gap:14px;min-width:0'></div>");
    var vB=bay("Assessment","", {marked:true});var vBx=h("<div></div>");vB.body.appendChild(vBx);right.appendChild(vB);
    var fiB=bay("Findings","cited",{});var fiBx=h("<div></div>");fiB.body.appendChild(fiBx);right.appendChild(fiB);grid.appendChild(right);root.appendChild(grid);
    var cur=null,svgEl=null,ak="net_quantity",timers=[];
    function paint(){if(!svgEl||!cur)return;P.label.drawBoxes(svgEl,cur,ak);var m=P.label.caliper(svgEl,cur,ak);if(m)stN.textContent="measured "+m.measured_mm.toFixed(2)+" mm \u00b7 minimum "+m.required_mm.toFixed(1)+" mm";else stN.textContent="no numerals";}
    function load(p){timers.forEach(clearTimeout);timers=[];cur=p;ak="net_quantity";st.querySelectorAll(".stage-svg,.stage-scale,.scanline").forEach(function(n){n.remove();});svgEl=P.label.render(p);st.appendChild(svgEl);st.appendChild(P.label.scaleBar(p));var sc2=h('<div class="scanline"></div>');st.appendChild(sc2);fBx.innerHTML="";vBx.innerHTML='<div class="empty">assessing</div>';fiBx.innerHTML='<div class="empty">awaiting</div>';pipe.querySelectorAll(".pipe-row").forEach(function(r){r.dataset.state="idle";r.querySelector(".pipe-t").textContent="\u2014";});var acc=0;STAGES.forEach(function(s,i){var row=pipe.querySelector('[data-i="'+i+'"]');timers.push(setTimeout(function(){row.dataset.state="run"},acc));acc+=s.ms;timers.push(setTimeout(function(){row.dataset.state="done";row.querySelector(".pipe-t").textContent=s.ms+" ms";if(s.n==="Extract")renderFields(p);if(s.n==="Measure"){sc2.remove();paint();}if(s.n==="Seal")renderVerdict(p);},acc));});}
    function renderFields(p){fBx.innerHTML="";var order=["generic_name","net_quantity","retail_sale_price","date_of_manufacture","manufacturer_packer_importer","consumer_care","country_of_origin"];var LBL={generic_name:"Generic name",net_quantity:"Net quantity",retail_sale_price:"MRP",date_of_manufacture:"Date",manufacturer_packer_importer:"Manufacturer",consumer_care:"Consumer care",country_of_origin:"Origin"};order.forEach(function(k){var f=p.fields[k];if(!f)return;var v=f.value,txt,abs=false;if(v==null||v===""){abs=true;txt="not declared";}else if(typeof v==="object")txt=[v.name,v.phone,v.email].filter(Boolean).join(" \u00b7 ");else txt=v;var c=f.confidence;var cls=c==null?"":c>=0.9?"":c>=0.8?"is-low":"is-vlow";var row=h('<div class="fld" role="button" tabindex="0" aria-selected="'+(k===ak)+'" data-k="'+k+'"><span class="fld-k">'+esc(LBL[k])+'</span><span class="fld-v'+(abs?" is-absent":"")+'">'+esc(txt)+'</span><span class="fld-c">'+(c==null?'<span class="conf">\u2014</span>':'<span class="conf">'+(c*100).toFixed(0)+'%<span class="conf-bar"><i class="'+cls+'" style="width:'+(c*100)+'%"></i></span></span>')+'</span></div>');function pick(){ak=k;fBx.querySelectorAll(".fld").forEach(function(r){r.setAttribute("aria-selected",String(r.dataset.k===k));});paint();}row.addEventListener("click",pick);fBx.appendChild(row);});}
    function renderVerdict(p){var v=P.state.verdicts[p.id];vBx.innerHTML="";var top=h('<div style="display:flex;gap:18px;align-items:center"></div>');top.appendChild(h('<div class="seal '+sealC(v.verdict)+'"><div class="seal-score">'+v.score+'</div><div class="seal-label">'+(VC[v.verdict]||["",v.verdict])[1]+'</div><div class="seal-sub">'+esc(P.RULESET.ruleset_id)+'</div></div>'));top.appendChild(h('<dl class="kv" style="flex:1;grid-template-columns:100px 1fr"><dt>Rules</dt><dd class="mono">'+v.rules_evaluated+' for '+esc(v.channel)+'</dd><dt>Cleared</dt><dd class="mono" style="color:var(--pass)">'+v.passed.length+'</dd><dt>Breached</dt><dd class="mono" style="color:var(--fail)">'+v.findings.length+'</dd><dt>Assurance</dt><dd class="mono">'+v.assurance+'%</dd></dl>'));vBx.appendChild(top);vBx.appendChild(h('<div class="grad" style="margin:16px 0 12px"></div><div class="ro-k">Action</div><p style="margin:6px 0 0;font-size:var(--text-sm);color:var(--text-secondary)">'+esc(v.recommended_action)+'</p>'));var act=h('<div style="display:flex;gap:8px;margin-top:16px"></div>');var cf=h('<button class="btn btn--primary">Case file</button>');cf.addEventListener("click",function(){P.caseFile(p,v);});act.appendChild(cf);vBx.appendChild(act);fiBx.innerHTML="";if(!v.findings.length){fiBx.appendChild(h('<div class="find find--pass"><div class="find-hd"><span class="sev sev--advisory" style="background:var(--pass)"></span><span class="find-cite">No breach</span></div><p class="find-txt">All '+v.passed.length+' rules cleared. Score '+v.score+'.</p></div>'));}v.findings.forEach(function(f){var cls=f.severity==="minor"?"find--minor":"";fiBx.appendChild(h('<div class="find '+cls+'"><div class="find-hd"><span class="sev sev--'+f.severity+'"></span><span class="find-cite">'+esc(f.cite)+'</span><span class="chip chip--'+(f.severity==="minor"?"warn":"fail")+'">'+esc(T.SEVERITY[f.severity].label)+'</span></div><p class="find-txt">'+esc(f.finding)+'</p><p class="find-rem">'+esc(f.remedy)+'</p></div>'));});}
    load(D.PACKAGES[0]);
  }

  // === SHARED: SWEEP ===
  function viewSweep(root){
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Marketplace</div><h2>Marketplace Sweep</h2><p>Listings scored by the same engine.</p></div>'));
    var filters=h('<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px"></div>');
    var plats=["All"].concat(D.SWEEP.map(function(s){return s.platform;}).filter(function(v,i,a){return a.indexOf(v)===i;}));
    var pS=h('<div class="seg">'+plats.map(function(p,i){return '<button aria-pressed="'+(i===0)+'">'+esc(p)+'</button>';}).join("")+'</div>');
    var vS=h('<div class="seg"><button aria-pressed="true">All</button><button aria-pressed="false">Breaches</button></div>');
    filters.appendChild(pS);filters.appendChild(vS);
    var cnt=h('<span class="eyebrow" style="margin-left:auto"></span>');filters.appendChild(cnt);
    var si=h('<input type="text" class="sweep-search" placeholder="Search...">');filters.appendChild(si);root.appendChild(filters);
    var b=bay("Listings","", {pad0:true});
    var w=h('<div style="overflow:auto"><table class="tbl"><thead><tr><th>Listing</th><th>Seller</th><th>Score</th><th>Verdict</th><th>Finding</th></tr></thead><tbody></tbody></table></div>');
    var tb=w.querySelector("tbody");b.body.appendChild(w);root.appendChild(b);
    var plat="All",only=false,st="";
    si.addEventListener("input",function(){st=si.value.trim().toLowerCase();draw();});
    function draw(){tb.innerHTML="";var rows=D.SWEEP.map(function(s){return{s:s,pkg:P.state.byId[s.pkg],v:P.state.verdicts[s.pkg]};}).filter(function(r){if(plat!=="All"&&r.s.platform!==plat)return false;if(only&&r.v.findings.length===0)return false;if(st){var h2=(r.s.product+" "+r.s.seller+" "+r.s.state).toLowerCase();if(h2.indexOf(st)===-1)return false;}return true;}).sort(function(a,b2){var ra=a.v.findings.length?a.v.findings[0].severity_rank:0;var rb=b2.v.findings.length?b2.v.findings[0].severity_rank:0;return rb-ra||a.v.score-b2.v.score;});
    cnt.textContent=rows.length+" of "+D.SWEEP.length;
    rows.forEach(function(r){var ld=r.v.findings[0];var tr=h("<tr><td><span class='t-main'>"+esc(r.s.product)+"</span><span class='t-sub'>"+esc(r.s.id)+"</span></td><td>"+esc(r.s.seller)+"<span class='t-sub'>"+esc(r.s.state)+"</span></td><td class='num' style='color:"+(r.v.score>=90?"var(--pass)":r.v.score>=60?"var(--warn)":"var(--fail)")+"'>"+r.v.score+"</td><td>"+vc(r.v.verdict)+"</td><td>"+(ld?"<span class='mono' style='color:var(--accent);font-size:var(--text-xs)'>"+esc(ld.cite)+"</span> "+esc(ld.title):"\u2014")+"</td></tr>");tr.addEventListener("click",function(){P.caseFile(r.pkg,r.v,r.s);});tb.appendChild(tr);});}
    pS.querySelectorAll("button").forEach(function(b,i){b.addEventListener("click",function(){pS.querySelectorAll("button").forEach(function(x,j){x.setAttribute("aria-pressed",String(i===j));});plat=plats[i];draw();});});
    vS.querySelectorAll("button").forEach(function(b,i){b.addEventListener("click",function(){vS.querySelectorAll("button").forEach(function(x,j){x.setAttribute("aria-pressed",String(i===j));});only=i===1;draw();});});
    draw();
  }

  // === SHARED: RULESET ===
  function hlJson(o){return esc(JSON.stringify(o,null,2));}
  function citeHtml(c){return esc(c);}
  function viewRuleset(root){
    var R=P.RULESET;root.appendChild(h('<div class="view-head"><div class="eyebrow">Ruleset \u00b7 '+esc(R.ruleset_id)+'@'+esc(R.version)+'</div><h2>Compliance Ruleset</h2><p>All rules enforced by the engine.</p></div>'));
    var hd=bay("Instrument",esc(R.rules.length)+" rules",{marked:true});
    hd.body.appendChild(h('<dl class="kv"><dt>Instrument</dt><dd>'+esc(R.instrument)+'</dd><dt>Parent act</dt><dd>'+esc(R.parent_act)+'</dd><dt>Version</dt><dd class="mono">'+esc(R.version)+'</dd></dl>'));
    root.appendChild(hd);
    var rb=bay("Rules","", {pad0:true});rb.style.marginTop="14px";var list=h("<div></div>");
    R.rules.forEach(function(r){var item=h('<div class="rule-item"></div>');var head=h('<button class="rule-hd" aria-expanded="false"><span class="sev sev--'+r.severity+'"></span><span class="rule-cite">'+esc(r.cite)+'</span><span class="rule-name">'+esc(r.title)+'<small>'+esc(r.why)+'</small></span><span class="chip">'+esc(r.check.type)+'</span></button>');var body=h('<div class="rule-bd" hidden></div>');body.appendChild(h('<pre class="code">'+hlJson(r)+'</pre>'));head.addEventListener("click",function(){var open=head.getAttribute("aria-expanded")==="true";head.setAttribute("aria-expanded",String(!open));body.hidden=open;});item.appendChild(head);item.appendChild(body);list.appendChild(item);});
    rb.body.appendChild(list);root.appendChild(rb);
  }

  // === CASE FILE ===
  function caseFile(pkg,v,listing){
    var hash=P.engine.digest(pkg,v);var caseId="LM/2026/"+pkg.id.split("-").pop();
    var scrim=h('<div class="scrim"></div>');var dr=h('<aside class="drawer" role="dialog" aria-modal="true"></aside>');
    dr.appendChild(h('<header class="drawer-hd"><h3>Case file</h3><span class="chip chip--accent mono">'+esc(caseId)+'</span>'+vc(v.verdict)+'<button class="btn btn--ghost" style="margin-left:auto" data-x>Close</button></header>'));
    var bd=h('<div class="drawer-bd"></div>');
    bd.appendChild(h('<div class="ro-k">Evidence chain</div><dl class="kv" style="margin-top:10px"><dt>Specimen</dt><dd>'+esc(pkg.brand)+' '+esc(pkg.product)+'</dd><dt>GTIN</dt><dd class="mono">'+esc(pkg.gtin)+'</dd><dt>Channel</dt><dd>'+esc(pkg.channel)+(listing?' \u00b7 '+esc(listing.platform):'')+'</dd><dt>Ruleset</dt><dd class="mono">'+esc(v.ruleset_id)+'@'+esc(v.ruleset_version)+'</dd><dt>Digest</dt><dd class="mono" style="color:var(--accent);word-break:break-all">'+esc(hash)+'</dd></dl>'));
    bd.appendChild(h('<div class="grad" style="margin:18px 0 14px"></div><div class="ro-k">Draft notice</div>'));
    var items=v.findings.map(function(f){return "<li><b>"+esc(f.cite)+"</b> \u2014 "+esc(f.finding)+" <i style='color:var(--text-muted)'>( "+esc(T.SEVERITY[f.severity].label)+" )</i></li>";}).join("");
    bd.appendChild(h('<div class="notice" style="margin-top:10px"><h4>Office of the Controller of Legal Metrology</h4><div class="n-sub">Notice under section 27</div><p>Case <b class="mono">'+esc(caseId)+'</b></p><p>To: <b>'+esc(listing?listing.seller:(pkg.brand||"Unknown"))+'</b></p><p>On assessment of <b>'+esc(pkg.brand)+' '+esc(pkg.product)+'</b>:</p>'+(items?"<ol>"+items+"</ol>":"<p>No contravention recorded.</p>")+"<p>Required to show cause within 15 days. Recommended: <b>"+esc(v.recommended_action)+"</b></p><div class='n-sign'>Legal Metrology Officer<br>Digest: "+esc(hash.slice(0,16))+"\u2026</div></div>"));
    bd.appendChild(h('<div class="grad" style="margin:18px 0 14px"></div><div class="ro-k">Machine verdict</div><pre class="code" style="margin-top:10px;max-height:260px;overflow:auto">'+hlJson({case_id:caseId,score:v.score,verdict:v.verdict,sha256:hash,findings:v.findings.map(function(f){return{rule_id:f.rule_id,cite:f.cite,severity:f.severity,finding:f.finding};})})+'</pre>'));
    dr.appendChild(bd);
    var ft=h('<footer class="drawer-ft"></footer>');
    var dl=h('<button class="btn btn--primary">Download JSON</button>');dl.addEventListener("click",function(){var blob=new Blob([JSON.stringify({case_id:caseId,sha256:hash,record:pkg,verdict:v},null,2)],{type:"application/json"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=caseId.replace(/\//g,"-")+".json";a.click();URL.revokeObjectURL(a.href);});
    ft.appendChild(dl);ft.appendChild(h('<button class="btn btn--ghost" data-x style="margin-left:auto">Close</button>'));dr.appendChild(ft);
    function close(){scrim.remove();dr.remove();document.removeEventListener("keydown",onKey);P.charts.hideTip();}
    function onKey(e){if(e.key==="Escape")close();}
    scrim.addEventListener("click",close);dr.querySelectorAll("[data-x]").forEach(function(b){b.addEventListener("click",close);});document.addEventListener("keydown",onKey);
    document.body.appendChild(scrim);document.body.appendChild(dr);dr.querySelector("[data-x]").focus();
  }

  // === INSPECTOR: MY ASSIGNMENTS ===
  function viewAssignments(root) {
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Inspector \u00b7 Assignments</div><h2>My Assignments</h2><p>Complaints and tasks assigned to you.</p></div>'));
    var cs = P.complaints ? P.complaints.getAll() : [];
    var ws = P.warnings ? P.warnings.getAll() : [];
    var userName = P.auth.currentUser ? P.auth.currentUser.name : "";
    var myComplaints = cs.filter(function(c) { return c.assignedTo === userName; });
    var myWarnings = ws.filter(function(w) { return w.inspector === userName; });
    var unread = P.notifications ? P.notifications.unreadCount("assignments") : 0;
    if (unread > 0) {
      root.appendChild(h('<div class="notif-banner"><span>\u26a0</span><span><b>' + unread + " new assignment" + (unread > 1 ? "s" : "") + ' awaiting your review.</b></span></div>'));
    }
    var summary = h('<div class="bento" style="margin-bottom:20px"></div>');
    [{ k: "Assigned", v: String(myComplaints.length), m: "" }, { k: "Active warnings", v: String(myWarnings.filter(function(w) { return w.status !== "resolved"; }).length), m: " is-warn" }, { k: "Resolved", v: String(myComplaints.filter(function(c) { return c.status === "resolved"; }).length), m: " is-pass" }].forEach(function(d) {
      summary.appendChild(h('<div class="card"><div class="metric"><div class="metric-k">' + esc(d.k) + '</div><div class="metric-v' + d.m + '">' + esc(d.v) + "</div></div></div>"));
    });
    root.appendChild(summary);
    if (myComplaints.length === 0 && myWarnings.length === 0) {
      root.appendChild(h('<div class="empty"><div>No assignments yet</div><p style="margin-top:8px;font-size:var(--text-sm);color:var(--text-muted)">When complaints or warnings are assigned to you, they will appear here.</p></div>'));
      return;
    }
    if (myComplaints.length) {
      var cB = bay("Complaints", myComplaints.length + " assigned", { pad0: true });
      myComplaints.forEach(function(c) {
        var sc = c.status === "resolved" ? "chip--pass" : c.status === "under_investigation" ? "chip--info" : "chip--warn";
        var card = h('<div class="assignment-card"><div class="assignment-hd"><span class="chip ' + sc + '">' + esc(c.status.replace(/_/g, " ").toUpperCase()) + '</span><h4>' + esc(c.product) + '</h4></div><div style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:6px">' + esc(c.description) + '</div><div class="warning-meta"><span>\ud83d\udccd ' + esc(c.location) + '</span><span>\ud83d\udcc5 ' + esc(c.filedAt) + '</span><span>Priority: <b style="color:' + (c.priority === "high" ? "var(--fail)" : c.priority === "low" ? "var(--pass)" : "var(--text)") + '">' + esc(c.priority) + '</b></span></div></div>');
        if (c.updates && c.updates.length) {
          var timeline = h('<div class="timeline"></div>');
          c.updates.forEach(function(u) {
            timeline.appendChild(h('<div class="timeline-item"><span class="timeline-date">' + esc(u.date) + '</span><span class="timeline-text"><b>' + esc(u.by) + '</b>: ' + esc(u.text) + "</span></div>"));
          });
          card.appendChild(timeline);
        }
        if (c.status !== "resolved") {
          var acts = h('<div class="assignment-actions"></div>');
          if (c.status === "received") {
            var visitBtn = h('<button class="btn btn--ghost btn-sm">Mark Visited</button>');
            visitBtn.addEventListener("click", function() {
              c.status = "under_investigation";
              c.updates.push({ date: new Date().toISOString().slice(0,10), by: userName, text: "Site visited. Investigation in progress." });
              P.complaints.updateStatus(c.id, "under_investigation");
              viewAssignments(root);
            });
            acts.appendChild(visitBtn);
          }
          var resBtn = h('<button class="btn btn--primary btn-sm">Mark Resolved</button>');
          resBtn.addEventListener("click", function() {
            c.status = "resolved";
            c.updates.push({ date: new Date().toISOString().slice(0,10), by: userName, text: "Complaint resolved." });
            P.complaints.updateStatus(c.id, "resolved");
            viewAssignments(root);
          });
          acts.appendChild(resBtn);
          card.appendChild(acts);
        }
        cB.body.appendChild(card);
      });
      root.appendChild(cB);
    }
    if (myWarnings.length) {
      var wB = bay("Warnings", myWarnings.length + " assigned", { pad0: true });
      myWarnings.forEach(function(w) {
        var sc = w.status === "overdue" ? "chip--fail" : w.status === "resolved" ? "chip--pass" : "chip--warn";
        wB.body.appendChild(h('<div class="warning-card ' + (w.status === "overdue" ? "overdue" : "") + '"><div class="warning-hd"><span class="chip ' + sc + '">' + esc(w.status.toUpperCase()) + '</span><h4>' + esc(w.product) + '</h4></div><div style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:8px">' + esc(w.violation) + '</div><div class="warning-meta"><span>Company: <b style="color:var(--text)">' + esc(w.company) + '</b></span><span>Deadline: <b style="color:' + (w.status === "overdue" ? "var(--fail)" : "var(--text)") + '">' + esc(w.deadline) + "</b></span></div></div>"));
      });
      root.appendChild(wB);
    }
    P.notifications.markRead("assignments");
  }

  // === ADMIN: COMPLAINTS MANAGEMENT ===
  function viewComplaintsAdmin(root) {
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Administrator \u00b7 Complaints</div><h2>Complaint Management</h2><p>View, assign, and track all complaints.</p></div>'));
    var cs = P.complaints ? P.complaints.getAll() : [];
    var inspectors = (D.INSPECTORS || []).filter(function(i) { return i.status === "active"; });
    var summary = h('<div class="bento" style="margin-bottom:20px"></div>');
    [{ k: "Total", v: String(cs.length), m: "" }, { k: "Unassigned", v: String(cs.filter(function(c) { return !c.assignedTo; }).length), m: " is-warn" }, { k: "Under investigation", v: String(cs.filter(function(c) { return c.status === "under_investigation"; }).length), m: "" }, { k: "Resolved", v: String(cs.filter(function(c) { return c.status === "resolved"; }).length), m: " is-pass" }].forEach(function(d) {
      summary.appendChild(h('<div class="card"><div class="metric"><div class="metric-k">' + esc(d.k) + '</div><div class="metric-v' + d.m + '">' + esc(d.v) + "</div></div></div>"));
    });
    root.appendChild(summary);
    var b = bay("All Complaints", cs.length + " total", { pad0: true });
    cs.forEach(function(c) {
      var sc = c.status === "resolved" ? "chip--pass" : c.status === "under_investigation" ? "chip--info" : "chip--warn";
      var card = h('<div class="assignment-card"><div class="assignment-hd"><span class="chip ' + sc + '">' + esc(c.status.replace(/_/g, " ").toUpperCase()) + '</span><h4>' + esc(c.product) + '</h4><span class="chip" style="margin-left:auto;font-family:var(--font-mono)">' + esc(c.id) + '</span></div>');
      card.appendChild(h('<div style="font-size:var(--text-sm);color:var(--text-secondary);margin-bottom:6px">' + esc(c.description) + '</div>'));
      card.appendChild(h('<div class="warning-meta"><span>\ud83d\udccd ' + esc(c.location) + '</span><span>\ud83d\udcc5 ' + esc(c.filedAt) + '</span><span>Priority: <b style="color:' + (c.priority === "high" ? "var(--fail)" : c.priority === "low" ? "var(--pass)" : "var(--text)") + '">' + esc(c.priority) + '</b></span><span>By: ' + esc(c.assignedBy === "auto" ? "Auto" : "Admin") + "</span></div>"));
      if (c.updates && c.updates.length) {
        var timeline = h('<div class="timeline"></div>');
        c.updates.forEach(function(u) {
          timeline.appendChild(h('<div class="timeline-item"><span class="timeline-date">' + esc(u.date) + '</span><span class="timeline-text"><b>' + esc(u.by) + '</b>: ' + esc(u.text) + "</span></div>"));
        });
        card.appendChild(timeline);
      }
      if (c.status !== "resolved") {
        var assignRow = h('<div class="assign-row"></div>');
        assignRow.appendChild(h('<span style="font-size:var(--text-xs);color:var(--text-muted)">Assign to:</span>'));
        var sel = h('<select class="assign-select"></select>');
        var emptyOpt = h('<option value="">-- Select Inspector --</option>');
        sel.appendChild(emptyOpt);
        inspectors.forEach(function(ins) {
          var opt = h('<option value="' + esc(ins.name) + '">' + esc(ins.name) + " (" + esc(ins.area) + ")</option>");
          if (c.assignedTo === ins.name) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener("change", function() {
          var newName = sel.value;
          c.assignedTo = newName || null;
          c.assignedBy = "admin";
          if (newName) {
            c.updates.push({ date: new Date().toISOString().slice(0,10), by: P.auth.currentUser.name, text: "Reassigned to " + newName + " by administrator" });
            P.notifications.add({ type: "assignment", message: "Complaint " + c.id + " assigned to you: " + c.product, view: "assignments", inspector: newName });
          }
          var all = P.complaints.getAll();
          for (var i = 0; i < all.length; i++) { if (all[i].id === c.id) { all[i] = c; break; } }
          try { localStorage.setItem("pramaan_complaints", JSON.stringify(all)); } catch(e) {}
          viewComplaintsAdmin(root);
        });
        assignRow.appendChild(sel);
        card.appendChild(assignRow);
      }
      b.body.appendChild(card);
    });
    root.appendChild(b);
    P.notifications.markRead("complaints");
  }


  // === REGISTER ===
  P.views={overview:viewOverview,inspectors:viewInspectors,products:viewProducts,complaints:viewComplaintsAdmin,warnings:viewWarnings,scanner:viewScanner,assignments:viewAssignments,myscans:viewMyScans,caliper:viewCaliper,rules:viewRules,sweep:viewSweep,ruleset:viewRuleset,complaint:viewComplaint,mycomplaints:viewMyComplaints,track:viewTrack};
  P.caseFile=caseFile;P.h=h;P.esc=esc;
})(window.P=window.P||{});
