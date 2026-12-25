// MUROTESSA shared behaviour: shade selection on product pages + shade explorer.
(function () {
  var WA = 'https://wa.me/923001397233';
  var wa = function (t) { return WA + '?text=' + encodeURIComponent(t); };

  // Floating WhatsApp button: no hover heading/tooltip/label (Hasi direction).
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
      var attempt = function (tries) {
        return fetch(base + name).then(function (r) {
          if (!r.ok) throw new Error(name);
          return r.arrayBuffer();
        }).catch(function (e) {
          if (tries > 0) return new Promise(function (res) { setTimeout(res, 800); }).then(function () { return attempt(tries - 1); });
          throw e;
        });
      };
      jobs.push(attempt(3).then(function (buf) { parts[idx] = buf; }));
    })(i);
  }
  Promise.all(jobs).then(function () {
    var blob = new Blob(parts, { type: 'video/mp4' });
    v.src = URL.createObjectURL(blob);
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }).catch(function () { /* poster remains */ });
})();

/* Everwell-class motion: scroll reveals + services slider counter */
(function(){
 var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12}):null;
 document.querySelectorAll('section,.card,.family,.fact,.jstep').forEach(function(el){el.classList.add('reveal');if(io)io.observe(el);else el.classList.add('in')});
 var slides=[].slice.call(document.querySelectorAll('.slider .slide'));if(!slides.length)return;
 slides.forEach(function(s){var c=document.querySelector('.card[href="'+s.getAttribute('data-slide')+'"] img');if(c)s.querySelector('img').src=c.src});
 var i=0,count=document.querySelector('.slider-count b');
 function go(n){slides[i].classList.remove('on');i=(n+slides.length)%slides.length;slides[i].classList.add('on');if(count)count.textContent=i+1;
  var t=document.querySelector('.slider-title'),d=document.querySelector('.slider-desc');
  if(t)t.textContent=slides[i].getAttribute('data-title');if(d)d.textContent=slides[i].getAttribute('data-desc');}
 var prev=document.querySelector('.slider-prev'),next=document.querySelector('.slider-next');
 if(prev)prev.onclick=function(){go(i-1)};if(next)next.onclick=function(){go(i+1)};
 setInterval(function(){go(i+1)},6500);
})();

/* Every-page 3D depth: hero parallax tilt + floating orbs injected */
(function(){
 var hero=document.querySelector('.hero');if(!hero||hero.id==='luxHero')return;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 ['orb-gold','orb-cream'].forEach(function(c){var s=document.createElement('span');s.className='orb '+c;s.style.zIndex=1;hero.appendChild(s)});
 if(window.matchMedia&&matchMedia('(pointer: fine)').matches){
  hero.addEventListener('mousemove',function(e){var r=hero.getBoundingClientRect();
   var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   var d=hero.querySelector(':scope > div');if(d)d.style.transform='rotateY('+(x*4)+'deg) rotateX('+(-y*3)+'deg) translateZ(30px)';
   hero.querySelectorAll('.orb').forEach(function(o,i){o.style.translate=(-x*(30+i*22))+'px '+(-y*22)+'px'})});
  hero.addEventListener('mouseleave',function(){var d=hero.querySelector(':scope > div');if(d)d.style.transform=''});
 }
})();

/* Showroom film: play/pause only, no duration line */
(function(){var v=document.querySelector('video[data-showroom-film]');if(!v)return;v.removeAttribute('controls');var b=document.createElement('button');b.className='film-toggle';b.type='button';b.setAttribute('aria-label','Pause film');b.textContent='❚❚';v.parentNode.appendChild(b);function sync(){b.textContent=v.paused?'▶':'❚❚';b.setAttribute('aria-label',v.paused?'Play film':'Pause film')}b.addEventListener('click',function(){if(v.paused)v.play();else v.pause();sync()});v.addEventListener('play',sync);v.addEventListener('pause',sync);sync()})();

