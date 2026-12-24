var $ = function (s) { return document.querySelector(s); };
var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
var qs = new URLSearchParams(location.search);
var LAST = 25;

function pad(n) { return String(n).padStart(2, "0"); }
function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

// ---------- saving stuff (localStorage can throw, esp. private mode) ----------
var testMode = qs.has("day");
var prefix = "adv26" + (testMode ? ":test" : "") + ":";
var mem = {};

function save(k, v) {
  mem[k] = v;
  try { localStorage.setItem(prefix + k, JSON.stringify(v)); } catch (e) {}
}
function load(k, def) {
  try {
    var r = localStorage.getItem(prefix + k);
    if (r !== null) return JSON.parse(r);
  } catch (e) {}
  return k in mem ? mem[k] : def;
}

// ?reset wipes everything, then cleans the url
if (qs.has("reset")) {
  ["adv26:", "adv26:test:"].forEach(function (p) {
    ["opened", "entered", "redeemed", "done", "hint", "answers", "capsule"].concat(DAYS.filter(function (d) { return d.type === "seal"; }).map(function (d) { return "seal" + d.day; })).forEach(function (k) {
      try { localStorage.removeItem(p + k); } catch (e) {}
    });
  });
  qs.delete("reset");
  var rest = qs.toString();
  try { history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "")); } catch (e) {}
  testMode = qs.has("day");
  prefix = "adv26" + (testMode ? ":test" : "") + ":";
}

var opened = load("opened", []);

// ---------- the clock. a day starts at UNLOCK_HOUR in UNLOCK_TZ, not midnight ----------
function tzParts(ms, tz) {
  var p = {};
  new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric"
  }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = Number(x.value); });
  return p;
}

// the real moment when it's y-m-d h:00 on the wall clock in tz
function zonedMs(y, mo, d, h, tz) {
  var guess = Date.UTC(y, mo - 1, d, h);
  var p = tzParts(guess, tz);
  var shown = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  return guess - (shown - guess);
}

function startParts() {
  var s = CONFIG.START_DATE.split("-").map(Number);
  return { y: s[0], m: s[1], d: s[2] };
}

// what day is it (1 = dec 1). 0 means not started yet
function dayNumAt(ms) {
  var shifted = ms - CONFIG.UNLOCK_HOUR * 3600e3;
  var p = tzParts(shifted, CONFIG.UNLOCK_TZ);
  var s = startParts();
  var n = Math.round((Date.UTC(p.year, p.month - 1, p.day) - Date.UTC(s.y, s.m - 1, s.d)) / 864e5) + 1;
  return Math.max(0, Math.min(LAST, n));
}

function unlockMs(n) {
  var s = startParts();
  return zonedMs(s.y, s.m, s.d + n - 1, CONFIG.UNLOCK_HOUR, CONFIG.UNLOCK_TZ);
}

// ?day=N pretends it's an hour after day N opened, and keeps ticking
var override = qs.has("day") ? Math.max(0, Math.min(LAST, parseInt(qs.get("day"), 10) || 0)) : null;
var loadedAt = Date.now();
var simBase = override === null ? null : (override === 0 ? unlockMs(1) - 3600e3 : unlockMs(override) + 3600e3);

function nowMs() { return simBase === null ? Date.now() : simBase + (Date.now() - loadedAt); }
function today() { return override !== null ? override : dayNumAt(nowMs()); }

// ---------- days.js helpers ----------
function entryFor(n) {
  for (var i = 0; i < DAYS.length; i++) if (DAYS[i].day === n) return DAYS[i];
  return null;
}
// which piece (0-23) a day shows
function tileFor(n) {
  var e = entryFor(n);
  if (e && typeof e.tile === "number") return e.tile;
  return CONFIG.TILE_ORDER ? CONFIG.TILE_ORDER[n - 1] : n - 1;
}
function isOpened(n) { return opened.indexOf(n) !== -1; }

// ---------- countdown ----------
function seeYouMs() {
  var parts = CONFIG.SEE_YOU_DATE.split("T");
  var d = parts[0].split("-").map(Number);
  var t = parts[1] ? parts[1].split(":").map(Number) : [0, 0];
  return zonedMs(d[0], d[1], d[2], t[0], CONFIG.UNLOCK_TZ) + (t[1] || 0) * 60e3;
}

function hms(ms) {
  var s = Math.max(0, Math.floor(ms / 1000));
  return pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
}

// returns [big, small]
function countdownText() {
  var n = today();
  var now = nowMs();

  if (CONFIG.SEE_YOU_DATE) {
    var left = seeYouMs() - now;
    if (left <= -864e5) return ["i'm here", ""];
    if (left <= 0) return ["today!!", "i get to see you"];
    if (left < 864e5) return [hms(left), "till i see you"];
    var d = Math.ceil(left / 864e5);
    return [String(d), (d === 1 ? "day" : "days") + " till i see you"];
  }

  if (n >= LAST) return ["merry christmas", ""];
  if (n < 1) return ["soon", "first present at " + CONFIG.UNLOCK_HOUR + "am"];
  if (n === LAST - 1) return [hms(unlockMs(LAST) - now), "till the last present"];
  return [String(LAST - n), "days of presents left"];
}

