/* Project covers: a still at rest, the motion piece on hover or focus */
(function(){
  if (!matchMedia('(hover: hover)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].forEach.call(document.querySelectorAll('.proj, .case'), function(card){
    var v = card.querySelector('.cover video');
    if (!v) return;
    v.muted = true;
    function on(){ card.classList.add('playing'); try { v.currentTime = 0; } catch(e){} var p = v.play(); if (p && p.catch) p.catch(function(){}); }
    function off(){ card.classList.remove('playing'); v.pause(); }
    card.addEventListener('mouseenter', on); card.addEventListener('mouseleave', off);
    card.addEventListener('focus', on); card.addEventListener('blur', off);
  });
})();

/* Case-study dock: a sections menu (hover or tap) and a back-to-top button */
(function(){
  var secs = [].slice.call(document.querySelectorAll('.cs-sec[id]')).filter(function(s){ return s.querySelector('header h2'); });
  if (secs.length < 2){
    // pages without case sections (the homepage) still get a way back to the top
    var t = document.createElement('nav'); t.className = 'dock'; t.setAttribute('aria-label','Page');
    t.innerHTML = '<button type="button" class="pill top" aria-label="Back to top">&uarr;</button>';
    document.body.appendChild(t);
    var tb = t.querySelector('.top');
    tb.addEventListener('click', function(){ window.scrollTo({ top:0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    var f = function(){ var y = scrollY, h = document.documentElement.scrollHeight - innerHeight; t.classList.toggle('on', y > innerHeight * .8); tb.classList.toggle('end', y > h - 400); };
    addEventListener('scroll', f, { passive:true }); f();
    return;
  }
  var dock = document.createElement('nav'); dock.className = 'dock'; dock.setAttribute('aria-label','Case study sections');
  var items = secs.map(function(s){
    var n = s.querySelector('header i'); var h = s.querySelector('header h2');
    return '<li><a href="#'+s.id+'"><i>'+(n ? n.textContent : '')+'</i>'+h.textContent+'</a></li>';
  }).join('');
  dock.innerHTML = '<div class="dock-sec"><ul>'+items+'</ul><button type="button" class="pill" aria-haspopup="true"><b>Sections</b><span class="cur-name"></span></button></div>'
    + '<button type="button" class="pill top" aria-label="Back to top">&uarr;</button>';
  document.body.appendChild(dock);
  var menu = dock.querySelector('.dock-sec'), cur = dock.querySelector('.cur-name'), top = dock.querySelector('.top');
  var links = [].slice.call(dock.querySelectorAll('.dock-sec a'));
  dock.querySelector('.dock-sec .pill').addEventListener('click', function(){ menu.classList.toggle('open'); });
  links.forEach(function(a){ a.addEventListener('click', function(){ menu.classList.remove('open'); }); });
  top.addEventListener('click', function(){ window.scrollTo({ top:0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  function onScroll(){
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    dock.classList.toggle('on', y > window.innerHeight * 0.6);
    top.classList.toggle('end', y > h - 400);
    var idx = -1; secs.forEach(function(s, i){ if (s.getBoundingClientRect().top < window.innerHeight * 0.35) idx = i; });
    links.forEach(function(a, i){ a.classList.toggle('cur', i === idx); });
    cur.textContent = idx >= 0 ? ' · ' + secs[idx].querySelector('header h2').textContent : '';
  }
  window.addEventListener('scroll', onScroll, { passive:true }); onScroll();
})();

/* Greeting types between Mandarin and English: "你好，我是黃翔晧" <-> "Hi, I'm Howard".
   Used on the homepage and About; on load the Mandarin line types itself in. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  [].forEach.call(document.querySelectorAll('h1'), function(h){
    var segs = [].slice.call(h.querySelectorAll('.tw-t')); var caret = h.querySelector('.caret');
    if (segs.length < 3 || !caret) return;
    if (reduce){ caret.remove(); return; }
    var stop = h.querySelector('.tw.nm .tw-t').textContent.slice(-1) === '。';
    var L = { zh:{ text:['你好','，我是', stop ? '黃翔晧。' : '黃翔晧'], lang:'zh-Hant' },
              en:{ text:['Hi',', I\u2019m\u00a0', stop ? 'Howard.' : 'Howard'], lang:'en' } };
    function put(i){ segs[i].parentNode.appendChild(caret); }
    async function erase(i){ put(i); var t = segs[i].textContent; for (var k = t.length; k > 0; k--){ segs[i].textContent = t.slice(0, k - 1); await sleep(80); } }
    async function type(i, w, lang){ put(i); segs[i].setAttribute('lang', lang); for (var k = 1; k <= w.length; k++){ segs[i].textContent = w.slice(0, k); await sleep(lang === 'en' ? 100 : 160); } }
    async function typeAll(l){ await type(0, l.text[0], l.lang); await type(1, l.text[1], l.lang); await sleep(100); await type(2, l.text[2], l.lang); }
    (async function(){
      // load: start empty, type the Mandarin line in
      segs.forEach(function(s){ s.textContent = ''; });
      h.classList.add('typing-in');
      await sleep(450); await typeAll(L.zh); h.classList.remove('typing-in');
      var cur = 'zh';
      while (true){
        await sleep(cur === 'zh' ? 3000 : 6000);
        var next = cur === 'zh' ? 'en' : 'zh';
        await erase(2); await erase(1); await erase(0);
        h.classList.toggle('en', next === 'en');
        await sleep(200); await typeAll(L[next]); cur = next;
      }
    })();
  });
})();

/* Lantern cursor: the lantern is the pointer. The click point is the tip of its string, so it lands
   exactly where you aim. Nothing lags or swings. Over anything clickable the lantern lights. */
(function(){
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var el = document.createElement('div'); el.className = 'lc'; el.setAttribute('aria-hidden','true');
  el.innerHTML = '<div class="lc-arm"><div class="lc-lan"><i class="lc-glow"></i>'
   + '<svg viewBox="0 0 16 24"><defs>'
   + '<radialGradient id="lcOff" cx="50%" cy="45%" r="62%"><stop offset="0" stop-color="#EFA77A"/><stop offset="1" stop-color="#B8432A"/></radialGradient>'
   + '<radialGradient id="lcOn" cx="50%" cy="45%" r="62%"><stop offset="0" stop-color="#FFF6E0"/><stop offset=".45" stop-color="#FBC274"/><stop offset="1" stop-color="#E0592C"/></radialGradient></defs>'
   + '<rect x="5" y="0" width="6" height="2.4" rx=".6" fill="#B3261E"/>'
   + '<rect x="1" y="2" width="14" height="15" rx="6.5" ry="5.5" fill="url(#lcOff)"/>'
   + '<rect class="lit-body" x="1" y="2" width="14" height="15" rx="6.5" ry="5.5" fill="url(#lcOn)"/>'
   + '<path d="M2.5 7h11M2 11.5h12" stroke="#9E2418" stroke-opacity=".3" stroke-width=".6"/>'
   + '<rect x="5" y="16.6" width="6" height="2.4" rx=".6" fill="#B3261E"/>'
   + '<path d="M8 19v4.4" stroke="#E9A23B" stroke-width="1.4" stroke-linecap="round"/>'
   + '</svg></div></div>';
  document.body.appendChild(el);
  document.documentElement.classList.add('lc-on');
  var x = -100, y = -100;
  var HOT = 'a, button, summary, label, select, [role="button"], [role="tab"], .proj, .case, .pill';
  var queued = false;
  function paint(){ queued = false; el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; }
  addEventListener('mousemove', function(e){
    x = e.clientX; y = e.clientY;
    if (!queued){ queued = true; requestAnimationFrame(paint); }
    el.classList.add('show');
    var t = e.target.closest ? e.target.closest(HOT) : null;
    el.classList.toggle('lit', !!t);
  }, { passive:true });
  document.addEventListener('mouseleave', function(){ el.classList.remove('show'); });
  addEventListener('mousedown', function(){ el.classList.add('press'); });
  addEventListener('mouseup', function(e){
    el.classList.remove('press');
    if (reduce) return;
    for (var i = 0; i < 5; i++){
      var s = document.createElement('span'); s.className = 'lc-spark';
      var a = (i / 5) * Math.PI * 2 + Math.random() * .6, d = 10 + Math.random() * 8;
      s.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;--sx:' + (Math.cos(a) * d).toFixed(1) + 'px;--sy:' + (Math.sin(a) * d).toFixed(1) + 'px';
      document.body.appendChild(s); setTimeout(function(n){ n.remove(); }.bind(null, s), 520);
    }
  });
})();

/* Day / night in Jiufen: the new scene opens as a circle from the toggle */
(function(){
  var btn = document.querySelector('.theme-t');
  if (!btn) return;
  var root = document.documentElement;
  function label(){ var n = root.getAttribute('data-theme') === 'night'; btn.setAttribute('aria-label', n ? 'Switch to day mode' : 'Switch to night mode'); btn.title = n ? 'Day in Jiufen' : 'Night in Jiufen';
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = n ? '#13111B' : '#F7F2E8'; }
  function lanternFx(night, x, y){
    var f = document.createElement('span'); f.className = 'dusk-flare'; f.style.left = x + 'px'; f.style.top = y + 'px';
    document.body.appendChild(f); setTimeout(function(){ f.remove(); }, 950);
    root.classList.remove('igniting','dimming'); void root.offsetWidth;
    root.classList.add(night ? 'igniting' : 'dimming');
    setTimeout(function(){ root.classList.remove('igniting','dimming'); }, 2200);
    if (!night) return;
    // a few sky lanterns drift up from the street, like Pingxi
    for (var i = 0; i < 5; i++){
      (function(i){ setTimeout(function(){
        var s = document.createElement('span'); s.className = 'sky-l';
        var w = 10 + Math.random() * 10;
        s.style.cssText = 'left:' + (8 + Math.random() * 84) + 'vw;top:' + (70 + Math.random() * 25) + 'vh;--w:' + w + 'px;--t:' + (3.6 + Math.random() * 2.2) + 's;--dx:' + (Math.random() * 80 - 40) + 'px;--dy:' + (innerHeight * (.7 + Math.random() * .4)) + 'px;--r:' + (Math.random() * 16 - 8) + 'deg';
        document.body.appendChild(s); setTimeout(function(){ s.remove(); }, 6200);
      }, 300 + i * 260); })(i);
    }
  }
  function apply(night){ if (night) root.setAttribute('data-theme','night'); else root.removeAttribute('data-theme'); try { localStorage.setItem('theme', night ? 'night' : 'day'); } catch(e){} label(); }
  label();
  btn.addEventListener('click', function(){
    var night = root.getAttribute('data-theme') !== 'night';
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce){
      if (!reduce){ var rr = btn.getBoundingClientRect(); lanternFx(night, rr.left + rr.width/2, rr.top + rr.height/2); }
      root.classList.add('theme-fade'); apply(night); setTimeout(function(){ root.classList.remove('theme-fade'); }, 520); return;
    }
    var r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    lanternFx(night, x, y);
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('vt-theme');
    var t = document.startViewTransition(function(){ apply(night); });
    t.finished.finally(function(){ root.classList.remove('vt-theme'); });
    t.ready.then(function(){
      root.animate({ clipPath:['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration:800, easing:'cubic-bezier(.2,.7,.2,1)', pseudoElement:'::view-transition-new(root)' });
    });
  });
})();

/* Work previews play only while on screen, and not at all for reduced motion */
(function(){
  var vids = [].slice.call(document.querySelectorAll('.work-media video, video.rl-vid'));
  if (!vids.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches){ vids.forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); }); return; }
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ var v = e.target; if (e.isIntersecting){ var p = v.play(); if (p && p.catch) p.catch(function(){}); } else v.pause(); }); }, { threshold:.15 });
  vids.forEach(function(v){ v.muted = true; io.observe(v); });
})();


/* Pill nav: the red pill slides from the page you came from to this one,
   a soft pill follows the pointer, and a click stretches it to the target */
(function(){
  var nav = document.querySelector('.pillnav'); if (!nav) return;
  var ind = nav.querySelector('.pn-ind'), hov = document.createElement('span');
  hov.className = 'pn-hov'; hov.setAttribute('aria-hidden','true'); nav.insertBefore(hov, ind);
  var links = [].slice.call(nav.querySelectorAll('a')), cur = nav.querySelector('a[aria-current="page"]');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function box(a){ return { x:a.offsetLeft, w:a.offsetWidth }; }
  function set(el, b){ el.style.setProperty('--x', b.x + 'px'); el.style.setProperty('--w', b.w + 'px'); }
  function mark(a){ links.forEach(function(l){ l.classList.toggle('on', l === a); }); }
  var at = null;
  function go(a, instant){
    if (!a) return;
    var to = box(a);
    if (instant || reduce || !at){ ind.className = 'pn-ind'; set(ind, to); at = to; mark(a); return; }
    var from = at, l = Math.min(from.x, to.x), r = Math.max(from.x + from.w, to.x + to.w);
    ind.className = 'pn-ind stretch'; set(ind, { x:l, w:r - l });
    setTimeout(function(){ ind.className = 'pn-ind anim'; set(ind, to); mark(a); }, 150);
    at = to;
  }
  function start(){
    nav.classList.add('ready');
    if (!cur){ ind.style.opacity = 0; return; }
    var prev = null; try { prev = sessionStorage.getItem('pn-from'); } catch(e){}
    var from = prev && nav.querySelector('a[data-k="' + prev + '"]');
    // where the browser animates pages, the transition already carries the pill: just place it
    if (from && from !== cur && !('onpagereveal' in window)){ go(from, true); requestAnimationFrame(function(){ requestAnimationFrame(function(){ go(cur); }); }); }
    else go(cur, true);
  }
  // place the pill before the first paint, so the page transition captures it in place; re-place once fonts settle
  start();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if (cur) go(nav.querySelector('a.on') || cur, true); });
  links.forEach(function(a){
    a.addEventListener('mouseenter', function(){ set(hov, box(a)); nav.classList.add('hovering'); });
    a.addEventListener('click', function(){
      try { sessionStorage.setItem('pn-from', cur ? cur.getAttribute('data-k') : ''); } catch(e){}
      if (a !== cur && !('onpagereveal' in window)) go(a);
    });
  });
  nav.addEventListener('mouseleave', function(){ nav.classList.remove('hovering'); });
  addEventListener('resize', function(){ var a = nav.querySelector('a.on') || cur; if (a) go(a, true); });
  // pages reached some other way (a project card, the logo) start from Work
  try { if (cur) document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('a[href]'); if (t && !nav.contains(t)) sessionStorage.setItem('pn-from', cur.getAttribute('data-k')); }); } catch(e){}
})();

