/* promo.js — E2: the sale banner (website + link page). Built by CGFS Autopilot; only included while an approved
   sale is coming up or running. The banner is published ahead with its start and end; the visitor's own clock shows
   it only inside that window, so it appears and disappears on time even when the PC that made it is off.
   Dismissible (remembered per visitor in localStorage — every read and write is wrapped, private modes never break
   it). The code and link are base64 in the page so the code isn't plain text before the window (Gumroad won't take
   it before the start anyway). Slides in with one gentle shine; no flashing; "reduce motion" = no animation. */
(function () {
  "use strict";
  function state(now, start, end, dismissed) {
    if (!(start < end)) return "hidden";
    if (now < start) return "before";
    if (now >= end) return "after";
    return dismissed ? "dismissed" : "show";
  }
  function read(key) {
    try { return window.localStorage ? window.localStorage.getItem(key) : null; } catch (e) { return null; }
  }
  function write(key, val) {
    try { if (window.localStorage) window.localStorage.setItem(key, val); } catch (e) { /* private mode: ignore */ }
  }
  function decode(b64) {
    try {
      var s = atob(b64), bytes = [];
      for (var i = 0; i < s.length; i++) bytes.push("%" + ("0" + s.charCodeAt(i).toString(16)).slice(-2));
      return JSON.parse(decodeURIComponent(bytes.join("")));
    } catch (e) { return null; }
  }
  var api = { state: state, decode: decode, key: function (code) { return "cgfs-promo-" + code; } };
  window.CGFSPromo = api;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduce = !!(mq && mq.matches);
  var MAXWAIT = 2147000000;

  function setup(bar) {
    var start = +bar.getAttribute("data-start"), end = +bar.getAttribute("data-end");
    var code = bar.getAttribute("data-promo") || "";
    var k = api.key(code);
    function hide() { bar.hidden = true; bar.classList.remove("in"); }
    function show() {
      var d = decode(bar.getAttribute("data-k") || "");
      var a = bar.querySelector(".promo-link");
      if (!d || !a || !d.t) { hide(); return; }
      a.textContent = d.t;
      if (d.u) a.setAttribute("href", d.u);
      bar.hidden = false;
      if (!reduce) bar.classList.add("in");
    }
    function run() {
      var now = Date.now(), st = state(now, start, end, read(k) === "1");
      if (st === "show") {
        show();
        if (end - now < MAXWAIT) setTimeout(run, end - now + 50);
      } else {
        hide();
        if (st === "before" && start - now < MAXWAIT) setTimeout(run, start - now + 50);
      }
    }
    var x = bar.querySelector(".promo-x");
    if (x) x.addEventListener("click", function () { write(k, "1"); hide(); });
    run();
  }
  Array.prototype.slice.call(document.querySelectorAll(".promo-bar[data-k]")).forEach(setup);

  /* W2a: the Toolkit page's sale price. Built in hidden beside the normal price; inside the sale window (the
     visitor's clock) it shows, the normal price is struck through, and the page's "Get Pro" buttons use the sale
     link. Closing the banner doesn't hide the price: the sale is still on. */
  function sale(wrap) {
    var start = +wrap.getAttribute("data-sale-start"), end = +wrap.getAttribute("data-sale-end");
    var price = wrap.querySelector(".sale-price");
    var base = wrap.querySelector("[data-price-of]");
    var code = base ? base.getAttribute("data-price-of") : "";
    var links = code ? Array.prototype.slice.call(document.querySelectorAll('[data-sale-link="' + code + '"]')) : [];
    var plain = links.map(function (a) { return a.getAttribute("href"); });
    function run() {
      var now = Date.now(), st = state(now, start, end, false);
      var on = st === "show";
      wrap.classList.toggle("on-sale", on);
      if (price) price.hidden = !on;
      var d = on ? decode(wrap.getAttribute("data-sale-k") || "") : null;
      links.forEach(function (a, i) { a.setAttribute("href", on && d && d.u ? d.u : plain[i]); });
      if (st === "show" && end - now < MAXWAIT) setTimeout(run, end - now + 50);
      else if (st === "before" && start - now < MAXWAIT) setTimeout(run, start - now + 50);
    }
    run();
  }
  Array.prototype.slice.call(document.querySelectorAll(".price-wrap[data-sale-start]")).forEach(sale);
})();