function drawChip() {
  var t = countdownText();
  $("#chipbig").textContent = t[0];
  $("#chipsmall").textContent = t[1];
}

// ---------- the picture frame ----------
var photoOk = true;
var justRevealed = null;

function buildGrid(grid) {
  grid.style.setProperty("--photo", "url(" + CONFIG.PHOTO + ")");
  for (var t = 0; t < 24; t++) {
    var c = el("span", "cell");
    c.dataset.t = t;
    grid.append(c);
  }
}

function revealedTiles() {
  var n = today();
  var set = {};
  for (var d = 1; d <= 24; d++) {
    // anything before today is always showing, even on a fresh phone
    if (d < n || (d === n && isOpened(d))) set[tileFor(d)] = true;
  }
  return set;
}

function frameIsWhole() { return today() >= LAST && isOpened(LAST); }

function drawGrid(grid, set) {
  grid.classList.toggle("nophoto", !photoOk);
  grid.classList.toggle("whole", frameIsWhole());
  grid.querySelectorAll(".cell").forEach(function (c) {
    var t = Number(c.dataset.t);
    c.classList.remove("pop");
    var on = frameIsWhole() || !!set[t];
    c.classList.toggle("on", on);
    if (on && t === justRevealed) { c.classList.add("pop"); }
  });
}

function drawFrames() {
  var set = revealedTiles();
  var count = Object.keys(set).length;
  drawGrid($("#wallgrid"), set);
  var bg = $("#bigfill");
  if (bg) drawGrid(bg, set);
  $("#frame").setAttribute("aria-label", "the picture frame. " + (frameIsWhole() ? "all of it" : count + " of 24 pieces showing"));
  return count;
}

// ---------- presents ----------
var colors = ["#a8283e", "#1f4d3a", "#c9a56b", "#d98a2b", "#2a4a8a", "#7a2b3a", "#3d6b52"];
var ribbons = ["#e8c35a", "#f5e9d3", "#a8283e", "#e8c35a", "#f5e9d3"];

// same day always gets the same wobble
function wobble(n, salt) {
  var x = Math.sin(n * 91.7 + salt * 13.1) * 10000;
  return x - Math.floor(x);
}

var icons = {
  text: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 11h8M8 15h8"/>',
  song: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/>',
  photo: '<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l1.5-2h5L16 7"/>',
  coupon: '<path d="M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 8v10" stroke-dasharray="2 2"/>',
  dothis: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
  wrapped: '<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.6l1.1-6L3.4 9.4l6-.8z"/>',
  ask: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M9 9.5c0-2 5-2 5 0 0 1.5-2 1.5-2 3M12 14.5v.1"/>',
  capsule: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/>',
  seal: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/>',
  audio: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  finale: '<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.6l1.1-6L3.4 9.4l6-.8z"/>'
};

function layoutPile() {
  var stage = $("#stage");
  var W = stage.clientWidth;
  var H = stage.clientHeight;
  var n = today();
  var pile = $("#pile");
  pile.innerHTML = "";
  if (n < 1) return;

  // cells are never smaller than 46px
  var margin = Math.max(8, W * 0.03);
  var usable = W - margin * 2;
  var cols = Math.max(1, Math.floor(usable / 46));
  var cell = usable / cols;

  var probe = el("div");
  probe.style.cssText = "position:absolute;visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px)";
  document.body.append(probe);
  var bottom = (parseFloat(getComputedStyle(probe).paddingBottom) || 0) + 22;
  probe.remove();

  // present 1 is the big one right at the base of the tree. the rest grow out below it.
  // first rows are short, and on a narrow phone every row is full so 25 still fit
  var big = cell * 1.5;
  var rows = [];
  var left = n - 1;
  for (var r = 0; left > 0; r++) {
    var cap = cols >= 7 ? Math.min(cols, 3 + 2 * r) : cols;
    rows.push(Math.min(cap, left));
    left -= rows[r];
  }

  // tree base is about 71% down. too many rows? push it all up
  var top = Math.min(H * 0.7, H - bottom - big - rows.length * cell);
  var treeX = W * 0.26;

  pile.append(makePresent(1, n, treeX - big / 2, top, big, 0));
  if (!isOpened(1)) {
    var label = el("span", "openme", "open me");
    label.style.left = (treeX + big / 2 + 6) + "px";
    label.style.top = (top + big * 0.1) + "px";
    pile.append(label);
  }

  var day = 1;
  rows.forEach(function (count, row) {
    var rowW = count * cell;
    var left0 = Math.min(Math.max(treeX - rowW / 2, margin), W - margin - rowW);
    for (var c = 0; c < count; c++) {
      day++;
      pile.append(makePresent(day, n, left0 + c * cell, top + big + row * cell, cell, row + 1));
    }
  });
}