/* Case-study checkpoints: a stop for the overview and each section,
   filled red as you pass it, shown once the hero scrolls away */
(function(){
  var rl = document.querySelector('.rl'); if (!rl) return;
  var hero = rl.querySelector('.rl-hero');
  var rows = [].slice.call(rl.querySelectorAll('.rl-row')).filter(function(r){ return !r.classList.contains('rl-row-end'); });
  if (!hero || rows.length < 2) return;
  function slug(s){ return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
  hero.id = hero.id || 'overview';
  var stops = [{ el:hero, name:'Overview' }].concat(rows.map(function(r){ var n = r.querySelector('span').textContent.trim(); r.id = r.id || slug(n); return { el:r, name:n }; }));
  var cp = document.createElement('nav'); cp.className = 'cp'; cp.setAttribute('aria-label','Checkpoints');
  cp.innerHTML = '<div class="cp-in"><ol>' + stops.map(function(s){ return '<li><a href="#' + s.el.id + '"><i></i>' + s.name + '</a></li>'; }).join('') + '</ol><span class="cp-track"></span><span class="cp-fill"></span></div>';
  document.body.appendChild(cp);
  var ol = cp.querySelector('ol'), lis = [].slice.call(cp.querySelectorAll('li')), track = cp.querySelector('.cp-track'), fill = cp.querySelector('.cp-fill');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, last = -1;
  function centers(){ return lis.map(function(li){ return li.offsetLeft + li.offsetWidth / 2 - ol.scrollLeft + ol.offsetLeft; }); }
  function tick(){
    var y = innerHeight * .35, idx = 0, frac = 0;
    var tops = stops.map(function(s){ return s.el.getBoundingClientRect().top; });
    for (var i = 0; i < tops.length; i++){ if (tops[i] <= y) idx = i; }
    if (idx < tops.length - 1){ frac = Math.max(0, Math.min(1, (y - tops[idx]) / (tops[idx + 1] - tops[idx]))); }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4){ idx = tops.length - 1; frac = 0; }
    cp.classList.toggle('on', hero.getBoundingClientRect().bottom < 120);
    lis.forEach(function(li, i){ li.classList.toggle('past', i < idx); li.classList.toggle('cur', i === idx); });
    var c = centers(), a = c[0], b = c[c.length - 1];
    track.style.left = a + 'px'; track.style.width = (b - a) + 'px';
    fill.style.left = a + 'px'; fill.style.width = (b - a) + 'px';
    var at = idx < c.length - 1 ? c[idx] + (c[idx + 1] - c[idx]) * frac : b;
    fill.style.setProperty('--p', ((at - a) / (b - a)).toFixed(4));
    if (idx !== last){ last = idx; var li = lis[idx]; var target = li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2;
      if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left:target, behavior: reduce ? 'auto' : 'smooth' }); }
  }
  var q = false; function req(){ if (!q){ q = true; requestAnimationFrame(function(){ q = false; tick(); }); } }
  addEventListener('scroll', req, { passive:true }); addEventListener('resize', req); ol.addEventListener('scroll', req, { passive:true });
  tick();
})();

