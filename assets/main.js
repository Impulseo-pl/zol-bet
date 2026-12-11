/* ZOL-BET - skrypt strony, układ 1:1 wg dema nagrobki-radecki (11.12.2026). Każdy blok jest osobno zabezpieczony:
   awaria jednego nie psuje reszty, a bez skryptu strona zostaje czytelna. */

// MENU NA PEŁNY EKRAN
(function () {
  try {
    var btn = document.querySelector('.burger'), menu = document.getElementById('menu');
    if (!btn || !menu) return;
    var ustaw = function (otw) {
      btn.setAttribute('aria-expanded', otw ? 'true' : 'false');
      btn.setAttribute('aria-label', otw ? 'Zamknij menu' : 'Otwórz menu');
      menu.classList.toggle('open', otw);
      document.body.classList.toggle('lock', otw);
      if (otw) menu.removeAttribute('inert'); else menu.setAttribute('inert', '');
    };
    ustaw(false);
    btn.addEventListener('click', function () { ustaw(!menu.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ustaw(false); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) ustaw(false); });
  } catch (e) {}
})();

// WEJŚCIE ELEMENTÓW PRZY PRZEWIJANIU (stan startowy włącza dopiero klasa .js)
(function () {
  try {
    var el = document.querySelectorAll('.rv');
    if (!el.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (w) {
      w.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    el.forEach(function (e) { io.observe(e); });
    // twardy bezpiecznik: po 3,5 s odsłaniamy wszystko, także gdy obserwator śpi (karta w tle)
    setTimeout(function () { el.forEach(function (e) { e.classList.add('is-in'); }); }, 3500);
  } catch (e) { document.documentElement.classList.remove('js'); }
})();

// WIELKIE SŁOWO: dopasowanie do szerokości
(function () {
  try {
    var slowa = document.querySelectorAll('.giant');
    if (!slowa.length) return;
    var dopasuj = function () {
      slowa.forEach(function (s) {
        s.style.fontSize = '';
        var cel = Math.min(document.documentElement.clientWidth * 0.86, 1500);
        var r = document.createRange(); r.selectNodeContents(s);
        var szer = r.getBoundingClientRect().width;
        if (!szer) return;
        var fs = parseFloat(getComputedStyle(s).fontSize);
        s.style.fontSize = (fs * cel / szer).toFixed(1) + 'px';
      });
    };
    dopasuj();
    window.addEventListener('resize', dopasuj, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(dopasuj);
  } catch (e) {}
})();

// OFERTA: przesuwany rząd ze strzałkami i paskiem postępu
(function () {
  try {
    var tor = document.querySelector('.track');
    if (!tor) return;
    var nast = document.querySelector('[data-rail="next"]'), pop = document.querySelector('[data-rail="prev"]');
    var pasek = document.querySelector('.progress i');
    var krok = function () {
      var k = tor.querySelector('.s-item'); if (!k) return 400;
      return k.getBoundingClientRect().width + parseFloat(getComputedStyle(tor).columnGap || 0);
    };
    var stan = function () {
      var max = tor.scrollWidth - tor.clientWidth, x = tor.scrollLeft;
      if (pasek) {
        var w = max > 0 ? Math.max(20, Math.min(100, tor.clientWidth / tor.scrollWidth * 100)) : 100;
        pasek.style.width = w + '%';
        pasek.style.left = (max > 0 ? (x / max) * (100 - w) : 0) + '%';
      }
      if (pop) pop.disabled = x <= 2;
      if (nast) nast.disabled = x >= max - 2;
    };
    if (nast) nast.addEventListener('click', function () { tor.scrollBy({ left: krok(), behavior: 'smooth' }); });
    if (pop) pop.addEventListener('click', function () { tor.scrollBy({ left: -krok(), behavior: 'smooth' }); });
    tor.addEventListener('scroll', function () { requestAnimationFrame(stan); }, { passive: true });
    window.addEventListener('resize', stan, { passive: true });
    stan();
  } catch (e) {}
})();

// ZASADY: przełączane zdania
(function () {
  try {
    var zd = document.querySelectorAll('.rule');
    if (zd.length < 2) return;
    var i = 0;
    var pokaz = function (n) {
      i = (n + zd.length) % zd.length;
      zd.forEach(function (z, k) { z.classList.toggle('is-on', k === i); z.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
    };
    var nast = document.querySelector('[data-rule="next"]'), pop = document.querySelector('[data-rule="prev"]');
    if (nast) nast.addEventListener('click', function () { pokaz(i + 1); });
    if (pop) pop.addEventListener('click', function () { pokaz(i - 1); });
    pokaz(0);
  } catch (e) {}
})();

// LICZNIK WAŻNOŚCI DEMA (K. 09.08: pełne odliczanie dni/godzin/minut/sekund).
// Element wstrzykuje multipage TYLKO w dema. Nie wita klienta przy wejściu - wjeżdża
// po zejściu z pierwszego ekranu i chowa się po powrocie na górę.
(function () {
  var el = document.querySelector('.demo-wazne');
  if (!el || !el.getAttribute('data-do')) return;
  var koniec = new Date(el.getAttribute('data-do') + 'T23:59:59');
  if (isNaN(koniec)) return;
  var txt = el.querySelector('.dw-txt') || el;
  var dwa = function (n) { return (n < 10 ? '0' : '') + n; };

  var cykl = parseInt(el.getAttribute('data-cykl') || '0', 10);   // dni; 0 = brak wznowienia
  function tyka() {
    var teraz = new Date(), ms = koniec - teraz;
    // po wygaśnięciu licznik rusza od nowa (K. 10.08) - dema i tak zostają, a odliczanie
    // ma dawać klientowi realne poczucie, że sprawa ma termin.
    while (ms <= 0 && cykl > 0) {
      koniec = new Date(koniec.getTime() + cykl * 86400000);
      ms = koniec - teraz;
    }
    if (ms <= 0) { txt.innerHTML = 'Wersja pokazowa wygasła'; el.classList.add('is-koniec'); return false; }
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    var g = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sek = s % 60;
    var zegar = dwa(g) + ':' + dwa(m) + ':' + dwa(sek);
    txt.innerHTML = d > 0
      ? 'Wersja pokazowa · <b>' + d + ' dni</b> <span class="dw-zeg">' + zegar + '</span>'
      : 'Wersja pokazowa · <b class="dw-pilne">' + zegar + '</b>';
    el.classList.toggle('is-pilne', d === 0);
    return true;
  }
  if (tyka() !== false) setInterval(tyka, 1000);
  el.hidden = false;

  var tick = false;
  function stan() {
    el.classList.toggle('is-on', (window.scrollY || 0) > window.innerHeight * 0.55);
    tick = false;
  }
  window.addEventListener('scroll', function () {
    if (tick) return; tick = true; requestAnimationFrame(stan);
  }, { passive: true });
  stan();
})();


/* === DOLNY PASEK MOBILE: chowa się przy stopce ===
   Lekcja 13.08.2026 (Zielony Azymut): klient zgłosił, że pasek „Zapytaj o termin"
   zasłania treść na dole strony. Rezerwę pod treścią daje CSS (razem z safe-area
   iPhone'a), a tu drugie zabezpieczenie: gdy w kadrze jest stopka albo sekcja CTA
   - czyli te same przyciski - pasek zjeżdża w dół i wraca po odjechaniu w górę.
   Brak IntersectionObserver = pasek zostaje widoczny, czyli stan sprzed zmiany. */
(function () {
  try {
    var pasek = document.querySelector('.sticky-reserve, .sticky-call');
    if (!pasek || !('IntersectionObserver' in window)) return;
    var cele = document.querySelectorAll('footer, .cta');
    if (!cele.length) return;
    var widoczne = 0;
    var io = new IntersectionObserver(function (wpisy) {
      wpisy.forEach(function (w) { widoczne += w.isIntersecting ? 1 : -1; });
      if (widoczne < 0) widoczne = 0;
      pasek.classList.toggle('schowany', widoczne > 0);
    }, { threshold: 0.01 });
    cele.forEach(function (el) { io.observe(el); });
  } catch (e) {}
})();


/* === licznik otwarć demo (buy-signal) v3 - geo po stronie serwera === */
(function(){try{if(String(location.protocol).indexOf('http')!==0)return;try{if(/[?&#]team=1/.test(location.search+location.hash)){localStorage.setItem('nb_team','1');}}catch(e){}try{if(localStorage.getItem('nb_team')==='1')return;}catch(e){}if(/crm-newbeginning|crm\.impulseo\.pl/.test(document.referrer||''))return;try{if(navigator.webdriver)return;}catch(e){}try{if(/^https?:\/\/(kris20032|impulseo-pl)\.github\.io\/?$/i.test(document.referrer||''))return;}catch(e){}if(sessionStorage.getItem('_dv'))return;sessionStorage.setItem('_dv','1');var seg=(location.pathname.split('/').filter(Boolean)[0])||'';var base=location.origin+(seg?('/'+seg):'');var ua='';try{ua=(navigator.userAgent||'').slice(0,300);}catch(e){}var EP='https://zngfubfinbojfgaxdrbf.supabase.co/functions/v1/demo-view';try{fetch(EP,{method:'POST',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({demo_url:base,page:location.pathname,referrer:(document.referrer||null),user_agent:(ua||null)})}).catch(function(){});}catch(e){}}catch(e){}})();