function makePresent(day, n, x, y, cell, row) {
  var b = el("button", "present");
  b.type = "button";
  b.style.cssText = "width:" + cell + "px;height:" + cell + "px;left:" + x + "px;top:" + y + "px;z-index:" + (50 - row);

  var box = el("span", "box k" + Math.floor(wobble(day, 3) * 4));
  box.style.setProperty("--c", colors[Math.floor(wobble(day, 4) * colors.length)]);
  box.style.setProperty("--r", ribbons[Math.floor(wobble(day, 5) * ribbons.length)]);
  box.style.setProperty("--dx", ((wobble(day, 1) - 0.5) * 8).toFixed(1) + "px");
  box.style.setProperty("--dy", ((wobble(day, 2) - 0.5) * 6).toFixed(1) + "px");
  box.style.setProperty("--tilt", ((wobble(day, 6) - 0.5) * 12).toFixed(1) + "deg");
  box.style.setProperty("--w", (72 + wobble(day, 7) * 18).toFixed(0) + "%");
  box.style.setProperty("--h", (56 + wobble(day, 8) * 20).toFixed(0) + "%");
  box.append(el("span", "bow"));
  b.append(box);

  var isToday = day === n && !isOpened(day);
  if (isToday) b.classList.add("today");
  if (isOpened(day)) {
    b.classList.add("opened");
    var e = entryFor(day);
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "ico");
    svg.innerHTML = icons[e ? e.type : "text"] || icons.text;
    box.append(svg);
  }
  b.setAttribute("aria-label", isToday ? "today's present, day " + day + ", not opened yet" : "present for day " + day + (isOpened(day) ? ", opened" : ""));
  b.addEventListener("click", openDay.bind(null, day));
  return b;
}

// ---------- cards ----------
var card = $("#card");

function closeCard() { card.close(); }

card.addEventListener("close", function () {
  // the close event fires a tick late. if something already reopened the card, leave it alone
  if (card.open) return;
  card.className = "";
  card.innerHTML = "";
  if (stopTyping) stopTyping();
  stopTyping = null;
  if (justRevealed !== null) {
    var f = $("#frame");
    f.classList.remove("glint");
    void f.offsetWidth;
    f.classList.add("glint");
    drawFrames();
    justRevealed = null;
  }
});
// tap outside the card closes it
var openedAt = 0; // so fast tapping (the fire) can't close a card the instant it opens
card.addEventListener("click", function (e) { if (e.target === card && Date.now() - openedAt > 1200) closeCard(); });

function openCard(cls, nodes) {
  card.className = cls || "";
  card.innerHTML = "";
  var x = el("button", "closer", "close");
  x.type = "button";
  x.addEventListener("click", closeCard);
  card.append(x);
  nodes.forEach(function (n) { card.append(n); });
  if (!card.open) card.showModal();
}

function react() {
  var s = $("#stage");
  s.classList.add("react");
  setTimeout(function () { s.classList.remove("react"); }, 1200);
}

function openDay(n) {
  var entry = entryFor(n);
  if (!entry) {
    var p = el("div", "paper");
    p.append(el("h2", "", "day " + n), el("p", "", "still wrapping this one. check back in a bit."));
    openCard("", [p]);
    return;
  }

  var first = !isOpened(n);
  if (first) {
    opened.push(n);
    save("opened", opened);
    if (n <= 24 && n === today()) justRevealed = tileFor(n);
    react();
    // the new tile shows when the card closes, so she sees it happen
    if (justRevealed === null) drawFrames();
    layoutPile();
  }

  var show = { text: textCard, song: songCard, photo: photoCard, coupon: couponCard, dothis: dothisCard, ask: askCard, capsule: capsuleCard, seal: capsuleCard, audio: audioCard, wrapped: wrappedCard, finale: finaleCard };
  (show[entry.type] || textCard)(entry);
}

// paragraphs can be a string or an array
function paras(body) { return Array.isArray(body) ? body : [body]; }

var stopTyping = null;

// types a bunch of paragraphs into box. tap the box to skip
function typeInto(box, lines, onDone) {
  var parts = lines.map(function (text) {
    var p = el("p");
    var done = el("span");
    var todo = el("span", "todo", text);
    p.append(done, todo);
    box.append(p);
    return { text: text, done: done, todo: todo };
  });
  var line = 0, ch = 0, timer, finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    parts.forEach(function (p) { p.done.textContent = p.text; p.todo.textContent = ""; });
    if (onDone) onDone();
  }
  function type() {
    var p = parts[line];
    ch++;
    // long letters scroll. keep the line being typed on screen
    if (ch === 1) p.done.scrollIntoView({ block: "nearest" });
    p.done.textContent = p.text.slice(0, ch);
    p.todo.textContent = p.text.slice(ch);
    var wait = 28;
    var last = p.text[ch - 1];
    if (".?!".indexOf(last) !== -1) wait = 260;
    else if (last === ",") wait = 120;
    if (ch >= p.text.length) {
      line++; ch = 0;
      if (line >= parts.length) { finish(); return; }
      wait = 450;
    }
    timer = setTimeout(type, wait);
  }
  box.addEventListener("click", finish);
  stopTyping = function () { clearTimeout(timer); finished = true; };
  if (calm) finish(); else type();
}

