/* Propr demos play themselves: the page shows each feature without asking the visitor to drive it.
   Each loop runs only while its demo is on screen. */
(function(){
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sleep = function(ms){ return new Promise(function(r){ setTimeout(r, reduce ? Math.min(ms, 400) : ms); }); };
  var click = function(el, o){ return window.PrCam ? PrCam.tap(el, o) : (el && el.click(), Promise.resolve()); };
  function flash(el){ if (!el) return; el.classList.add('auto-on'); setTimeout(function(){ el.classList.remove('auto-on'); }, 900); }
  function whenVisible(el, run){
    if (!el) return;
    var on = false, busy = false;
    new IntersectionObserver(function(es){
      on = es[0].isIntersecting;
      if (on && !busy){ busy = true; (async function(){ while (on){ await run(); } busy = false; })(); }
    }, { threshold: .35 }).observe(el);
  }
  // demos never shrink once they've grown, so the page below them never moves
  if (window.ResizeObserver){
    var ro = new ResizeObserver(function(es){ es.forEach(function(e){ var el = e.target, h = Math.ceil(el.getBoundingClientRect().height), m = +(el.dataset.maxh || 0);
      if (h > m){ el.dataset.maxh = h; el.style.minHeight = h + 'px'; } }); });
    $$('.pr .stage-body').forEach(function(el){ ro.observe(el); });
  }
  var narrow = matchMedia('(max-width: 760px)').matches;
  // hero: point out two props on the board
  whenVisible($('#demo-hero'), async function(){
    await sleep(1400); var rows = $$('#demo-hero .row');
    await click(rows[0]); await sleep(2800); await click(rows[2]); await sleep(3400);
  });
  // 01 board: switch views, pick a prop
  whenVisible($('#demo-board'), async function(){
    var b = $('#board-view'); await click($('[data-v="full"]', b)); await sleep(1400);
    var rows = $$('#demo-board .row'); await click(rows[1]); await sleep(2400); await click(rows[3]); await sleep(2800);
    if (!narrow){ await click($('[data-v="basic"]', b)); await sleep(4200); }
  });
  // 02 alerts: news arrives on its own
  whenVisible($('#demo-alerts'), async function(){
    var keys = ['status','confirmed','removed','burst'];
    for (var i = 0; i < keys.length; i++){ await click($('#alerts-bar [data-news="' + keys[i] + '"]'), { hold: 1200 }); await sleep(keys[i] === 'burst' ? 8200 : 3600); }
  });
  // 03 line adjustment: step the line up and down, then reset
  whenVisible($('#demo-line'), async function(){
    var up = $('#demo-line [data-d="1"]'), dn = $('#demo-line [data-d="-1"]');
    await sleep(900); await click(up); for (var i = 0; i < 2; i++){ await sleep(500); up.click(); }
    await sleep(1200); await click($('#demo-line .seg [data-v="under"]')); await sleep(1400);
    await click(dn); for (var j = 0; j < 3; j++){ await sleep(500); dn.click(); }
    await sleep(1600); var r = $('#demo-line .reset'); if (r && !r.hidden) await click(r); await sleep(2600);
  });
  // 04 game bar: focus a game, then clear
  whenVisible($('#demo-games'), async function(){
    await sleep(2000); var g = $$('#demo-games .gm:not([aria-hidden])'); await click(g[2]); await sleep(3000);
    await click($('#demo-games [data-clear]')); await sleep(2600);
  });
  // 05 sign-in: Google, emailed code, access code, terms, welcome
  whenVisible($('#demo-signup'), async function(){
    var card = $('#demo-signup .auth');
    var submit = function(){ var f = $('form', card); if (f) f.dispatchEvent(new Event('submit', { cancelable:true, bubbles:true })); };
    await sleep(1200); await click($('[data-google]', card)); await sleep(2400);
    await click($('[data-fill]', card)); await sleep(2600);
    var acc = $('[data-fill]', card); if (acc){ await click(acc); await sleep(700); await click($('button[type="submit"]', card), { act: submit }); }
    await sleep(2000);
    var box = $('input[type="checkbox"]', card);
    if (box){ await click(box, { act: function(){ box.checked = true; box.dispatchEvent(new Event('change', { bubbles:true })); } }); await sleep(700); await click($('button[type="submit"]', card), { act: submit }); }
    await sleep(5000); await click($('[data-restart]', card)); await sleep(1600);
  });
})();
