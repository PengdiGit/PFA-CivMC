/* Preview lock for the PFA site. This is a browser gate, not server auth. */
(function () {
  var HASH = "d67b4c948cf3b76c4e055d7a94038bf1c68f1be79afca27a696696b33980375c";
  var KEY = "pfa_site_unlock";
  var root = document.documentElement;

  function ensureLockStyle() {
    if (document.getElementById("pfa-gate-style")) return;
    var style = document.createElement("style");
    style.id = "pfa-gate-style";
    style.textContent =
      "html.pfa-locked,html.pfa-locked body{overflow:hidden}" +
      "html.pfa-locked body>*:not(#pfa-gate){visibility:hidden!important}" +
      "#pfa-gate{visibility:visible!important;position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 20%,rgba(209,38,47,.28),transparent 42%),#100c0c}" +
      ".pfa-gate-card{width:min(360px,100%);display:grid;gap:10px;padding:22px;border:1px solid #3d2a28;border-radius:14px;background:#1c1414;color:#f4e8d8;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:system-ui,sans-serif}" +
      ".pfa-gate-card img{border-radius:12px}" +
      ".pfa-gate-card h1{margin:0;letter-spacing:.08em}" +
      ".pfa-gate-card p{margin:0;color:#b5a090}" +
      ".pfa-gate-card input{width:100%;padding:10px 12px;border:1px solid #3d2a28;border-radius:8px;background:#0c0909;color:#f4e8d8}" +
      ".pfa-gate-card button{margin-top:4px;padding:10px 12px;border:0;border-radius:8px;background:#d1262f;color:#fff6ea;font-weight:700;cursor:pointer}" +
      ".pfa-gate-err{color:#f0b4a8!important}";
    (document.head || document.documentElement).appendChild(style);
  }
  ensureLockStyle();

  function unlocked() {
    try { return sessionStorage.getItem(KEY) === HASH; } catch (e) { return false; }
  }
  function markUnlocked() {
    try { sessionStorage.setItem(KEY, HASH); } catch (e) {}
    root.classList.remove("pfa-locked");
    var gate = document.getElementById("pfa-gate");
    if (gate) gate.remove();
  }
  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return b.toString(16).padStart(2, "0");
    }).join("");
  }
  async function digest(text) {
    var data = new TextEncoder().encode(text);
    var buf = await crypto.subtle.digest("SHA-256", data);
    return hex(buf);
  }

  root.classList.add("pfa-locked");
  if (unlocked()) {
    root.classList.remove("pfa-locked");
    return;
  }

  function mount() {
    if (document.getElementById("pfa-gate")) return;
    var wrap = document.createElement("div");
    wrap.id = "pfa-gate";
    wrap.innerHTML =
      '<form class="pfa-gate-card" id="pfa-gate-form">' +
        '<img src="' + gateAsset("dcservericon.png") + '" alt="" width="72" height="72">' +
        "<h1>PFA</h1>" +
        "<p>This site is locked while it is being prepared.</p>" +
        '<label for="pfa-gate-pass">Password</label>' +
        '<input id="pfa-gate-pass" type="password" autocomplete="current-password" required>' +
        '<p class="pfa-gate-err" id="pfa-gate-err" hidden>Wrong password.</p>' +
        '<button type="submit">Enter</button>' +
      "</form>";
    document.body.appendChild(wrap);
    var form = document.getElementById("pfa-gate-form");
    var input = document.getElementById("pfa-gate-pass");
    var err = document.getElementById("pfa-gate-err");
    form.addEventListener("submit", async function (ev) {
      ev.preventDefault();
      err.hidden = true;
      var got = await digest(input.value);
      if (got === HASH) markUnlocked();
      else {
        err.hidden = false;
        input.select();
      }
    });
    input.focus();
  }

  function gateAsset(name) {
    var path = location.pathname || "/";
    var base = "";
    if (path === "/PFA-CivMC" || path.indexOf("/PFA-CivMC/") === 0) base = "/PFA-CivMC";
    return base + "/" + name;
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