/* Browsers without cross-page view transitions: a short fade between pages */
(function(){
  if ('onpagereveal' in window) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname === location.pathname || /^mailto:/.test(a.href)) return;
    e.preventDefault(); document.documentElement.classList.add('leaving');
    setTimeout(function(){ location.href = a.href; }, 170);
  });
  addEventListener('pageshow', function(){ document.documentElement.classList.remove('leaving'); });
})();

/* Hanging things swing: lanterns on strings, the About photo, the tool tags.
   A pointer moving past one pushes it the way the pointer is going; it then
   settles like a pendulum. Nothing moves while the pointer is still. */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = [], running = false, last = null, lastT = 0;
  function collect(){ cache = null;
    items = [].slice.call(document.querySelectorAll('svg .ln, [data-swing]')).filter(function(el){
      return el.tagName.toLowerCase() !== 'g' || el.style.getPropertyValue('--ox');
    }).map(function(el){
      var svg = el.ownerSVGElement && el.tagName.toLowerCase() === 'g' ? el.ownerSVGElement : null;
      return { el:el, svg:svg, ox:svg ? parseFloat(el.style.getPropertyValue('--ox')) : 0, oy:svg ? parseFloat(el.style.getPropertyValue('--oy')) : 0,
        f:parseFloat(el.getAttribute('data-swing')) || 1, a:0, v:0 };
    });
  }
  // pivot (where it hangs from) and body centre, in screen pixels
  function geo(it){
    if (it.svg){
      var m = it.svg.getScreenCTM(); if (!m) return null;
      var px = m.a * it.ox + m.c * it.oy + m.e, py = m.b * it.ox + m.d * it.oy + m.f, s = m.d || 1;
      var r = it.el.getBoundingClientRect();
      return { px:px, py:py, bx:r.left + r.width / 2, by:r.top + r.height * .6, len:Math.max(20, r.top + r.height * .6 - py), r:Math.max(70, r.width * 1.2) };
    }
    var b = it.el.getBoundingClientRect(), o = getComputedStyle(it.el).transformOrigin.split(' ');
    var px = b.left + b.width / 2, py = b.top + (parseFloat(o[1]) || 0);
    // a long-stringed lantern: the body is at the bottom
    var by = it.el.classList.contains('h2-lan') ? b.bottom - 30 : b.top + b.height / 2;
    return { px:px, py:py, bx:px, by:by, len:Math.max(24, by - py), r:Math.max(90, Math.min(260, Math.hypot(b.width, b.height) * .6)) };
  }
  var cache = null;
  addEventListener('scroll', function(){ cache = null; }, { passive:true });
  addEventListener('resize', function(){ cache = null; });
  function measure(){ cache = items.map(function(it){ return geo(it); }); }
  function push(x, y, vx){
    if (!cache) measure();
    items.forEach(function(it, i){
      var g = cache[i]; if (!g || g.by < -100 || g.py > innerHeight + 100) return;
      var d = Math.hypot(x - g.bx, y - g.by); if (d > g.r) return;
      var k = 1 - d / g.r;
      it.v += vx * k * k * 260 * it.f * Math.min(1.6, 60 / g.len + .4);
      it.len = g.len;
    });
    if (!running){ running = true; lastT = performance.now(); requestAnimationFrame(step); }
  }
  function step(t){
    var dt = Math.min(.033, (t - lastT) / 1000); lastT = t; var busy = false;
    items.forEach(function(it){
      if (it.a === 0 && it.v === 0) return;
      var k = Math.max(7, Math.min(60, 2400 / (it.len || 60))), c = 1.6 + Math.sqrt(k) * .18;
      it.v += (-k * it.a - c * it.v) * dt; it.a += it.v * dt;
      var lim = 16 * Math.min(1, it.f + .2); if (it.a > lim){ it.a = lim; it.v *= -.3; } else if (it.a < -lim){ it.a = -lim; it.v *= -.3; }
      if (Math.abs(it.a) < .02 && Math.abs(it.v) < .05){ it.a = 0; it.v = 0; }
      else busy = true;
      it.el.style.setProperty('--sw', it.a.toFixed(2) + 'deg');
    });
    if (busy) requestAnimationFrame(step); else running = false;
  }
  addEventListener('pointermove', function(e){
    var t = performance.now();
    if (last && t - last.t < 120){ var vx = (e.clientX - last.x) / Math.max(8, t - last.t); push(e.clientX, e.clientY, Math.max(-3, Math.min(3, vx))); }
    last = { x:e.clientX, y:e.clientY, t:t };
  }, { passive:true });
  // a nudge on scroll, for touch screens only (there's no pointer to swing them)
  var sy = scrollY; if (matchMedia('(hover: none)').matches) addEventListener('scroll', function(){ var d = scrollY - sy; sy = scrollY;
    items.forEach(function(it, i){ it.v += Math.max(-30, Math.min(30, d)) * .12 * (it.f || 1) * (i % 2 ? 1 : -1); });
    if (!running){ running = true; lastT = performance.now(); requestAnimationFrame(step); } }, { passive:true });
  collect();
  window.hhSwingCollect = collect;
})();


