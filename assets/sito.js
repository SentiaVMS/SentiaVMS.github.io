// Comparsa allo scorrimento, luce che segue il puntatore sui pannelli, telefono che si inclina.
(function () {
  // Versione leggera: Safari di iOS si blocca con molte sfocature dal vivo; altrove si passa
  // alla versione leggera solo se nei primi secondi la pagina va a scatti.
  var radice = document.documentElement, ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) radice.classList.add("leggero");
  else if (window.requestAnimationFrame) {
    var inizio = 0, quadri = 0;
    var conta = function (t) {
      if (document.visibilityState !== "visible") { inizio = 0; quadri = 0; requestAnimationFrame(conta); return; }
      if (!inizio) inizio = t;
      quadri++;
      if (t - inizio < 2500) requestAnimationFrame(conta);
      else if (quadri / ((t - inizio) / 1000) < 24) radice.classList.add("leggero");
    };
    setTimeout(function () { requestAnimationFrame(conta); }, 800);
  }
  var fermo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gruppi = [".eroe .testo > *", ".telefono", "section h2", "section .in > p", ".passo", ".scheda", "figure", ".notifica", ".schema",
    ".spunte li", ".marche span", ".tabella", ".installa li", "details", ".fine .in > *", ".pagina:not(.legale) .in > *"];
  var visti = new Set();
  gruppi.forEach(function (sel) {
    var per = new Map();
    document.querySelectorAll(sel).forEach(function (el) {
      if (visti.has(el)) return;
      visti.add(el);
      var n = per.get(el.parentNode) || 0;
      per.set(el.parentNode, n + 1);
      el.classList.add("rivela");
      el.style.setProperty("--d", Math.min(n * 0.07, 0.6) + "s");
    });
  });
  if (fermo || !("IntersectionObserver" in window)) {
    visti.forEach(function (el) { el.classList.add("visto"); });
  } else {
    var oss = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) { if (v.isIntersecting) { v.target.classList.add("visto"); oss.unobserve(v.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    visti.forEach(function (el) { oss.observe(el); });
  }
  if (fermo) return;
  document.querySelectorAll(".scheda, .passo").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
  var tel = document.querySelector(".telefono"), eroe = document.querySelector(".eroe");
  if (tel && eroe && window.matchMedia("(pointer: fine)").matches) {
    eroe.addEventListener("pointermove", function (e) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      tel.style.animation = "none";
      tel.style.transition = "transform .25s ease-out";
      tel.style.transform = "perspective(1100px) rotateY(" + (x * 12) + "deg) rotateX(" + (-y * 9) + "deg) translateY(-6px)";
    });
    eroe.addEventListener("pointerleave", function () { tel.style.transform = ""; tel.style.animation = ""; });
  }
})();
