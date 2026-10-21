# -*- coding: utf-8 -*-
"""
lightbox.py -- 线框图"点击放大"灯箱（共享模块）。

供 build_wireframe_gallery.py / build_module_function_map.py 复用：
  用法 1) 给可点击元素加属性： data-lb data-w="宽" data-h="高" data-title="标题" data-meta="副信息"
  用法 2) 页面 </body> 前插入 lightbox.block()

功能：整屏遮罩 + 适应宽度 / 100% / ± 缩放 / 滚轮缩放 / 拖拽平移 / ESC 关闭 / 双击复位。
纯前端，无外部依赖。
"""

LB_CSS = """
/* ===== 线框图灯箱 ===== */
[data-lb]{cursor:zoom-in}
[data-lb] img, [data-lb] svg{-webkit-user-drag:none;user-select:none}
.th[data-lb],.box[data-lb],.card[data-lb]{position:relative}
.th[data-lb]:hover::after,.box[data-lb]:hover::after,.card[data-lb]:hover::after{
  content:"\\29C9 \\70B9\\51FB\\653E\\5927";position:absolute;right:6px;top:6px;
  background:rgba(15,23,42,.82);color:#fff;font-size:10px;font-weight:400;
  padding:2px 7px;border-radius:6px;pointer-events:none;letter-spacing:.3px}
body.lb-lock{overflow:hidden}
.lb{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(8,15,30,.9);z-index:9999;display:none}
.lb.on{display:block}
.lb-bar{height:52px;display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:0 14px;background:#0f172a;color:#fff;box-shadow:0 1px 0 rgba(255,255,255,.08)}
.lb-tt{min-width:0;display:flex;flex-direction:column;line-height:1.3}
.lb-tt b{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lb-tt span{font-size:11px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lb-tools{display:flex;align-items:center;gap:6px;flex:none;flex-wrap:nowrap}
.lb-tools button{background:#1e293b;color:#e2e8f0;border:1px solid #334155;border-radius:7px;
  padding:5px 10px;font-size:12px;cursor:pointer;line-height:1.1;font-family:inherit}
.lb-tools button:hover{background:#334155;border-color:#475569}
.lb-tools #lbPct{font-size:12px;color:#94a3b8;min-width:48px;text-align:center;font-variant-numeric:tabular-nums}
.lb-tools #lbClose{background:#7f1d1d;border-color:#991b1b}
.lb-tools #lbClose:hover{background:#991b1b}
.lb-stage{position:absolute;left:0;right:0;top:52px;bottom:0;overflow:auto;padding:18px;cursor:zoom-in}
.lb-stage.grab{cursor:grabbing;user-select:none}
.lb-inner{display:block;width:max-content;margin:0 auto}
.lb-inner svg,.lb-inner img{display:block;background:#fff;border-radius:3px;
  box-shadow:0 12px 44px rgba(0,0,0,.55)}
.lb-hint{position:absolute;left:0;right:0;bottom:6px;text-align:center;color:#64748b;
  font-size:11px;pointer-events:none}
"""

