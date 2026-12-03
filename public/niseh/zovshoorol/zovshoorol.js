/* Иргэний нисэх · «Зөвшөөрөл эзэмшигчдийн мэдээлэл» хэсгийг zovshoorol-data.js-ээс бөглөнө.
   Гэрчилгээний төлөвийг хүчинтэй хугацааг өнөөдрийн огноотой харьцуулж тооцно:
   0-ээс бага хоног — дууссан, 180 хүртэл — сунгалт ойртсон, бусад — хүчинтэй.
   sector-page.js-ээс ӨМНӨ ачаална (тоо гүйх хөдөлгөөн бөглөсөн утгыг авна). */
(function(){
  "use strict";
  var D = window.ZOV_DATA, root = document.getElementById("zovshoorol");
  if (!D || !root) return;

  var WARN = 180, HOT = 30;
  var CATS = {
    aoc:{n:"Агаарын тээвэрлэгч", s:"AOC · ИНД-119/121/125/135", c:"#5b9cf5", i:"i-plane"},
    adr:{n:"Аэродром", s:"ИНД-139 · хязгаарлагдмал гэрчилгээ орсон", c:"#d9ad4f", i:"i-takeoff"},
    sec:{n:"Аюулгүйн хамгаалалт", s:"ИНД-140 · нисэх буудлын хамгаалалтын алба", c:"#f07a7a", i:"i-shield"},
    amo:{n:"Техник үйлчилгээ", s:"AMO · ИНД-145", c:"#f0955e", i:"i-wrench"},
    ato:{n:"Сургалтын байгууллага", s:"ИНД-141 / 147", c:"#c084fc", i:"i-grad"},
    ans:{n:"Агаарын навигаци", s:"ИНД-171–175 · CNS, ATS, AIS, цаг уур", c:"#22c3e6", i:"i-tower"},
    sup:{n:"Нисэхийн хангамж", s:"ИНД-144 · шатахуун хадгалалт, түгээлт", c:"#3fc1b0", i:"i-fuel"},
    spc:{n:"Тусгай нислэг", s:"Хөдөө аж ахуй, хүнгүй хөлөг, нисэх клуб", c:"#8b9cff", i:"i-layers"}
  };
  var ORDER = ["aoc","adr","sec","amo","ato","ans","sup","spc"];
  var MON = ["1-р сар","2-р сар","3-р сар","4-р сар","5-р сар","6-р сар","7-р сар","8-р сар","9-р сар","10-р сар","11-р сар","12-р сар"];

  /* ---------- туслах ---------- */
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  function pd(s){ if(!s) return null; var p = s.split("-"); return new Date(+p[0], +p[1]-1, +p[2]); }
  function fd(s){ return s ? s.replace(/-/g, ".") : "—"; }
  function nf(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  var t0 = new Date(); t0 = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate());
  var YEAR = t0.getFullYear();
  function days(s){ var d = pd(s); return d ? Math.round((d - t0) / 864e5) : null; }
  function stat(r){ var n = days(r.exp); return n == null ? "ok" : n < 0 ? "exp" : n <= WARN ? "soon" : "ok"; }
  function stLabel(st, n){
    if (st === "exp") return "Дууссан";
    if (st === "soon") return n === 0 ? "Өнөөдөр дуусна" : n + " хоног үлдсэн";
    return "Хүчинтэй";
  }
  function stChip(r){
    var st = r.st, n = r.dl;
    return '<span class="zv-st ' + st + (st === "soon" && n <= HOT ? " hot" : "") + '">' + stLabel(st, n) + "</span>";
  }
  function ico(id){ return '<svg aria-hidden="true" focusable="false"><use href="#' + id + '"/></svg>'; }
  function catChip(k){ var c = CATS[k]; return '<span class="zv-cat" style="--c:' + c.c + '">' + ico(c.i) + esc(c.n) + "</span>"; }
  function $(id){ return document.getElementById(id); }

  /* ---------- өгөгдлийг бэлтгэх ---------- */
  var DOM = D.dom.map(function(r){
    r.dl = days(r.exp); r.st = stat(r);
    var last = r.renewed || r.issued;
    r.y = !!(last && pd(last).getFullYear() === YEAR);
    r.k = (r.org + " " + r.grp + " " + r.no + " " + r.id + " " + r.scope + " " + r.rule + " " + r.loc + " " + CATS[r.cat].n).toLowerCase();
    return r;
  });
  var FOR = {};
  ["aoc","amo","ato"].forEach(function(k){
    FOR[k] = D.foreign[k].map(function(r){ r.dl = days(r.exp); r.st = stat(r); return r; });
  });
  var allFor = FOR.aoc.concat(FOR.amo, FOR.ato);
  function cnt(a, st){ return a.filter(function(r){ return r.st === st; }).length; }

  /* ---------- 1. гол тоо ---------- */
  var ok = cnt(DOM, "ok"), soon = cnt(DOM, "soon"), exp = cnt(DOM, "exp");
  var orgs = {}; DOM.forEach(function(r){ orgs[r.grp] = 1; });
  var y = DOM.filter(function(r){ return r.y; }).length;
  $("zvTotal").textContent = DOM.length;
  $("zvTotalN").innerHTML = "<b>" + Object.keys(orgs).length + "</b> байгууллага · <b>" + ORDER.length + "</b> ангилал";
  $("zvOk").textContent = ok;
  $("zvOkN").innerHTML = "Нийт гэрчилгээний <b>" + Math.round(ok / DOM.length * 100) + "%</b>";
  $("zvOkM").firstElementChild.style.setProperty("--p", (ok / DOM.length * 100).toFixed(1) + "%");
  $("zvSoon").textContent = soon;
  var hot = DOM.filter(function(r){ return r.st === "soon" && r.dl <= HOT; }).length;
  $("zvSoonN").innerHTML = WARN + " хоногийн дотор · <b>" + hot + "</b> нь " + HOT + " хоногт";
  $("zvExp").textContent = exp;
  var expL = DOM.filter(function(r){ return r.st === "exp"; }).map(function(r){ return esc(r.org); });
  $("zvExpN").innerHTML = exp ? expL.slice(0, 2).join(", ") + (exp > 2 ? " болон бусад" : "") : "Хугацаа хэтэрсэн гэрчилгээгүй";
  $("zvY").textContent = y;
  $("zvYL").textContent = YEAR + " онд олгосон, сунгасан";
  $("zvYN").innerHTML = "Нийт гэрчилгээний <b>" + Math.round(y / DOM.length * 100) + "%</b> нь энэ онд шинэчлэгдсэн";
  $("zvFor").textContent = allFor.length;
  $("zvForN").innerHTML = "<b>" + FOR.aoc.length + "</b> тээвэрлэгч · <b>" + FOR.amo.length + "</b> засвар · <b>" + FOR.ato.length + "</b> сургалт";

  /* ---------- 2. ангиллаар ---------- */
  var maxCat = 0, byCat = {};
  ORDER.forEach(function(k){ byCat[k] = DOM.filter(function(r){ return r.cat === k; }); maxCat = Math.max(maxCat, byCat[k].length); });
  $("zvCats").innerHTML = ORDER.map(function(k){
    var a = byCat[k], c = CATS[k], w = a.length / maxCat * 100;
    var TT = {ok:"хүчинтэй", soon:"сунгалт ойртсон", exp:"дууссан"};
    var seg = ["ok","soon","exp"].map(function(st){
      var n = cnt(a, st); return n ? '<i class="' + st + '" style="width:' + (n / a.length * 100).toFixed(2) + '%" title="' + n + " " + TT[st] + '"></i>' : "";
    }).join("");
    var parts = [cnt(a,"ok") + " хүчинтэй"];
    if (cnt(a,"soon")) parts.push(cnt(a,"soon") + " сунгалт ойртсон");
    if (cnt(a,"exp")) parts.push(cnt(a,"exp") + " дууссан");
    return '<button type="button" class="zv-crow" data-cat="' + k + '" style="--c:' + c.c + '" aria-label="' + esc(c.n) + ": " + a.length + " гэрчилгээ, " + parts.join(", ") + '. Бүртгэлийг шүүх">' +
      '<span class="ic">' + ico(c.i) + "</span>" +
      '<span class="nm">' + esc(c.n) + "<small>" + esc(c.s) + "</small></span>" +
      '<span class="n">' + a.length + "</span>" +
      '<span class="zv-sbar" style="width:' + w.toFixed(1) + '%" aria-hidden="true">' + seg + "</span></button>";
  }).join("");

  /* ---------- 3. хугацаа дуусах ---------- */
  var up = DOM.filter(function(r){ return r.st !== "ok"; }).sort(function(a, b){ return a.dl - b.dl; });
  var SHOW = 7;
  $("zvSoonHint").textContent = "ойрын " + WARN + " хоног · " + up.length + " гэрчилгээ";
  $("zvSoonList").innerHTML = up.map(function(r, i){
    var d = pd(r.exp), cls = r.st === "exp" ? "exp" : r.dl <= HOT ? "hot" : "soon";
    return "<li" + (i >= SHOW ? " hidden" : "") + '><span class="zv-date ' + cls + '"><b>' + d.getDate() + "</b><span>" +
      MON[d.getMonth()] + (d.getFullYear() !== YEAR ? "<br>" + d.getFullYear() : "") + "</span></span>" +
      '<span class="who"><b>' + esc(r.org) + "</b><span>" + catChip(r.cat) + "№ " + esc(r.no || r.id) + "</span></span>" + stChip(r) + "</li>";
  }).join("");
  function moreBtn(btn, list, total, show){
    if (total <= show) return;
    btn.hidden = false; btn.textContent = "Бүгдийг харах (" + total + ")";
    btn.addEventListener("click", function(){
      var open = btn.getAttribute("aria-expanded") === "true";
      Array.prototype.forEach.call(list.children, function(li, i){ li.hidden = open && i >= show; });
      btn.setAttribute("aria-expanded", String(!open));
      btn.textContent = open ? "Бүгдийг харах (" + total + ")" : "Хураах";
    });
  }
  moreBtn($("zvSoonMore"), $("zvSoonList"), up.length, SHOW);

  /* ---------- 4. агаарын хөлөг ---------- */
  var fl = DOM.filter(function(r){ return typeof r.fleet === "number"; }).sort(function(a, b){ return b.fleet - a.fleet || a.org.localeCompare(b.org); });
  var flMax = Math.max.apply(null, fl.map(function(r){ return r.fleet; })) || 1;
  var flSum = fl.reduce(function(s, r){ return s + r.fleet; }, 0);
  $("zvFleetHint").textContent = "бүртгэл " + fd(D.fleetAsof) + " · нийт " + flSum + " хөлөг";
  $("zvFleet").innerHTML = fl.map(function(r){
    return '<div class="brow"><div class="bn"><span>' + esc(r.org) + "</span></div>" +
      '<div class="bt"><span style="width:' + (r.fleet / flMax * 100).toFixed(1) + '%;' + (r.cat !== "aoc" ? "background:" + CATS[r.cat].c : "") + '"></span></div>' +
      '<div class="bv">' + r.fleet + '</div><div class="bd">' + catChip(r.cat) + "</div></div>";
  }).join("");

  /* ---------- 5. олон гэрчилгээтэй байгууллага ---------- */
  var g = {};
  DOM.forEach(function(r){ (g[r.grp] = g[r.grp] || []).push(r); });
  var multi = Object.keys(g).filter(function(k){ return g[k].length > 1; })
    .sort(function(a, b){ return g[b].length - g[a].length || a.localeCompare(b); });
  $("zvMultiHint").textContent = multi.length + " байгууллага";
  var MSHOW = 5;
  $("zvMulti").innerHTML = multi.map(function(k, i){
    var seen = {}, cats = [];
    g[k].forEach(function(r){ seen[r.cat] = (seen[r.cat] || 0) + 1; });
    ORDER.forEach(function(c){ if (seen[c]) cats.push(catChip(c).replace("</span>", "") + (seen[c] > 1 ? " ×" + seen[c] : "") + "</span>"); });
    return "<li" + (i >= MSHOW ? " hidden" : "") + '><div class="h">' + esc(k) + "<span>" + g[k].length + " гэрчилгээ</span></div><div class=\"cs\">" + cats.join("") + "</div></li>";
  }).join("");

  moreBtn($("zvMultiMore"), $("zvMulti"), multi.length, MSHOW);

  /* ---------- 6. бүртгэл ---------- */
  var F = {q:"", cat:"all", st:"all", sort:"cat"}, PAGE = 15, lim = PAGE;
  var chips = $("zvChips");
  chips.innerHTML = '<button type="button" data-cat="all" aria-pressed="true">Бүгд <b>' + DOM.length + "</b></button>" +
    ORDER.map(function(k){ return '<button type="button" data-cat="' + k + '" aria-pressed="false" style="--c:' + CATS[k].c + '"><i></i>' + esc(CATS[k].n) + " <b>" + byCat[k].length + "</b></button>"; }).join("");
  function setCat(k){
    F.cat = k; lim = PAGE;
    Array.prototype.forEach.call(chips.children, function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === k)); });
    render();
  }
  chips.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) setCat(b.getAttribute("data-cat")); });
  $("zvCats").addEventListener("click", function(e){
    var b = e.target.closest(".zv-crow"); if (!b) return;
    setCat(b.getAttribute("data-cat"));
    $("zvReg").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start"});
  });
  var seg = $("zvSeg");
  seg.addEventListener("click", function(e){
    var b = e.target.closest("button"); if (!b) return;
    F.st = b.getAttribute("data-st"); lim = PAGE;
    Array.prototype.forEach.call(seg.children, function(x){ x.setAttribute("aria-pressed", String(x === b)); });
    render();
  });
  var qi = $("zvQ"), qt;
  qi.addEventListener("input", function(){ clearTimeout(qt); qt = setTimeout(function(){ F.q = qi.value.trim().toLowerCase(); lim = PAGE; render(); }, 120); });
  $("zvSort").addEventListener("change", function(e){ F.sort = e.target.value; lim = PAGE; render(); });
  var pg = $("zvPage");
  pg.addEventListener("click", function(){ lim += PAGE; render(); });

  function lifeBar(r){
    var start = pd(r.renewed || r.issued), end = pd(r.exp);
    if (!end) return "";
    var p;
    if (start && end > start) p = Math.max(0, Math.min(1, (end - t0) / (end - start)));
    else p = r.st === "exp" ? 0 : Math.min(1, r.dl / 1825);
    return '<span class="zv-life ' + r.st + '" aria-hidden="true"><i style="width:' + (p * 100).toFixed(1) + '%"></i></span>';
  }
  function detail(r){
    var it = [];
    it.push(["Гэрчилгээний төрөл", r.type]);
    it.push(["Үйл ажиллагааны хүрээ", r.scope]);
    if (r.loc) it.push(["Байршил", r.loc]);
    if (typeof r.fleet === "number") it.push(["Бүртгэлтэй агаарын хөлөг", r.fleet + " (" + fd(D.fleetAsof) + ")"]);
    it.push(["Анх олгосон", fd(r.issued)]);
    if (r.renewed && r.renewed !== r.issued) it.push(["Сунгасан, шинэчилсэн", fd(r.renewed)]);
    it.push(["Хүчинтэй хугацаа", fd(r.exp) + (r.dl != null ? (r.dl >= 0 ? " · " + nf(r.dl) + " хоног үлдсэн" : " · " + nf(-r.dl) + " хоногийн өмнө дууссан") : "")]);
    if (r.note) it.push(["Тэмдэглэл", r.note]);
    var html = it.map(function(x){ return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("");
    if (r.src) html += '<div><dt>Эх сурвалж</dt><dd><a href="' + esc(r.src) + '" target="_blank" rel="noopener">mcaa.gov.mn — гэрчилгээний жагсаалт ↗</a></dd></div>';
    return '<dl class="zv-det">' + html + "</dl>";
  }
  var tb = $("zvBody");
  function render(){
    var a = DOM.filter(function(r){
      return (F.cat === "all" || r.cat === F.cat) && (F.st === "all" || r.st === F.st) && (!F.q || r.k.indexOf(F.q) >= 0);
    });
    a.sort(F.sort === "exp" ? function(x, y){ return (x.dl == null ? 1e9 : x.dl) - (y.dl == null ? 1e9 : y.dl); }
      : F.sort === "name" ? function(x, y){ return x.org.localeCompare(y.org); }
      : F.sort === "new" ? function(x, y){ return (y.renewed || y.issued || "").localeCompare(x.renewed || x.issued || ""); }
      : function(x, y){ return ORDER.indexOf(x.cat) - ORDER.indexOf(y.cat) || 0; });
    $("zvCount").innerHTML = "<b>" + a.length + "</b> / " + DOM.length + " гэрчилгээ";
    var rest = a.length - lim;
    pg.hidden = rest <= 0;
    if (rest > 0) pg.textContent = "Цааш харах · " + rest + " гэрчилгээ үлдсэн";
    if (!a.length){ tb.innerHTML = '<tr><td colspan="5" class="zv-empty">Хайлтад тохирох гэрчилгээ олдсонгүй.</td></tr>'; return; }
    tb.innerHTML = a.slice(0, lim).map(function(r){
      var idx = DOM.indexOf(r), last = r.renewed && r.renewed !== r.issued;
      return '<tr class="r" tabindex="0" data-i="' + idx + '" aria-expanded="false">' +
        '<td class="org"><b><span class="tw" aria-hidden="true">›</span>' + esc(r.org) + (r.ltd ? '<span class="zv-tag">хязгаарлагдмал</span>' : "") + (r.y ? '<span class="zv-tag">' + YEAR + (last ? " онд сунгасан" : " онд олгосон") + "</span>" : "") + "</b><span>" + esc(r.scope) + "</span></td>" +
        '<td class="crt">' + catChip(r.cat) + "<small>" + esc(r.rule) + (r.no ? " · № " + esc(r.no) : "") + "</small></td>" +
        '<td class="dt iss">' + (last ? fd(r.renewed) + "<small>анх " + fd(r.issued) + "</small>" : fd(r.issued)) + "</td>" +
        '<td class="dt exp">' + fd(r.exp) + lifeBar(r) + "</td>" +
        '<td class="st">' + stChip(r) + "</td></tr>";
    }).join("");
  }
  function toggle(tr){
    var nx = tr.nextElementSibling, open = tr.classList.contains("open");
    if (open){ if (nx && nx.classList.contains("det")) nx.remove(); }
    else {
      var d = document.createElement("tr"); d.className = "det";
      d.innerHTML = '<td colspan="5">' + detail(DOM[+tr.getAttribute("data-i")]) + "</td>";
      tr.after(d);
    }
    tr.classList.toggle("open", !open); tr.setAttribute("aria-expanded", String(!open));
  }
  tb.addEventListener("click", function(e){ if (e.target.closest("a")) return; var tr = e.target.closest("tr.r"); if (tr) toggle(tr); });
  tb.addEventListener("keydown", function(e){ if ((e.key === "Enter" || e.key === " ") && e.target.matches("tr.r")){ e.preventDefault(); toggle(e.target); } });
  render();

  /* ---------- 7. гадаадын гэрчилгээ ---------- */
  var FT = {
    aoc:{n:"Агаарын тээвэрлэгч", r:"ИНД-129"},
    amo:{n:"Техник үйлчилгээ", r:"ИНД-145"},
    ato:{n:"Сургалтын байгууллага", r:"ИНД-141 / 147"}
  };
  var tabs = $("zvTabs");
  tabs.innerHTML = ["aoc","amo","ato"].map(function(k, i){
    return '<button type="button" role="tab" id="zvT-' + k + '" data-k="' + k + '" aria-controls="zvFPanel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + FT[k].n + "<b>" + FOR[k].length + "</b></button>";
  }).join("");
  function fRender(k){
    /* хүчинтэй → сунгалт ойртсон → дууссан; бүлэг дотроо дуусах огноогоор */
    var RANK = {ok:0, soon:1, exp:2};
    var a = FOR[k].slice().sort(function(x, y){ return RANK[x.st] - RANK[y.st] || x.dl - y.dl; });
    $("zvFPanel").setAttribute("aria-labelledby", "zvT-" + k);
    var parts = ['<span class="zv-st ok">' + cnt(a, "ok") + " хүчинтэй</span>"];
    if (cnt(a, "soon")) parts.push('<span class="zv-st soon">' + cnt(a, "soon") + " сунгалт ойртсон</span>");
    if (cnt(a, "exp")) parts.push('<span class="zv-st exp">' + cnt(a, "exp") + " дууссан</span>");
    $("zvFSum").innerHTML = parts.join("") + "<span>" + FT[k].r + " · хүчинтэйгээс нь эхлэн, дууссан нь хамгийн доор</span>";
    $("zvFBody").innerHTML = a.map(function(r){
      var sub = k === "amo" ? r.loc : k === "ato" ? r.scope : "";
      return '<tr class="f"><td class="org"><b>' + esc(r.org) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</td>" +
        '<td class="crt"><small style="margin:0">' + esc(k === "ato" ? r.rule : "№ " + r.no) + "</small></td>" +
        '<td class="dt iss">' + fd(r.issued) + "</td>" +
        '<td class="dt exp">' + fd(r.exp) + lifeBar(r) + "</td>" +
        '<td class="st">' + stChip(r) + "</td></tr>";
    }).join("");
  }
  function selTab(b, focus){
    Array.prototype.forEach.call(tabs.children, function(x){ var on = x === b; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; });
    if (focus) b.focus();
    fRender(b.getAttribute("data-k"));
  }
  tabs.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) selTab(b); });
  tabs.addEventListener("keydown", function(e){
    var bs = Array.prototype.slice.call(tabs.children), i = bs.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft"){ e.preventDefault(); selTab(bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length], true); }
  });
  fRender("aoc");
})();
