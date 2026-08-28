  /* INSPECTOR — SCANNER */
  function viewScanner(root) {
    root.appendChild(h('<div class="view-head"><div class="eyebrow">Inspector · Scanner</div><h2>Product Scanner</h2><p>Upload a photo or use camera. Review and correct extracted fields before submitting.</p></div>'));
    var grid=h('<div class="grid g-sidebar"></div>');
    var inputBay=bay("Capture","upload or camera",{marked:true});
    inputBay.body.appendChild(h('<div class="upload-zone" id="scanner-upload-zone"><div class="upload-zone-icon">📷</div><div class="upload-zone-text">Drop an image here or click<small>JPG, PNG</small></div><input type="file" id="scanner-file-input" accept="image/*"></div>'));
    var camSec=h('<div style="margin-top:14px"></div>');
    camSec.appendChild(h('<div style="display:flex;gap:8px;margin-bottom:10px"><button class="btn btn--ghost" id="scanner-start-cam">Start Camera</button><button class="btn btn--ghost" id="scanner-capture" disabled>Capture</button></div>'));
    var vw=h('<div style="position:relative;background:#1a1a1e;border-radius:var(--radius);min-height:200px;display:none;align-items:center;justify-content:center;overflow:hidden" id="scanner-video-wrap"></div>');
    var vid=h('<video autoplay playsinline muted style="max-width:100%;max-height:300px;display:none"></video>');
    var cvs=h("<canvas style='display:none'></canvas>");
    var vph=h('<div style="text-align:center;color:var(--text-muted);font-family:var(--font-mono);font-size:var(--text-xs);padding:40px">Camera not started</div>');
    vw.appendChild(vid);vw.appendChild(cvs);vw.appendChild(vph);camSec.appendChild(vw);inputBay.body.appendChild(camSec);
    inputBay.body.appendChild(h('<button class="btn btn--primary" id="scanner-analyse" disabled style="margin-top:14px;width:100%">Analyse</button>'));
    grid.appendChild(inputBay);
    var right=h("<div style='display:flex;flex-direction:column;gap:14px;min-width:0'></div>");
    var pb=bay("Captured image","", {pad0:true});
    var pBox=h('<div style="min-height:160px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-family:var(--font-mono);font-size:var(--text-xs);text-transform:uppercase">No image</div>');
    pb.body.appendChild(pBox);right.appendChild(pb);
    var ob=bay("OCR results","",{});
    var oBox=h('<div style="padding:4px 0;font-family:var(--font-mono);font-size:var(--text-xs);color:var(--text-muted);white-space:pre-wrap;max-height:160px;overflow:auto"></div>');
    ob.body.appendChild(oBox);right.appendChild(ob);
    var fb=bay("Results","editable",{marked:true});
    var fBox=h("<div></div>");fb.body.appendChild(fBox);right.appendChild(fb);
    grid.appendChild(right);root.appendChild(grid);
    var stream=null,capturedData=null;
    var fi=document.getElementById("scanner-file-input");
    var zn=document.getElementById("scanner-upload-zone");
    zn.addEventListener("dragover",function(e){e.preventDefault();zn.classList.add("dragover");});
    zn.addEventListener("dragleave",function(){zn.classList.remove("dragover");});
    zn.addEventListener("drop",function(e){e.preventDefault();zn.classList.remove("dragover");if(e.dataTransfer.files[0]&&e.dataTransfer.files[0].type.startsWith("image/"))loadFile(e.dataTransfer.files[0]);});
    fi.addEventListener("change",function(){if(fi.files[0])loadFile(fi.files[0]);});
    function loadFile(file){var r=new FileReader();r.onload=function(e){capturedData=e.target.result;pBox.innerHTML="";pBox.appendChild(h('<img src="'+capturedData+'" style="max-width:100%;max-height:300px;border-radius:var(--radius-sm)">'));pBox.style.minHeight="";document.getElementById("scanner-analyse").disabled=false;};r.readAsDataURL(file);}
    document.getElementById("scanner-start-cam").addEventListener("click",function(){
      if(stream){stream.getTracks().forEach(function(t){t.stop();});stream=null;vid.style.display="none";vw.style.display="none";document.getElementById("scanner-start-cam").textContent="Start Camera";document.getElementById("scanner-capture").disabled=true;return;}
      navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(s){stream=s;vid.srcObject=s;vid.style.display="";vph.style.display="none";vw.style.display="flex";document.getElementById("scanner-start-cam").textContent="Stop Camera";document.getElementById("scanner-capture").disabled=false;}).catch(function(e){vph.textContent="Camera denied: "+e.message;});
    });
    document.getElementById("scanner-capture").addEventListener("click",function(){if(!stream)return;cvs.width=vid.videoWidth;cvs.height=vid.videoHeight;cvs.getContext("2d").drawImage(vid,0,0);capturedData=cvs.toDataURL("image/jpeg",0.92);pBox.innerHTML="";pBox.appendChild(h('<img src="'+capturedData+'" style="max-width:100%;max-height:300px;border-radius:var(--radius-sm)">'));pBox.style.minHeight="";document.getElementById("scanner-analyse").disabled=false;});
    document.getElementById("scanner-analyse").addEventListener("click",function(){
      if(!capturedData)return;var btn=document.getElementById("scanner-analyse");btn.disabled=true;btn.textContent="Analysing...";fBox.innerHTML='<div class="empty">analysing...</div>';
      if(typeof Tesseract!=="undefined"){Tesseract.recognize(capturedData,"eng",{}).then(function(result){oBox.textContent=result.data.text;renderEditable(parseFields(result.data.text));btn.disabled=false;btn.textContent="Analyse";}).catch(function(e){oBox.textContent="OCR failed: "+e.message;btn.disabled=false;btn.textContent="Analyse";});}else{oBox.textContent="Tesseract.js not loaded.";btn.disabled=false;btn.textContent="Analyse";}
    });
    function parseFields(text){var fields={};var lines=text.split(/\n/).map(function(l){return l.trim();}).filter(Boolean);var j=lines.join(' ');var qm=j.match(/(?:Net(?:\s+|\s*[:.]*\s*)(?:Wt\.?|Weight|Qty))\s*[:]?\s*(\d+(?:\.\d+)?)\s*(g|kg|ml|l|ltr)/i);if(qm)fields.net_quantity=qm[1]+' '+qm[2];var mm=j.match(/(?:MRP|M\.?R\.?P\.?)\s*[:\u20B9Rs.\s]*?(\d+(?:[.,]\d+)?)/i);if(mm)fields.retail_sale_price='MRP \u20B9'+mm[1]+' (incl. of all taxes)';var dm=j.match(/(0[1-9]|1[0-2])[\/.\-](20\d{2})/);if(dm)fields.date_of_manufacture=dm[1]+'/'+dm[2];var fm=j.match(/FSSAI\s*(?:License|Lic|Reg\.?|No\.?)\s*[:]?\s*(\d{14})/i);if(fm)fields.fssai_license=fm[1];var mgm=j.match(/(?:Manufactured|Packed)\s+(?:by|at)\s*[:]?\s*(.{10,80})/i);if(mgm)fields.manufacturer_packer_importer=mgm[1].trim();var om=j.match(/(?:Country\s+of\s+Origin|Origin)\s*[:]?\s*([A-Za-z\s]{3,30})/i);if(om)fields.country_of_origin=om[1].trim();if(!fields.generic_name&&lines.length)for(var bn=0;bn<Math.min(lines.length,5);bn++)if(lines[bn].length>2&&lines[bn].length<40){fields.generic_name=lines[bn];break;}return fields;}
    function renderEditable(fields){
      fBox.innerHTML="";
      var AF=[{key:'generic_name',label:'Product name',rule:'6(1)(b)'},{key:'net_quantity',label:'Net quantity',rule:'6(1)(c)'},{key:'retail_sale_price',label:'MRP',rule:'6(1)(e)'},{key:'date_of_manufacture',label:'Date',rule:'6(1)(d)'},{key:'manufacturer_packer_importer',label:'Manufacturer',rule:'6(1)(a)'},{key:'fssai_license',label:'FSSAI',rule:'FSSAI'},{key:'consumer_care',label:'Consumer care',rule:'6(1)(f)'},{key:'country_of_origin',label:'Origin',rule:'Origin'}];
      var det=AF.filter(function(f){return fields[f.key];}).length;var pv=Math.round((det/AF.length)*100);var bc=pv>=80?"seal--pass":pv>=50?"seal--info":"seal--fail";var bt=pv>=80?"GOOD":pv>=50?"PARTIAL":"POOR";
      fBox.appendChild(h('<div style="display:flex;align-items:center;gap:12px;margin-bottom:14px"><div class="seal '+bc+'"><div class="seal-score">'+pv+'%</div><div class="seal-label">'+bt+'</div><div class="seal-sub">'+det+'/'+AF.length+' fields</div></div></div>'));
      var ef=h('<div class="edit-overlay"><h4>✎ Review & Edit</h4><p style="font-size:var(--text-xs);color:var(--text-muted);margin:0 0 14px">Correct OCR errors before submitting.</p></div>');
      AF.forEach(function(f){var v=fields[f.key]||"";if(typeof v==="object")v=[v.name,v.phone,v.email].filter(Boolean).join(' · ');ef.appendChild(h('<div class="edit-field"><label>'+esc(f.label)+' <span style="c