/* About photo stack: drag or swipe the top photo away (or use the arrows) and it arcs off, then tucks in
   at the back while the others step forward one after another. The trip video plays only while it's on
   top or peeking out right behind it; it has sound and full screen. */
(function(){
  [].forEach.call(document.querySelectorAll('.ab2-stack'), function(stack){
    var box = stack.querySelector('.st-cards'), cards = [].slice.call(box.querySelectorAll('.st-card'));
    var dots = stack.querySelector('.st-dots'), order = cards.map(function(_, i){ return i; });
    var TILT = [0, 4, -3.5, 2.5, -5], reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, seen = true, busy = false;
    dots.innerHTML = cards.map(function(){ return '<i></i>'; }).join('');
    var pips = [].slice.call(dots.children);
    var vid = box.querySelector('video'), snd = stack.querySelector('.st-snd'), fs = stack.querySelector('.st-fs');
    function slot(ci, k, lift){
      // where card ci sits when it is k deep in the stack (lift: 0..1 pulls it toward the slot in front)
      if (k <= 0) return { x:0, y:0, r:0, s:1 };
      var kk = Math.max(0, k - (lift || 0)), wide = cards[ci].classList.contains('st-wide');
      var sx = (k % 2 ? 1 : -1) * (innerWidth < 760 ? 2 : 4) * Math.min(kk, 2);
      var sy = -(wide && k === 1 ? 18 * Math.min(1, kk) : (kk > 0 ? 3 + kk * 3 : 0));
      return { x:sx, y:sy, r:TILT[k % TILT.length] * Math.min(1, kk), s:1 - kk * .04 };
    }
    function tf(p){ return 'translate(' + p.x.toFixed(2) + '%,' + p.y.toFixed(2) + '%) rotate(' + p.r.toFixed(2) + 'deg) scale(' + p.s.toFixed(3) + ')'; }
    function syncSnd(){ if (!snd || !vid) return; snd.setAttribute('aria-pressed', vid.muted ? 'false' : 'true'); snd.setAttribute('aria-label', vid.muted ? 'Turn sound on' : 'Turn sound off'); }
    function layout(stagger){
      order.forEach(function(ci, k){
        var c = cards[ci];
        c.style.zIndex = cards.length - k;
        c.style.transitionDelay = stagger && !reduce ? (k * 45) + 'ms' : '0ms';
        c.style.transform = tf(slot(ci, k));
        c.style.opacity = k > 3 ? 0 : 1;
        c.classList.toggle('is-front', k === 0);
        c.setAttribute('aria-hidden', k === 0 ? 'false' : 'true');
        var v = c.querySelector('video');
        if (v){ var on = (k <= 1 && seen && !reduce) || document.fullscreenElement === v;
          if (k > 0 && !v.muted){ v.muted = true; syncSnd(); }
          if (on && v.paused){ var p = v.play(); if (p && p.catch) p.catch(function(){}); } else if (!on && !v.paused) v.pause(); }
      });
      pips.forEach(function(p, i){ p.classList.toggle('on', i === order[0]); });
    }
    function next(dir, from){
      if (busy) return; busy = true;
      var ci = order[0], top = cards[ci];
      if (reduce){ order.push(order.shift()); layout(); busy = false; return; }
      // 1. arc off to the side, carrying on from wherever the drag left it
      var out = 'translate(' + (dir * 118) + '%,' + (-8) + '%) rotate(' + (dir * 18) + 'deg) scale(.96)';
      var a = top.animate([{ transform: from || top.style.transform || 'none' }, { transform: out }], { duration:300, easing:'cubic-bezier(.3,.6,.4,1)', fill:'forwards' });
      // the rest step forward while it flies
      order.push(order.shift()); 
      order.forEach(function(cj, k){ if (cj === ci) return; var c = cards[cj]; c.style.zIndex = cards.length - k; c.style.transitionDelay = (k * 45) + 'ms'; c.style.transform = tf(slot(cj, k)); c.style.opacity = k > 3 ? 0 : 1; });
      a.onfinish = function(){
        // 2. tuck in at the back of the stack
        top.style.transition = 'none'; top.style.zIndex = 0; top.style.transform = out; a.cancel();
        void top.offsetWidth; top.style.transition = '';
        layout(false); busy = false;
      };
    }
    function prev(){
      if (busy) return; busy = true;
      var ci = order[order.length - 1], c = cards[ci];
      if (reduce){ order.unshift(order.pop()); layout(); busy = false; return; }
      // it slides out from behind the stack and lands on top
      c.style.transition = 'none'; c.style.zIndex = cards.length + 1; c.style.opacity = 1;
      c.style.transform = 'translate(-118%,-8%) rotate(-18deg) scale(.96)'; void c.offsetWidth; c.style.transition = '';
      order.unshift(order.pop()); layout(true);
      setTimeout(function(){ busy = false; }, 420);
    }
    stack.querySelector('.st-next').addEventListener('click', function(){ next(1); });
    stack.querySelector('.st-prev').addEventListener('click', prev);
    box.tabIndex = 0;
    box.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight'){ e.preventDefault(); next(1); } else if (e.key === 'ArrowLeft'){ e.preventDefault(); prev(); } });
    // drag: the top card follows the finger and tilts; the ones behind lean in as it goes
    var sx = 0, sy = 0, dx = 0, lastX = 0, lastT = 0, vx = 0, drag = null;
    box.addEventListener('pointerdown', function(e){ if (busy) return; var c = cards[order[0]]; if (e.target.closest && e.target.closest('button')) return; if (!c.contains(e.target) && e.target !== box) return;
      drag = c; sx = lastX = e.clientX; sy = e.clientY; dx = 0; vx = 0; lastT = performance.now(); box.classList.add('dragging'); box.setPointerCapture(e.pointerId); });
    box.addEventListener('pointermove', function(e){ if (!drag) return;
      var t = performance.now(); vx = (e.clientX - lastX) / Math.max(1, t - lastT); lastX = e.clientX; lastT = t;
      dx = e.clientX - sx; var dy = (e.clientY - sy) * .25, w = box.clientWidth;
      drag.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (dx / w * 14) + 'deg)';
      var lift = Math.min(1, Math.abs(dx) / (w * .5));
      order.forEach(function(cj, k){ if (k > 0) cards[cj].style.transform = tf(slot(cj, k, lift * .6)); });
    });
    function end(){ if (!drag) return; var c = drag; drag = null; box.classList.remove('dragging');
      var w = box.clientWidth, fling = Math.abs(vx) > .6;
      if (Math.abs(dx) > w * .22 || (fling && Math.abs(dx) > 20)) next((fling ? vx : dx) > 0 ? 1 : -1, c.style.transform);
      else layout(false); }
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
    // a small lift on hover, so it reads as something you can pick up
    box.addEventListener('pointerenter', function(){ if (!drag && !busy) stack.classList.add('peek'); });
    box.addEventListener('pointerleave', function(){ stack.classList.remove('peek'); });
    // sound and full screen for the trip video
    if (vid && snd) snd.addEventListener('click', function(){ vid.muted = !vid.muted; if (!vid.muted){ vid.volume = .8; var p = vid.play(); if (p && p.catch) p.catch(function(){}); } syncSnd(); });
    if (vid && fs) fs.addEventListener('click', function(){
      vid.currentTime = 0; vid.muted = false; syncSnd(); var p = vid.play(); if (p && p.catch) p.catch(function(){});
      if (vid.requestFullscreen) vid.requestFullscreen().catch(function(){}); else if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen(); else if (vid.webkitRequestFullscreen) vid.webkitRequestFullscreen();
    });
    if (vid){ vid.addEventListener('volumechange', syncSnd);
      document.addEventListener('fullscreenchange', function(){ if (!document.fullscreenElement){ vid.controls = false; layout(); } else if (document.fullscreenElement === vid) vid.controls = true; }); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ seen = es[0].isIntersecting; layout(); }).observe(box);
    layout();
  });
})();
