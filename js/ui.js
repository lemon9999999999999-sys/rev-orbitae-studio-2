(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var body = document.body;

  function letters(text) {
    return text.split(' ').map(function (w, wi) {
      return '<span class="wd" style="display:inline-block;white-space:nowrap">' + w.split('').map(function (c, i) {
        var ch = c === '&' ? '&amp;' : c;
        return '<span class="ch"><span data-c="' + ch + '" style="transition-delay:' + (i * 22) + 'ms">' + ch + '</span></span>';
      }).join('') + '</span>';
    }).join('<span class="sp-ch"></span>');
  }

  var list = $('#projects');
  CFG.projects.forEach(function (p, i) {
    var li = document.createElement('li');
    li.className = 'prow'; li.dataset.img = p.img;
    li.innerHTML = '<span class="no">' + String(i + 1).padStart(2, '0') + '</span><span class="tt">' + letters(p.name) + '</span><span class="tags">' + p.tags + '</span>';
    list.appendChild(li);
  });

  var peek = $('#peek'), pimg = $('img', peek), px = 0, py = 0, tx = 0, ty = 0;
  list.addEventListener('pointerover', function (e) {
    var r = e.target.closest('.prow'); if (!r) return;
    pimg.src = r.dataset.img; peek.classList.add('on'); peek.style.scale = 1;
  });
  list.addEventListener('pointerleave', function () { peek.classList.remove('on'); peek.style.scale = .6; });
  addEventListener('pointermove', function (e) { tx = e.clientX + 24; ty = e.clientY - 90; });
  (function mv() {
    px += (tx - px) * .14; py += (ty - py) * .14;
    peek.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
    requestAnimationFrame(mv);
  })();

  var big = $('#bigWords');
  big.innerHTML = big.textContent.trim().split(' ').map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
  var words = big.querySelectorAll('.w'), stepEl = $('.step');
  var lets = $('#lets');
  lets.innerHTML = lets.textContent.split(' ').map(function (w) {
    return '<span style="white-space:nowrap">' + w.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</span>';
  }).join(' ');

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  var contact = $('#contact'), hdr = $('.hdr'), lastY = 0;
  function onScroll() {
    var y = scrollY, r = stepEl.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    var n = Math.floor(p * 1.25 * words.length);
    words.forEach(function (w, i) { w.classList.toggle('on', i < n + (p > 0 ? 1 : 0)); });
    var dark = contact.getBoundingClientRect().top < innerHeight * .55;
    body.classList.toggle('is-dark', dark);
    if (window.SCN) SCN.target = dark ? 1 : 0;
    if (!body.classList.contains('menu-open')) hdr.classList.toggle('hide', y > lastY && y > 200);
    lastY = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var btn = $('#menuBtn');
  function menu(open) {
    body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); $('#menu').setAttribute('aria-hidden', !open);
    body.style.overflow = open ? 'hidden' : '';
  }
  btn.addEventListener('click', function () { menu(!body.classList.contains('menu-open')); });
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = $(a.getAttribute('href')); if (!t) return;
      e.preventDefault(); menu(false);
      setTimeout(function () { t.scrollIntoView({ behavior: 'smooth' }); }, 120);
    });
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); reel(false); } });

  var toast = $('#toast');
  document.querySelectorAll('.news').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); toast.textContent = 'thanks, you are on the list'; toast.classList.add('on');
      f.reset(); setTimeout(function () { toast.classList.remove('on'); }, 2800);
    });
  });

  var rEl = $('#reel'), rc = $('#reelCv'), ctx = rc.getContext('2d'), raf = 0;
  function draw(t) {
    var w = rc.width = innerWidth, h = rc.height = innerHeight, cx = w / 2, cy = h / 2;
    ctx.fillStyle = '#06070c'; ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 14; i++) {
      var a = t / 1400 + i * .45, r = Math.min(w, h) * (.08 + i * .035);
      ctx.strokeStyle = 'hsla(' + (220 + i * 9) + ',90%,65%,' + (.9 - i * .05) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.5, r * .6, a, 0, 6.283); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + Math.cos(a * 2) * r * 1.5 * Math.cos(a), cy + Math.sin(a * 2) * r * .6, 4, 0, 6.283); ctx.fill();
    }
    ctx.fillStyle = '#fff'; ctx.font = '500 ' + Math.min(w * .09, 90) + 'px Instrument Sans,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('orbitae reel 2026', cx, cy + Math.min(w, h) * .5 - 20);
    raf = requestAnimationFrame(draw);
  }
  function reel(on) {
    rEl.classList.toggle('on', on); cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(draw);
  }
  $('#reelBtn').addEventListener('click', function () { reel(true); });
  $('#reelX').addEventListener('click', function () { reel(false); });

  var num = $('#ldNum'), t0 = performance.now(), dur = CFG.loaderMs;
  (function tick(now) {
    var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    num.textContent = Math.round(e * 100);
    if (k < 1) return requestAnimationFrame(tick);
    $('#loader').classList.add('out'); body.classList.remove('is-loading');
    setTimeout(function () { $('#loader').remove(); }, 1300);
  })(t0);
})();
