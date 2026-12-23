/* A recorded-demo camera for the Propr stages: a cursor glides to each control and clicks it,
   and the frame eases in toward the action, then back out when things settle. Nothing here is
   interactive; propr-auto.js calls PrCam.tap() in place of a plain click. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = matchMedia('(max-width: 760px)').matches;
  var ZOOM = narrow ? 1.28 : 1.6;
  var MOVE = 720, HOLD = 3000;
  var ARROW = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 2.5v17.2l4.5-4.3 2.9 6.7 2.9-1.3-2.9-6.6h6.2z" fill="#16120F" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var cams = new WeakMap();
  var wait = function(ms){ return new Promise(function(r){ setTimeout(r, reduce ? 0 : ms); }); };

  function cam(stage){
    var c = cams.get(stage);
    if (c) return c;
    var box = document.createElement('div'); box.className = 'cam';
    while (stage.firstChild) box.appendChild(stage.firstChild);
    stage.appendChild(box);
    var cur = document.createElement('div'); cur.className = 'cam-cursor'; cur.innerHTML = ARROW + '<i></i>';
    box.appendChild(cur);
    c = { stage:stage, box:box, cur:cur, s:1, x:0, y:0, out:0, parked:false };
    cams.set(stage, c);
    return c;
  }
  // where an element sits inside the camera box, in unzoomed pixels
  function local(c, el){
    var b = c.box.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x:(r.left + r.width / 2 - b.left) / c.s, y:(r.top + r.height / 2 - b.top) / c.s };
  }
  function frame(c, s, px, py){
    var W = c.box.offsetWidth, H = c.box.offsetHeight, V = Math.min(H, c.stage.clientHeight);
    var tx = Math.min(0, Math.max(W - s * W, W / 2 - s * px));
    var ty = Math.min(0, Math.max(V - s * H, V * .5 - s * py));
    c.s = s;
    c.box.style.transform = s === 1 ? '' : 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s + ')';
  }
  function park(c){
    if (c.parked) return; c.parked = true;
    c.x = c.box.offsetWidth * .82; c.y = Math.min(c.box.offsetHeight, c.stage.clientHeight) * .78;
    c.cur.style.transition = 'none'; c.cur.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)';
    void c.cur.offsetWidth; c.cur.style.transition = '';
  }
  function zoomOut(stage){ var c = cams.get(stage); if (c){ clearTimeout(c.out); frame(c, 1, 0, 0); } }

  async function tap(el, opts){
    if (!el) return;
    opts = opts || {};
    var stage = el.closest('.stage'); if (!stage) { el.click(); return; }
    var c = cam(stage); park(c);
    clearTimeout(c.out);
    var p = local(c, el);
    if (!reduce && opts.zoom !== false) frame(c, opts.zoom || ZOOM, p.x, p.y);
    c.x = p.x; c.y = p.y;
    c.cur.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
    await wait(MOVE);
    c.cur.classList.add('down'); await wait(120);
    if (opts.act) opts.act(); else el.click();
    c.cur.classList.remove('down');
    // layout often shifts after a click (rows expand, panels open): keep the camera on the target
    if (!reduce && opts.zoom !== false) [450, 1000].forEach(function(ms){ setTimeout(function(){
      if (c.s === 1 || !el.isConnected) return; var q = local(c, el);
      c.cur.style.transform = 'translate(' + q.x + 'px,' + q.y + 'px)'; frame(c, c.s, q.x, q.y); }, ms); });
    c.out = setTimeout(function(){ frame(c, 1, 0, 0); }, opts.hold || HOLD);
  }
  // point at something without clicking it
  async function hover(el){
    if (!el) return;
    var stage = el.closest('.stage'); if (!stage) return;
    var c = cam(stage); park(c); var p = local(c, el);
    c.cur.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
    await wait(MOVE);
  }
  window.PrCam = { tap:tap, hover:hover, zoomOut:zoomOut, setup:function(stage){ park(cam(stage)); } };
  document.querySelectorAll('.pr .stage').forEach(function(s){ cam(s); });
})();
