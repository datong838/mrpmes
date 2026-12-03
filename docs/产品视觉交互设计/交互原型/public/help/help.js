/* 平台级两处低调入口，都挂在 Shadow DOM 里：
 *
 *  1) 右上角「简介」（书本）——A1–A4 四集讲稿的浓缩，点开读（跨页面，平台级）
 *  2) 右上角「整站视频」（卡片）——跳整站视频目录（67 集 · 按集/按场次）
 *  3) 右下角「?」——这一页的讲稿要点（页内，跟随路由）
 *
 * 约束：
 *   - 页面样式进不来、这里样式出不去，不会撞上 .drawer/.scrim/.hint 那套全局类。
 *   - 宿主是 pointer-events:none 的透明层，只有按钮和抽屉自己能点，页面照常交互。
 *   - 播放器在跑的时候（window.__show 存在）两个入口都收起来，免得入镜。
 */
(function () {
  'use strict';

  var src = document.currentScript;
  var base = src && src.src ? src.src.replace(/[^/]*$/, '') : '/help/';
  var host, root, btn, topBtn, vidBtn, layer, titleEl, subEl, bodyEl, metaEl, footEl;
  var docs = null, exec = null, vidx = null;
  var curRoute = null;
  var open = false;
  var mode = 'page';

  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box;margin:0;padding:0}',
    '.ico{width:16px;height:16px;flex-shrink:0;opacity:.92}',
    /* 右上角：和「查找 / 一厂 / 张工」同一行，字号比它们小半号 */
    '.top{position:fixed;display:grid;place-items:center;width:30px;height:30px;',
    '  padding:0;border:1px solid transparent;border-radius:6px;background:none;',
    '  color:#6b7e9d;font:500 12.5px/1 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;',
    '  cursor:pointer;pointer-events:auto;white-space:nowrap;letter-spacing:.2px;',
    '  transition:background .15s,color .15s,border-color .15s}',
    '.top:hover{background:#eef3fd;color:#27489c;border-color:#dde7f8}',
    '.top[hidden],.q[hidden]{display:none!important}',
    /* 右下角问号：22px，常态几乎融进背景 */
    '.q{position:fixed;right:27px;bottom:74px;width:23px;height:23px;border-radius:50%;',
    '  border:1px solid rgba(106,127,158,.62);background:rgba(255,255,255,.86);',
    '  color:#71849f;font:700 12.5px/1 -apple-system,"PingFang SC",sans-serif;',
    '  display:grid;place-items:center;cursor:pointer;opacity:.56;padding-bottom:1px;',
    '  transition:opacity .18s,border-color .18s,color .18s;pointer-events:auto;',
    '  -webkit-appearance:none;outline:none}',
    '.q:hover,.q:focus-visible{opacity:1;border-color:#8ea6d6;color:#27489c}',
    '.mask{position:fixed;inset:0;background:rgba(20,32,54,.22);opacity:0;',
    '  transition:opacity .22s;pointer-events:none}',
    '.wrap[data-open="1"] .mask{opacity:1;pointer-events:auto}',
    '.drawer{position:fixed;top:0;right:0;height:100%;width:min(520px,92vw);',
    '  background:#fff;border-left:1px solid #dde5f1;box-shadow:-18px 0 48px rgba(20,45,82,.13);',
    '  transform:translateX(100%);transition:transform .26s cubic-bezier(.22,.8,.28,1);',
    '  display:flex;flex-direction:column;pointer-events:auto;',
    '  font:400 14px/1.85 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#2c3f5c}',
    '.wrap[data-open="1"] .drawer{transform:none}',
    '.hd{padding:20px 22px 15px;border-bottom:1px solid #e8eef7;display:flex;align-items:flex-start;gap:12px}',
    '.hd .txt{flex:1;min-width:0}',
    '.eyebrow{font-size:10px;letter-spacing:2px;color:#96a5bd;margin-bottom:5px}',
    '.hd h1{font-size:19px;line-height:1.4;font-weight:650;color:#16283f;letter-spacing:-.2px}',
    '.hd .sub{font-size:11.5px;color:#8d9cb4;margin-top:4px}',
    '.x{width:26px;height:26px;border:0;background:none;color:#93a3ba;font-size:19px;line-height:1;',
    '  cursor:pointer;border-radius:5px;flex-shrink:0}',
    '.x:hover{background:#f0f4fb;color:#27489c}',
    '.bd{flex:1;overflow:auto;padding:18px 22px 26px;overscroll-behavior:contain}',
    '.entry+.entry{margin-top:22px;padding-top:20px;border-top:1px dashed #e4ebf5}',
    '.eh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:9px}',
    '.ep{font:600 11px/1 ui-monospace,Menlo,monospace;color:#27489c;background:#eef3ff;',
    '  border-radius:4px;padding:4px 6px;letter-spacing:.4px}',
    '.et{font-size:12px;color:#6d7f9b}',
    '.role{font-size:10px;color:#8c7a4e;background:#fdf8ec;border:1px solid #f2e7cb;',
    '  border-radius:10px;padding:2px 7px}',
    '.entry p{font-size:13.5px;line-height:1.95;color:#33486a;margin:0 0 11px;text-align:justify}',
    '.entry p:last-child{margin-bottom:0}',
    /* 简介视图：节标题更醒目，底部给一个去对应页面的口 */
    '.sec+.sec{margin-top:24px;padding-top:22px;border-top:1px dashed #e4ebf5}',
    '.st{display:flex;align-items:baseline;gap:9px;margin-bottom:10px}',
    '.st h2{font-size:15px;font-weight:650;color:#1b2f4a;letter-spacing:-.1px}',
    '.sec p{font-size:13.5px;line-height:1.95;color:#33486a;margin:0 0 11px;text-align:justify}',
    '.go{display:inline-flex;align-items:center;gap:5px;margin-top:12px;font-size:11.5px;',
    '  color:#4a6fa8;background:#f4f7fe;border:1px solid #e2eaf9;border-radius:5px;',
    '  padding:5px 9px;cursor:pointer;text-decoration:none}',
    '.go:hover{background:#eaf1fd;border-color:#cfdcf5;color:#27489c}',
    '.vrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px}',
    '.vbtn{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:13px;',
    '  border:1px solid #d7e2f3;background:#f6f9ff;color:#27489c;font-size:11.5px;cursor:pointer}',
    '.vbtn:hover{background:#eaf1fd;border-color:#c6d7f2}',
    '.vbtn.on{background:#27489c;border-color:#27489c;color:#fff}',
    '.vbtn .ic{font-size:9px;line-height:1}',
    '.vbtn.cur{border-color:#b9cdf0;background:#fff;box-shadow:inset 0 0 0 1px #dbe6fa}',
    '.vbtn .tag{font-style:normal;font-size:9.5px;color:#27489c;background:#e8f0fe;border-radius:7px;padding:1px 5px;margin-left:3px}',
    '.vsep{width:1px;height:16px;background:#e2e9f4;margin:0 2px}',
    '.vbtn.ghost{background:#fff;color:#4a6284;border-color:#e2e9f4}',
    '.vbtn.ghost:hover{background:#f6f9ff;color:#27489c;border-color:#cfdcf5}',
    '.vplay{margin:0 0 14px}',
    '.vplay video{width:100%;display:block;border-radius:8px;background:#000;aspect-ratio:16/9}',
    '.vhint{font-size:10.5px;color:#8a9bb5;margin-top:5px}',
    '.ft{border-top:1px solid #eef2f8;padding:11px 22px;font-size:10.5px;color:#9aa8bd;',
    '  display:flex;justify-content:space-between;align-items:center;gap:10px;line-height:1.6}',
    '.ft .from{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ft a.cat{color:#6d84a8;text-decoration:none;border-bottom:1px dotted #c9d6ea;white-space:nowrap}',
    '.ft a.cat:hover{color:#27489c;border-color:#8ea6d6}',
    '.ft .tail{display:flex;align-items:center;gap:10px;flex-shrink:0}',
    '@media(max-width:600px){.drawer{width:100vw}.bd{padding:14px 16px 20px}}'
  ].join('');

  var ICON_BOOK = '<svg class="ico" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">' +
    '<path d="M232,56H160a32,32,0,0,0-32,32,32,32,0,0,0-32-32H24a8,8,0,0,0-8,8V192a8,8,0,0,0,8,8h72a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V64A8,8,0,0,0,232,56ZM120,185.6A39.8,39.8,0,0,0,96,176H32V72H96a24,24,0,0,1,24,24Zm104-9.6H160a39.8,39.8,0,0,0-24,9.6V96a24,24,0,0,1,24-24h64Z"/></svg>';
  /* 整站视频目录入口：卡片带播放三角（居中），和书本图标同一族 */
  var ICON_VIDEO = '<svg class="ico" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">' +
    '<path d="M220,60H36a20,20,0,0,0-20,20v96a20,20,0,0,0,20,20H220a20,20,0,0,0,20-20V80A20,20,0,0,0,220,60Zm0,116H36V80H220Z"/>' +
    '<path d="M104,100l48,28-48,28Z"/></svg>';

  function mount() {
    host = document.createElement('div');
    host.id = 'ahelp-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:1300;pointer-events:none';  // 页面「聊」浮标是 1100
    document.body.appendChild(host);
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML =
      '<style>' + CSS + '</style>' +
      '<div class="wrap" data-open="0">' +
      '  <div class="mask"></div>' +
      '  <aside class="drawer" role="dialog" aria-modal="true">' +
      '    <div class="hd"><div class="txt"><div class="eyebrow"></div>' +
      '      <h1></h1><div class="sub"></div></div>' +
      '      <button class="x" aria-label="关闭">×</button></div>' +
      '    <div class="bd"></div>' +
      '    <div class="ft"><span class="from"></span><span class="tail">' +
      '      <span class="esc">Esc 关闭</span>' +
      '      <a class="cat" href="/help/video-catalog.html" target="_blank" rel="noopener">全部视频 ›</a>' +
      '    </span></div>' +      '  </aside>' +
      '</div>' +
      '<button class="top" title="简介 · 这套系统在解决什么" aria-label="简介" hidden>' + ICON_BOOK + '</button>' +
      '<button class="top vid" title="整站视频 · 按集/按场次看讲解" aria-label="整站视频" hidden>' + ICON_VIDEO + '</button>' +
      '<button class="q" title="这一页在讲什么" aria-label="这一页在讲什么" hidden>?</button>';

    btn = root.querySelector('.q');
    topBtn = root.querySelector('.top:not(.vid)');
    vidBtn = root.querySelector('.top.vid');
    layer = root.querySelector('.wrap');
    titleEl = root.querySelector('.hd h1');
    subEl = root.querySelector('.hd .sub');
    bodyEl = root.querySelector('.bd');
    metaEl = root.querySelector('.from');
    footEl = root.querySelector('.esc');

    btn.addEventListener('click', function (e) { e.stopPropagation(); open ? close() : openIt('page'); });
    topBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      (open && mode === 'exec') ? close() : openIt('exec');
    });
    /* 整站视频：直接跳目录页（新开标签），不占抽屉 */
    vidBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      window.open(base + 'video-catalog.html', '_blank', 'noopener');
    });
    root.querySelector('.x').addEventListener('click', close);
    root.querySelector('.mask').addEventListener('click', close);
    layer.querySelector('.drawer').addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open) { e.stopPropagation(); close(); }
    }, true);
  }

  /* 右上角入口贴着 account-area 左边摆：topbar 是 space-between，那块本来就是空的。
   * 两个图标并排：视频目录（vid）在简介（book）左边，中间留 6px，同一行同一高。 */
  function placeTop() {
    var ac = document.querySelector('.account-area');
    if (!ac || !ac.getBoundingClientRect().width) { topBtn.hidden = true; vidBtn.hidden = true; return; }
    var r = ac.getBoundingClientRect();
    var show = !playing() && !open;
    var rightBase = Math.max(8, window.innerWidth - r.left + 14);
    topBtn.style.right = rightBase + 'px';
    vidBtn.style.right = (rightBase + 36) + 'px';   // 30px 按钮宽 + 6px 间隙
    topBtn.style.top = (r.top + 1) + 'px';
    vidBtn.style.top = (r.top + 1) + 'px';
    topBtn.hidden = !show;
    vidBtn.hidden = !show;
  }

  function route() {
    return (location.hash || '').replace(/^#/, '').split(/[/?]/)[0];
  }

  function load(cb) {
    var need = 0;
    var done = function () { if (--need <= 0) cb(); };
    if (!docs) {
      need++;
      fetch(base + 'help-docs.json', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (j) { docs = j || {}; })
        .catch(function () { docs = {}; }).then(done);
    }
    if (!exec) {
      need++;
      fetch(base + 'exec-view.json', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { exec = j || null; })
        .catch(function () { exec = null; }).then(done);
    }
    if (!vidx) {
      need++;
      fetch(base + 'video-index.json', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { vidx = j || null; })
        .catch(function () { vidx = null; }).then(done);
    }
    if (need === 0) cb();
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }


  function fmtDur(x) {
    x = Math.round(x || 0);
    return Math.floor(x / 60) + ':' + ('0' + (x % 60)).slice(-2);
  }

  function epData(ep) {
    return vidx && vidx.eps ? vidx.eps[ep] : null;
  }

  function vrow(ep, shot) {
    var d = epData(ep);
    if (!d) return '';
    var html = '<div class="vrow" data-ep="' + esc(ep) + '">';
    var c = null;
    if (shot != null) {
      (d.clips || []).forEach(function (x) { if (x.shot === shot) c = x; });
    }
    // 「本节」不单独出一个按钮——它就是下面某一节，重复出按钮反而让人以为多了一层。
    // 这里只把对应那一节高亮并打「本节」标签。
    var chips = '';
    (d.clips || []).forEach(function (x) {
      var isCur = c && x.shot === c.shot;
      chips += '<button class="vbtn' + (isCur ? ' cur' : '') + '" data-src="/' + esc(x.file) +
        '" data-label="' + esc(ep + ' 节' + x.shot) + '"><span class="ic">▶</span>节' + x.shot +
        ' ' + fmtDur(x.dur) + (isCur ? '<i class="tag">本节</i>' : '') + '</button>';
    });
    if (chips) html += chips;
    // 整集是"粗一级"的入口，放到最后，不用夹在细片段中间
    html += '<span class="vsep"></span>';
    html += '<button class="vbtn ghost" data-src="/' + esc(d.full) + '" data-label="' + esc(ep) + ' 整集">' +
      '<span class="ic">▶</span>整集 ' + fmtDur(d.fullDur) + '</button>';
    html += '</div><div class="vplay" hidden></div>';
    return html;
  }

  function bindVideos() {
    bodyEl.querySelectorAll('.vrow').forEach(function (row) {
      var play = row.nextElementSibling;
      row.querySelectorAll('.vbtn').forEach(function (b) {
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var src = b.getAttribute('data-src');
          var wasOn = b.classList.contains('on');
          row.querySelectorAll('.vbtn').forEach(function (x) { x.classList.remove('on'); });
          if (wasOn) { play.hidden = true; play.innerHTML = ''; return; }
          b.classList.add('on');
          play.hidden = false;
          play.innerHTML = '<video controls autoplay playsinline preload="auto" src="' + src + '"></video>' +
            '<div class="vhint">' + esc(b.getAttribute('data-label')) + ' · 录屏原声</div>';
        });
      });
    });
  }

  function renderPage(rt) {
    var d = docs && docs[rt];
    if (!d || !d.entries || !d.entries.length) return false;
    root.querySelector('.eyebrow').textContent = '讲稿要点';
    titleEl.textContent = d.title || rt;
    subEl.textContent = '';
    var html = '';
    d.entries.forEach(function (e, i) {
      html += '<section class="entry" data-i="' + i + '"><div class="eh">' +
        '<span class="ep">' + esc(e.ep) + '</span>' +
        (e.role ? '<span class="role">' + esc(e.role) + '</span>' : '') +
        '<span class="et">' + esc(e.epTitle) + '</span></div>';
      html += vrow(e.ep, (e.refs && e.refs[0]) ? e.refs[0].shot : null);
      (e.paras || []).forEach(function (p) { html += '<p>' + esc(p) + '</p>'; });
      html += '</section>';
    });
    bodyEl.innerHTML = html;
    bindVideos();
    metaEl.textContent = d.entries.length + ' 段讲稿 · 摘自数字人讲解稿';
    footEl.textContent = 'Esc 关闭';
    bodyEl.scrollTop = 0;
    return true;
  }

  function renderExec() {
    if (!exec || !exec.sections || !exec.sections.length) return false;
    root.querySelector('.eyebrow').textContent = '平台';
    titleEl.textContent = exec.title || '简介';
    subEl.textContent = exec.sub || '';
    var html = '';
    exec.sections.forEach(function (s) {
      html += '<section class="sec"><div class="st"><span class="ep">' + esc(s.ep) + '</span>' +
        '<h2>' + esc(s.title) + '</h2></div>';
      html += vrow(s.ep, null);
      (s.paras || []).forEach(function (p) { html += '<p>' + esc(p) + '</p>'; });
      if (s.link) {
        html += '<a class="go" data-go="' + esc(s.link) + '">' + esc(s.linkText || '去看这一页') + ' →</a>';
      }
      html += '</section>';
    });
    bodyEl.innerHTML = html;
    bindVideos();
    bodyEl.querySelectorAll('.go').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.stopPropagation();
        var h = a.getAttribute('data-go');
        close();
        location.hash = '#' + h;
      });
    });
    metaEl.textContent = exec.note || '';
    footEl.textContent = 'Esc 关闭';
    bodyEl.scrollTop = 0;
    return true;
  }

  function openIt(m) {
    mode = m;
    var ok = m === 'exec' ? renderExec() : renderPage(curRoute);
    if (!ok) return;
    open = true;
    topBtn.hidden = true;
    vidBtn.hidden = true;
    btn.hidden = true;
    layer.setAttribute('data-open', '1');
    document.documentElement.style.overflow = 'hidden';
  }

  function close() {
    open = false;
    layer.setAttribute('data-open', '0');
    document.documentElement.style.overflow = '';
    placeTop();
    if (docs && docs[curRoute] && !playing()) btn.hidden = false;
  }

  function sync() {
    placeTop();
    var rt = route();
    if (rt === curRoute) return;
    curRoute = rt;
    load(function () {
      if (!playing()) btn.hidden = !(docs && docs[rt]);
      if (open && mode === 'page' && !(docs && docs[rt])) close();
    });
  }

  function playing() { return !!(window.__show || window.__quiet); }

  function watchPlayer() {
    setInterval(function () {
      if (playing()) {
        if (!btn.hidden) btn.hidden = true;
        if (!topBtn.hidden) topBtn.hidden = true;
        if (!vidBtn.hidden) vidBtn.hidden = true;
        if (open) close();
      } else {
        if ((topBtn.hidden || vidBtn.hidden) && !open) { placeTop(); }
        if (!open) {
          var can = !!(docs && docs[curRoute]);
          if (btn.hidden === can) btn.hidden = !can;
        }
      }
    }, 700);
  }

  function boot() {
    if (!document.body) { setTimeout(boot, 30); return; }
    mount();
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('resize', placeTop);
    setInterval(placeTop, 1500);   // topbar 会被 React 重建，位置要跟着走
    watchPlayer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
