(function(){
  var EPS = window.EPISODES || [];
  var NAMES = window.SEASON_NAMES || {};
  var state = { season: 'all', q: '' };

  var elHead = document.getElementById('view-head');
  var elSeasons = document.getElementById('seasons');
  var elList = document.getElementById('list');
  var elEmpty = document.getElementById('empty');
  var elQ = document.getElementById('q');

  function esc(s){
    return String(s).replace(/[&<>"]/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
    });
  }

  function cleanSubtitle(s){
    return String(s || '').replace(/\s*·\s*学习笔记\s*$/, '').trim();
  }

  function pad2(n){ return (n < 10 ? '0' : '') + n; }

  function seasonsPresent(){
    var set = [];
    EPS.forEach(function(e){ if (set.indexOf(e.season) === -1) set.push(e.season); });
    return set.sort(function(a, b){ return a - b; });
  }

  function seasonCount(s){
    return EPS.filter(function(e){ return e.season === s; }).length;
  }

  function seasonName(s){
    return NAMES[String(s)] || ('第' + s + '季');
  }

  function searchItems(){
    var q = state.q.trim().toLowerCase();
    if (!q) return [];
    return EPS.filter(function(e){
      return (e.title + ' ' + cleanSubtitle(e.subtitle) + ' S' + e.season + 'E' + e.episode)
        .toLowerCase().indexOf(q) !== -1;
    });
  }

  function writeUrl(){
    try {
      var url = new URL(window.location.href);
      if (state.season === 'all') url.searchParams.delete('season');
      else url.searchParams.set('season', state.season);
      url.hash = '';
      history.replaceState(null, '', url.pathname + url.search);
    } catch (err) {}
  }

  function selectSeason(s){
    state.season = s;
    state.q = '';
    elQ.value = '';
    writeUrl();
    renderAll();
  }

  function renderHead(){
    var q = state.q.trim();

    if (q) {
      var results = searchItems();
      elHead.innerHTML =
        '<div><div class="view-kicker">Search · ' + results.length +
        (results.length === 1 ? ' episode' : ' episodes') + '</div>' +
        '<h2 class="view-title">搜索结果</h2></div>' +
        '<div class="view-meta"><button type="button" data-clear>清除搜索</button></div>';
      var clear = elHead.querySelector('[data-clear]');
      if (clear) clear.onclick = function(){
        state.q = '';
        elQ.value = '';
        renderAll();
        elQ.focus();
      };
      return;
    }

    if (state.season === 'all') {
      elHead.innerHTML =
        '<div><div class="view-kicker">Ten seasons · ' + EPS.length + ' episodes</div>' +
        '<h2 class="view-title">十季目录</h2></div>' +
        '<div class="view-meta">点击剧照进入该季</div>';
      return;
    }

    var count = seasonCount(state.season);
    elHead.innerHTML =
      '<div><div class="view-kicker">Season ' + pad2(state.season) + ' · ' + count + ' episodes</div>' +
      '<h2 class="view-title">' + esc(seasonName(state.season)) + '</h2></div>' +
      '<div class="view-meta">' + count + ' 集 · 学习笔记</div>';
  }

  function renderSeasons(){
    if (state.q.trim() || state.season === 'all') {
      elSeasons.innerHTML = '';
      return;
    }

    var html = '<button class="season back" data-s="all">← 十季目录</button>';
    seasonsPresent().forEach(function(s){
      html += '<button class="season' + (state.season === s ? ' active' : '') + '" data-s="' + s +
              '" aria-label="' + esc(seasonName(s)) + '">' + pad2(s) + '</button>';
    });
    elSeasons.innerHTML = html;

    Array.prototype.forEach.call(elSeasons.querySelectorAll('button'), function(b){
      b.onclick = function(){
        selectSeason(b.getAttribute('data-s') === 'all' ? 'all' : Number(b.getAttribute('data-s')));
      };
    });
  }

  function renderSeasonCards(){
    elList.className = 'list seasons';
    elList.innerHTML = seasonsPresent().map(function(s){
      var count = seasonCount(s);
      return '<a class="season-card" href="?season=' + s + '" data-season="' + s + '" aria-label="' +
        esc(seasonName(s)) + '，' + count + ' 集">' +
        '<img class="season-img" src="assets/stills/s' + s + '.jpg?v=20261126o" alt="' +
        esc('《老友记》' + seasonName(s) + ' 剧照') + '" loading="lazy" />' +
        '<span class="season-scrim"></span>' +
        '<span class="season-copy">' +
          '<span class="season-kicker">Season ' + pad2(s) + '</span>' +
          '<span class="season-row">' +
            '<span class="season-name">' + esc(seasonName(s)) + '</span>' +
            '<span class="season-meta">' + count + ' 集' +
              '<svg class="season-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
                '<path d="M5 12h13M13 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/>' +
              '</svg>' +
            '</span>' +
          '</span>' +
        '</span>' +
      '</a>';
    }).join('');
  }

  function renderEpisodes(items){
    if (!items.length) {
      elList.className = 'list episodes';
      elList.innerHTML = '';
      elEmpty.style.display = 'block';
      return;
    }

    elEmpty.style.display = 'none';
    elList.className = 'list episodes';
    elList.innerHTML = items.map(function(e){
      var code = 'S' + pad2(e.season) + 'E' + pad2(e.episode);
      var media = e.img
        ? '<span class="ep-media"><img class="ep-img" src="' + esc(e.img) + '" alt="" loading="lazy" /></span>'
        : '';
      return '<a class="card ep-card' + (e.img ? ' has-img' : '') + '" href="' + e.key + '.html">' +
        media + '<span class="ep-body">' +
        '<span class="code">' + code + '</span>' +
        '<span class="t">' + esc(e.title) + '</span>' +
        '<span class="cn">' + esc(cleanSubtitle(e.subtitle)) + '</span>' +
        '<span class="stats">' + e.scenes + ' 场 · ' + e.dialogues + ' 句台词 · ' + e.vocab + ' 生词</span>' +
        '</span></a>';
    }).join('');
  }

  function renderList(){
    if (state.q.trim()) {
      renderEpisodes(searchItems());
      return;
    }
    if (state.season === 'all') {
      elEmpty.style.display = 'none';
      renderSeasonCards();
      return;
    }
    renderEpisodes(EPS.filter(function(e){ return e.season === state.season; }));
  }

  function renderAll(){
    renderHead();
    renderSeasons();
    renderList();
  }

  elList.addEventListener('click', function(ev){
    var card = ev.target.closest ? ev.target.closest('.season-card') : null;
    if (!card) return;
    ev.preventDefault();
    selectSeason(Number(card.getAttribute('data-season')));
    var head = document.querySelector('.view-head');
    if (head) window.scrollTo({ top: head.offsetTop - 24, behavior: 'smooth' });
  });

  var timer = null;
  elQ.addEventListener('input', function(){
    clearTimeout(timer);
    timer = setTimeout(function(){
      state.q = elQ.value;
      renderAll();
    }, 160);
  });

  try {
    var initial = Number(new URLSearchParams(window.location.search).get('season'));
    if (initial && seasonsPresent().indexOf(initial) !== -1) state.season = initial;
  } catch (err) {}

  renderAll();
})();
