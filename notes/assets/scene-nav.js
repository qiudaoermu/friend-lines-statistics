(function () {
  'use strict';

  var scenes = Array.prototype.slice.call(document.querySelectorAll('section.scene[data-scene]'));
  scenes = scenes.filter(function (sec) {
    var lines = sec.querySelectorAll('.dlg .line');
    for (var i = 0; i < lines.length; i++) {
      var t = (lines[i].textContent || '').replace(/\s+/g, ' ').trim();
      if (t && !/^english synopsis$/i.test(t)) return true;
    }
    return false;
  });
  if (!scenes.length) return;

  var total = scenes.length;
  var current = 0;
  var lockUntil = 0;

  function labelOf(sec) {
    var loc = sec.querySelector('.scene-loc');
    var t = loc ? (loc.textContent || '').trim() : '';
    return t || '本集场景';
  }

  // 右侧场景索引
  var nav = document.createElement('aside');
  nav.className = 'scene-nav';
  nav.setAttribute('aria-label', '场景导航');
  nav.innerHTML = '<div class="scene-nav-head"><b>SCENE INDEX</b><span>场景导航</span></div><div class="scene-nav-list"></div>';
  var list = nav.querySelector('.scene-nav-list');
  var navItems = [];

  // 底部翻场器
  var pager = document.createElement('nav');
  pager.className = 'scene-pager';
  pager.setAttribute('aria-label', '场景翻页');
  pager.innerHTML =
    '<button type="button" class="sp-btn sp-prev" aria-label="上一场">‹</button>' +
    '<div class="sp-mid">SCENE <b class="sp-cur">1</b> / <span class="sp-total">' + total + '</span><i class="sp-bar"><i></i></i></div>' +
    '<button type="button" class="sp-btn sp-next" aria-label="下一场">›</button>';
  var prevBtn = pager.querySelector('.sp-prev');
  var nextBtn = pager.querySelector('.sp-next');
  var curEl = pager.querySelector('.sp-cur');
  var barEl = pager.querySelector('.sp-bar i');

  scenes.forEach(function (sec, i) {
    sec.id = 'scene-' + (i + 1);
    var item = document.createElement('button');
    item.type = 'button';
    item.className = 'scene-nav-item';
    item.setAttribute('data-index', String(i));
    item.innerHTML = '<span class="sn-idx"></span><span class="sn-label"></span>';
    item.querySelector('.sn-idx').textContent = (i + 1) + '/' + total;
    item.querySelector('.sn-label').textContent = labelOf(sec);
    item.addEventListener('click', function () { go(i, true); });
    list.appendChild(item);
    navItems.push(item);
  });

  document.body.appendChild(nav);
  document.body.appendChild(pager);

  function go(i, smooth) {
    i = Math.max(0, Math.min(total - 1, i));
    current = i;
    lockUntil = Date.now() + 700;
    var top = scenes[i].getBoundingClientRect().top + window.pageYOffset - 74;
    window.scrollTo({ top: top, behavior: smooth ? 'smooth' : 'auto' });
    if (smooth) history.replaceState(null, '', '#scene-' + (i + 1));
    paint();
  }

  function paint() {
    curEl.textContent = String(current + 1);
    barEl.style.width = (((current + 1) / total) * 100).toFixed(2) + '%';
    prevBtn.disabled = current <= 0;
    nextBtn.disabled = current >= total - 1;
    navItems.forEach(function (item, i) {
      item.classList.toggle('active', i === current);
      if (i === current) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    var active = navItems[current];
    if (active && nav.classList.contains('scene-nav')) {
      var listTop = list.scrollTop;
      var listH = list.clientHeight;
      var itemTop = active.offsetTop;
      var itemH = active.offsetHeight;
      if (itemTop < listTop || itemTop + itemH > listTop + listH) {
        list.scrollTo({ top: Math.max(0, itemTop - listH / 2 + itemH / 2), behavior: 'smooth' });
      }
    }
  }

  function onScroll() {
    if (Date.now() < lockUntil) return;
    var probe = window.pageYOffset + 100;
    var best = 0;
    for (var i = 0; i < total; i++) {
      var top = scenes[i].getBoundingClientRect().top + window.pageYOffset;
      if (top <= probe) best = i;
    }
    // 页面底部时确保停在最后一场
    if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4) {
      best = total - 1;
    }
    if (best !== current) {
      current = best;
      paint();
    }
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });

  prevBtn.addEventListener('click', function () { go(current - 1, true); });
  nextBtn.addEventListener('click', function () { go(current + 1, true); });

  // 支持直接访问 #scene-3
  var m = /^#scene-(\d+)$/.exec(window.location.hash || '');
  if (m) {
    var start = Math.max(0, Math.min(total - 1, parseInt(m[1], 10) - 1));
    window.setTimeout(function () {
      window.scrollTo({ top: scenes[start].getBoundingClientRect().top + window.pageYOffset - 74, behavior: 'auto' });
      current = start;
      paint();
    }, 0);
  } else {
    paint();
  }
})();
