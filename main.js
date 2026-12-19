(function(){
"use strict";
var T = window.TBX;
var $ = T.$, esc = T.esc, icon = T.icon, CATS = T.CATS, catName = T.catName, TOOLS = T.TOOLS;

var byId = {};
TOOLS.forEach(function(t){ byId[t.id] = t; });

var catsEl = document.getElementById('cats');
var activeCat = 'all';

function renderCats(){
  var counts = {all:TOOLS.length};
  TOOLS.forEach(function(t){ counts[t.cat] = (counts[t.cat]||0)+1; });
  var list = [{id:'all',name:'全部工具'}].concat(CATS);
  catsEl.innerHTML='';
  list.forEach(function(c){
    if(!counts[c.id] && c.id!=='all') return;
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.className = activeCat===c.id? 'on':'';
    b.innerHTML = icon(c.id)+'<span>'+c.name+'</span><em>'+(counts[c.id]||0)+'</em>';
    b.addEventListener('click',function(){
      activeCat = c.id;
      document.getElementById('q').value='';
      if(location.hash && location.hash!=='#/'){ location.hash='#/'; }
      else { renderCats(); renderLibrary(); }
      document.body.classList.remove('nav-open');
    });
    li.appendChild(b); catsEl.appendChild(li);
  });
}

var view = document.getElementById('view');

function tileHTML(t){
  var ext = !!t.link;
  return '<a class="tile" href="'+(ext? esc(t.link) : '#/tool/'+t.id)+'"'+
    (ext? ' target="_blank" rel="noopener noreferrer"' : '')+'>'+
    '<span class="ticon">'+icon(t.cat)+'</span>'+
    '<span class="tname">'+esc(t.name)+(ext? '<span class="ext">↗</span>' : '')+'</span>'+
    '<span class="tdesc">'+esc(t.desc)+'</span>'+
    '<span class="tfoot">'+t.tags.map(function(g){ return '<span class="tag">'+esc(g)+'</span>'; }).join('')+'</span>'+
  '</a>';
}

function renderLibrary(){
  var q = (document.getElementById('q').value||'').trim().toLowerCase();
  var groups = {};

  TOOLS.forEach(function(t){
    if(activeCat!=='all' && t.cat!==activeCat) return;
    if(q){
      var hay = (t.name+' '+t.desc+' '+t.id+' '+t.tags.join(' ')+' '+catName(t.cat)).toLowerCase();
      if(hay.indexOf(q)===-1) return;
    }
    (groups[t.cat]=groups[t.cat]||[]).push(t);
  });

  var total = 0;
  Object.keys(groups).forEach(function(k){ total += groups[k].length; });

  var empty = TOOLS.length===0;
  var html = '<div class="lib-head"><h1>'+
    (empty? '工具箱' : (q? '搜索 “'+esc(q)+'”' : (activeCat==='all'? '全部内容' : catName(activeCat)))) +
    '</h1><p>'+(empty? '0 个条目 · 框架已就绪，等待添加内容' : total+' 个结果 · 标注 ↗ 的条目在新标签页打开')+'</p></div>';

  if(!total){
    html += empty
      ? '<div class="empty"><b>这里还空着</b>结构、分类、搜索和路由都已就绪，放入条目后即刻可用</div>'
      : '<div class="empty"><b>没有匹配的内容</b>换个关键词，或点左侧“全部工具”</div>';
  }

  (activeCat==='all'? CATS.map(function(c){ return c.id; }) : [activeCat]).forEach(function(cid){
    var arr = groups[cid];
    if(!arr||!arr.length) return;
    html += '<div class="cat-block"><div class="cat-title">'+catName(cid)+' <span>('+arr.length+')</span></div><div class="grid">';
    arr.forEach(function(t){ html += tileHTML(t); });
    html += '</div></div>';
  });

  var qv = document.getElementById('q').value;
  view.innerHTML = html;
  document.getElementById('q').value = qv;
  document.getElementById('counter').textContent = (empty? '0 ITEMS' : total+' ITEMS');
  window.scrollTo(0,0);
}

function renderTool(id){
  var t = byId[id];
  if(!t || t.link){ location.hash='#/'; return; }
  view.innerHTML = '<div class="tool">'+
    '<div class="crumb"><a href="#/">工具箱</a> / <span>'+catName(t.cat)+'</span> / <b style="color:#a9b6c8;font-weight:400">'+esc(t.name)+'</b></div>'+
    '<h2>'+esc(t.name)+'</h2>'+
    '<p class="sub">'+esc(t.desc)+'</p>'+
    '<div id="toolBody"></div>'+
  '</div>';
  var body = document.getElementById('toolBody');
  body.innerHTML = t.html;
  if(t.mount){
    try{ t.mount(body); }
    catch(e){ body.appendChild(T.errBox('工具初始化失败：'+(e.message||e))); }
  }
  document.getElementById('counter').textContent = (TOOLS.indexOf(t)+1)+' / '+TOOLS.length;
  window.scrollTo(0,0);
}

function route(){
  var h = location.hash || '#/';
  var m = h.match(/^#\/tool\/([a-z0-9_-]+)$/i);
  if(m){ renderTool(m[1].toLowerCase()); }
  else { renderCats(); renderLibrary(); }
}

window.addEventListener('hashchange', route);

var qEl = document.getElementById('q');
qEl.addEventListener('input', function(){
  if(location.hash && location.hash!=='#/'){
    location.hash='#/';
    setTimeout(renderLibrary,0);
  } else {
    renderLibrary();
  }
});
qEl.addEventListener('keydown', function(e){
  if(e.key==='Escape'){
    qEl.value='';
    qEl.blur();
    if(location.hash!=='#/'){ location.hash='#/'; } else { renderLibrary(); }
  }
});
document.addEventListener('keydown', function(e){
  var tag = (e.target.tagName||'').toLowerCase();
  if(e.key==='/' && tag!=='input' && tag!=='textarea' && tag!=='select'){
    e.preventDefault(); qEl.focus(); qEl.select();
  }
});

document.getElementById('dburger').addEventListener('click', function(){
  document.body.classList.toggle('nav-open');
});

if(!location.hash) location.hash = '#/';
route();
})();
