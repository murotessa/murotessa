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