function textCard(e) {
  var p = el("div", "paper");
  if (e.title) p.append(el("h2", "", e.title));
  var lines = paras(e.body);
  // sig: false in days.js leaves the name off
  var sig = e.sig === false ? null : el("p", "sig", CONFIG.MY_NAME);
  if (e.typing) {
    if (sig) sig.style.opacity = 0;
    typeInto(p, lines, function () { if (sig) { p.append(sig); sig.style.opacity = 1; } });
  } else {
    lines.forEach(function (t) { p.append(el("p", "", t)); });
    if (sig) p.append(sig);
  }
  // small stamp so every letter says which day it is
  p.append(el("span", "daystamp", "day " + e.day + " of 25"));
  openCard("", [p]);
  fitPaper(p);
}

// shrink the text until the whole letter fits, so she doesn't have to scroll on a phone.
// (the not-yet-typed text already takes up its space, so this works while it's typing too)
function fitPaper(p) {
  var size = parseFloat(getComputedStyle(p).fontSize);
  while (p.scrollHeight > p.clientHeight + 1 && size > 15) {
    size -= 0.5;
    p.style.fontSize = size + "px";
  }
}

function songCard(e) {
  var s = el("div", "sleeve");
  var art = el("div", "art");
  art.append(el("b", "", e.title), el("span", "", e.artist || ""));
  s.append(art);
  paras(e.body).forEach(function (t) { s.append(el("p", "", t)); });
  if (e.media) {
    var a = el("a", "btn", "listen");
    a.href = e.media;
    a.target = "_blank";
    a.rel = "noopener";
    s.append(a);
  }
  openCard("", [s]);
  fitPaper(s);
}

function photoCard(e) {
  var f = el("figure", "polaroid");
  f.style.margin = 0;
  var img = new Image();
  img.src = e.media;
  img.alt = e.title || "a photo";
  img.addEventListener("error", function () { img.alt = "photo didn't load, sorry"; });
  f.append(img);
  var cap = el("p", "");
  cap.textContent = paras(e.body).join(" ");
  f.append(cap);
  openCard("", [f]);
  if (e.hearts && !calm) floatHearts(f);
}

// tiny hearts drift up off the bottom of the card, once
function floatHearts(f) {
  f.style.position = "relative";
  var tints = ["#ff8fa3", "#ff5d7a", "#ffb3c1", "#ff7096"];
  for (var i = 0; i < 18; i++) {
    var h = el("i", "heart", "\u2665");
    h.style.left = (6 + wobble(i, 41) * 88).toFixed(0) + "%";
    h.style.fontSize = (11 + wobble(i, 42) * 14).toFixed(0) + "px";
    h.style.color = tints[i % tints.length];
    h.style.setProperty("--dx", ((wobble(i, 43) - 0.5) * 60).toFixed(0) + "px");
    h.style.setProperty("--dur", (2.6 + wobble(i, 44) * 1.6).toFixed(2) + "s");
    h.style.animationDelay = (0.25 + i * 0.14 + wobble(i, 45) * 0.2).toFixed(2) + "s";
    f.append(h);
  }
}

function couponCard(e) {
  var done = load("redeemed", []);
  var t = el("div", "ticket");
  t.append(el("h2", "", e.title));
  paras(e.body).forEach(function (x) { t.append(el("p", "", x)); });
  var btn = el("button", "btn", "use it");
  btn.type = "button";
  t.append(btn, el("div", "stamp", "used"));
  if (done.indexOf(e.day) !== -1) t.classList.add("used");
  btn.addEventListener("click", function () {
    t.classList.add("used");
    done.push(e.day);
    save("redeemed", done);
  });
  openCard("", [t]);
}

function dothisCard(e) {
  var p = el("div", "paper");
  p.append(el("h2", "", e.title || "do this with me"));
  paras(e.body).forEach(function (t) { p.append(el("p", "", t)); });
  openCard("", [p]);
}

// questions she taps through, then one button opens Messages with her answers typed in.
// e.questions = [{ q: "snow day or beach day", options: ["snow", "beach"] }, { q: "...", text: true }]
function askCard(e) {
  var all = load("answers", {});
  var mine = all[e.day] || {};
  var p = el("div", "paper ask");
  p.append(el("h2", "", e.title || "pick one"));
  paras(e.body || []).forEach(function (t) { p.append(el("p", "", t)); });

  var send = el("a", "btn", "send to " + (CONFIG.MY_NAME || "me").toLowerCase());
  function message() {
    var lines = ["day " + e.day + (e.title ? " - " + e.title : "")];
    e.questions.forEach(function (x, i) { if (mine[i]) lines.push(x.q + ": " + mine[i]); });
    return lines.join("\n");
  }
  function refresh() {
    var any = Object.keys(mine).length > 0;
    send.classList.toggle("off", !any);
    // sms:?&body= works on both iphone and android. SMS_TO is optional, blank lets her pick me from her contacts
    send.href = any ? "sms:" + (CONFIG.SMS_TO || "") + "?&body=" + encodeURIComponent(message()) : "#";
  }
  function store(i, v) {
    if (v) mine[i] = v; else delete mine[i];
    all[e.day] = mine;
    save("answers", all);
    refresh();
  }

  e.questions.forEach(function (x, i) {
    var row = el("div", "q");
    row.append(el("p", "qt", x.q));
    if (x.text) {
      var inp = el("input", "qin");
      inp.type = "text";
      inp.value = mine[i] || "";
      inp.placeholder = x.hint || "type here";
      inp.maxLength = 200;
      inp.addEventListener("input", function () { store(i, inp.value.trim()); });
      row.append(inp);
    } else {
      var opts = el("div", "opts");
      x.options.forEach(function (o) {
        var b = el("button", "opt", o);
        b.type = "button";
        if (mine[i] === o) b.classList.add("on");
        b.addEventListener("click", function () {
          var same = mine[i] === o;
          opts.querySelectorAll(".opt").forEach(function (n) { n.classList.remove("on"); });
          if (!same) b.classList.add("on");
          store(i, same ? "" : o);
        });
        opts.append(b);
      });
      row.append(opts);
    }
    p.append(row);
  });

  send.addEventListener("click", function (ev) { if (send.classList.contains("off")) ev.preventDefault(); });
  p.append(send);
  refresh();
  openCard("", [p]);
  fitPaper(p);
}