LB_JS = """
<script>
(function(){
  var L=document.getElementById('lb'); if(!L) return;
  var stage=document.getElementById('lbStage'), inner=document.getElementById('lbInner');
  var tEl=document.getElementById('lbTitle'), mEl=document.getElementById('lbMeta'), pEl=document.getElementById('lbPct');
  var z=1, natW=0, natH=0, node=null, drag=null, moved=0, userZoomed=false;
  function clampZ(v){ return Math.max(0.12, Math.min(9, v)); }
  function apply(){
    if(!node) return;
    var w=natW*z, h=natH*z;
    node.setAttribute('width', w); node.setAttribute('height', h);
    node.style.width=w+'px'; node.style.height=h+'px';
    pEl.textContent=Math.round(z*100)+'%';
  }
  function fit(){
    if(!natW) return;
    z=clampZ((stage.clientWidth-48)/natW);
    inner.style.width='max-content';
    apply(); stage.scrollLeft=0; stage.scrollTop=0;
  }
  function zoom(f,cx,cy){
    if(!node) return;
    userZoomed=true;
    var z0=z; z=clampZ(z*f);
    if(cx==null){ cx=stage.clientWidth/2; cy=stage.clientHeight/2; }
    apply();
    stage.scrollLeft=(stage.scrollLeft+cx)*(z/z0)-cx;
    stage.scrollTop =(stage.scrollTop +cy)*(z/z0)-cy;
  }
  function open(el){
    var svg=el.querySelector('svg'), img=el.querySelector('img');
    inner.innerHTML=''; node=null; userZoomed=false;
    natW=parseFloat(el.getAttribute('data-w'))||0;
    natH=parseFloat(el.getAttribute('data-h'))||0;
    tEl.textContent=el.getAttribute('data-title')||'';
    mEl.textContent=el.getAttribute('data-meta')||'';
    if(svg){
      node=svg.cloneNode(true);
      node.removeAttribute('width'); node.removeAttribute('height'); node.removeAttribute('style');
      if(!natW) natW=parseFloat(svg.getAttribute('width'))||1150;
      if(!natH) natH=parseFloat(svg.getAttribute('height'))||700;
      inner.appendChild(node);
    } else if(img){
      var known = natW>0 && natH>0;
      node=new Image(); node.alt='';
      node.onload=function(){
        if(!natW) natW=node.naturalWidth||1150;
        if(!natH) natH=node.naturalHeight||700;
        // 仅当尺寸未知、且用户还没手动缩放时才自动适应，避免覆盖用户操作
        if(!userZoomed && !known) requestAnimationFrame(fit);
      };
      node.src=img.getAttribute('src');
      inner.appendChild(node);
      if(!natW) natW=1150; if(!natH) natH=700;
    } else { return; }
    L.classList.add('on'); document.body.classList.add('lb-lock');
    z=1; requestAnimationFrame(function(){ if(!userZoomed) fit(); });
  }
  function close(){
    L.classList.remove('on'); document.body.classList.remove('lb-lock');
    inner.innerHTML=''; node=null; drag=null; moved=0;
  }
  L.addEventListener('click',function(e){
    var b=e.target.closest('[data-a]'); if(!b) return;
    var a=b.getAttribute('data-a');
    if(a==='in') zoom(1.2);
    else if(a==='out') zoom(1/1.2);
    else if(a==='fit'){ userZoomed=true; fit(); }
    else if(a==='one'){ userZoomed=true; z=1; apply(); }
    else if(a==='close') close();
  });
  stage.addEventListener('wheel',function(e){
    if(!node) return; e.preventDefault();
    var r=stage.getBoundingClientRect();
    zoom(e.deltaY<0?1.15:1/1.15, e.clientX-r.left, e.clientY-r.top);
  },{passive:false});
  stage.addEventListener('mousedown',function(e){
    if(!node||e.button!==0) return;
    drag={x:e.clientX,y:e.clientY,sl:stage.scrollLeft,st:stage.scrollTop}; moved=0;
    stage.classList.add('grab');
  });
  window.addEventListener('mousemove',function(e){
    if(!drag) return;
    var dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    moved=Math.max(moved,Math.abs(dx)+Math.abs(dy));
    stage.scrollLeft=drag.sl-dx; stage.scrollTop=drag.st-dy;
  });
  window.addEventListener('mouseup',function(e){
    if(!drag) return;
    stage.classList.remove('grab');
    var wasDrag=moved>5; drag=null;
    if(!wasDrag && e.target===stage) close();
  });
  stage.addEventListener('dblclick',function(){ if(z>1.02){z=1;apply();} else fit(); });
  document.addEventListener('keydown',function(e){
    if(!L.classList.contains('on')) return;
    if(e.key==='Escape') close();
    else if(e.key==='+'||e.key==='=') zoom(1.15);
    else if(e.key==='-'||e.key==='_') zoom(1/1.15);
    else if(e.key==='0'){ z=1; apply(); }
    else if(e.key==='f'||e.key==='F') fit();
  });
  document.querySelectorAll('[data-lb]').forEach(function(el){
    el.addEventListener('click',function(ev){
      if(ev.target.closest('.lb')) return;
      ev.preventDefault(); open(el);
    });
  });
})();
</script>
"""

LB_HTML = """
<div class="lb" id="lb" aria-hidden="true">
  <div class="lb-bar">
    <div class="lb-tt"><b id="lbTitle"></b><span id="lbMeta"></span></div>
    <div class="lb-tools">
      <button data-a="out" title="缩小 (-)">&minus;</button>
      <span id="lbPct">100%</span>
      <button data-a="in" title="放大 (+)">+</button>
      <button data-a="fit" title="缩放到适应窗口 (F)">适应宽度</button>
      <button data-a="one" title="原始比例 (0)">100%</button>
      <button data-a="close" id="lbClose" title="关闭 (Esc)">关闭 ✕</button>
    </div>
  </div>
  <div class="lb-stage" id="lbStage"><div class="lb-inner" id="lbInner"></div></div>
  <div class="lb-hint">滚轮缩放 · 按住拖动平移 · 双击切换适应/原大 · Esc 关闭</div>
</div>
"""


def block():
    """返回需插入 </body> 前的完整样式 + 遮罩 + 脚本。"""
    return '<style>' + LB_CSS + '</style>' + LB_HTML + LB_JS
