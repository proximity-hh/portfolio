/* Play: sky lanterns rise up the street in a loop, each carrying a
   project's design. Hover or focus holds a lantern; a click opens it. */
(function(){
  var sky = document.querySelector('.sky'); if (!sky) return;
  var fly = sky.querySelector('.sky-fly'), far = sky.querySelector('.sky-far');
  var items = [].slice.call(document.querySelectorAll('template[data-k]')).map(function(t){
    return { k:t.dataset.k, ch:t.dataset.char, title:t.dataset.title, kind:t.dataset.kind, img:t.dataset.img, vid:t.dataset.vid, ar:parseFloat(t.dataset.ar) || 1.6, tpl:t };
  });
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dlg = document.querySelector('.lp'), body = dlg.querySelector('.lp-body');
  var seal = dlg.querySelector('.lp-seal'), kind = dlg.querySelector('.lp-k'), title = dlg.querySelector('#lp-t');
  var prev = dlg.querySelector('.lp-prev'), next = dlg.querySelector('.lp-next');
  var cur = -1;

  // lanes across the sky (fractions of width) and depth for each lantern
  var LANES_D = [.7, .3, .86, .48, .16, .66, .38, .9], LANES_M = [.38, .66, .5, .3, .7, .44, .6, .52];
  var DEPTH = [1.08, .82, .96, .74, 1.02, .88, .78, 1];
  var TILT = [-3.5, 2.5, -1.5, 4, -2.5, 3, -4, 1.5];

  var lans = items.map(function(it, i){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sl'; b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-label', it.title + ', ' + it.kind.replace(/&ndash;/g, '–') + '. Open');
    var face = it.vid
      ? '<video src="' + it.vid + '" poster="' + it.img + '" muted loop playsinline preload="metadata" aria-hidden="true"></video>'
      : '<img src="' + it.img + '" alt="" loading="lazy" decoding="async">';
    b.innerHTML = '<span class="sl-glow"></span><span class="sl-inner"><span class="sl-cap"></span><span class="sl-paper" style="--ar:' + it.ar + '">' + face
      + '</span><span class="sl-base"><i></i><i></i></span><span class="sl-flame"></span></span>'
      + '<span class="sl-tag"><b>' + it.title + '</b><small>' + it.kind + '</small></span>';
    b.addEventListener('click', function(){ open(i); });
    var L = { el:b, i:i, ar:it.ar, p:i / items.length, held:false, depth:DEPTH[i % DEPTH.length], vid:b.querySelector('video'), playing:false };
    function hold(on){ L.held = on; b.classList.toggle('held', on); }
    b.addEventListener('mouseenter', function(){ hold(true); });
    b.addEventListener('mouseleave', function(){ hold(false); });
    b.addEventListener('focus', function(){ hold(true); });
    b.addEventListener('blur', function(){ hold(false); });
    fly.appendChild(b);
    return L;
  });

  // small far lanterns, decoration only
  var dots = [];
  for (var d = 0; d < 22; d++){
    var e = document.createElement('i'); e.className = 'fl';
    var s = 6 + ((d * 37) % 17); e.style.setProperty('--s', s + 'px'); e.style.setProperty('--o', (.45 + s / 40).toFixed(2));
    if (s < 10) e.style.filter = 'blur(1px)';
    far.appendChild(e);
    dots.push({ el:e, x:((d * 0.61803) % 1), p:((d * 0.37) % 1), sp:.012 + s / 1600, s:s });
  }

  var W = 0, H = 0, mobile = false, last = performance.now(), visible = true;
  function size(){
    W = sky.clientWidth; H = sky.clientHeight; mobile = W < 760;
    // equal area for every design, so wide banners and squarer pages read the same size
    var area = mobile ? Math.pow(W * .92, 2) / 1.6 : Math.pow(Math.min(860, Math.max(480, W * .5)), 2) / 1.6;
    lans.forEach(function(L){ L.w = Math.min(Math.sqrt(area * L.ar), mobile ? W * 1.05 : Math.min(1000, W * .72)) * L.depth; L.el.style.setProperty('--w', L.w.toFixed(0) + 'px'); L.el.style.zIndex = Math.round(L.depth * 10); L.el.style.setProperty('--z', Math.round(L.depth * 10)); });
  }
  function place(L, t){
    var lane = (mobile ? LANES_M : LANES_D)[L.i % 8];
    var h = L.w / L.ar + 90;                    // cap + paper + base + flame + tag
    var span = (H + h + 80) * 1.35;             // a loop is longer than the climb, so lanterns come in a calm stream
    var y = H + 40 - L.p * span;
    var x = lane * W - L.w / 2 + Math.sin(t * .00022 + L.i * 1.9) * (mobile ? 10 : 22);
    // a collage: panels may bleed a little past the edges, each with its own tilt
    x = Math.max(-L.w * .12, Math.min(W - L.w * .88, x));
    var r = TILT[L.i % 8] + Math.sin(t * .00035 + L.i * 1.3) * .8;
    L.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + r.toFixed(2) + 'deg)';
    var on = y < H && y > -h;
    L.el.style.visibility = on ? 'visible' : 'hidden';
    L.el.tabIndex = on ? 0 : -1;
    if (L.vid){
      if (on && !L.playing && !reduce){ var pr = L.vid.play(); if (pr && pr.catch) pr.catch(function(){}); L.playing = true; }
      else if ((!on || reduce) && L.playing){ L.vid.pause(); L.playing = false; }
    }
  }
  function frame(t){
    var dt = Math.min(60, t - last); last = t;
    if (!dlg.open && visible){
      var rate = mobile ? 1 / 70000 : 1 / 90000;
      lans.forEach(function(L){ if (!L.held) L.p = (L.p + dt * rate) % 1; place(L, t); });
      dots.forEach(function(D){
        D.p = (D.p + dt * D.sp / 1000) % 1;
        var y = H - D.p * (H + 60), x = D.x * W + Math.sin(t * .0003 + D.x * 9) * 8;
        D.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      });
    }
    requestAnimationFrame(frame);
  }
  function still(){
    // reduced motion: lanterns rest in place, staggered across the street
    lans.forEach(function(L){ L.p = .12 + (L.i % 4) * .06 + (L.i >= 4 ? .03 : 0); place(L, 0); });
    dots.forEach(function(D){ D.el.style.transform = 'translate3d(' + (D.x * W).toFixed(0) + 'px,' + ((1 - D.p) * H * .7).toFixed(0) + 'px,0)'; });
  }
  size();
  addEventListener('resize', function(){ size(); if (reduce) still(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(sky);
  document.addEventListener('visibilitychange', function(){ last = performance.now(); });
  if (reduce) still(); else requestAnimationFrame(frame);

  // the panel
  function fill(i, swap){
    var it = items[i]; cur = i;
    seal.textContent = it.ch; kind.innerHTML = it.kind; title.textContent = it.title;
    body.innerHTML = ''; body.appendChild(it.tpl.content.cloneNode(true)); body.scrollTop = 0;
    var p = items[(i + items.length - 1) % items.length], n = items[(i + 1) % items.length];
    prev.querySelector('span').textContent = p.title; next.querySelector('span').textContent = n.title;
    prev.setAttribute('aria-label', 'Previous lantern: ' + p.title); next.setAttribute('aria-label', 'Next lantern: ' + n.title);
    [].forEach.call(body.querySelectorAll('video'), function(v){ v.muted = true; if (reduce){ v.removeAttribute('autoplay'); v.pause(); } });
    if (swap && !reduce){ body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap'); }
  }
  var opener = null;
  function open(i){ opener = lans[i].el; fill(i); if (!dlg.open){ dlg.classList.remove('closing'); dlg.showModal(); } }
  function close(){
    if (!dlg.open) return;
    var done = function(){ dlg.classList.remove('closing'); dlg.close(); };
    if (reduce){ done(); return; }
    dlg.classList.add('closing'); setTimeout(done, 210);
  }
  dlg.addEventListener('close', function(){
    [].forEach.call(body.querySelectorAll('video'), function(v){ v.pause(); });
    last = performance.now();
    if (opener && opener.style.visibility !== 'hidden') opener.focus({ preventScroll:true });
  });
  dlg.addEventListener('cancel', function(e){ e.preventDefault(); close(); });
  dlg.addEventListener('click', function(e){ if (e.target === dlg) close(); });
  dlg.querySelector('.lp-x').addEventListener('click', close);
  prev.addEventListener('click', function(){ fill((cur + items.length - 1) % items.length, true); });
  next.addEventListener('click', function(){ fill((cur + 1) % items.length, true); });
  dlg.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') next.click(); else if (e.key === 'ArrowLeft') prev.click(); });

  var h = location.hash.slice(1); if (h){ var at = items.findIndex(function(x){ return x.k === h; }); if (at >= 0) open(at); }
})();