// quietly sends her sealed notes to CONFIG.CAPSULE_ENDPOINT (a form service that emails me).
// the time capsule is stored as "capsule", a "seal" day as "seal<day>". each retries on every
// visit until it goes through. skipped in ?day= test mode.
function deliverNote(key, subject, question) {
  var c = load(key, null);
  if (!c || c.sent || testMode || !CONFIG.CAPSULE_ENDPOINT || !window.fetch) return;
  fetch(CONFIG.CAPSULE_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ subject: subject + " from " + (CONFIG.HER_NAME || "her"), question: question || "", note: c.text, written: new Date(c.at).toString() })
  }).then(function (r) {
    if (r.ok) { c.sent = true; save(key, c); }
  }).catch(function () {});
}

function deliverCapsule() {
  deliverNote("capsule", "time capsule");
  DAYS.forEach(function (d) {
    if (d.type === "seal") deliverNote("seal" + d.day, "day " + d.day + " sealed answer", d.question);
  });
}

// a note to open on day 25. she writes it, seals it with wax, and it stays shut until then.
// the finale reads it back (see finaleCard)
function capsuleCard(e) {
  var isSeal = e.type === "seal"; // a sealed answer to one question, not read back on day 25
  var key = isSeal ? "seal" + e.day : "capsule";
  var cap = load(key, null);
  var paper = el("div", "paper capsule");

  function copyBtn(c) {
    var a = el("a", "btn", "send " + (CONFIG.MY_NAME || "me").toLowerCase() + " a copy");
    a.href = "sms:" + (CONFIG.SMS_TO || "") + "?&body=" + encodeURIComponent((isSeal ? "day " + e.day : "time capsule") + "\n" + c.text);
    return a;
  }

  function sealedView(c, animate) {
    paper.textContent = "";
    paper.classList.add("sealed");
    var env = el("div", "envelope" + (animate ? " fresh" : ""));
    env.append(el("span", "flap"), el("span", "seal", "A"));
    paper.append(env);
    if (animate && !calm) {
      // gold sparkles pop out of the wax
      for (var i = 0; i < 16; i++) {
        var sp = el("i", "spark");
        var ang = (i / 16) * Math.PI * 2 + wobble(i, 31);
        var dist = 40 + wobble(i, 32) * 55;
        sp.style.setProperty("--x", (Math.cos(ang) * dist).toFixed(0) + "px");
        sp.style.setProperty("--y", (Math.sin(ang) * dist).toFixed(0) + "px");
        sp.style.setProperty("--d", (0.55 + wobble(i, 33) * 0.5).toFixed(2) + "s");
        sp.style.animationDelay = (0.45 + wobble(i, 34) * 0.15).toFixed(2) + "s";
        env.append(sp);
      }
    }
    if (isSeal) {
      paper.append(el("p", "", animate ? "sealed. it's on its way to me." : "sealed. i've got it."));
    } else {
      paper.append(el("p", "", animate ? "sealed. it's yours till the 25th." : "still sealed. it knows what you wrote."));
      paper.append(el("p", "", "it opens on day 25. no peeking, not even you."));
    }
    paper.append(copyBtn(c));
  }

  function openView(c) {
    paper.textContent = "";
    paper.append(el("h2", "", "what you wrote on day " + e.day));
    c.text.split("\n").forEach(function (t) { if (t) paper.append(el("p", "", t)); });
  }

  if (!isSeal && cap && today() >= LAST) openView(cap);
  else if (cap) sealedView(cap, false);
  else {
    if (isSeal && e.media) {
      // a photo on top of the question, with the same hearts as a photo day
      var pic = new Image();
      pic.src = e.media;
      pic.alt = "";
      pic.className = "sealpic";
      paper.append(pic);
    }
    paper.append(el("h2", "", e.title || "time capsule"));
    if (isSeal && e.question) paper.append(el("p", "qt", e.question));
    paras(e.body || []).forEach(function (t) {
      var hot = t.charAt(0) === "!"; // a leading ! makes the paragraph red
      paper.append(el("p", hot ? "redline" : "", hot ? t.slice(1) : t));
    });
    var box = el("textarea", "qin cap");
    box.rows = 4;
    box.maxLength = 600;
    box.placeholder = e.hint || "write it here";
    var go = el("button", "btn off", "seal it");
    go.type = "button";
    box.addEventListener("input", function () { go.classList.toggle("off", !box.value.trim()); });
    go.addEventListener("click", function () {
      var text = box.value.trim();
      if (!text) return;
      cap = { text: text, at: Date.now() };
      save(key, cap);
      deliverCapsule();
      sealedView(cap, true);
    });
    paper.append(box, go);
  }
  openCard("", [paper]);
  fitPaper(paper);
  if (isSeal && e.hearts && !cap && !calm) floatHearts(paper);
}

