/* Play: strings the lanterns along wires (4 a string on wide screens,
   2 on phones), lights them one by one, and opens a panel per lantern */
(function(){
  var lines = document.querySelector('.al-lines'); if (!lines) return;
  var items = [].slice.call(document.querySelectorAll('template[data-k]')).map(function(t){
    return { k:t.dataset.k, ch:t.dataset.char, title:t.dataset.title, kind:t.dataset.kind, tpl:t };
  });
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dlg = document.querySelector('.lp'), body = dlg.querySelector('.lp-body');
  var seal = dlg.querySelector('.lp-seal'), kind = dlg.querySelector('.lp-k'), title = dlg.querySelector('#lp-t');
  var prev = dlg.querySelector('.lp-prev'), next = dlg.querySelector('.lp-next');
  var cur = -1, perRow = 0;
  // string lengths: a calm, uneven rhythm so the lanterns don't line up like a grid
  var lens = [26, 52, 18, 40, 34, 14, 48, 24];

  function build(){
    var k = innerWidth < 760 ? 2 : 4; if (k === perRow) return; perRow = k;
    lines.innerHTML = '';
    for (var r = 0; r * k < items.length; r++){
      var row = document.createElement('div'); row.className = 'al-row';
      var sag = 44 + (r % 2) * 8, H = 64; row.dataset.sag = sag;
      row.innerHTML = '<svg class="al-wire" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q50 ' + (4 + sag * 2) + ' 100 4"/></svg><div class="al-lans" style="--k:' + k + '"></div>';
      var wrap = row.querySelector('.al-lans');
      items.slice(r * k, r * k + k).forEach(function(it, j){
        var i = r * k + j;
        // where the lantern's column meets the wire: the wire spans 104% of the row, from -2%
        var b = document.createElement('button'); b.type = 'button'; b.className = 'lan'; b.dataset.i = i;
        b.setAttribute('aria-haspopup', 'dialog');
        b.style.setProperty('--len', lens[i % lens.length] + 'px'); b.style.setProperty('--d', (i * 110) + 'ms');
        b.innerHTML = '<span class="lan-str"></span><span class="lan-b"><b lang="zh-Hant" aria-hidden="true">' + it.ch + '</b></span><span class="lan-tas"></span><span class="lan-pool"></span>'
          + '<span class="lan-tag"><b>' + it.title + '</b><small>' + it.kind + '</small></span>';
        if (i === cur && dlg.open) b.classList.add('open');
        b.addEventListener('click', function(){ open(i); });
        wrap.appendChild(b);
      });
      lines.appendChild(row);
    }
  }

  // hang each lantern from the point where its column meets the wire
  function place(){
    [].forEach.call(lines.querySelectorAll('.al-row'), function(row){
      var w = row.querySelector('.al-wire').getBoundingClientRect(), sag = +row.dataset.sag;
      [].forEach.call(row.querySelectorAll('.lan'), function(b){
        var r = b.getBoundingClientRect(), t = (r.left + r.width / 2 - w.left) / w.width;
        b.style.setProperty('--y', (4 + 4 * t * (1 - t) * sag).toFixed(1) + 'px');
      });
    });
  }

  function fill(i, swap){
    var it = items[i]; cur = i;
    seal.textContent = it.ch; kind.innerHTML = it.kind; title.textContent = it.title;
    body.innerHTML = ''; body.appendChild(it.tpl.content.cloneNode(true)); body.scrollTop = 0;
    var p = items[(i + items.length - 1) % items.length], n = items[(i + 1) % items.length];
    prev.querySelector('span').textContent = p.title; next.querySelector('span').textContent = n.title;
    prev.setAttribute('aria-label', 'Previous lantern: ' + p.title); next.setAttribute('aria-label', 'Next lantern: ' + n.title);
    [].forEach.call(lines.querySelectorAll('.lan'), function(b){ b.classList.toggle('open', +b.dataset.i === i); });
    [].forEach.call(body.querySelectorAll('video'), function(v){ v.muted = true; if (reduce){ v.removeAttribute('autoplay'); v.pause(); } });
    if (swap && !reduce){ body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap'); }
  }
  function open(i){ fill(i); if (!dlg.open){ dlg.classList.remove('closing'); dlg.showModal(); } }
  function close(){
    if (!dlg.open) return;
    var done = function(){ dlg.classList.remove('closing'); dlg.close(); };
    if (reduce){ done(); return; }
    dlg.classList.add('closing'); setTimeout(done, 210);
  }
  dlg.addEventListener('close', function(){
    [].forEach.call(body.querySelectorAll('video'), function(v){ v.pause(); });
    var b = lines.querySelector('.lan.open'); [].forEach.call(lines.querySelectorAll('.lan'), function(x){ x.classList.remove('open'); });
    if (b) b.focus({ preventScroll:true });
  });
  dlg.addEventListener('cancel', function(e){ e.preventDefault(); close(); });
  dlg.addEventListener('click', function(e){ if (e.target === dlg) close(); });
  dlg.querySelector('.lp-x').addEventListener('click', close);
  prev.addEventListener('click', function(){ fill((cur + items.length - 1) % items.length, true); });
  next.addEventListener('click', function(){ fill((cur + 1) % items.length, true); });
  dlg.addEventListener('keydown', function(e){
    if (e.key === 'ArrowRight'){ next.click(); } else if (e.key === 'ArrowLeft'){ prev.click(); }
  });

  build(); place();
  addEventListener('resize', function(){ build(); place(); });
  // dusk: light the street once it's in view
  requestAnimationFrame(function(){ setTimeout(function(){ lines.classList.add('lit'); }, reduce ? 0 : 250); });
  // deep link: play.html#orbit opens that lantern
  var h = location.hash.slice(1); if (h){ var at = items.findIndex(function(x){ return x.k === h; }); if (at >= 0) open(at); }
})();
