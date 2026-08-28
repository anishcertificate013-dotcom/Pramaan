// Views generator - run with: node build-views.js
var fs = require('fs');
var code = [];
code.push('/* PRAMAAN views - role-based */');
code.push('(function(P){"use strict";');
code.push('var D=P.DATA,T=P.TABLES;');
code.push('function h(s){var t=document.createElement("template");t.innerHTML=s.trim();return t.content.children.length===1?t.content.firstElementChild:t.content;}');
code.push('function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){"&":'&amp;',"<":'&lt;',">":'&gt;',"\"":'&quot;'}[c]);}');
code.push('function bay(t,n,o){o=o||{};var b=h(\'<section class="bay"><header class="bay-hd"><h3>\'+esc(t)+\'</h3><div class="grad"></div>\'+(n?"<em>"+esc(n)+"</em>":"")+"</header><div class=\"bay-bd\"></div></section>");b.body=b.querySelector(".bay-bd");b.head=b.querySelector(".bay-hd");return b;}');
code.push('function nf(n){return Number(n).toLocaleString("en-IN");}');
code.push('function pct(x,d){return(x*100).toFixed(d==null?1:d)+"%";}');
code.push('var VC={compliant:["chip--pass","Compliant"],"non-compliant":["chip--fail","Non-compliant"],critical:["chip--fail","Critical"],indeterminate:["chip--info","Indeterminate"]};');
code.push('function vc(v){var c=VC[v]||["chip",v];return \'<span class="chip \'+c[0]+\'">\'+c[1]+"</span>";}');
code.push('function sc(v){return v==="compliant"?"seal--pass":v==="indeterminate"?"seal--info":"seal--fail";}');

// Write admin views from existing file
var existing = fs.readFileSync('ui/views.js', 'utf8');
// Extract just the functions we already have
var adminCode = existing.replace(/\/\* PRAMAAN views[\s\S]*?}\)\(window\.P/, '');

// Write the complete file
var full = fs.readFileSync('ui/views.js', 'utf8');

// Check if file has the proper closing
if (!full.includes('P.views=')) {
  // Need to add remaining views and close
  console.log('File needs completion');
  console.log('Open braces:', (full.match(/\{/g)||[]).length);
  console.log('Close braces:', (full.match(/\}/g)||[]).length);
} else {
  console.log('File appears complete');
}