deliverCapsule();

function audioCard(e) {
  var s = el("div", "slip");
  s.append(el("div", "", e.title || "a voice note"));
  var a = document.createElement("audio");
  a.controls = true;
  a.preload = "none";
  a.src = e.media;
  s.append(a);
  paras(e.body).forEach(function (t) { s.append(el("p", "", t)); });
  openCard("", [s]);
}

// day 25: the whole picture, then the long letter
function finaleCard(e) {
  var big = el("div", "bigframe");
  var grid = el("div", "grid whole");
  grid.style.setProperty("--photo", "url(" + CONFIG.PHOTO + ")");
  grid.classList.toggle("nophoto", !photoOk);
  big.append(grid);
  var p = el("div", "paper");
  p.style.marginTop = "22px";
  p.append(el("h2", "", e.title || "one more thing"));
  var sig = el("p", "sig", CONFIG.MY_NAME);
  sig.style.opacity = 0;
  var nodes = [big, p];
  var cap = load("capsule", null);
  if (cap) {
    var q = el("div", "paper capsule");
    q.style.marginTop = "22px";
    q.append(el("h2", "", "the time capsule"));
    q.append(el("p", "", "you wrote this on day 3:"));
    cap.text.split("\n").forEach(function (t) { if (t) q.append(el("p", "", t)); });
    // e.reply = what i wrote back, add it to the day 25 entry
    if (e.reply) {
      q.append(el("p", "", "and here's what i think:"));
      paras(e.reply).forEach(function (t) { q.append(el("p", "", t)); });
    }
    nodes.push(q);
  }
  openCard("", nodes);
  typeInto(p, paras(e.body), function () { p.append(sig); sig.style.opacity = 1; });
}

// ---------- wrapped ----------
function togetherNumbers() {
  var since = CONFIG.TOGETHER_SINCE.split("-").map(Number);
  var now = new Date(nowMs());
  var s = startParts();
  var cur = override !== null ? new Date(s.y, s.m - 1, s.d + override - 1) : new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var start = new Date(since[0], since[1] - 1, since[2]);
  var total = Math.round((Date.UTC(cur.getFullYear(), cur.getMonth(), cur.getDate()) - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / 864e5);
  var months = (cur.getFullYear() - start.getFullYear()) * 12 + (cur.getMonth() - start.getMonth());
  if (addMonths(start, months) > cur) months--;
  var days = Math.round((Date.UTC(cur.getFullYear(), cur.getMonth(), cur.getDate()) - Date.UTC(addMonths(start, months).getFullYear(), addMonths(start, months).getMonth(), addMonths(start, months).getDate())) / 864e5);
  return { total: Math.max(total, 0), months: Math.max(months, 0), days: Math.max(days, 0) };
}

// real calendar months. feb 30 doesn't exist so it falls back to the last day
function addMonths(date, n) {
  var first = new Date(date.getFullYear(), date.getMonth() + n, 1);
  var last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), last));
}