/* Sobha-type theme: arch ribbon, chapter TOC, circular gallery, horizontal panels, zoom-on-scroll */
(function(){
 var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 var chapters=[['Home','index.html'],['Finishes','finishes.html'],['Pietra','pietra.html'],['Hammam','hammam.html'],['Mitti','mitti.html'],['Calce Nuvola','calce-nuvola.html'],['Cemento','cemento.html'],['Roccia','roccia.html'],['Faccia','faccia.html'],['Sasso','sasso.html'],['Velora','velora.html'],['Oro Minerale','oro-minerale.html'],['Sahra','sahra.html'],['Sahra Matt','sahra-matt.html'],['Perla','perla.html'],['Zanzibar','zanzibar.html'],['Velluto','velluto.html'],['Stencilia','stencilia.html'],['Shade Explorer','shades.html'],['About','about.html'],['Showroom','contact.html']];
 var header=document.querySelector('header');
 if(header){var b=document.createElement('button');b.className='chapter-btn';b.type='button';b.textContent='CHAPTERS';header.appendChild(b);
  var toc=document.createElement('div');toc.className='toc';toc.setAttribute('role','dialog');toc.setAttribute('aria-label','Chapters');
  toc.innerHTML='<button class="toc-close" aria-label="Close chapters">✕</button><p class="kicker light">MUROTESSA · TABLE OF CONTENTS</p><h2>Chapters of texture</h2><div class="toc-grid">'+chapters.map(function(c,i){return '<a href="'+c[1]+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+c[0].toUpperCase()+'</a>'}).join('')+'</div>';
  document.body.appendChild(toc);
  b.onclick=function(){toc.classList.add('open')};
  toc.querySelector('.toc-close').onclick=function(){toc.classList.remove('open')};
  addEventListener('keydown',function(e){if(e.key==='Escape')toc.classList.remove('open')});
 }
 var rail=document.createElement('div');rail.className='chapter-rail';rail.textContent='MUROTESSA — ITALIAN TEXTURE FINISHES';document.body.appendChild(rail);
 document.querySelectorAll('.hero').forEach(function(hero){
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 600 600');svg.setAttribute('class','arch-ribbon');svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path class="rib rib3" d="M300 560 V250 a150 150 0 0 1 300 0 V560"/><path class="rib rib1" d="M300 560 V230 a170 170 0 0 1 340 0 V560" transform="translate(-170,0)"/><path class="rib rib2" d="M300 560 V210 a190 190 0 0 1 380 0 V560" transform="translate(-190,0)"/>';
  hero.appendChild(svg);
 });
 var arch=document.getElementById('archGallery');
 if(arch){['calce-nuvola.html','velora.html','stencilia.html','sasso.html'].forEach(function(href){
  var card=document.querySelector('.card[href="'+href+'"]');if(!card)return;
  var img=card.querySelector('img'),h=card.querySelector('h3'),sub=card.querySelector('p b');
  var a=document.createElement('a');a.className='arch-panel';a.href=href;
  a.innerHTML='<figure><img alt=""></figure><span></span><small></small>';
  a.querySelector('img').src=img?img.src:'';a.querySelector('img').alt=h?h.textContent+' finish':'';
  a.querySelector('span').textContent=h?h.textContent:'';a.querySelector('small').textContent=sub?sub.textContent:'';
  arch.appendChild(a);});}
 document.querySelectorAll('.hpanel').forEach(function(p){var c=document.querySelector('.card[href="'+p.getAttribute('data-h')+'"] img');if(c)p.style.backgroundImage='url('+c.src+')'});
 if(!reduced){var tick=false;addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){
   document.querySelectorAll('.hero > img,.slider .slide.on img').forEach(function(img){var r=img.parentElement.getBoundingClientRect();var p=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height)));img.style.transform='scale('+(1.06+p*.12)+') translateY('+(p*26)+'px)'});
   tick=false})},{passive:true})}
})();

/* Finishes page family filter */
(function(){var bar=document.querySelector('.finish-filters');if(!bar)return;
 bar.addEventListener('click',function(e){var b=e.target.closest('.ffilter');if(!b)return;
  bar.querySelectorAll('.ffilter').forEach(function(x){x.classList.remove('on')});b.classList.add('on');
  var f=b.getAttribute('data-filter');
  document.querySelectorAll('#finishGrid .card').forEach(function(c){
   c.style.display=(f==='all'||c.getAttribute('data-family')===f)?'':'none';});});})();
