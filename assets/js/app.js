{
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const I = (n) => "img/" + n + ".jpg";
  const ARR =
    '<svg class="arr" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const CHK =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';
  const HEART =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.1 3 4 6.9 4c2.2 0 3.6 1.2 5.1 3 1.5-1.8 2.9-3 5.1-3C21 4 23.1 8.1 21.6 11.7 19.5 16.4 12 21 12 21z"/></svg>';
  const FL = ["Parter", "1. piętro", "2. piętro", "3. piętro", "4. piętro", "5. piętro", "6. piętro"];
  const CDN = "https://cdn.zoyaspace.com/tenants/tn_sfer8qn6scg0ypmzywlzhyzq/";
  // Lokale: krótkie nazwy pól używane w widokach (źródło: data/units.js)
  const ALL = UNITS.map((u) => ({
    ...u,
    k: u.inv + ":" + u.no,
    r: u.rooms,
    a: u.area,
    f: u.floor,
    s: u.status,
    t: u.type,
    pk: !!u.finished,
    url: `https://www.budstol-invest.pl/inwestycje/${u.slug}/`,
    pdfUrl: u.pdf ? CDN + "property_unit_plan/" + u.pdf : "",
  }));
  const UA = ALL.filter((u) => !u.rent); // na sprzedaż
  const U = UA.filter((u) => u.inv == "adria-view");
  const ST = {
    a: ["Dostępny", "var(--ok)"],
    r: ["Zarezerwowany", "var(--res)"],
    s: ["Sprzedany", "var(--sold)"],
  };
  const pl = (n, a, b, c) =>
    n == 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c;
  const room = (n) => n + " " + pl(n, "pokój", "pokoje", "pokoi");
  const m2 = (a) => a.toFixed(2).replace(".", ",") + " m²";
  const zl = (v) => Math.round(v).toLocaleString("pl-PL").replace(/^(\d)(\d{3})$/, "$1 $2") + " zł";
  // {wolne} i {od} w investments.js liczone z listy lokali
  const freeIn = (id) => UA.filter((u) => u.inv == id && u.s == "a");
  const fromPrice = (id) => Math.min(...freeIn(id).filter((u) => u.price).map((u) => u.price));
  const tok = (t, id) => String(t).replace("{wolne}", freeIn(id).length).replace("{od}", zl(fromPrice(id)));
  INV.forEach((i) => i.facts.forEach((f) => ((f[0] = tok(f[0], i.id)), (f[1] = tok(f[1], i.id)))));
  const free = freeIn("adria-view").length;

  // ---------- inwestycje (treści z budstol-invest.pl) ----------
  const byId = Object.fromEntries(INV.map((i) => [i.id, i]));

  let fav = new Set();
  try {
    fav = new Set(JSON.parse(localStorage.getItem("bsFav") || "[]"));
  } catch (e) {}
  const saveFav = () => {
    try {
      localStorage.setItem("bsFav", JSON.stringify([...fav]));
    } catch (e) {}
    $("#favN").textContent = fav.size || "";
  };

  // ---------- typografia: bez wiszących „i”, „w”, „z” i bez rozbitych liczb ----------
  // W wersji produkcyjnej ten sam filtr należy nałożyć na treści z CMS.
  const NB = "\u00a0";
  const typo = (t) =>
    t
      .replace(/(^|[\s\u00a0(„])([aiouwz]|na|do|od|po|ze|we|za|nr|ul\.|ok\.) +(?=\S)/gi, `$1$2${NB}`)
      .replace(/(^|[\s\u00a0(„])([aiouwz]|na|do|od|po|ze|we|za) +(?=\S)/gi, `$1$2${NB}`)
      .replace(/ · /g, `${NB}· `)
      .replace(/(\d) +(?=\d)/g, `$1${NB}`)
      .replace(/(\d\.?) +(?=(zł|m²|km|min|m|lat|lata|pokoi|pokoje|pokój|piętro|pięter|kw\.|mieszka|dom)(?![a-ząćęłńóśźż]{4}))/g, `$1${NB}`);
  const typoIn = (root) => {
    if (root.nodeType == 3) root = root.parentNode || root;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) {
      if (n.parentNode.closest("script,style,option,textarea")) continue;
      const v = typo(n.nodeValue);
      if (v != n.nodeValue) n.nodeValue = v;
    }
  };
  typoIn(document.body);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(typoIn))).observe(document.body, {
    childList: true,
    subtree: true,
  });

  // ---------- oznaczenia inwestycji: rodzaj (mieszkania, domy, lokale) oraz sprzedaż i wynajem ----------
  const dealTxt = (i) => [...i.deal].map((d, k) => (k ? DEAL[d].toLowerCase() : DEAL[d])).join(" i ");
  const kindTag = (i) => `<span class="kd">${KIND[i.kind][0]}</span>`;
  const PCI = {
    "adria-view": "adria-front",
    "symbio-park": "symbio-main",
    "osiedle-willowe": "willowe-3",
    "przyjaciol-2": "przyjaciol",
    "strzelecka-55": "strzelecka-2",
    "awangarda-v": "awangarda",
  };
  // mały kafelek inwestycji: filtr w wyszukiwarce (data-iv) i w zakładce Wynajem (data-ri)
  const miniTile = (i, attr, on, txt, off) =>
    `<button type="button" class="mt" ${attr}="${i.id}" aria-pressed="${on}"${off ? " disabled" : ""}><img src="${I(PCI[i.id] || i.card)}" alt="" loading="lazy"><i class="mk" aria-hidden="true">${CHK}</i><span><b>${shortInv(i.id)}</b><small>${txt}</small></span></button>`;
  const cntTxt = (n, k) => `${n} ${pl(n, ...KIND[k][1])}`;

  // ---------- mega menu ----------
  $("#mega").innerHTML =
    INV.map(
      (i) =>
        `<a href="#${i.id}"><div class="ph"><img src="${I(i.card)}" alt="" loading="lazy"></div><b>${i.n}</b><small>${KIND[i.kind][0]}<br>${dealTxt(i)}</small></a>`,
    ).join("") + `<a class="all" href="#inwestycje"><span>Wszystkie inwestycje i realizacje</span>${ARR}</a>`;

  const navRent = () =>
    ($("#megaR").innerHTML = Object.entries(RENT_PAGES)
      .map(([k, p]) => `<a href="#wynajem/${p[0]}"><div class="ph"><img src="${I(p[1])}" alt="" loading="lazy"></div><b>${RENT_TYPES[k]}</b><small>${cntTxt(RENTALS.filter((r) => r.t == k).length, k)} do wynajęcia</small></a>`)
      .join(""));

  // ---------- widoki ----------
  const card = (i, big) =>
    `<a class="ic${big ? " big" : ""}" href="#${i.id}"><div class="ph"><img src="${I(i.card)}" alt="${i.n}" loading="lazy">${kindTag(i)}</div><div class="row"><h3>${i.n}</h3><span class="pst"><i class="dot" style="background:${i.sc}"></i>${i.st}</span></div><p>${i.short}</p><span class="mut" style="font-size:14px">${i.loc}</span></a>`;
  const ctaBlock = (t) =>
    `<section style="padding-top:0"><div class="wrap"><div class="ctab"><div><h2>${t || "Znajdźmy razem Twoje miejsce"}</h2><p style="margin-top:10px;font-size:17px">Zadzwoń: 52 516 10 10. Jesteśmy od poniedziałku do piątku, 8:00–16:00.</p></div><a class="btn dk" href="#kontakt">Umów spotkanie ${ARR}</a></div></div></section>`;

  // ---------- mapa inwestycji ----------
  const PL = PLACES.map((p) => {
    const g = MAP.geo,
      v = p.inv && byId[p.inv];
    return {
      ...p,
      id: p.inv || p.id,
      on: !!v,
      st: v ? v.st : "Zrealizowana",
      img: v ? v.img : p.img,
      x: ((p.lon - g.lon0) / (g.lon1 - g.lon0)) * 100,
      y: ((g.lat1 - p.lat) / (g.lat1 - g.lat0)) * 100,
    };
  });
  const gm = { f: "all", id: PL[0].id };
  const gmShown = () => PL.filter((p) => gm.f == "all" || p.on == (gm.f == "on"));
  function vMap() {
    const on = PL.filter((p) => p.on),
      off = PL.filter((p) => !p.on),
      txt = MAP.names
        .map(
          ([n, la, lo]) =>
            `<text x="${(((lo - MAP.geo.lon0) / (MAP.geo.lon1 - MAP.geo.lon0)) * MAP.w).toFixed(1)}" y="${(((MAP.geo.lat1 - la) / (MAP.geo.lat1 - MAP.geo.lat0)) * MAP.h).toFixed(1)}">${n}</text>`,
        )
        .join(""),
      grp = (t, L, c) =>
        `<div class="gm-g ${c}"><h3>${t}<span>${L.length}</span></h3><ul>${L.map((p) => `<li><button data-pin="${p.id}">${p.n}</button></li>`).join("")}</ul></div>`;
    return `<section class="gm" id="mapa"><div class="wrap"><div class="sh"><div><h2>Nasze miejsca na mapie</h2><p class="lead" style="margin-top:14px">Zobacz, gdzie teraz budujemy i sprzedajemy, a które inwestycje mają już swoich mieszkańców.</p></div>
  <div class="gm-f" role="group" aria-label="Filtr mapy"><button data-mf="all" aria-pressed="true">Wszystkie</button><button data-mf="on" aria-pressed="false">Prowadzone</button><button data-mf="off" aria-pressed="false">Zrealizowane</button></div></div></div>
  <div class="gm-b"><div class="gm-l">${grp("Prowadzone", on, "pr")}${grp("Zrealizowane", off, "zr")}</div>
  <div class="gm-s"><div class="gm-scr" id="gmScr"><div class="gm-m" style="aspect-ratio:${MAP.w}/${MAP.h}"><svg viewBox="0 0 ${MAP.w} ${MAP.h}" aria-hidden="true"><path class="c" d="${MAP.city}"/><path class="f" d="${MAP.forest}"/><path class="f" d="${MAP.park}"/><path class="r3" d="${MAP.street}"/><path class="r2" d="${MAP.road}"/><path class="r1" d="${MAP.main}"/><path class="w" d="${MAP.water}"/><path class="wl" d="${MAP.brda}"/><g class="t">${txt}</g><g class="tw"><text transform="translate(1040 262) rotate(-83)">Wisła</text><text transform="translate(322 118) rotate(72)">Brda</text></g></svg>${[...off, ...on].map((p) => `<button class="gm-p ${p.on ? "pr" : "zr"}${p.side ? " lf" : ""}" data-pin="${p.id}" style="left:${p.x.toFixed(2)}%;top:${p.y.toFixed(2)}%" aria-label="${p.n}, ${p.ad}, ${p.on ? "prowadzona" : "zrealizowana"}"><i></i><b>${p.n}</b></button>`).join("")}</div></div>
  <div class="gm-c" id="gmC" aria-live="polite"></div><a class="gm-o" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></div></div></section>`;
  }
  function gmDraw(center) {
    const L = gmShown();
    if (!L.some((p) => p.id == gm.id)) gm.id = L[0].id;
    const p = PL.find((x) => x.id == gm.id);
    $$("[data-mf]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mf == gm.f));
    $$(".gm-l [data-pin],.gm-p").forEach((b) => {
      b.classList.toggle("sel", b.dataset.pin == gm.id);
      b.setAttribute("aria-pressed", b.dataset.pin == gm.id);
    });
    $$(".gm-p").forEach((b) => b.classList.toggle("hid", !L.some((x) => x.id == b.dataset.pin)));
    $$(".gm-g").forEach((g) => g.classList.toggle("dim", gm.f != "all" && !g.classList.contains(gm.f == "on" ? "pr" : "zr")));
    $("#gmC").innerHTML =
      `<div class="ph"><img src="${I(p.img)}" alt="${p.n}"></div><div class="tx"><small class="${p.on ? "on" : ""}">${p.st}</small><h3>${p.n}</h3><p>${p.ad}</p><div class="ft">${p.on ? `<a href="#${p.id}" aria-label="Szczegóły: ${p.n}">Szczegóły</a>` : "<span></span>"}<div><button data-mn="-1" aria-label="Poprzednia inwestycja na mapie"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button data-mn="1" aria-label="Następna inwestycja na mapie"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div></div>`;
    const s = $("#gmScr");
    if (s.scrollWidth > s.clientWidth + 4)
      s.scrollTo({ left: (p.x / 100) * s.scrollWidth - s.clientWidth / 2, behavior: center && !rm.matches ? "smooth" : "auto" });
  }
  function gmClick(t) {
    const pin = t.closest("[data-pin]"),
      f = t.closest("[data-mf]"),
      n = t.closest("[data-mn]");
    if (!pin && !f && !n) return false;
    if (pin) {
      gm.id = pin.dataset.pin;
      if (!gmShown().some((p) => p.id == gm.id)) gm.f = "all";
    }
    if (f) gm.f = f.dataset.mf;
    if (n) {
      const L = gmShown(),
        k = L.findIndex((p) => p.id == gm.id);
      gm.id = L[(k + +n.dataset.mn + L.length) % L.length].id;
    }
    gmDraw(true);
    if (n) $(`[data-mn="${n.dataset.mn}"]`).focus({ preventScroll: true });
    return true;
  }
  // ---------- mała wyszukiwarka pod zdjęciem ----------
  const MA = [["Dowolny", null, null], ["do 40 m²", null, 40], ["40–60 m²", 40, 60], ["60–80 m²", 60, 80], ["ponad 80 m²", 80, null]];
  const MS = { inv: "", r: 0, a: 0 };
  const miniList = () =>
    UA.filter(
      (u) =>
        u.s == "a" &&
        (u.t == "m" || u.t == "d") &&
        (!MS.inv || u.inv == MS.inv) &&
        (!MS.r || u.r == MS.r) &&
        (MA[MS.a][1] == null || u.a >= MA[MS.a][1]) &&
        (MA[MS.a][2] == null || u.a <= MA[MS.a][2]),
    );
  const miniBtn = () => {
    const n = miniList().length;
    return n ? `Pokaż ${n} ${pl(n, "ofertę", "oferty", "ofert")}` : "Brak takich ofert";
  };
  function vMini() {
    const L = INV.filter((i) => UA.some((u) => u.inv == i.id && u.s == "a" && (u.t == "m" || u.t == "d")));
    const fld = (id, lab, opts, v) =>
      `<label class="mf"><span>${lab}</span><select id="${id}">${opts.map(([k, n]) => `<option value="${k}"${k == v ? " selected" : ""}>${n}</option>`).join("")}</select></label>`;
    return `<form class="mini" id="mini" aria-label="Znajdź mieszkanie lub dom"><div class="wrap">${fld("msInv", "Gdzie", [["", "Wszystkie inwestycje"], ...L.map((i) => [i.id, shortInv(i.id)])], MS.inv)}${fld("msR", "Pokoje", [[0, "Dowolnie"], ...[1, 2, 3, 4, 5].map((n) => [n, room(n)])], MS.r)}${fld("msA", "Metraż", MA.map((x, k) => [k, x[0]]), MS.a)}<button class="btn pri" type="submit" id="msGo"${miniList().length ? "" : " disabled"}>${miniBtn()}</button></div></form>`;
  }
  function vHome() {
    return `<div class="hero full" id="hero">${HS.map((s, k) => `<div class="sl${k ? "" : " on"}"><img src="${I(s[0])}" alt="${s[1]}" ${k ? 'loading="lazy"' : ""} style="object-position:${s[4]}"></div>`).join("")}
  <div class="hc" id="hc"><p class="hk" id="hk"></p><h1 id="hh"></h1><p class="hs" id="hsub"></p><div class="hbtn"><a class="btn pri lg" href="#mieszkania" data-typ="m">Wybierz mieszkanie</a><a class="btn lt lg" id="hlink" href="#inwestycje">Poznaj inwestycję</a></div></div>
  <div class="hctl"><button data-a="hp" aria-label="Poprzednie zdjęcie"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="bars">${HS.map((s, k) => `<i class="${k ? "" : "on"}"></i>`).join("")}</div><button data-a="hn" aria-label="Następne zdjęcie"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>
 </div>
 ${vMini()}
 <section id="inw" class="soft"><div class="wrap"><div class="sh"><div><h2>Nasze inwestycje</h2><p class="lead" style="margin-top:14px">Nad Brdą, pod lasem w Niemczu, w Fordonie i na Górzyskowie. Wybierz okolicę dla siebie.</p></div>
  <div class="tabs" id="invTabs" role="group" aria-label="Filtr inwestycji"><button aria-pressed="true" data-f="all">Wszystkie</button><button aria-pressed="false" data-f="new">W budowie</button><button aria-pressed="false" data-f="ready">Gotowe do zamieszkania</button><button aria-pressed="false" data-f="biz">Lokale biurowo-usługowe</button></div></div>
  </div><div class="car" id="invCar" tabindex="0" aria-label="Lista inwestycji, przewijana w poziomie"></div>
  <div class="wrap"><div class="carctl"><div class="prog" aria-hidden="true"><i id="carProg"></i></div><div class="arrows"><button data-a="cp" aria-label="Przewiń w lewo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button data-a="cn" aria-label="Przewiń w prawo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div><a class="link" href="#inwestycje">Wszystkie inwestycje ${ARR}</a></div></div></section>
 <section><div class="wrap"><h2 style="text-align:center;margin-bottom:clamp(32px,5vw,56px)">Czego szukasz?</h2><div class="tiles">${[
   ["#mieszkania", "strzelecka", "Mieszkanie", "W Śródmieściu, Fordonie i na Górzyskowie", "m"],
   ["#mieszkania", "willowe-3", "Dom", "Osiedle Willowe w Niemczu i Awangarda V", "d"],
   ["#symbio-park", "symbio-dusk", "Lokal biurowo-usługowy", "Gabinet, biuro albo usługi w Symbio Park"],
   ["#wynajem", "svc-rent", "Wynajem", "Mieszkania i lokale bezpośrednio od nas"],
 ]
   .map(
     (t) =>
       `<a class="tile" href="${t[0]}"${t[4] ? ` data-typ="${t[4]}"` : ""}><img src="${I(t[1])}" alt="" loading="lazy"><div><h3>${t[2]}</h3><p>${t[3]}</p><span class="go">${ARR}</span></div></a>`,
   )
   .join("")}</div></div></section>
 <section class="soft"><div class="wrap"><div class="sh"><div><h2>Gotowe do zamieszkania</h2><p class="lead" style="margin-top:14px">Te budynki już stoją. Możesz przyjechać, obejrzeć mieszkanie i wprowadzić się bez czekania na koniec budowy.</p></div><a class="link" href="#mieszkania">Zobacz całą ofertę ${ARR}</a></div>
  <div class="ready">${READY.map((r) => {
    const u = findU(r[0]);
    return `<button class="rc" data-unit="${u.k}"><div class="ph"><img src="${I(u.photo || r[1])}" alt="" loading="lazy"><span class="tag"><i class="dot" style="background:var(--ok)"></i>${u.pk ? "Pod klucz" : "Dostępny"}</span></div><div class="rb"><small>${shortInv(u.inv)}</small><b>${uName(u)}</b><span>${rooms(u)} · ${m2(u.a)} · ${flr(u).toLowerCase()}</span><strong>${uPrice(u)}</strong></div></button>`;
  }).join("")}</div></div></div></section>
${vMap()}
${vReviews()}
 <section class="why2"><div class="wrap"><h2 style="margin-bottom:clamp(28px,4vw,44px)">Spokojnie od umowy po klucze</h2></div><div class="wrap"><div class="wg"><div class="wc"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4"/></svg><h3>Rachunek powierniczy</h3><p>Twoje pieniądze trafiają na mieszkaniowy rachunek powierniczy. Są wypłacane dopiero po zakończeniu kolejnych etapów budowy.</p></div><div class="wc"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6"/></svg><h3>Odbiór z inżynierem</h3><p>Zanim podpiszesz protokół, obchodzimy mieszkanie razem z Tobą i sprawdzamy, czy wszystko jest tak, jak powinno.</p></div><div class="wc"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M15 7a3 3 0 1 1-3 3l-7 7 2 2 2-2 2 2 2-2-2-2 1-1a3 3 0 0 0 1-7"/></svg><h3>Wykończenie pod klucz</h3><p>Wybierasz pakiet, a my zajmujemy się resztą. Wprowadzasz się do gotowego wnętrza.</p></div><div class="wc"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M17 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM21 20v-2a4 4 0 0 0-3-3.9M16 4.1a4 4 0 0 1 0 7.8"/></svg><h3>Ponad 1000 klientów</h3><p>Tyle osób zaufało nam przez te lata. Część z nich opowiada o tym w opiniach w Google.</p></div></div></div></section>
 <section class="band stats"><div class="wrap"><div class="nums">${[
   ["2006", "rok, w którym zaczęliśmy"],
   ["1000+", "klientów, którzy nam zaufali"],
   [String(PL.filter((p) => !p.on).length), "zrealizowanych inwestycji w Bydgoszczy i okolicy"],
   ["31", "domów oddanych w Niemczu"],
 ]
   .map((n) => `<div><b>${n[0]}</b><span>${n[1]}</span></div>`)
   .join("")}</div></div></section>
 <section id="finanse"><div class="wrap fin"><div><h2>Sprawdź swoją ratę</h2><p class="lead" style="margin-top:18px">Wybierz konkretne mieszkanie albo wpisz własną kwotę. Zobaczysz orientacyjną ratę i to, ile z niej to odsetki.</p></div>
  <form class="calc" id="calc" aria-label="Kalkulator raty" style="box-shadow:0 0 0 1px var(--line)"><div style="display:flex;flex-direction:column;gap:18px">${pickHtml("c", "Wpiszę własną kwotę")}<div class="row"><label for="cPrice">Cena, zł</label><input id="cPrice" type="number" value="450000" step="1" min="50000"></div><div class="row"><label for="cOwn">Wkład własny <output id="oOwn">20%</output></label><input id="cOwn" type="range" min="10" max="60" value="20"></div><div class="row"><label for="cRate">Oprocentowanie <output id="oRate">6,9%</output></label><input id="cRate" type="range" min="2" max="10" step="0.1" value="6.9"></div><div class="row"><label for="cYears">Okres <output id="oYears">25 lat</output></label><input id="cYears" type="range" min="5" max="35" value="25"></div></div>
  <div class="out" aria-live="polite"><span style="color:#b9b9b9;font-size:14px">Miesięczna rata (równa)</span><span class="big" id="rRata">0 zł</span><dl><dt>Kwota kredytu</dt><dd id="rLoan"></dd><dt>Wkład własny</dt><dd id="rOwn"></dd><dt>Suma odsetek</dt><dd id="rInt"></dd><dt>Łączny koszt</dt><dd id="rTot"></dd></dl><div class="bar" aria-hidden="true"><i id="bCap" style="background:#f2f2f2"></i><i id="bInt" style="background:var(--or)"></i></div><div style="display:flex;justify-content:space-between;font-size:13px;color:#b9b9b9"><span>kapitał</span><span>odsetki</span></div></div>
  <small>To orientacyjne wyliczenie, a nie oferta banku. Nie uwzględnia prowizji, ubezpieczeń ani zmian stóp procentowych.</small></form></div></section>
 <section class="soft"><div class="wrap consult"><div class="ph"><img src="${I("willowe-2")}" alt="" loading="lazy"></div><div><h2>Porozmawiajmy o Twoim nowym domu</h2><p class="lead" style="margin:16px 0 28px">Zostaw numer. Doradca oddzwoni, wysłucha, czego szukasz, i zaproponuje konkretne lokale. Wolisz zadzwonić? <a href="tel:+48525161010" style="font-weight:600;text-decoration:none">52 516 10 10</a>, pon.–pt. 8:00–16:00.</p>
  <form class="cf" id="hf" novalidate style="background:#fff"><div><label for="hName">Imię</label><input id="hName" autocomplete="given-name"></div><div><label for="hPhone">Telefon</label><input id="hPhone" type="tel" autocomplete="tel"></div><div class="full"><label for="hTopic">Interesuje mnie</label><select id="hTopic">${INV.map((i) => `<option>${i.n}</option>`).join("")}<option>Wykończenie pod klucz</option><option>Wynajem nieruchomości</option></select></div><label class="chk full"><input type="checkbox" id="hRodo"> Zgadzam się na kontakt w sprawie oferty.</label><button class="btn pri full" type="submit">Umów rozmowę ${ARR}</button><div class="ok" id="hfOk" role="status"></div></form></div></div></section>`;
  }

  function m3d(big) {
    return `<a class="m3d${big ? " big" : ""}" href="${M3D}" target="_blank" rel="noopener"><div class="m3i"><img src="${I("adria-3d")}" alt="Interaktywna makieta Adria View" loading="lazy"></div><div class="m3t"><span class="m3b">Nowość · interaktywna makieta</span><h2>Adria View<br>w 3D</h2><p>Obejrzyj budynek z każdej strony, wejdź na wybrane piętro i sprawdź mieszkania o różnych porach dnia.</p><span class="btn pri">Otwórz makietę 3D ${ARR}</span></div></a>`;
  }
  function vInvList() {
    return `<section><div class="wrap"><h1 style="font-size:clamp(48px,7vw,100px);letter-spacing:-.045em;line-height:.95">Inwestycje</h1><p class="lead" style="margin:20px 0 48px">Sześć adresów w Bydgoszczy i Niemczu. Część właśnie powstaje, do innych możesz wprowadzić się od razu.</p><div class="ig">${INV.map((i, k) => card(i, k < 2)).join("")}</div><div style="margin-top:48px">${m3d(false)}</div></div></section>${ctaBlock()}`;
  }

  function vInv(i) {
    const n = i.gal.length,
      sp = i.gal.map((x, k) => (k == 0 ? [4, 2] : [2, 1]));
    if (n == 2) sp[1] = [2, 2];
    else if (n > 3) {
      const r = (n - 3) % 3;
      if (r == 1) sp[n - 1] = [6, 2];
      if (r == 2) {
        sp[n - 1] = [3, 2];
        sp[n - 2] = [3, 2];
      }
    }
    const g = i.gal
      .map(
        (x, k) =>
          `<button style="--c:${sp[k][0]};--r:${sp[k][1]}" data-a="lb" data-i="${k}" aria-label="Powiększ: ${x[1]}"><img src="${I(x[0])}" alt="${x[1]}" loading="lazy"></button>`,
      )
      .join("");
    const others = INV.filter((x) => x.id != i.id).slice(0, 3);
    return `<div class="ih"><img src="${I(i.img)}" alt="${i.n}"><div class="wrap in"><div class="crumbs"><a href="#start">Start</a><span>/</span><a href="#inwestycje">Inwestycje</a><span>/</span><span>${i.n}</span></div><div><h1>${i.n}</h1><div class="sub"><span class="st"><i class="dot" style="background:${i.sc}"></i>${i.st}</span><span>${i.loc}</span></div><div class="cta">${i.units ? `<button class="btn pri" data-go="lokale">Wybierz mieszkanie ${ARR}</button>` : `<button class="btn pri" data-go="wyszukiwarka">Zobacz dostępne lokale ${ARR}</button>`}${i.id == "adria-view" ? `<a class="btn lt" href="${M3D}" target="_blank" rel="noopener">Makieta 3D</a>` : ""}<button class="btn lt" data-go="galeria">Galeria</button></div></div></div></div>
 <nav class="subnav" aria-label="Sekcje inwestycji"><div class="wrap">${[
   ["opis", "O inwestycji"],
   ...(i.id == "adria-view" ? [["makieta", "Makieta 3D"]] : []),
   ["galeria", "Galeria"],
   ...(i.units
     ? [
         ["lokale", "Wybierz piętro"],
         ["wyszukiwarka", "Lista lokali"],
       ]
     : UA.some((u) => u.inv == i.id)
       ? [["wyszukiwarka", "Dostępne lokale"]]
       : []),
   ["lokalizacja", "Lokalizacja"],
   ["kontakt-inw", "Kontakt"],
 ]
   .map((s) => `<button data-go="${s[0]}">${s[1]}</button>`)
   .join("")}</div></nav>
 <div class="wrap"><div class="facts">${i.facts.map((f) => `<div><b>${f[0]}</b><span>${f[1]}</span></div>`).join("")}</div></div>
 ${i.id == "adria-view" ? `<section id="makieta" style="padding-bottom:0"><div class="wrap">${m3d(true)}</div></section>` : ""}
 <section id="opis"><div class="wrap about"><div class="txt"><h2>${i.title}</h2>${i.desc.map((d) => `<p>${d}</p>`).join("")}<div class="feat">${i.feat.map((f) => `<div>${CHK}${f}</div>`).join("")}</div></div><div class="ph"><img src="${I(i.gal[1] ? i.gal[1][0] : i.card)}" alt="" loading="lazy"></div></div></section>
 <section id="galeria" style="padding-top:0"><div class="wrap"><div class="sh"><h2>Galeria</h2><span class="mut">${i.gal.length} ${pl(i.gal.length, "zdjęcie", "zdjęcia", "zdjęć")}</span></div><div class="gal">${g}</div></div></section>
 ${i.units ? vFloors() + vSearch(true, "adria-view") : UA.some((u) => u.inv == i.id) ? `<div class="soft">${vSearch(true, i.id)}</div>` : ""}

 <section id="lokalizacja" class="${UA.some((u) => u.inv == i.id) ? "" : "soft"}"><div class="wrap"><div class="sh"><h2>Lokalizacja</h2><span class="mut">${i.loc}</span></div><div class="loc" style="${UA.some((u) => u.inv == i.id) ? "background:var(--soft)" : ""}"><div class="ph"><img src="${I(i.nearImg)}" alt="" loading="lazy" style="position:absolute;inset:0"></div><div class="lst"><h3 style="margin-bottom:8px">W pobliżu</h3>${i.near.map((n) => `<div><span>${n[0]}</span><b>${n[1]}</b></div>`).join("")}</div></div></div></section>
 <section id="kontakt-inw" style="padding-top:0"><div class="wrap"><div class="ctab"><div><h2>Chcesz zobaczyć ${i.n}?</h2><p style="margin-top:10px;font-size:17px">Umów się z doradcą. Pokaże rzuty, omówi ceny i odpowie na pytania. Telefon: 52 516 10 10</p></div><a class="btn dk" href="#kontakt">Umów spotkanie ${ARR}</a></div></div></section>
 <section class="soft"><div class="wrap"><div class="sh"><h2>Zobacz też inne miejsca</h2><a class="link" href="#inwestycje">Wszystkie inwestycje ${ARR}</a></div><div class="more3">${others.map((o) => `<a href="#${o.id}"><div class="ph"><img src="${I(o.card)}" alt="" loading="lazy"></div><h3>${o.n}</h3><span class="mut" style="font-size:15px">${o.st} · ${o.loc.split(",")[0]}</span></a>`).join("")}</div></div></section>`;
  }

  function vFloors() {
    return `<section id="lokale" class="band"><div class="wrap"><div class="sh"><div><h2>Wybierz piętro</h2><p class="lead" style="margin-top:14px">Niżej bliżej ogródka, wyżej lepszy widok. Kliknij piętro, żeby zobaczyć mieszkania i ceny.</p></div><span class="mut"><i class="dot" style="background:#6fcf8e"></i> dostępny &nbsp; <i class="dot" style="background:#f2b84b"></i> zarezerwowany &nbsp; <i class="dot" style="background:#8a8a8a"></i> sprzedany</span></div>
 <div class="fp"><div class="stackf" id="floors">${[6, 5, 4, 3, 2, 1, 0]
   .map((f) => {
     const L = U.filter((u) => u.f == f),
       fr = L.filter((u) => u.s == "a").length;
     return `<button aria-pressed="false" data-f="${f}" style="margin-right:${Math.max(0, f - 1) * 7}%"><b>${FL[f]}</b><span class="bar2"><i style="width:${(fr / L.length) * 100}%"></i></span><small>${fr} z ${L.length} wolnych</small></button>`;
   })
   .join("")}</div>
 <div><h3 id="flTitle" style="margin-bottom:14px"></h3><div class="ulist" id="flList"></div></div></div></div></section>`;
  }

  const findU = (id) => ALL.find((x) => x.k == id) || U.find((x) => x.no == id);
  const rooms = (u) => (u.r ? room(u.r) : "–");
  const flr = (u) => (u.f == 0 ? "Parter" : u.f + ". piętro");
  const uName = (u) =>
    u.t == "l" || u.t == "ap" || u.t == "m"
      ? { l: "Lokal ", ap: "Apartament ", m: "Mieszkanie " }[u.t] + u.no
      : / - /.test(u.no)
        ? u.no.replace(" - ", ", lokal ")
        : /^Dom /.test(u.no)
          ? u.no
          : "Dom " + u.no;
  const uImg = (u) => u.plan || u.photo || byId[u.inv].card;
  const uPrice = (u) => (u.price ? zl(u.price) : "");
  const uM2 = (u) => (u.price ? zl(u.price / u.a) + "/m²" : "");
  const outdoor = (u) =>
    [
      ["ogródek", u.garden],
      ["taras", u.terrace],
      ["balkon", u.balcony],
    ].filter((x) => x[1]);
  const shortInv = (id) => byId[id].n.replace(" – Pod Skarpą", "");
  function vSearch(embedded, inv) {
    return `<section id="wyszukiwarka" ${embedded ? "" : 'style="padding-top:clamp(24px,3vw,40px)"'}><div class="wrap">${embedded ? `<div class="sh"><div><h2>${inv == "adria-view" ? "Wszystkie mieszkania" : "Dostępne lokale"}</h2>${ '<p class="lead" style="margin-top:14px">Ceny, metraże i rzuty w jednym miejscu. Kliknij lokal, żeby zobaczyć szczegóły.</p>'}</div></div>` : `<h1 style="font-size:clamp(44px,6vw,88px);letter-spacing:-.045em;line-height:.95">Znajdź mieszkanie</h1><p class="lead" style="margin:18px 0 44px">Cała nasza oferta z cenami. Kliknij inwestycję albo ustaw filtry, a pokażemy pasujące lokale.</p>`}
 ${embedded ? "" : `<div class="mts" id="fInv" role="group" aria-label="Inwestycja">${INV.map((i) => miniTile(i, "data-iv", S.inv.has(i.id), cntTxt(UA.filter((u) => u.inv == i.id && u.s == "a").length, i.kind), !UA.some((u) => u.inv == i.id && u.s == "a"))).join("")}</div>`}
 <div class="srch"><button type="button" class="btn ghost fltb" data-a="flt" aria-expanded="false" aria-controls="flt">Filtry</button><form class="flt" id="flt" aria-label="Filtry">
 ${
   embedded
     ? ""
     : `<div><span class="lbl" id="lTyp">Rodzaj</span><div class="pills wide" id="fTyp" role="group" aria-labelledby="lTyp">${Object.entries(
   TYP,
 )
   .map(([k, v]) => `<button type="button" aria-pressed="${S.typ.has(k)}" data-ty="${k}">${v}</button>`)
   .join("")}</div></div>`
 }
 <div><span class="lbl" id="lRooms">Liczba pokoi</span><div class="pills" id="fRooms" role="group" aria-labelledby="lRooms">${[1, 2, 3, 4, 5].map((r) => `<button type="button" aria-pressed="${S.rooms.has(r)}" data-r="${r}">${r}</button>`).join("")}</div></div>
 <div><label class="lbl" for="fBud">Cena do</label><select id="fBud"><option value="">Bez limitu</option>${[400, 500, 600, 700, 800, 900, 1000, 1200].map((b) => `<option value="${b * 1000}" ${S.bud == b * 1000 ? "selected" : ""}>${zl(b * 1000)}</option>`).join("")}</select></div>
 <div><span class="lbl">Powierzchnia, m²</span><div class="rng"><input id="fMin" type="number" inputmode="decimal" placeholder="od" aria-label="Powierzchnia od" value="${S.min ?? ""}"><input id="fMax" type="number" inputmode="decimal" placeholder="do" aria-label="Powierzchnia do" value="${S.max ?? ""}"></div></div>
 <div><label class="lbl" for="fFloor">Piętro</label><select id="fFloor"><option value="">Wszystkie</option>${FL.map((t, k) => `<option value="${k}" ${S.floor === String(k) ? "selected" : ""}>${t}</option>`).join("")}</select></div>
 <label class="chk"><input type="checkbox" id="fFree" ${S.free ? "checked" : ""}> Ukryj zarezerwowane</label><label class="chk"><input type="checkbox" id="fPk" ${S.pk ? "checked" : ""}> Wykończone pod klucz</label><button class="btn ghost" type="button" data-a="reset">Wyczyść filtry</button></form>
 <div><div class="rh"><div><b id="rCount">0</b> <span class="mut" id="rLbl">lokali spełnia kryteria</span></div><div class="sorter"><div class="vt" role="group" aria-label="Widok"><button data-view="grid" aria-pressed="${S.view == "grid"}">Karty</button><button data-view="list" aria-pressed="${S.view == "list"}">Lista</button></div><label for="fSort" class="sr">Sortuj</label><select id="fSort"><option value="no">Inwestycja i numer</option><option value="pAsc">Cena od najniższej</option><option value="pDesc">Cena od najwyższej</option><option value="aAsc">Metraż od najmniejszego</option><option value="aDesc">Metraż od największego</option><option value="fl">Piętro od parteru</option></select></div></div>
 <div id="res" data-emb="${embedded ? 1 : 0}"></div><div style="text-align:center;margin-top:24px"><button class="btn ghost" data-a="more" id="moreBtn">Pokaż więcej</button></div></div></div></div></section>`;
  }
  const S = {
    inv: new Set(),
    typ: new Set(),
    rooms: new Set(),
    min: null,
    max: null,
    floor: "",
    free: true,
    pk: false,
    bud: null,
    view: "grid",
    sort: "no",
    shown: 12,
    lock: null,
  };
  function filt() {
    let L = UA.filter(
      (u) =>
        (S.lock ? u.inv == S.lock : !S.inv.size || S.inv.has(u.inv)) &&
        (!S.typ.size || S.typ.has(u.t)) &&
        (!S.rooms.size || S.rooms.has(u.r)) &&
        (S.min == null || u.a >= S.min) &&
        (S.max == null || u.a <= S.max) &&
        (S.floor === "" || u.f == S.floor) &&
        (!S.free || u.s == "a") &&
        (!S.pk || u.pk) &&
        (!S.bud || (u.price && u.price <= S.bud)),
    );
    const so = {
      no: (a, b) =>
        ORD.indexOf(a.inv) - ORD.indexOf(b.inv) || a.no.localeCompare(b.no, "pl", { numeric: true }),
      pAsc: (a, b) => (a.price || 1e12) - (b.price || 1e12),
      pDesc: (a, b) => (b.price || 0) - (a.price || 0),
      aAsc: (a, b) => a.a - b.a,
      aDesc: (a, b) => b.a - a.a,
      fl: (a, b) => a.f - b.f || a.a - b.a,
    }[S.sort];
    return L.sort(so);
  }
  const heartBtn = (u) =>
    `<button class="hrt" aria-label="Zapisz ${uName(u)}" aria-pressed="${fav.has(u.k)}" data-fav="${u.k}">${HEART}</button>`;
  const stDot = (u) => `<span class="st"><i class="dot" style="background:${ST[u.s][1]}"></i>${ST[u.s][0]}</span>`;
  const uCard = (u, emb) =>
    `<article class="uc" tabindex="0" role="link" data-unit="${u.k}" aria-label="${uName(u)}, ${shortInv(u.inv)}"><div class="up${u.plan ? "" : " pic"}"><img src="${I(uImg(u))}" alt="${u.plan ? "Rzut 3D, " + uName(u) : ""}" loading="lazy">${heartBtn(u)}</div><div class="ub"><div class="ut"><h3>${uName(u)}</h3>${stDot(u)}</div><p>${[emb ? null : shortInv(u.inv), u.r ? room(u.r) : null, m2(u.a), flr(u).toLowerCase()].filter(Boolean).join(" · ")}</p><p class="ux">${[u.pk ? "pod klucz" : null, ...outdoor(u).map((o) => `${o[0]} ${m2(o[1])}`)].filter(Boolean).join(" · ") || "&nbsp;"}</p><div class="upr"><b>${uPrice(u) || "Cena u doradcy"}</b><span>${uM2(u)}</span></div></div></article>`;
  const uRow = (u, emb) =>
    `<tr class="cl" tabindex="0" data-unit="${u.k}"><td><b>${u.no}</b>${u.pk ? ' <span class="pkb">pod klucz</span>' : ""}<span class="mut ty">${emb ? TYP[u.t] : shortInv(u.inv)}</span></td><td>${rooms(u)}</td><td>${m2(u.a)}</td><td>${flr(u)}</td><td><b class="tp">${uPrice(u) || "–"}</b><span class="mut ty">${uM2(u)}</span></td><td>${stDot(u)}</td><td style="text-align:right">${heartBtn(u)}</td></tr>`;
  function renderRes() {
    const t = $("#res");
    if (!t) return;
    const emb = t.dataset.emb == "1";
    const L = filt(),
      V = L.slice(0, S.shown);
    $("#rCount").textContent = L.length;
    $("#rLbl").textContent = pl(L.length, "lokal", "lokale", "lokali") + " dla Ciebie";
    $$("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view == S.view));
    t.innerHTML = !L.length
      ? `<div class="empty"><b>Nic nie pasuje do tych filtrów.</b><br>Podnieś cenę lub metraż albo zostaw numer, a doradca da znać, gdy coś się zwolni.<br><a class="btn dk" href="#kontakt" style="margin-top:18px">Zostaw numer</a></div>`
      : S.view == "grid"
        ? `<div class="ug">${V.map((u) => uCard(u, emb)).join("")}</div>`
        : `<table class="stack"><thead><tr><th>Lokal</th><th>Pokoje</th><th>Metraż</th><th>Piętro</th><th>Cena</th><th>Status</th><th><span class="sr">Zapisz</span></th></tr></thead><tbody>${V.map((u) => uRow(u, emb)).join("")}</tbody></table>`;
    const mb = $("#moreBtn");
    mb.style.display = L.length > S.shown ? "" : "none";
    mb.textContent = `Pokaż kolejne (${L.length - V.length})`;
  }

  const cell = (v) =>
    v === 1
      ? `<span class="ck" aria-label="tak">${CHK}</span>`
      : v === 0
        ? '<span class="no" aria-label="nie">–</span>'
        : v;
  const sameRow = (r) => r.slice(1).every((x) => x === r[1]);
  function vServices() {
    return `<div class="ih"><img src="${I("svc-finish")}" alt="Wykończone wnętrze" style="object-position:50% 60%"><div class="wrap in"><div class="crumbs"><a href="#start">Start</a><span>/</span><span>Pod klucz</span></div><div><h1 style="max-width:12ch">Wykończenie pod klucz</h1><div class="sub"><span>Ty wybierasz styl, my prowadzimy prace. Odbierasz klucze i od razu się wprowadzasz.</span></div><div class="cta"><button class="btn pri" data-go="pakiety">Porównaj pakiety ${ARR}</button><button class="btn lt" data-go="kalk">Policz koszt</button></div></div></div></div>
 <nav class="subnav" aria-label="Sekcje"><div class="wrap">${[
   ["korzysci", "Korzyści"],
   ["pakiety", "Pakiety"],
   ["kalk", "Kalkulator"],
   ["spec", "Specyfikacja"],
   ["inspiracje", "Inspiracje"],
   ["proces", "Jak to działa"],
   ["wynajem", "Wynajem i aranżacja"],
   ["zapytanie", "Wycena"],
 ]
   .map((s) => `<button data-go="${s[0]}">${s[1]}</button>`)
   .join("")}</div></nav>
 <section id="korzysci"><div class="wrap ben">${[
   [
     "Twój czas zostaje dla Ciebie",
     "Nie szukasz ekipy, nie jeździsz po sklepach i nie pilnujesz prac. Robimy to za Ciebie.",
     "M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
   ],
   [
     "Sprawdzeni fachowcy",
     "Zakupy materiałów i prace nadzorują ludzie, z którymi pracujemy na co dzień.",
     "M4 20v-2a6 6 0 0 1 12 0v2M10 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17 11l2 2 4-4",
   ],
   [
     "Ustalony termin",
     "Datę zakończenia ustalamy wspólnie, zanim zaczniemy. Wiesz, kiedy możesz planować przeprowadzkę.",
     "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4M9 15l2 2 4-4",
   ],
 ]
   .map(
     (b) =>
       `<div><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${b[2]}"/></svg><h3>${b[0]}</h3><p>${b[1]}</p></div>`,
   )
   .join("")}</div></section>
 <section id="pakiety" class="soft"><div class="wrap"><div class="sh"><div><h2>Trzy pakiety, jeden efekt: gotowe mieszkanie</h2><p class="lead" style="margin-top:14px">Standard to gotowy projekt i szybka decyzja. Komfort dodaje lepsze materiały i wybór kolorów. W Premium dobierasz każdy element z projektantem.</p></div></div>
  <div class="pks">${PK.map((p) => `<article class="pk${p.id == "kom" ? " hl" : ""}"><div class="ph"><img src="${I(p.img)}" alt="Wnętrze w pakiecie ${p.n}" loading="lazy"></div><div class="pb"><div class="pt"><h3>${p.n}</h3><p class="pr"><b>${p.rate.toLocaleString("pl-PL")}</b> zł/m² brutto</p></div><p class="mut">${p.who}</p><ul>${p.inc.map((x) => `<li>${CHK}<span>${x}</span></li>`).join("")}</ul><small class="mut">${p.note}</small><div class="pa"><button class="btn pri" data-pk="${p.id}">Policz dla mojego mieszkania</button><button class="btn ghost" data-go="spec">Pełna specyfikacja</button></div></div></article>`).join("")}</div>
  <p class="sample">Nazwy pakietów, stawki i zakres są przykładowe, do uzupełnienia danymi z działu wykończeń.</p></div></section>
 <section id="kalk"><div class="wrap kal"><div><h2>Policz wykończenie swojego mieszkania</h2><p class="lead" style="margin-top:16px">Wybierz inwestycję i lokal, a potem pakiet. Od razu zobaczysz koszt wykończenia, cenę razem z mieszkaniem i wpływ na ratę kredytu.</p></div>
  <form class="kbox" id="kform" aria-label="Kalkulator wykończenia"><div class="kin">${pickHtml("k", "Mieszkanie spoza listy")}<div><label for="kArea">Metraż, m²</label><input id="kArea" type="number" min="15" max="250" step="0.01" value="55"></div>
  <fieldset><legend>Pakiet</legend><div class="seg">${PK.map((p) => `<label><input type="radio" name="kPk" id="kPk-${p.id}" value="${p.id}" ${p.id == "std" ? "checked" : ""}><span>${p.n}</span></label>`).join("")}</div></fieldset><small class="mut" id="kNote"></small></div>
  <div class="kout" aria-live="polite"><span id="kWho"></span><b id="kCost"></b><dl id="kRows"></dl><p id="kDiff"></p><div class="kbtn"><button type="button" class="btn pri" data-go="zapytanie">Wyślij wycenę do doradcy</button><button type="button" class="btn lt" id="kShow" data-unit="">Zobacz lokal</button></div><small>Rata przy 6,9% i 25 latach. Stawki pakietów są przykładowe.</small></div></form></div></section>
 <section id="spec" class="soft"><div class="wrap"><div class="sh"><h2>Co dokładnie jest w pakiecie</h2><label class="chk" style="font-weight:500"><input type="checkbox" id="diffOnly"> Pokaż tylko różnice</label></div>
  <div class="scroll"><table class="spt" id="spt"><thead><tr><th></th>${PK.map((p) => `<th>${p.n}<span>${p.rate.toLocaleString("pl-PL")} zł/m²</span></th>`).join("")}</tr></thead>${SPEC.map((g) => `<tbody class="${g[1].every(sameRow) ? "nodiff" : ""}"><tr class="gh"><th colspan="${PK.length + 1}">${g[0]}</th></tr>${g[1].map((r) => `<tr class="${sameRow(r) ? "same" : "diff"}"><td>${r[0]}</td>${r.slice(1).map((x) => `<td>${cell(x)}</td>`).join("")}</tr>`).join("")}</tbody>`).join("")}</table></div>
  <p class="sample">Specyfikacja przykładowa. Aktualna lista materiałów w każdym pakiecie jest dostępna w dziale wykończeń.</p></div></section>
 <section id="inspiracje"><div class="wrap"><div class="sh"><h2>Inspiracje</h2><span class="mut">Zobacz, jak może wyglądać Twoje mieszkanie</span></div><div class="gal">${PKGAL.map((x, k) => `<button style="--c:${[4, 2, 3, 3][k]};--r:${[2, 2, 1, 1][k]}" data-a="lb" data-i="${k}" aria-label="Powiększ: ${x[1]}"><img src="${I(x[0])}" alt="${x[1]}" loading="lazy"></button>`).join("")}</div></div></section>
 <section id="proces" class="band"><div class="wrap"><h2 style="margin-bottom:56px">Od wyboru pakietu do kluczy</h2><div class="tl">${[
   ["Wybór pakietu", "Decydujesz przy podpisaniu umowy albo później, w trakcie budowy."],
   ["Spotkanie z projektantem", "Dobieracie układ, materiały i kolory do rzutu Twojego mieszkania."],
   ["Realizacja", "Zamawiamy materiały i prowadzimy ekipy. Ty nie musisz być na budowie."],
   ["Odbiór", "Sprawdzasz wnętrze razem z naszym inżynierem."],
   ["Klucze", "Zostaje tylko wnieść meble i się rozgościć."],
 ]
   .map((t) => `<div><b style="font-size:22px">${t[0]}</b><p>${t[1]}</p></div>`)
   .join("")}</div></div></section>
 <section id="wynajem"><div class="wrap svl">${[
   [
     "svc-rent",
     "Wynajem i zarządzanie",
     "Kupujesz mieszkanie jako inwestycję, a my zajmujemy się najemcą i rozliczeniami.",
     [
       "Wybór i weryfikacja najemcy",
       "Umowa najmu i protokół zdawczo-odbiorczy",
       "Rozliczenia mediów i bieżąca obsługa",
     ],
   ],
   [
     "design",
     "Aranżacja wnętrz",
     "Wstępny układ przygotujemy dla Ciebie w programie do aranżacji. Jeśli chcesz pełny projekt z materiałami i meblami, polecimy sprawdzonych architektów (usługa płatna).",
     [
       "Wstępna aranżacja w programie",
       "Architekci poleceni przez Budstol Invest",
       "Możliwość realizacji w pakiecie pod klucz",
     ],
   ],
 ]
   .map(
     (v) =>
       `<div class="svr"><div class="ph"><img src="${I(v[0])}" alt="" loading="lazy" style="object-position:${v[0] == "design" ? "80%" : "50%"} 50%"></div><div><h2>${v[1]}</h2><p class="lead" style="margin-top:16px">${v[2]}</p><ul>${v[3].map((x) => `<li>${x}</li>`).join("")}</ul><button class="btn pri" data-go="zapytanie" style="margin-top:28px">Zapytaj o usługę ${ARR}</button></div></div>`,
   )
   .join("")}</div></section>
 <section id="zapytanie" class="soft"><div class="wrap consult"><div><h2>Poproś o wycenę</h2><p class="lead" style="margin-top:16px">Doradca sprawdzi szczegóły i oddzwoni z dokładną wyceną. Możesz też zadzwonić: 52 516 10 10.</p></div>
  <form class="cf" id="pf" novalidate style="background:#fff"><p class="full psum" id="pSum"></p><div><label for="pName">Imię</label><input id="pName" autocomplete="given-name"></div><div><label for="pPhone">Telefon</label><input id="pPhone" type="tel" autocomplete="tel"></div><div><label for="pPk">Pakiet</label><select id="pPk">${PK.map((p) => `<option>${p.n}</option>`).join("")}<option>Jeszcze nie wiem</option></select></div><div><label for="pUnit">Lokal</label><input id="pUnit" placeholder="Np. Adria View, M.02"></div><label class="chk full"><input type="checkbox" id="pRodo"> Zgadzam się na kontakt w sprawie oferty.</label><button class="btn pri full" type="submit">Poproś o wycenę ${ARR}</button><div class="ok" id="pfOk" role="status" style="background:var(--soft)"></div></form></div></section>`;
  }
  // Wybór: inwestycja -> lokal. Używany w kalkulatorze wykończenia (k) i kalkulatorze raty (c).
  const PICK = {
    k: { inv: "adria-view", unit: "adria-view:M.02", ok: (u) => canFinish(u) },
    c: { inv: "", unit: "", ok: (u) => u.price && u.s != "s" },
  };
  const uOpt = (u, sel, price) =>
    `<option value="${u.k}" ${u.k == sel ? "selected" : ""}>${[uName(u), u.r ? room(u.r) : null, m2(u.a), price ? uPrice(u) : flr(u).toLowerCase()].filter(Boolean).join(" · ")}</option>`;
  function pickHtml(p, none) {
    const st = PICK[p];
    const L = INV.filter((i) => UA.some((u) => u.inv == i.id && st.ok(u)));
    return `<div class="upick"><div><label for="${p}Inv">Inwestycja</label><select id="${p}Inv" data-pick="${p}">${L.map((i) => `<option value="${i.id}" ${st.inv == i.id ? "selected" : ""}>${i.n} (${UA.filter((u) => u.inv == i.id && st.ok(u)).length})</option>`).join("")}<option value="" ${st.inv ? "" : "selected"}>${none}</option></select></div><div id="${p}UnitBox"></div></div>`;
  }
  function pickUnits(p) {
    const st = PICK[p],
      box = $(`#${p}UnitBox`);
    if (!box) return;
    if (!st.inv) {
      box.innerHTML = "";
      return;
    }
    const L = UA.filter((u) => u.inv == st.inv && st.ok(u)).sort((a, b) => a.no.localeCompare(b.no, "pl", { numeric: true }));
    const grp = (n, x) => (x.length ? `<optgroup label="${n}">${x.map((u) => uOpt(u, st.unit, p == "c")).join("")}</optgroup>` : "");
    box.innerHTML = `<label for="${p}Unit">Lokal w ${shortInv(st.inv)}</label><select id="${p}Unit"><option value="">Wybierz z listy</option>${grp(
      "Dostępne",
      L.filter((u) => u.s == "a"),
    )}${grp(
      "Zarezerwowane",
      L.filter((u) => u.s == "r"),
    )}</select>`;
  }
  const pickSet = (p, k) => {
    const u = k && findU(k);
    PICK[p].unit = u ? u.k : "";
    if (u) PICK[p].inv = u.inv;
  };
  const rataOf = (K) => (K * (6.9 / 1200)) / (1 - Math.pow(1 + 6.9 / 1200, -300));
  function kcalc() {
    if (!$("#kform")) return;
    const u = PICK.k.unit && findU(PICK.k.unit);
    if (u) $("#kArea").value = u.a;
    const a = +String($("#kArea").value).replace(",", ".") || 0;
    const p =
      PK.find((x) => x.id == ($("#kform").querySelector("input[name=kPk]:checked") || {}).value) || PK[0];
    const C = a * p.rate;
    $("#kWho").textContent = u ? `${uName(u)}, ${shortInv(u.inv)}` : "Własny metraż";
    $("#kCost").textContent = zl(C);
    $("#kRows").innerHTML = [
      [`${m2(a)} × ${zl(p.rate)}`, `pakiet ${p.n}`],
      u && u.price ? ["Cena lokalu", zl(u.price)] : null,
      u && u.price ? ["Razem z lokalem", `<b>${zl(u.price + C)}</b>`] : null,
      ["Rata wyższa o", zl(rataOf(C)) + " / mies."],
    ]
      .filter(Boolean)
      .map((r) => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`)
      .join("");
    $("#kDiff").textContent = PK.filter((o) => o != p)
      .map((o) => `Pakiet ${o.n} kosztuje ${zl(Math.abs(o.rate - p.rate) * a)} ${o.rate > p.rate ? "więcej" : "mniej"}.`)
      .join(" ");
    const sh = $("#kShow");
    sh.style.display = u ? "" : "none";
    if (u) sh.dataset.unit = u.k;
    const done = PICK.k.inv ? UA.filter((x) => x.inv == PICK.k.inv && x.pk && x.s == "a") : [];
    $("#kNote").textContent = done.length
      ? `${done.map((x) => x.no).join(" i ")}: ${done.length > 1 ? "te lokale są już wykończone" : "ten lokal jest już wykończony"} pod klucz, więc nie ma ich na liście.`
      : "";
    if ($("#pUnit") && !$("#pUnit").dataset.own) $("#pUnit").value = u ? `${shortInv(u.inv)}, ${uName(u)}` : "";
    if ($("#pPk")) $("#pPk").value = p.n;
    if ($("#pSum")) $("#pSum").textContent = u ? `${uName(u)}, ${shortInv(u.inv)}: pakiet ${p.n}, ${zl(C)}` : "";
  }

  function vAbout() {
    return `<section style="padding-top:clamp(40px,6vw,72px)"><div class="wrap"><h1 style="font-size:clamp(44px,6.5vw,96px);letter-spacing:-.04em;line-height:1;max-width:18ch">Budujemy domy i mieszkania w Bydgoszczy</h1><p class="lead" style="margin:22px 0 48px">Jesteśmy stąd. Od 2006 roku stawiamy w Bydgoszczy i okolicach osiedla domów i budynki mieszkalne, w których mieszka już ponad 1000 naszych klientów.</p><div class="ph ph-wide"><img src="${I("strzelecka-2")}" alt="Strzelecka 55 z lotu ptaka" loading="lazy"></div></div></section>
 <section class="band"><div class="wrap"><div class="nums" style="margin-bottom:72px">${[
   ["2006", "rok, w którym zaczęliśmy"],
   ["1000+", "klientów, którzy nam zaufali"],
   [String(PL.filter((p) => !p.on).length), "zrealizowanych inwestycji w Bydgoszczy i okolicy"],
   ["31", "domów oddanych w Niemczu"],
 ]
   .map((n) => `<div><b>${n[0]}</b><span>${n[1]}</span></div>`)
   .join("")}</div><h2 style="margin-bottom:40px">Zrealizowaliśmy</h2><div class="done">${PL.filter((p) => !p.on)
   .map((p) => `<div><b>${p.n}</b><span>${p.ad}</span></div>`)
   .join("")}</div></div></section>
 <section><div class="wrap"><h2 style="margin-bottom:48px">Nasze wartości</h2><div class="vals light">${[
   ["Użyteczny design", "Projektujemy tak, żeby każdy metr był potrzebny, a światła było pod dostatkiem."],
   ["Bezpieczeństwo transakcji", "Wpłaty chroni mieszkaniowy rachunek powierniczy, a harmonogram znasz od początku."],
   ["Maksymalna elastyczność", "Na etapie budowy możesz zmienić układ ścian, a nawet połączyć lokale."],
   ["Minimum formalności", "Prowadzimy Cię przez papiery od rezerwacji do aktu notarialnego."],
   ["Patrzymy w przyszłość", "Wybieramy rozwiązania, które obniżają późniejsze koszty utrzymania."],
   ["Trwałość na lata", "Budowy pilnuje nasz własny nadzór, a pracują na niej sprawdzeni podwykonawcy."],
 ]
   .map((v) => `<div><h3>${v[0]}</h3><p>${v[1]}</p></div>`)
   .join("")}</div></div></section>
 <section class="soft"><div class="wrap"><div class="sh"><h2>Zrealizowane i w sprzedaży</h2><a class="link" href="#inwestycje">Wszystkie inwestycje ${ARR}</a></div><div class="ig">${INV.slice(
   3,
 )
   .map((i) => card(i))
   .join("")}</div></div></section>${ctaBlock()}`;
  }

  function vContact() {
    return `<section style="padding-top:clamp(40px,6vw,72px)"><div class="wrap ct"><div><h1 style="font-size:clamp(42px,5vw,72px);letter-spacing:-.04em;line-height:1">Porozmawiajmy</h1><p class="lead" style="margin-top:20px">Zadzwoń, przyjedź na Sielankę albo zostaw numer, a oddzwonimy. Biuro jest otwarte od poniedziałku do piątku, 8:00–16:00.</p>
 <div class="cinfo"><p><span>Dział sprzedaży</span><a href="tel:+48525161010">+48 52 516 10 10</a></p><p><span>Recepcja</span><a href="tel:+48523850290">+48 52 385 02 90</a></p><p><span>Biuro</span><strong>ul. Sielanka 6, 85-073 Bydgoszcz</strong></p></div>
 <div class="ph" style="aspect-ratio:16/10;border-radius:var(--r);margin-top:36px"><img src="${I("willowe-3")}" alt="" loading="lazy"></div></div>
 <form class="cf" id="cf" novalidate style="align-self:start"><div><label for="cName">Imię</label><input id="cName" autocomplete="given-name"></div><div><label for="cPhone">Telefon</label><input id="cPhone" type="tel" autocomplete="tel"></div>
 <div class="full"><label for="cTopic">Temat</label><select id="cTopic">${INV.map((i) => `<option>${i.n}</option>`).join("")}<option>Dwupak inwestycyjny</option><option>Wykończenie pod klucz</option><option>Wynajem nieruchomości</option></select></div>
 <div class="full"><label for="cMsg">Wiadomość</label><textarea id="cMsg" placeholder="Np. szukam 3 pokoi z tarasem na wyższym piętrze"></textarea></div>
 <label class="chk full"><input type="checkbox" id="cRodo"> Zgadzam się na kontakt w sprawie oferty.</label><button class="btn pri full" type="submit">Wyślij zapytanie ${ARR}</button><div class="ok" id="cfOk" role="status"></div></form></div></section>`;
  }

  // ---------- stan wyszukiwarki ----------
  function pickFloor(f) {
    if (!$("#floors")) return;
    $$("#floors button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.f == f));
    const L = U.filter((u) => u.f == f);
    $("#flTitle").textContent = `${FL[f]} · ${L.filter((u) => u.s == "a").length} z ${L.length} wolnych`;
    $("#flList").innerHTML = L.map(
      (u) =>
        `<button class="urow" data-unit="${u.k}"><i class="dot" style="background:${u.s == "a" ? "#6fcf8e" : u.s == "r" ? "#f2b84b" : "#8a8a8a"}"></i><span><b>${u.no}</b> · ${room(u.r)}<small>${m2(u.a)} · ${u.s == "a" ? uPrice(u) : ST[u.s][0].toLowerCase()}</small></span><span class="go">Zobacz</span></button>`,
    ).join("");
  }

  // ---------- kalkulator ----------
  function calc() {
    if (!$("#calc")) return;
    const cu = PICK.c.unit && findU(PICK.c.unit);
    if (cu) $("#cPrice").value = Math.round(cu.total || cu.price);
    const P = +$("#cPrice").value || 0,
      own = +$("#cOwn").value,
      r = +$("#cRate").value,
      y = +$("#cYears").value;
    $("#oOwn").textContent = own + "%";
    $("#oRate").textContent = r.toFixed(1).replace(".", ",") + "%";
    $("#oYears").textContent = y + " " + pl(y, "rok", "lata", "lat");
    const K = P * (1 - own / 100),
      i = r / 1200,
      n = y * 12,
      R = i ? (K * i) / (1 - Math.pow(1 + i, -n)) : K / n,
      T = R * n;
    $("#rRata").textContent = zl(R);
    $("#rLoan").textContent = zl(K);
    $("#rOwn").textContent = zl(P - K);
    $("#rInt").textContent = zl(T - K);
    $("#rTot").textContent = zl(T + P - K);
    const c = T ? (K / T) * 100 : 100;
    $("#bCap").style.width = c + "%";
    $("#bInt").style.width = 100 - c + "%";
  }

  // ---------- hero slider ----------
  let hs = 0,
    ht = null;
  let hTimer = null;
  function heroText(k) {
    const [, name, place, id, , slogan] = HS[k];
    $("#hk").textContent = name;
    $("#hh").textContent = slogan;
    $("#hsub").textContent = place;
    $("#hlink").href = "#" + id;
  }
  function heroGo(k) {
    const h = $("#hero");
    if (!h) return;
    hs = (k + HS.length) % HS.length;
    h.querySelectorAll(".sl").forEach((s, j) => s.classList.toggle("on", j == hs));
    h.querySelectorAll(".bars i").forEach((s, j) => s.classList.toggle("on", j == hs));
    const c = $("#hc");
    clearTimeout(hTimer);
    if (!$("#hh").textContent || rm.matches) return heroText(hs);
    c.classList.add("out"); // stary tekst znika, nowy wchodzi razem ze zdjęciem
    hTimer = setTimeout(() => {
      if (!$("#hh")) return;
      heroText(hs);
      c.classList.remove("out");
    }, 350);
  }
  const rm = matchMedia("(prefers-reduced-motion: reduce)");
  function heroAuto() {
    clearInterval(ht);
    if (!rm.matches && $("#hero")) ht = setInterval(() => document.hidden || scrollY > innerHeight || heroGo(hs + 1), 6500);
  }
  rm.addEventListener?.("change", heroAuto);

  // ---------- router ----------

  // ======================================================================
  // v2: OPINIE KLIENTÓW (dane: assets/js/data/reviews.js)
  // ======================================================================
  const MONTHS = ["styczeń","luty","marzec","kwiecień","maj","czerwiec","lipiec","sierpień","wrzesień","październik","listopad","grudzień"];
  const monthLabel = (ym) => { const [y, m] = ym.split("-"); return MONTHS[+m - 1] + " " + y; };
  const STARS = `<span class="stars" aria-label="Ocena 5 na 5">${'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6.2 6.6.7-4.9 4.5 1.4 6.6L12 17.2l-6 3.3 1.4-6.6-4.9-4.5 6.6-.7z"/></svg>'.repeat(5)}</span>`;
  function vReviews() {
    const cards = REVIEWS.map((r, k) => `<figure class="rv${k == 0 ? " hl" : ""}">${STARS}
      <blockquote>„${r.text}”</blockquote>
      <figcaption><span class="av" aria-hidden="true">${r.name[0]}</span><span><b>${r.name}</b><small>${r.place ? r.place + " · " : ""}${monthLabel(r.date)}</small></span></figcaption></figure>`).join("");
    return `<section class="revs" id="opinie"><div class="wrap"><div class="sh"><div><h2>Mówią nasi klienci</h2><p class="lead" style="margin-top:14px">Fragmenty opinii z naszego profilu w ${REVIEWS_SOURCE.name}.</p></div>
      <div class="carctl" style="margin:0"><div class="arrows"><button data-a="rp" aria-label="Poprzednie opinie"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button data-a="rn" aria-label="Następne opinie"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div></div></div>
      <div class="car revcar" id="revCar" tabindex="0" aria-label="Opinie klientów, przewijane w poziomie">${cards}</div>
      <div class="wrap"><a class="link" href="${REVIEWS_SOURCE.url}" target="_blank" rel="noopener" style="margin-top:28px">Wszystkie opinie w Google ${ARR}</a></div></section>`;
  }

  // ======================================================================
  // v2: WYNAJEM (dane: assets/js/data/rentals.js)
  // ======================================================================
  // stan zakładki: rodzaj (m – mieszkania, l – lokale), liczba pokoi, przedział metrażu, garaż w kalkulatorze
  const RS = { typ: "m", inv: "", rooms: 0, size: 0, gar: false };
  const RENTALS = ALL.filter((u) => u.s == "a" && (u.rent || u.rentM2))
    .sort((x, y) => (y.rent ? 1 : 0) - (x.rent ? 1 : 0) || x.a - y.a)
    .map((u) => ({
      ...u,
      rid: (u.inv + "-" + u.no).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      info: RENT_INFO[u.k] || {},
      title: RENT_INFO[u.k]?.title || (u.rent ? ((u.r || 1) == 1 ? "Wykończona kawalerka" : `Mieszkanie ${u.r}-pokojowe`) : `Lokal ${Math.round(u.a)} m²`),
      img: u.photo || byId[u.inv].card || byId[u.inv].img,
    }));
  navRent();
  const net = (v) => v / 1.23;
  const rentPrice = (u) => (u.rent ? zl(u.rent) : zl(net(u.rentM2)) + "/m²");
  const rentMeta = (u) => [u.no, m2(u.a), flr(u).toLowerCase()].join(" · ");
  const netM = (u) => Math.round((net(u.rentM2) * u.a) / 10) * 10; // czynsz netto za lokal, do 10 zł
  function vRent() {
    const cnt = (t) => RENTALS.filter((r) => r.t == t).length,
      pg = RENT_PAGES[RS.typ];
    return `<section id="ogloszenia" class="rtop"><div class="wrap"><h1>${pg[2]}</h1><p class="lead">${pg[3]}</p>
      <div class="seg2" role="group" aria-label="Rodzaj najmu">${Object.entries(RENT_TYPES).map(([k, v]) => `<button data-rt="${k}" aria-pressed="false">${v} <small>${cnt(k)}</small></button>`).join("")}</div>
      <div class="mts" id="rInv" role="group" aria-label="Inwestycja"></div><div id="rbox" aria-live="polite"></div></div></section>
    <section class="soft"><div class="wrap"><h2 style="margin-bottom:clamp(28px,4vw,44px)">Od oglądania do kluczy</h2><ol class="rsteps">${RENT_STEPS.map((w) => `<li><h3>${w[0]}</h3><p>${w[1]}</p></li>`).join("")}</ol><p class="rplus">Polubisz to miejsce? Po czasie najmu możesz je od nas kupić.</p></div></section>
    <section id="alert"><div class="wrap consult"><div class="ph"><img src="${I("przyjaciol")}" alt="Budynek Przyjaciół 2" loading="lazy"></div><div><h2>Nie ma tego, czego szukasz?</h2><p class="lead" style="margin:16px 0 28px">Zostaw kontakt. Odezwiemy się, gdy zwolni się mieszkanie, lokal albo miejsce w garażu.</p>
      <form class="cf" id="rf" novalidate><div><label for="rfName">Imię</label><input id="rfName" autocomplete="given-name"></div><div><label for="rfPhone">Telefon lub e-mail</label><input id="rfPhone" autocomplete="tel"></div><div class="full"><label for="rfTyp">Szukam</label><select id="rfTyp">${Object.entries(RENT_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}<option>Miejsce w garażu</option></select></div><label class="chk full"><input type="checkbox" id="rfRodo"> Zgadzam się na kontakt w sprawie ofert najmu.</label><button class="btn pri full" type="submit">Powiadom mnie</button><div class="ok" id="rfOk" role="status"></div></form></div></div></section>`;
  }
  // jedna linia wyboru z podkreśleniem zaznaczonej opcji
  const rLine = (q, key, opts) =>
    `<div class="rq" role="group" aria-label="${q}"><span>${q}</span><div>${opts.map(([v, n]) => `<button data-rq="${key}:${v}" aria-pressed="${RS[key] == v}">${n}</button>`).join("")}</div></div>`;
  // najkrótsze „dlaczego tutaj”: metraż, układ, piętro, najbliższy tramwaj lub przystanek
  function rentFacts(r) {
    const near = LOCAL[r.inv]?.near || [],
      tr = near.find((n) => /Tramwaj/.test(n[0]));
    return [
      [m2(r.a), "powierzchnia"],
      ...(r.t == "m" ? [r.info.layout || [r.r ? room(r.r) : "1 pokój", "układ"]] : []),
      [flr(r), byId[r.inv].lift ? "z windą" : "położenie"],
      ...(tr ? [[`${tr[1]} m`, "do tramwaju"]] : []),
    ];
  }
  const rentHref = (r) => `#wynajem/${r.rid}`;
  function rentCards(L) {
    if (L.length == 1) {
      const r = L[0],
        g = rentGal(r).slice(1, 4);
      return `<article class="rone"><a class="rm" href="${rentHref(r)}" aria-label="Zobacz mieszkanie: ${r.title}"><img src="${I(r.img)}" alt="${r.title}, ${shortInv(r.inv)}">${g.map((x) => `<img src="${I(x[0])}" alt="${x[1]}" loading="lazy">`).join("")}</a>
        <div class="tx"><small>${shortInv(r.inv)} · ${byId[r.inv].loc}</small><h2><a href="${rentHref(r)}">${r.title}</a></h2>${r.info.lead ? `<p>${r.info.lead}</p>` : ""}
        <dl class="rfx">${rentFacts(r).map((f) => `<div><dt>${f[1]}</dt><dd>${f[0]}</dd></div>`).join("")}</dl>
        <div class="dpr"><b>${rentPrice(r)}</b><span>miesięcznie + opłaty</span></div>
        <div class="cta"><a class="btn pri" href="${rentHref(r)}">Zobacz mieszkanie</a></div></div></article>`;
    }
    return `<div class="rgrid">${L.map(
      (r) => `<article class="rent"><a class="ph" href="${rentHref(r)}" tabindex="-1" aria-hidden="true"><img src="${I(r.img)}" alt="" loading="lazy"></a>
        <div class="rb2"><small>${shortInv(r.inv)}</small><h3>${r.title}</h3><p class="meta">${rentMeta(r)}</p>
        <div class="pr"><b>${rentPrice(r)}</b><small>miesięcznie + opłaty</small></div>
        <a class="btn dk" href="${rentHref(r)}">Zobacz mieszkanie</a></div></article>`,
    ).join("")}</div>`;
  }
  function renderRent() {
    const g = $("#rbox");
    if (!g) return;
    $$(".seg2 [data-rt]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.rt == RS.typ));
    $("#rfTyp").value = RS.typ;
    const typ = RENTALS.filter((r) => r.t == RS.typ);
    // kafelki inwestycji z najmem: bez wolnych lokali kafelek jest wyszarzony
    $("#rInv").innerHTML = INV.filter((i) => i.deal.includes("w"))
      .map((i) => [i, typ.filter((r) => r.inv == i.id).length])
      .sort((x, y) => !x[1] - !y[1]) // najpierw te z wolnymi lokalami
      .map(([i, n]) => miniTile(i, "data-ri", RS.inv == i.id, n ? cntTxt(n, RS.typ) : `Brak wolnych ${KIND[RS.typ][1][2]}`, !n))
      .join("");
    const all = typ.filter((r) => !RS.inv || r.inv == RS.inv);
    const tell = `<p class="rtell">${RS.typ == "m" ? "Kolejne mieszkania dodajemy, gdy tylko się zwolnią." : "Potrzebujesz innego metrażu?"} <button class="link" data-go="alert">${RS.typ == "m" ? "Powiadom mnie" : "Napisz do nas"}</button></p>`;
    if (RS.typ == "m") {
      // przy kilku mieszkaniach filtr tylko przeszkadza, więc pojawia się od RENT_FILTER_FROM ofert
      const rs = [...new Set(all.map((r) => r.r).filter(Boolean))].sort(),
        fil = all.length >= RENT_FILTER_FROM && rs.length > 1;
      if (!fil) RS.rooms = 0;
      const L = all.filter((r) => !RS.rooms || r.r == RS.rooms);
      g.innerHTML = (fil ? rLine("Ile pokoi potrzebujesz?", "rooms", [[0, "Dowolnie"], ...rs.map((n) => [n, room(n)])]) : "") + rentCards(L) + tell;
      return;
    }
    const z = RENT_SIZES[RS.size],
      L = all.filter((r) => r.a >= z[1] && r.a < z[2]),
      row = (r) =>
        `<li><a href="${rentHref(r)}"><b>${m2(r.a)}</b><span>${r.no} · ${flr(r).toLowerCase()}</span><em>ok. ${zl(netM(r))} <small>netto / mies.</small></em>${ARR}</a></li>`;
    g.innerHTML =
      rLine("Ile miejsca potrzebujesz?", "size", RENT_SIZES.map((x, k) => [k, x[0]])) +
      INV.map((v) => [v, L.filter((r) => r.inv == v.id)])
        .filter((x) => x[1].length)
        .map(([v, R]) => `<div class="rbiz"><a class="rbld" href="#${v.id}"><img src="${I(v.card || v.img)}" alt="${v.n}"><div><h3>${v.n}</h3><p>${v.loc}</p></div></a><ul class="rlist">${R.map(row).join("")}</ul></div>`)
        .join("") +
      (L.length ? "" : '<p class="empty">W tym metrażu nie mamy teraz wolnych lokali.</p>') +
      tell;
  }
  function rentCost(r) {
    const row = (n, v, c) => `<div${c ? ` class="${c}"` : ""}><dt>${n}</dt><dd>${v}</dd></div>`;
    if (!r.rent) {
      const n = netM(r),
        t = Math.round(n * 1.23);
      return `<dl class="rcost">${row(`Czynsz netto, ${rentPrice(r)}`, zl(n))}${row("VAT 23%", zl(t - n))}${row("Razem miesięcznie", zl(t), "sum")}</dl><p class="rnote">Kwoty orientacyjne. O opłaty eksploatacyjne i media zapytaj opiekuna najmu.</p>`;
    }
    const t = r.rent + RENT_COST.fees + (RS.gar ? RENT_COST.garage : 0);
    return `<dl class="rcost">${row("Czynsz", zl(r.rent))}${row("Opłaty administracyjne*", zl(RENT_COST.fees))}<div><dt><label class="chk"><input type="checkbox" id="rGar" data-id="${r.k}"${RS.gar ? " checked" : ""}> Miejsce w garażu*</label></dt><dd>${RS.gar ? "" : "+ "}${zl(RENT_COST.garage)}</dd></div>${row("Razem miesięcznie", zl(t), "sum")}</dl><p class="rnote">Media rozliczane według zużycia. Kaucję ustalamy indywidualnie.${RENT_COST.sample ? " *Kwota przykładowa, do uzupełnienia." : ""}</p>`;
  }
  function openRent(id) {
    const r = RENTALS.find((x) => x.k == id);
    if (!r) return;
    closeDrw();
    byLink = true;
    location.hash = rentHref(r);
  }
  // zdjęcia oferty: własne z RENT_INFO, a gdy ich nie ma, zdjęcie lokalu i galeria inwestycji
  const rentGal = (r) => {
    const v = byId[r.inv];
    return r.info.gal || [...(r.photo ? [[r.photo, r.title]] : []), ...v.gal];
  };
  function rentMap(id) {
    const l = LOCAL[id];
    if (!l) return "";
    return `<svg class="rmap" viewBox="0 0 ${l.w} ${l.h}" role="img" aria-label="Plan okolicy ${shortInv(id)}"><path class="g" d="${l.green}"/><path class="s" d="${l.street}"/><path class="d" d="${l.road}"/><path class="b" d="${l.build}"/><path class="t" d="${l.tram}"/><path class="h" d="${l.home}"/>${l.near.map((n, k) => (n[3] < l.h - 20 ? `<g transform="translate(${n[2]} ${n[3]})"><circle r="17"/><text dy="6">${k + 1}</text></g>` : "")).join("")}</svg>`;
  }
  function vRentPage(r) {
    const v = byId[r.inv],
      f = r.info,
      G = rentGal(r),
      n = G.length >= 5 ? 5 : G.length >= 3 ? 3 : G.length,
      l = LOCAL[r.inv],
      flat = r.t == "m",
      ul = (L) => `<ul class="rul">${L.map((x) => `<li>${CHK}${x}</li>`).join("")}</ul>`,
      oth = RENTALS.filter((x) => x.k != r.k && x.t == r.t).slice(0, 3);
    curGal = G;
    return `<article class="rpg"><div class="wrap">
      <nav class="crumbs dark" aria-label="Ścieżka"><span>Wynajem</span><span>/</span><a href="#wynajem/${RENT_PAGES[flat ? "m" : "l"][0]}">${RENT_TYPES[flat ? "m" : "l"]}</a></nav>
      <div class="rgal n${n}">${G.slice(0, n).map((x, k) => `<button data-a="lb" data-i="${k}" aria-label="Powiększ: ${x[1]}"><img src="${I(x[0])}" alt="${x[1]}">${k == n - 1 && G.length > n ? `<span>Wszystkie zdjęcia (${G.length})</span>` : ""}</button>`).join("")}</div>
      <div class="rcols"><div class="rmain">
        <div class="rhd"><small>${shortInv(r.inv)} · ${v.loc}</small><h1>${r.title}</h1>${f.lead ? `<p class="lead">${f.lead}</p>` : ""}</div>
        <dl class="rfx big">${rentFacts(r).map((x) => `<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join("")}</dl>
        <section><h2>${flat ? "O mieszkaniu" : "O lokalu"}</h2>${(f.desc || v.desc).map((x) => `<p>${x}</p>`).join("")}</section>
        ${f.rooms ? `<section><h2>Rozkład</h2><div class="rplan">${RENT_PLAN[f.plan] || ""}<div><table><tbody>${f.rooms.map((x) => `<tr><th scope="row">${x[0]}<small>${x[2]}</small></th><td>${m2(x[1])}</td></tr>`).join("")}</tbody><tfoot><tr><th scope="row">Razem</th><td>${m2(r.a)}</td></tr></tfoot></table></div></div>${f.shared ? `<p class="rshare"><b>Wspólny przedpokój.</b> ${f.shared}</p>` : ""}${r.pdfUrl ? `<a class="link" href="${r.pdfUrl}" target="_blank" rel="noopener">Karta mieszkania w PDF ${ARR}</a>` : ""}</section>` : r.pdfUrl ? `<section><h2>Rzut</h2><a class="btn ghost" href="${r.pdfUrl}" target="_blank" rel="noopener">Otwórz rzut w PDF</a></section>` : ""}
        <section class="r2">${f.inside ? `<div><h2>W mieszkaniu</h2>${ul(f.inside)}</div>` : ""}<div><h2>W budynku</h2>${ul(f.building || v.feat)}</div></section>
        ${flat ? `<section><h2>Warunki najmu</h2><dl class="rtab">${RENT_TERMS.map((x) => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl></section>` : ""}
        ${l ? `<section><h2>Okolica</h2><div class="rloc">${rentMap(r.inv)}<ol>${l.near.map((x) => `<li><span>${x[0]}</span><b>${x[1]} m</b></li>`).join("")}</ol></div><p class="rnote">Odległości w linii prostej. Dane: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></p></section>` : ""}
      </div>
      <aside class="rside"><div class="dpr"><b>${flat ? rentPrice(r) : "ok. " + zl(netM(r))}</b><span>${flat ? "miesięcznie + opłaty" : "netto miesięcznie"}</span></div><div id="rCost">${rentCost(r)}</div><button class="btn pri" data-go="ogladanie">Umów oglądanie</button><a class="btn ghost" href="tel:+48525161010">52 516 10 10</a></aside></div></div>
      <section class="soft" id="ogladanie"><div class="wrap rform"><div><h2>Umów oglądanie</h2><p class="lead">Pokażemy ${flat ? "mieszkanie" : "lokal"} i budynek, odpowiemy na pytania. Do niczego Cię to nie zobowiązuje.</p></div>
      <form class="cf" id="rentF" novalidate data-id="${r.k}"><div><label for="rnName">Imię</label><input id="rnName" autocomplete="given-name"></div><div><label for="rnPhone">Telefon</label><input id="rnPhone" type="tel" autocomplete="tel"></div><div class="full"><label for="rnWhen">Kiedy Ci pasuje?</label><select id="rnWhen"><option>W tym tygodniu</option><option>W przyszłym tygodniu</option><option>Wieczorem lub w weekend</option></select></div><label class="chk full"><input type="checkbox" id="rnRodo"> Zgadzam się na kontakt w sprawie tego ogłoszenia.</label><button class="btn pri full" type="submit">Wyślij</button><div class="ok" id="rnOk" role="status"></div></form></div></section>
      ${oth.length ? `<section><div class="wrap"><div class="sh"><h2>Zobacz też</h2><a class="link" href="#wynajem">Wszystkie oferty ${ARR}</a></div><ul class="rlist">${oth.map((x) => `<li><a href="${rentHref(x)}"><b>${m2(x.a)}</b><span>${x.no} · ${flr(x).toLowerCase()}</span><em>${x.rent ? rentPrice(x) : "ok. " + zl(netM(x))} <small>${x.rent ? "" : "netto "}/ mies.</small></em>${ARR}</a></li>`).join("")}</ul></div></section>` : ""}</article>`;
  }

  // ---------- strona lokalu na sprzedaż ----------
  const unitHref = (u) => "#lokal/" + u.slug;
  const planBig = (u) => (u.plan3d ? u.plan.replace("plan/", "plan3d/") : u.plan);
  function vUnit(u) {
    const v = byId[u.inv],
      R = UNIT_ROOMS[u.k],
      out = outdoor(u),
      cap = (t) => t[0].toUpperCase() + t.slice(1),
      G = u.plan ? [[planBig(u), `Rzut 3D, ${uName(u)}`], ...v.gal] : [...(u.photo ? [[u.photo, uName(u)]] : []), ...v.gal],
      sold = u.s == "s",
      sim = UA.filter((x) => x.inv == u.inv && x.k != u.k && x.s == "a" && x.t == u.t)
        .sort((x, y) => Math.abs(x.a - u.a) - Math.abs(y.a - u.a))
        .slice(0, 4),
      facts = [[m2(u.a), "powierzchnia"], ...(u.r ? [[room(u.r), "układ"]] : []), [flr(u), v.lift ? "z windą" : "położenie"], ...out.map((o) => [m2(o[1]), o[0]])].slice(0, 4),
      lines = [u.box ? [`Boks lokatorski ${u.box[0]}, ${m2(u.box[1])}`, u.box[2] ? zl(u.box[2]) : "w cenie"] : null, u.total ? ["Razem z boksem", zl(u.total)] : null].filter(Boolean),
      pics = (L, from) => {
        const n = L.length >= 5 ? 5 : L.length >= 3 ? 3 : L.length;
        return `<div class="rgal n${n}">${L.slice(0, n).map((x, k) => `<button data-a="lb" data-i="${k + from}" aria-label="Powiększ: ${x[1]}"><img src="${I(x[0])}" alt="${x[1]}" loading="lazy">${k == n - 1 && L.length > n ? `<span>Wszystkie zdjęcia (${L.length})</span>` : ""}</button>`).join("")}</div>`;
      },
      pdf = u.pdfUrl ? `<a class="btn ghost" href="${u.pdfUrl}" target="_blank" rel="noopener">Karta lokalu (PDF)</a>` : "";
    curGal = G;
    const fin = canFinish(u);
    // kafelek pod rzutem i trzy pakiety pod galerią: oba prowadzą do zakładki Pod klucz z wybranym mieszkaniem
    const finTile = fin
      ? `<a class="ufin" href="#pod-klucz" data-finpk="" data-k="${u.k}"><img src="${I("svc-finish")}" alt=""><span><b>Wykończenie pod klucz</b><small>Wybierasz pakiet, a my oddajemy gotowe wnętrze.</small></span>${ARR}</a>`
      : "";
    const finSec = fin
      ? `<section class="upk"><div class="sh"><div><h2>Pod klucz, bez remontu</h2><p class="lead">Wykończymy to mieszkanie za Ciebie. Wybierz pakiet i zobacz, ile kosztuje przy ${m2(u.a)}.</p></div><a class="link" href="#pod-klucz" data-finpk="" data-k="${u.k}">Porównaj pakiety ${ARR}</a></div>
      <div class="upks">${PK.map((p) => `<a href="#pod-klucz" data-finpk="${p.id}" data-k="${u.k}"><img src="${I(p.img)}" alt="" loading="lazy"><div><h3>${p.n}</h3><p>${p.short}</p><span class="pp"><b>${zl(p.rate * u.a)}</b><small>${zl(p.rate)}/m²</small></span></div></a>`).join("")}</div><p class="rnote">Stawki pakietów są przykładowe.</p></section>`
      : "";
    return `<article class="rpg upg"><div class="wrap">
      <nav class="crumbs dark" aria-label="Ścieżka"><a href="#mieszkania">Oferta</a><span>/</span><a href="#${v.id}">${shortInv(u.inv)}</a><span>/</span><span>${u.no}</span></nav>
      ${
        u.plan
          ? `<div class="ubig"><button data-a="lb" data-i="0" aria-label="Powiększ rzut 3D"><img src="${I(planBig(u))}" alt="Rzut 3D, ${uName(u)}"></button></div>
      <div class="uact"><button class="btn ghost" data-a="lb" data-i="0">Powiększ</button><a class="btn dk" data-dl href="${I(planBig(u))}" data-full="${u.plan3d ? CDN + "property_investment_image/" + u.plan3d + ".webp" : I(u.plan)}" download="${(shortInv(u.inv) + " " + u.no + " rzut 3D").replace(/[^\w.]+/g, "-")}.jpg">Pobierz rzut 3D</a>${pdf}${finTile}<span id="dlMsg" role="status"></span></div>`
          : pics(G, 0) + (pdf || finTile ? `<div class="uact">${pdf}${finTile}</div>` : "")
      }
      <div class="rcols"><div class="rmain">
        <div class="rhd"><small>${shortInv(u.inv)} · ${v.loc}</small><h1>${uName(u)}</h1>${stDot(u)}</div>
        <dl class="rfx big">${facts.map((x) => `<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join("")}</dl>
        ${R ? `<section><h2>Pomieszczenia</h2><table class="urooms"><tbody>${R.map((x) => `<tr><th scope="row">${x[0]}</th><td>${m2(x[1])}</td></tr>`).join("")}</tbody><tfoot><tr><th scope="row">Powierzchnia użytkowa</th><td>${m2(u.a)}</td></tr>${out.map((o) => `<tr class="ex"><th scope="row">${cap(o[0])}</th><td>${m2(o[1])}</td></tr>`).join("")}</tfoot></table></section>` : ""}
        <section><h2>O inwestycji</h2>${v.desc.map((x) => `<p>${x}</p>`).join("")}<ul class="rul two">${v.feat.map((x) => `<li>${CHK}${x}</li>`).join("")}</ul><p><a class="link" href="#${v.id}">Zobacz całą inwestycję ${ARR}</a></p></section>
        ${v.near?.length ? `<section><h2>Okolica</h2><dl class="rtab">${v.near.map((x) => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}</dl></section>` : ""}
      </div>
      <aside class="rside"><div class="dpr"><b>${uPrice(u) || "Cena u doradcy"}</b>${u.price ? `<span>brutto · ${uM2(u)}</span>` : ""}</div>
        ${lines.length ? `<dl class="dl">${lines.map((l) => `<div><dt>${l[0]}</dt><dd>${l[1]}</dd></div>`).join("")}</dl>` : ""}
        ${sold ? "<p>To mieszkanie jest już sprzedane.</p>" : '<button class="btn pri" data-go="zapytaj">Zapytaj o ten lokal</button>'}
        ${u.price && !sold ? `<button class="btn dk" data-calc="${u.k}">Policz ratę</button>` : ""}${canFinish(u) ? `<button class="btn ghost" data-fin="${u.k}">Dolicz wykończenie</button>` : ""}
        <button class="btn ghost" data-dfav="${u.k}">${fav.has(u.k) ? "Zapisano" : "Zapisz"}</button>
        ${u.price ? '<p class="rnote">Cena z dnia 21.12.2026.</p>' : ""}</aside></div>
      ${finSec}
      ${u.plan ? `<section class="upics"><div class="sh"><h2>Budynek i wnętrza</h2></div>${pics(v.gal, 1)}</section>` : ""}</div>
      ${sold ? "" : `<section class="soft" id="zapytaj"><div class="wrap rform"><div><h2>Zapytaj o ${uName(u).replace(/^Mieszkanie/, "mieszkanie").replace(/^Lokal/, "lokal").replace(/^Apartament/, "apartament").replace(/^Dom/, "dom")}</h2><p class="lead">Doradca oddzwoni, odpowie na pytania i umówi Cię na prezentację.</p></div>
      <form class="cf" id="askF" novalidate data-no="${u.no}"><div><label for="aName">Imię</label><input id="aName" autocomplete="given-name"></div><div><label for="aPhone">Telefon</label><input id="aPhone" type="tel" autocomplete="tel"></div><button class="btn pri full" type="submit">Poproś o kontakt</button><div class="ok" id="askOk" role="status"></div></form></div></section>`}
      ${sim.length ? `<section><div class="wrap"><div class="sh"><h2>Podobne w tej inwestycji</h2><a class="link" href="#mieszkania">Cała oferta ${ARR}</a></div><div class="ug">${sim.map((x) => uCard(x, true)).join("")}</div></div></section>` : ""}</article>`;
  }

  const ROUTES = {
    lokal: () => vSearch(false) + ctaBlock(),
    wynajem: vRent,
    start: vHome,
    inwestycje: vInvList,
    mieszkania: () => vSearch(false) + ctaBlock(),
    uslugi: vServices,
    "pod-klucz": vServices,
    "o-nas": vAbout,
    kontakt: vContact,
  };
  let curInv = null,
    curGal = null, // zdjęcia oferty najmu dla powiększenia
    lbList = [],
    lbI = 0;
  // Zapamiętana pozycja przewinięcia: „wstecz” wraca w to samo miejsce listy
  try {
    history.scrollRestoration = "manual";
  } catch (e) {}
  const pos = {},
    more = {};
  let startPk = "";
  let cur = "",
    byLink = false,
    pend = null;
  function route() {
    const go = () => draw();
    if (document.startViewTransition && !rm.matches && cur) document.startViewTransition(go);
    else go();
  }
  function draw() {
    const h = (location.hash || "#start").slice(1);
    cur = h;
    const ro = h.startsWith("wynajem/") && RENTALS.find((r) => "wynajem/" + r.rid == h);
    const un = h.startsWith("lokal/") && UA.find((u) => "lokal/" + u.slug == h);
    curGal = null;
    const fn = (un ? () => vUnit(un) : h.startsWith("lokal/") ? ROUTES.lokal : null) || (ro ? () => vRentPage(ro) : h.startsWith("wynajem/") ? vRent : null) || ROUTES[h] || (byId[h] ? () => vInv(byId[h]) : null) || (h == "finanse" ? vHome : vHome);
    if (h.split("/")[0] == "wynajem" && !ro) {
      const nt = h == "wynajem/" + RENT_PAGES.l[0] ? "l" : "m";
      if (nt != RS.typ) RS.inv = "";
      RS.typ = nt;
    }
    curInv = byId[h] || null;
    S.lock = curInv ? curInv.id : null;
    S.shown = (!byLink && more[h]) || 12;
    $("#app").innerHTML = fn();
    $$("nav.main [data-r]").forEach((a) => a.classList.toggle("on", a.dataset.r == (un ? "mieszkania" : h.split("/")[0])));
    $("#ddBtn").style.color = curInv || h == "inwestycje" ? "var(--or2)" : "";
    closeMenus();
    if ($("#gmC")) gmDraw();
    if ($("#invCar")) {
      renderInvGrid("all");
      const c = $("#invCar");
      c.addEventListener("scroll", carProg, { passive: true });
      c.addEventListener("pointerdown", (e) => {
        if (e.pointerType != "mouse") return;
        drag = { c, x: e.clientX, l: c.scrollLeft, m: 0 };
      });
      c.addEventListener(
        "click",
        (e) => {
          if (+c.dataset.m > 6) {
            e.preventDefault();
            e.stopPropagation();
            c.dataset.m = 0;
          }
        },
        true,
      );
      c.addEventListener("dragstart", (e) => e.preventDefault());
      c.addEventListener("keydown", (e) => {
        if (e.key == "ArrowRight" || e.key == "ArrowLeft") {
          e.preventDefault();
          document.querySelector("[data-a=" + (e.key == "ArrowRight" ? "cn" : "cp") + "]").click();
        }
      });
    }
    if ($("#floors")) pickFloor(3);
    askForm();
    dlLink();
    if ($("#fSort")) $("#fSort").value = S.sort;
    renderRent();
    renderRes();
    calc();
    pickUnits("k");
    pickUnits("c");
    calc();
    if (startPk && $("#kPk-" + startPk)) $("#kPk-" + startPk).checked = true;
    startPk = "";
    kcalc();
    heroGo(0);
    heroAuto();
    document.body.classList.toggle(
      "hh",
      h == "start" ||
        h == "finanse" ||
        h == "pod-klucz" ||
        h == "uslugi" ||
        !!byId[h] ||
        (!ROUTES[h.split("/")[0]] && !byId[h]),
    );
    hdr();
    const target = h == "finanse" ? $("#finanse") : null;
    const pe = pend && document.getElementById(pend);
    if (pe) pe.scrollIntoView();
    else if (target) target.scrollIntoView();
    else window.scrollTo(0, byLink ? 0 : pos[h] || 0);
    pend = null;
    byLink = false;
    reveal();
    document.title = (un ? uName(un) + ", " + shortInv(un.inv) + " – " : ro ? ro.title + ", " + shortInv(ro.inv) + " – " : curInv ? curInv.n + " – " : "") + "Budstol Invest – koncepcja nowej strony";
  }
  let drag = null;
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    drag.m = Math.max(drag.m, Math.abs(dx));
    if (drag.m > 4) drag.c.classList.add("drag");
    drag.c.scrollLeft = drag.l - dx;
  });
  addEventListener("pointerup", () => {
    if (!drag) return;
    const { c, m } = drag;
    drag = null;
    c.classList.remove("drag");
    if (m < 5) return;
    const w = c.querySelector(".pc").offsetWidth + 20;
    c.scrollTo({ left: Math.round(c.scrollLeft / w) * w, behavior: "smooth" });
    c.dataset.m = m;
  });
  // Sekcje pod linią ekranu pojawiają się łagodnie, raz
  const io =
    "IntersectionObserver" in window && !rm.matches
      ? new IntersectionObserver(
          (es) =>
            es.forEach((e) => {
              if (!e.isIntersecting) return;
              e.target.classList.remove("pre");
              io.unobserve(e.target);
            }),
          { rootMargin: "0px 0px -6% 0px" },
        )
      : null;
  function reveal() {
    if (!io) return;
    $$("#app section > .wrap, #app .car").forEach((x) => {
      if (x.getBoundingClientRect().top < innerHeight) return;
      x.classList.add("pre");
      io.observe(x);
    });
  }
  function renderInvGrid(f) {
    $$("#invTabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f == f));
    const L = INV.filter((i) => f == "all" || i.g.includes(f));
    $("#invCar").innerHTML = L.map(
      (i) =>
        `<a class="pc" href="#${i.id}"><div class="ph"><img src="${I(PCI[i.id] || i.card)}" alt="${i.n}" loading="lazy">${kindTag(i)}<span class="nm">${i.n}</span></div><div class="pcl"><span><span class="pst"><i class="dot" style="background:${i.sc}"></i>${i.st}</span>${i.loc.split(",")[0]}</span><span>Zobacz ${ARR}</span></div></a>`,
    ).join("");
    $("#invCar").scrollLeft = 0;
    carProg();
  }
  function carProg() {
    const c = $("#invCar"),
      p = $("#carProg");
    if (!c || !p) return;
    const max = c.scrollWidth - c.clientWidth;
    const w = c.scrollWidth ? (c.clientWidth / c.scrollWidth) * 100 : 100;
    p.style.width = Math.min(100, w) + "%";
    p.style.left = (max > 0 ? (c.scrollLeft / max) * (100 - w) : 0) + "%";
    const bs = $$(".arrows button");
    if (bs[0]) {
      bs[0].disabled = c.scrollLeft <= 2;
      bs[1].disabled = c.scrollLeft >= max - 2;
    }
  }
  function closeDd(but) {
    $$(".dd").forEach((d) => {
      if (d == but) return;
      d.classList.remove("open");
      d.firstElementChild.setAttribute("aria-expanded", "false");
    });
  }
  function closeMenus() {
    closeDd();
    $("#nav").classList.remove("open");
    $("#burger").setAttribute("aria-expanded", "false");
  }
  addEventListener("hashchange", route);
  const hdr = () => {
    $("header").classList.toggle(
      "solid",
      scrollY > 24 || $("#nav").classList.contains("open") || !!$(".dd.open"),
    );
    // na górze strony głównej nic nie zasłania zdjęcia i przycisków
    document.body.classList.toggle("top", !!$("#hero") && scrollY < innerHeight * 0.6);
  };
  addEventListener(
    "scroll",
    () => {
      hdr();
      if (cur && (location.hash || "#start").slice(1) == cur) pos[cur] = scrollY;
    },
    { passive: true },
  );
  addEventListener("resize", carProg);

  // ---------- drawer ----------
  let lastFocus = null;
  function openDrw(html) {
    lastFocus = document.activeElement;
    const d = $("#drw");
    d.innerHTML =
      `<button class="ico x" data-a="dx" aria-label="Zamknij"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` +
      html;
    d.classList.add("open");
    $("#ov").classList.add("open");
    d.querySelector(".x").focus();
  }
  function closeDrw() {
    $("#drw").classList.remove("open");
    $("#ov").classList.remove("open");
    lastFocus?.focus?.();
  }
  const canFinish = (u) => u.s != "s" && !u.pk && !u.rent && u.t != "l";
  function openUnit(id) {
    const u = findU(id);
    if (!u) return;
    if (u.rent) return openRent(u.k);
    closeDrw();
    byLink = true;
    location.hash = unitHref(u);
  }
  function askForm() {
    $("#askF")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = $("#aName").value.trim(),
        p = $("#aPhone").value.trim(),
        ok = $("#askOk");
      ok.style.display = "block";
      ok.textContent =
        n && p
          ? `Dziękujemy, ${n}. W wersji docelowej doradca oddzwoni w sprawie lokalu ${e.target.dataset.no}. To demo, nic nie zostało wysłane.`
          : "Podaj imię i telefon, żebyśmy mogli oddzwonić.";
    });
  }
  // Pobieranie rzutu 3D. Na zwykłej stronie działa sam atrybut download.
  // W podglądzie Claude zapis idzie przez jego okno, a gdy go brak, otwieramy oryginał w nowej karcie.
  let dl = null;
  window.claude?.use?.("downloads").then((d) => {
    dl = d;
    dlLink();
  }).catch(() => {});
  // podgląd bez prawa zapisu: zwykły link do oryginału zamiast atrybutu download
  function dlLink() {
    const el = $("[data-dl]");
    if (!el || !window.claude?.use) return;
    el.dataset.file ||= el.getAttribute("href");
    el.dataset.name ||= el.getAttribute("download");
    if (dl) {
      el.href = el.dataset.file;
      el.setAttribute("download", el.dataset.name);
      el.removeAttribute("target");
    } else {
      el.href = el.dataset.full;
      el.removeAttribute("download");
      el.target = "_blank";
      el.rel = "noopener";
    }
  }
  async function savePlan(el) {
    const say = (t) => ($("#dlMsg").textContent = t);
    try {
      const b = await (await fetch(el.getAttribute("href"))).blob();
      await dl.save({ filename: el.getAttribute("download"), data: b });
      say("Rzut zapisany.");
    } catch (x) {
      if (x?.code == "declined") return;
      $("#dlMsg").innerHTML = `Nie udało się zapisać pliku. <a href="${el.dataset.full}" target="_blank" rel="noopener">Otwórz rzut w nowej karcie</a>`;
    }
  }
  function openFav() {
    const L = [...fav].map(findU).filter(Boolean);
    openDrw(
      `<h2 id="dTitle" style="font-size:38px">Zapisane lokale</h2>${L.length ? L.map((u) => `<button class="urow" data-unit="${u.k}"><i class="dot" style="background:${ST[u.s][1]}"></i><span><b>${u.no}</b> · ${shortInv(u.inv)}<small>${m2(u.a)} · ${flr(u).toLowerCase()} · ${u.rent ? zl(u.rent) + " / mies." : uPrice(u)}</small></span><span class="go">Otwórz</span></button>`).join("") + `<a class="btn pri" href="#kontakt">Zapytaj o te lokale</a>` : '<p class="mut">Nic tu jeszcze nie ma. Kliknij serduszko przy mieszkaniu, które Ci się podoba, a zapiszemy je w tym miejscu.</p>'}`,
    );
  }
  function toggleFav(no) {
    fav.has(no) ? fav.delete(no) : fav.add(no);
    saveFav();
    renderRes();
  }

  // ---------- lightbox ----------
  function lbShow(k) {
    lbI = (k + lbList.length) % lbList.length;
    $("#lbImg").src = I(lbList[lbI][0]);
    $("#lbImg").alt = lbList[lbI][1];
    $("#lbCap").textContent = `${lbList[lbI][1]} · ${lbI + 1}/${lbList.length}`;
  }
  function lbOpen(k) {
    lastFocus = document.activeElement;
    lbList = curGal || (curInv ? curInv.gal : PKGAL);
    lbShow(k);
    $("#lb").classList.add("open");
    $("#lb .cl").focus();
  }
  function lbClose() {
    $("#lb").classList.remove("open");
    lastFocus?.focus?.();
  }

  // ---------- zdarzenia ----------
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (gmClick(t)) return;
    const al = t.closest('a[href^="#"]');
    if (al) byLink = true;
    // link do strony, na której już jesteśmy (np. logo na głównej), wraca na górę
    if (al && al.hash == (location.hash || "#start")) window.scrollTo({ top: 0, behavior: rm.matches ? "auto" : "smooth" });
    const ty = t.closest("[data-typ]");
    if (ty) {
      // wejście z hasła „Mieszkanie” / „Dom” otwiera listę z gotowym filtrem
      S.typ = new Set([ty.dataset.typ]);
      S.inv.clear();
      S.rooms.clear();
    }
    const vb = t.closest("[data-view]");
    if (vb) {
      S.view = vb.dataset.view;
      renderRes();
      return;
    }
    const fp = t.closest("[data-finpk]");
    if (fp) {
      // pakiety: bez wyboru – porównanie, z wyborem – kalkulator z tym pakietem
      pickSet("k", fp.dataset.k);
      startPk = fp.dataset.finpk;
      pend = startPk ? "kalk" : "pakiety";
      return;
    }
    const cb = t.closest("[data-calc],[data-fin]");
    if (cb) {
      const fin = cb.dataset.fin;
      pickSet(fin ? "k" : "c", fin || cb.dataset.calc);
      closeDrw();
      byLink = true;
      const h = fin ? "pod-klucz" : "finanse";
      if (fin) pend = "kalk";
      if (location.hash == "#" + h) draw();
      else location.hash = h;
      return;
    }
    const rt = t.closest("[data-rt]");
    if (rt) {
      const nh = "wynajem/" + RENT_PAGES[rt.dataset.rt][0];
      pos[nh] = scrollY; // zmiana rodzaju nie przewija strony
      location.hash = nh;
      return;
    }
    const ri = t.closest("[data-ri]");
    if (ri) {
      RS.inv = RS.inv == ri.dataset.ri ? "" : ri.dataset.ri;
      renderRent();
      $(`[data-ri="${ri.dataset.ri}"]`)?.focus({ preventScroll: true });
      return;
    }
    const rq = t.closest("[data-rq]");
    if (rq) {
      const [k, v] = rq.dataset.rq.split(":");
      RS[k] = +v;
      renderRent();
      $(`[data-rq="${rq.dataset.rq}"]`)?.focus({ preventScroll: true });
      return;
    }
    const rnt = t.closest("[data-rent]");
    if (rnt) {
      openRent(rnt.dataset.rent);
      return;
    }
    const ra = t.closest("[data-a=rn],[data-a=rp]");
    if (ra) {
      const c = $("#revCar");
      const w = c.querySelector(".rv").offsetWidth + 20;
      c.scrollBy({ left: ra.dataset.a == "rn" ? w : -w, behavior: rm.matches ? "auto" : "smooth" });
      return;
    }
    const pkb = t.closest("[data-pk]");
    if (pkb) {
      const r = $("#kPk-" + pkb.dataset.pk);
      if (r) {
        r.checked = true;
        kcalc();
      }
      $("#kalk").scrollIntoView({ behavior: rm.matches ? "auto" : "smooth" });
      return;
    }
    const fv = t.closest("[data-fav]");
    if (fv) {
      e.stopPropagation();
      toggleFav(fv.dataset.fav);
      return;
    }
    const df = t.closest("[data-dfav]");
    if (df) {
      toggleFav(df.dataset.dfav);
      df.textContent = fav.has(df.dataset.dfav) ? "Zapisano" : "Zapisz";
      return;
    }
    const dlk = t.closest("[data-dl]");
    if (dlk) {
      if (dl) {
        e.preventDefault();
        savePlan(dlk);
      } else if (window.claude?.use) {
        $("#dlMsg").textContent = "Pełny rzut otwiera się w nowej karcie. Tam zapiszesz go prawym przyciskiem.";
      }
      return;
    }
    const un = t.closest("[data-unit]");
    if (un) {
      openUnit(un.dataset.unit);
      return;
    }
    const hr = t.closest("tr[data-href]");
    if (hr && hr.dataset.href) {
      location.hash = hr.dataset.href;
      return;
    }
    const go = t.closest("[data-go]");
    if (go) {
      const el = document.getElementById(go.dataset.go);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: rm.matches ? "auto" : "smooth" });
      } else if (go.dataset.go == "finanse") {
        e.preventDefault();
        location.hash = "finanse";
      }
      return;
    }
    const fb = t.closest("#floors button");
    if (fb) {
      pickFloor(+fb.dataset.f);
      return;
    }
    const tb = t.closest("#invTabs button");
    if (tb) {
      renderInvGrid(tb.dataset.f);
      return;
    }
    const ib = t.closest("#fInv button");
    if (ib) {
      const v = ib.dataset.iv;
      S.inv.has(v) ? S.inv.delete(v) : S.inv.add(v);
      ib.setAttribute("aria-pressed", S.inv.has(v));
      S.shown = 12;
      renderRes();
      return;
    }
    const tb2 = t.closest("#fTyp button");
    if (tb2) {
      const v = tb2.dataset.ty;
      S.typ.has(v) ? S.typ.delete(v) : S.typ.add(v);
      tb2.setAttribute("aria-pressed", S.typ.has(v));
      S.shown = 12;
      renderRes();
      return;
    }
    const rb = t.closest("#fRooms button");
    if (rb) {
      const r = +rb.dataset.r;
      S.rooms.has(r) ? S.rooms.delete(r) : S.rooms.add(r);
      rb.setAttribute("aria-pressed", S.rooms.has(r));
      S.shown = 12;
      renderRes();
      return;
    }
    const a = t.closest("[data-a]")?.dataset.a;
    if (a == "flt") {
      const o = $("#flt").classList.toggle("open");
      const fb2 = $(".fltb");
      fb2.setAttribute("aria-expanded", o);
      fb2.textContent = o ? "Schowaj filtry" : "Filtry";
    }
    if (a == "fav") openFav();
    if (a == "dx") closeDrw();
    if (a == "more") {
      S.shown += 15;
      more[cur] = S.shown; // „wstecz” z karty lokalu wraca do tej samej długości listy
      renderRes();
    }
    if (a == "reset") {
      S.inv.clear();
      S.typ.clear();
      S.rooms.clear();
      S.min = S.max = null;
      S.floor = "";
      S.free = true;
      S.pk = false;
      S.bud = null;
      $("#fBud").value = "";
      $$("#fRooms button,#fInv button,#fTyp button").forEach((b) => b.setAttribute("aria-pressed", "false"));
      $("#fMin").value = $("#fMax").value = "";
      $("#fFloor").value = "";
      $("#fFree").checked = true;
      $("#fPk").checked = false;
      renderRes();
    }
    if (a == "cp" || a == "cn") {
      const c = $("#invCar"),
        w = c.querySelector(".pc").offsetWidth + 20;
      c.scrollTo({
        left: Math.round(c.scrollLeft / w + (a == "cn" ? 1 : -1)) * w,
        behavior: rm.matches ? "auto" : "smooth",
      });
    }
    if (a == "hp") {
      heroGo(hs - 1);
      heroAuto();
    }
    if (a == "hn") {
      heroGo(hs + 1);
      heroAuto();
    }
    if (a == "lb") lbOpen(+t.closest("[data-i]").dataset.i);
    if (a == "lbx") lbClose();
    if (a == "lbp") lbShow(lbI - 1);
    if (a == "lbn") lbShow(lbI + 1);
    const db = t.closest(".dd > button");
    if (db) {
      closeDd(db.parentNode);
      db.setAttribute("aria-expanded", db.parentNode.classList.toggle("open"));
      hdr();
      return;
    }
    if (t.closest("#burger")) {
      const o = $("#nav").classList.toggle("open");
      $("#burger").setAttribute("aria-expanded", o);
      hdr();
      return;
    }
    if (!t.closest(".dd")) {
      closeDd();
      hdr();
    }
    if (t.closest('#drw a[href^="#"]')) closeDrw();
  });
  $("#ov").addEventListener("click", closeDrw);
  $("#lb").addEventListener("click", (e) => {
    if (e.target.id == "lb") lbClose();
  });
  document.addEventListener("keydown", (e) => {
    if ($("#lb").classList.contains("open")) {
      if (e.key == "Escape") lbClose();
      if (e.key == "ArrowLeft") lbShow(lbI - 1);
      if (e.key == "ArrowRight") lbShow(lbI + 1);
      return;
    }
    if (e.key == "Escape") {
      closeDrw();
      closeMenus();
    }
    const r = e.target.closest?.("tr[data-unit],.uc");
    if (r && r == e.target && e.key == "Enter") {
      r.click();
    }
  });
  const num = (v) => (v === "" ? null : +String(v).replace(",", "."));
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.closest("#flt")) {
      S.min = num($("#fMin").value);
      S.max = num($("#fMax").value);
      S.floor = $("#fFloor").value;
      S.bud = +$("#fBud").value || null;
      S.free = $("#fFree").checked;
      S.pk = $("#fPk").checked;
      S.shown = 12;
      renderRes();
    }
    if (t.id == "pUnit") t.dataset.own = 1;
    if (t.dataset.pick) {
      PICK[t.dataset.pick].inv = t.value;
      const q = PICK[t.dataset.pick];
      const first = UA.filter((u) => u.inv == q.inv && q.ok(u)).sort(
        (a, b) => (a.s > b.s) - (a.s < b.s) || a.no.localeCompare(b.no, "pl", { numeric: true }),
      )[0];
      q.unit = first ? first.k : "";
      pickUnits(t.dataset.pick);
      t.dataset.pick == "k" ? kcalc() : calc();
    }
    if (t.id == "kUnit") {
      PICK.k.unit = t.value;
      kcalc();
    }
    if (t.id == "cUnit") {
      PICK.c.unit = t.value;
      calc();
    }
    if (t.id == "kArea" && PICK.k.unit) {
      PICK.k.unit = "";
      if ($("#kUnit")) $("#kUnit").value = "";
    }
    if (t.id == "cPrice" && PICK.c.unit) {
      PICK.c.unit = "";
      if ($("#cUnit")) $("#cUnit").value = "";
    }
    if (t.id == "fSort") {
      S.sort = t.value;
      renderRes();
    }
    if (t.closest("#calc")) calc();
    if (t.id == "kArea") $("#kUnit").value = "";
    if (t.closest("#kform")) kcalc();
    if (t.closest?.("#mini")) {
      MS.inv = $("#msInv").value;
      MS.r = +$("#msR").value;
      MS.a = +$("#msA").value;
      $("#msGo").textContent = miniBtn();
      $("#msGo").disabled = !miniList().length;
      return;
    }
    if (t.id == "rGar") {
      RS.gar = t.checked;
      $("#rCost").innerHTML = rentCost(RENTALS.find((x) => x.k == t.dataset.id));
      $("#rGar").focus();
    }
    if (t.id == "diffOnly") $("#spt").classList.toggle("only", t.checked);
  });
  document.addEventListener("submit", (e) => {
    const f = e.target;
    e.preventDefault();
    if (f.id == "mini") {
      S.typ = new Set(["m", "d"]);
      S.inv = new Set(MS.inv ? [MS.inv] : []);
      S.rooms = new Set(MS.r ? [MS.r] : []);
      S.min = MA[MS.a][1];
      S.max = MA[MS.a][2];
      S.floor = "";
      S.bud = null;
      S.pk = false;
      byLink = true;
      location.hash = "mieszkania";
      return;
    }
    if (f.id == "rf" || f.id == "rentF") {
      const k = f.id == "rf" ? ["rfName", "rfPhone", "rfRodo", "rfOk"] : ["rnName", "rnPhone", "rnRodo", "rnOk"];
      const ok = $("#" + k[3]);
      ok.style.display = "block";
      if (!$("#" + k[0]).value.trim() || !$("#" + k[1]).value.trim() || !$("#" + k[2]).checked) {
        ok.textContent = "Uzupełnij imię, kontakt i zgodę.";
        return;
      }
      ok.textContent = `Dziękujemy, ${$("#" + k[0]).value.trim()}. W wersji docelowej zgłoszenie trafi do opiekuna najmu. To demo, nic nie zostało wysłane.`;
      f.reset();
    }
    if (f.id == "pf") {
      const ok = $("#pfOk");
      ok.style.display = "block";
      if (!$("#pName").value.trim() || !$("#pPhone").value.trim() || !$("#pRodo").checked) {
        ok.textContent = "Uzupełnij imię, telefon i zgodę na kontakt.";
        return;
      }
      ok.textContent = `Dziękujemy, ${$("#pName").value.trim()}. W wersji docelowej doradca przygotuje wycenę pakietu ${$("#pPk").value}. To demo, nic nie zostało wysłane.`;
      f.reset();
    }
    if (f.id == "hf") {
      const ok = $("#hfOk");
      ok.style.display = "block";
      if (!$("#hName").value.trim() || !$("#hPhone").value.trim() || !$("#hRodo").checked) {
        ok.textContent = "Uzupełnij imię, telefon i zgodę na kontakt.";
        return;
      }
      ok.textContent = `Dziękujemy, ${$("#hName").value.trim()}. W wersji docelowej doradca oddzwoni. To demo, nic nie zostało wysłane.`;
      f.reset();
    }
    if (f.id == "cf") {
      const ok = $("#cfOk");
      ok.style.display = "block";
      if (!$("#cName").value.trim() || !$("#cPhone").value.trim() || !$("#cRodo").checked) {
        ok.textContent = "Uzupełnij imię, telefon i zgodę na kontakt.";
        return;
      }
      ok.textContent = `Dziękujemy, ${$("#cName").value.trim()}. W wersji docelowej zapytanie trafi do działu sprzedaży. To demo, nic nie zostało wysłane.`;
      f.reset();
    }
  });
  addEventListener("claude:export", (e) => {
    if ($("#res"))
      e.detail.setRows(
        "#res",
        filt().map((u) => ({
          Lokal: u.no,
          Inwestycja: shortInv(u.inv),
          Rodzaj: TYP[u.t],
          Pokoje: u.r || "",
          " Metraż m²": u.a,
          Piętro: flr(u),
          Status: ST[u.s][0],
        })),
      );
  });
  saveFav();
  route();
}