function countUp(node, to) {
  if (calm || to < 2) { node.textContent = to; return; }
  var t0 = performance.now();
  function step(t) {
    var k = Math.min(1, (t - t0) / 1400);
    node.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function wrappedCard(e) {
  var slides = e.body;
  var i = 0;
  var wrap = el("div", "wrapper");
  wrap.style.cssText = "position:absolute;inset:0";
  openCard("wrapped", [wrap]);
  card.querySelector(".closer").className = "wclose";
  card.querySelector(".wclose").style.cssText = "";

  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  function draw() {
    wrap.innerHTML = "";
    var s = slides[i];
    var page = el("div", "wr c" + (i % 4));
    var last = i === slides.length - 1;

    if (s.kind === "days") {
      var t = togetherNumbers();
      page.append(el("p", "top", "we've been together"));
      var big = el("p", "big", "0");
      page.append(big);
      page.append(el("p", "bottom", "days. that's " + plural(t.months, "month") + " and " + plural(t.days, "day") + " the calendar way."));
      countUp(big, t.total);
    } else {
      if (s.top) page.append(el("p", "top", s.top));
      var b = el("p", "big", s.count ? "0" : s.big);
      page.append(b);
      if (s.bottom) page.append(el("p", "bottom", s.bottom));
      if (s.count) countUp(b, s.count);
    }

    if (last) {
      var d = el("button", "done", "ok that's the last slide");
      d.type = "button";
      d.addEventListener("click", closeCard);
      page.append(d);
    }

    var bars = el("div", "bars");
    slides.forEach(function (x, k) { bars.append(el("i", k <= i ? "on" : "")); });

    var back = el("button", "zone back");
    back.type = "button";
    back.setAttribute("aria-label", "back");
    back.addEventListener("click", function () { go(-1); });
    var next = el("button", "zone next");
    next.type = "button";
    next.setAttribute("aria-label", last ? "that's all" : "next");
    next.addEventListener("click", function () { go(1); });

    wrap.append(page, bars, back, next);
  }

  function go(d) {
    var to = i + d;
    if (to < 0) return;
    if (to >= slides.length) { closeCard(); return; }
    i = to;
    draw();
  }

  // swipe
  var x0 = null;
  wrap.addEventListener("pointerdown", function (ev) { x0 = ev.clientX; });
  wrap.addEventListener("pointerup", function (ev) {
    if (x0 === null) return;
    var dx = ev.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) { ev.preventDefault(); go(dx < 0 ? 1 : -1); wrap.dataset.swiped = "1"; setTimeout(function () { delete wrap.dataset.swiped; }, 50); }
  });
  wrap.addEventListener("click", function (ev) { if (wrap.dataset.swiped) ev.stopPropagation(); }, true);
  card.onkeydown = function (ev) {
    if (!card.classList.contains("wrapped")) return;
    if (ev.key === "ArrowRight") go(1);
    if (ev.key === "ArrowLeft") go(-1);
  };

  draw();
}

// ---------- the other things in the room ----------
var toastTimer;
function toast(text) {
  var t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
}

// every opened day of these types ends up on that object
function collected(types) {
  return DAYS.filter(function (e) { return types.indexOf(e.type) !== -1 && isOpened(e.day); });
}

// a little line at the bottom of each shelf card, a different one each time she taps it
var shelfTaps = {};
function shelfCard(title, types, emptyText, notes) {
  var list = collected(types);
  var p = el("div", "paper");
  p.append(el("h2", "", title));
  if (!list.length) {
    p.append(el("p", "", emptyText));
  } else {
    list.forEach(function (e) {
      var b = el("button", "btn row", "day " + e.day + ": " + (e.title || e.type));
      b.type = "button";
      b.addEventListener("click", function () { openDay(e.day); });
      p.append(b);
    });
  }
  if (notes && notes.length) {
    var i = shelfTaps[title] || 0;
    shelfTaps[title] = i + 1;
    var n = el("p", "", notes[i % notes.length]);
    n.style.marginTop = "0.8em";
    n.style.fontWeight = "700";
    n.style.color = "#8a2433";
    p.append(n);
  }
  openCard("", [p]);
  fitPaper(p);
}

// the empty text is the "nothing yet" note. EDIT whenever
$("#record").addEventListener("click", function () {
  shelfCard("record player", ["song"], "nothing on the turntable yet. the songs show up here as the days go. patience.", [
    "i've been playing these on repeat. don't judge.",
    "turn it up. the neighbors can deal.",
    "if you sing along i'll never tell."
  ]);
});
$("#stockings").addEventListener("click", function () {
  shelfCard("stockings", ["coupon"], "empty for now. i'm still stuffing them.", [
    "are you trying to look before christmas? naughty girl.",
    "bad girl. put it back. you're on the naughty list now.",
    "there's presents in here. i'm not saying which.",
    "i can see you shaking them. not yet.",
    "okay one's a little squishy. that's all i'll say.",
    "santa's watching. so am i."
  ]);
});
$("#phone").addEventListener("click", function () {
  shelfCard("the phone", ["dothis", "audio"], "no messages yet. i'll put stuff on here for us to do. patience.", [
    "don't forget to text your boyfriend.",
    "text me. i'm bored. (i'm not bored, i just want you to text me.)",
    "you haven't texted me in like ten minutes. just saying.",
    "battery low? i'll wait. text me when it's charged."
  ]);
});
// ---------- easter eggs ----------
// tap counts only last for this visit. EDIT the lines whenever
var fireTaps = 0;
var fireLines = {
  1: "i put another log on. you're welcome.",
  4: "okay that's plenty of logs.",
  8: "the fire is fine. stop poking it.",
  12: "you're going to burn the whole room down.",
  16: "i'm not adding more. the pile's gone.",
  20: "five more and i'll tell you something.",
  21: "four more.",
  22: "three more.",
  23: "two more.",
  24: "one more."
};
$("#fire").addEventListener("click", function () {
  react();
  fireTaps++;
  if (fireTaps >= 25) {
    fireTaps = 0;
    openedAt = Date.now();
    var p = el("div", "paper");
    p.append(el("h2", "", "you found one"));
    ["25 taps on the fire. who does that.", "okay you earned it: a hug, redeemable whenever. no expiry.", "(there are more hidden things in here.)"].forEach(function (t) { p.append(el("p", "", t)); });
    openCard("", [p]);
    fitPaper(p);
    return;
  }
  var keys = Object.keys(fireLines).map(Number).filter(function (k) { return k <= fireTaps && fireLines[k]; });
  if (keys.length) toast(fireLines[Math.max.apply(null, keys)]);
});

var mugTaps = 0;
var mugLines = [
  "i made yours too sweet again. sorry.",
  "yours has extra marshmallows. don't tell anyone.",
  "mine's already cold. i got distracted looking at you.",
  "okay fine, i'll drink yours.",
  "two mugs, one couch. that's the whole plan."
];
$("#mugs").addEventListener("click", function () {
  toast(mugLines[mugTaps % mugLines.length]);
  mugTaps++;
});

// the stage is dark-ish at night, so say something if she's up late
(function () {
  var h = new Date(nowMs()).getHours();
  if (!testMode && h >= 0 && h < 5) setTimeout(function () { toast("why are you up. go to sleep. (i'm up too.)"); }, 2500);
})();

// on the real dec 25th the whole room says so
(function () {
  var d = new Date(nowMs());
  if (!testMode && d.getMonth() === 11 && d.getDate() === 25) setTimeout(function () { toast("merry christmas, yashu."); }, 2500);
})();

// ---------- window + frame cards ----------
$("#window").addEventListener("click", showCountdown);
$("#chip").addEventListener("click", showCountdown);

function showCountdown() {
  var t = countdownText();
  var c = el("div", "countdown-card");
  var big = el("span", "bignum", t[0]);
  c.append(big);
  if (t[1]) c.append(el("span", "", t[1]));
  if (!CONFIG.SEE_YOU_DATE) c.append(el("p", "", "that's just till the last present. the real countdown goes here when we have a date."));
  openCard("", [c]);
  // keep it ticking while it's open
  var iv = setInterval(function () {
    if (!card.open) { clearInterval(iv); return; }
    var t2 = countdownText();
    big.textContent = t2[0];
  }, 1000);
}

$("#frame").addEventListener("click", function () {
  var count = Object.keys(revealedTiles()).length;
  var big = el("div", "bigframe");
  var grid = el("div", "grid");
  grid.id = "bigfill";
  buildGrid(grid);
  big.append(grid);
  var cap = el("p", "bigcap", frameIsWhole() ? "there we are." : "us, loading... " + Math.round(count / 24 * 100) + "%");
  openCard("", [big, cap]);
  drawGrid(grid, revealedTiles());
});

// ---------- a phone-style notification at the top, once, the first time she's in ----------
function banner(title, text) {
  var b = el("button", "notif");
  b.type = "button";
  b.append(el("span", "nt", title), el("span", "nb", text));
  $("#stage").append(b);
  requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add("in"); }); });
  function out() { b.classList.remove("in"); setTimeout(function () { b.remove(); }, 500); }
  b.addEventListener("click", out);
  setTimeout(out, 7000);
}
function showHint() {
  if (load("hint", false)) return;
  save("hint", true);
  banner(CONFIG.MY_NAME.toLowerCase(), "there's more things to press around the room now. last time there wasn't anything. there could be now.");
}

