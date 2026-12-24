// MUROTESSA shared behaviour: shade selection on product pages + shade explorer.
(function () {
  var WA = 'https://wa.me/923001397233';
  var wa = function (t) { return WA + '?text=' + encodeURIComponent(t); };

  // Floating WhatsApp button: elegant "WhatsApp us" label pops up once per
  // session after a few seconds, then fades away. Dismissible, never blocks.
  var floatBtn = document.querySelector('.wa');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tipSeen = false;
  try { tipSeen = sessionStorage.getItem('muroWaTip') === '1'; } catch (e) {}
  if (floatBtn && !reduced && !tipSeen) {
    setTimeout(function () {
      var tip = document.createElement('div');
      tip.className = 'wa-tip';
      tip.setAttribute('role', 'status');
      var link = document.createElement('a');
      link.href = WA;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'WhatsApp us';
      var close = document.createElement('button');
      close.type = 'button';
      close.setAttribute('aria-label', 'Dismiss');
      close.textContent = '\u00d7';
      tip.appendChild(link);
      tip.appendChild(close);
      document.body.appendChild(tip);
      requestAnimationFrame(function () { tip.classList.add('show'); });
      var hide = function () {
        tip.classList.remove('show');
        try { sessionStorage.setItem('muroWaTip', '1'); } catch (e) {}
        setTimeout(function () { if (tip.parentNode) tip.parentNode.removeChild(tip); }, 650);
      };
      close.addEventListener('click', hide);
      floatBtn.addEventListener('click', hide);
      setTimeout(hide, 7000);
    }, 3500);
  }

  // Product pages: tap a shade chip to select it and prefill the WhatsApp enquiry.
  var chart = document.querySelector('.chips[data-product]');
  if (chart) {
    var product = chart.getAttribute('data-product');
    var sel = document.getElementById('sel');
    var link = document.getElementById('walink');
    chart.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      chart.querySelectorAll('.chip.selected').forEach(function (c) { c.classList.remove('selected'); });
      chip.classList.add('selected');
      var label = chip.getAttribute('data-code') + ' \u00b7 ' + chip.getAttribute('data-name');
      if (sel) sel.innerHTML = 'Selected: <b></b>';
      if (sel) sel.querySelector('b').textContent = label;
      if (link) link.href = wa('Assalamualaikum, I want to enquire about MUROTESSA ' + product + ' shade ' + label);
    });
  }

  // Shade explorer (shades.html): searchable across all shades, links to product pages.
  var all = window.MURO_SHADES, res = document.getElementById('results'), q = document.getElementById('q');
  if (all && res && q) {
    var count = document.getElementById('count');
    var render = function (list) {
      if (count) count.textContent = list.length + ' shade(s) / design(s) found.';
      res.innerHTML = list.slice(0, 240).map(function (x) {
        return '<a class="chip" href="' + x.slug + '.html#shades" title="Open ' + x.p + '">' +
          '<span class="dot" style="background:' + x.h + '"></span>' + x.c + ' \u00b7 ' + x.n +
          ' <span style="color:#96622F">' + x.p + '</span></a>';
      }).join('') || '<p class="lead">No shade found \u2014 try another code or name.</p>';
    };
    var params = new URLSearchParams(location.search);
    var initial = (params.get('q') || '').trim();
    if (initial) q.value = initial;
    var apply = function () {
      var t = q.value.trim().toLowerCase();
      render(t ? all.filter(function (x) {
        return (x.c + ' ' + x.n + ' ' + x.p).toLowerCase().indexOf(t) !== -1;
      }) : all);
    };
    q.addEventListener('input', apply);
    apply();
  }
})();

/* MUROTESSA luxury 3D film hero: reuse finish-card images (no extra payload),
   crossfade film sequence, mouse parallax tilt, scroll parallax. */
(function () {
  var hero = document.getElementById('luxHero');
  if (!hero) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Populate film slides + floating cards from existing card images on this page.
  hero.querySelectorAll('[data-film]').forEach(function (img) {
    var card = document.querySelector('.card[href="' + img.getAttribute('data-film') + '"] img');
    if (card) img.src = card.src;
  });
  var slides = Array.prototype.slice.call(hero.querySelectorAll('.film-slide'));
  var i = 0;
  if (!reduced && slides.length > 1) {
    setInterval(function () {
      slides[i].classList.remove('active');
      i = (i + 1) % slides.length;
      var s = slides[i];
      s.classList.remove('active'); void s.offsetWidth; // restart Ken Burns
      s.classList.add('active');
    }, 7000);
  }
  if (reduced) return;
  var layers = hero.querySelectorAll('[data-depth]');
  var copy = hero.querySelector('.hero-copy');
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (fine) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      layers.forEach(function (el) {
        var d = +el.getAttribute('data-depth');
        el.style.translate = (-x * d) + 'px ' + (-y * d * .7) + 'px';
      });
      if (copy) copy.style.transform = 'rotateY(' + (x * 3.2) + 'deg) rotateX(' + (-y * 2.4) + 'deg)';
    });
    hero.addEventListener('mouseleave', function () {
      layers.forEach(function (el) { el.style.translate = ''; });
      if (copy) copy.style.transform = '';
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      if (y < hero.offsetHeight) {
        hero.querySelector('.film').style.transform = 'translateY(' + (y * .22) + 'px)';
        hero.querySelector('.float-stage').style.transform = 'translateY(' + (y * -.08) + 'px)';
      }
      ticking = false;
    });
  }, { passive: true });
})();

/* Showroom film: reassemble hosted chunks (works on both site addresses) */
(function () {
  var v = document.querySelector('video[data-showroom-film]');
  if (!v || !window.fetch) return;
  var base = v.getAttribute('data-showroom-film');
  var n = parseInt(v.getAttribute('data-chunks') || '0', 10);
  if (!n) return;
  var parts = new Array(n);
  var jobs = [];
  for (var i = 0; i < n; i++) {
    (function (idx) {
      var name = 'chunk-' + (idx < 10 ? '0' : '') + idx + '.bin';
      jobs.push(fetch(base + name).then(function (r) {
        if (!r.ok) throw new Error(name);
        return r.arrayBuffer();
      }).then(function (buf) { parts[idx] = buf; }));
    })(i);
  }
  Promise.all(jobs).then(function () {
    var blob = new Blob(parts, { type: 'video/mp4' });
    v.src = URL.createObjectURL(blob);
    v.style.transition = 'opacity .6s ease';
    v.addEventListener('timeupdate', function () {
      if (v.duration && v.duration - v.currentTime < 0.7) v.style.opacity = '0.25';
      else v.style.opacity = '1';
    });
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }).catch(function () { /* poster remains */ });
})();