// ---------- landing ----------
// while the landing is up, keyboard users shouldn't be able to tab into the room behind it
function lockRoom(on) {
  Array.prototype.forEach.call($("#stage").children, function (k) {
    if (k.id !== "landing") k.inert = on;
  });
}

function enter() {
  $("#landing").classList.add("gone");
  setTimeout(showHint, 900);
  save("entered", true);
  lockRoom(false);
  setTimeout(function () { $("#landing").hidden = true; }, 700);
}
$("#enter").addEventListener("click", enter);
if (load("entered", false)) {
  $("#landing").hidden = true;
  setTimeout(showHint, 1200);
} else {
  lockRoom(true);
}

// ---------- snow in the window ----------
// flakes start spread out so it already looks like snowing. glass is x 24-170, y 80-276
(function () {
  var g = $("#snow");
  var ns = "http://www.w3.org/2000/svg";
  for (var i = 0; i < 34; i++) {
    var c = document.createElementNS(ns, "circle");
    var r = 0.8 + wobble(i, 21) * 1.7;
    c.setAttribute("class", "flake");
    c.setAttribute("cx", (26 + wobble(i, 22) * 142).toFixed(1));
    c.setAttribute("cy", 76);
    c.setAttribute("r", r.toFixed(1));
    c.style.setProperty("--y0", (wobble(i, 23) * 195).toFixed(0) + "px");
    c.style.setProperty("--t", (9 + wobble(i, 24) * 9).toFixed(1) + "s");
    c.style.setProperty("--dl", "-" + (wobble(i, 25) * 16).toFixed(1) + "s");
    c.style.setProperty("--sw", ((wobble(i, 26) - 0.5) * 26).toFixed(0) + "px");
    g.append(c);
  }
})();

// ---------- start ----------
// checks the photo is there, otherwise the frame shows a stripy placeholder
var probe = new Image();
probe.addEventListener("error", function () { photoOk = false; drawFrames(); });
probe.src = CONFIG.PHOTO;

buildGrid($("#wallgrid"));
drawFrames();
layoutPile();
drawChip();

var lastDay = today();
setInterval(function () {
  drawChip();
  // 6am rolled over while the page was open
  if (today() !== lastDay) {
    lastDay = today();
    layoutPile();
    drawFrames();
  }
}, 1000);

var resizeTimer;
addEventListener("resize", function () {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(layoutPile, 100);
});
