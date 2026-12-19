(function(){
"use strict";

/* ================= 基础工具 ================= */
var $ = function(s,r){ return (r||document).querySelector(s); };
var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var esc = function(s){ return String(s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
});};

var toastEl = document.getElementById('toast'), toastTimer;
function toast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ toastEl.classList.remove('on'); }, 1500);
}
function copyText(text){
  if(!text){ toast('没有可复制的内容'); return; }
  function ok(){ toast('已复制'); }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(ok).catch(fb);
  } else { fb(); }
  function fb(){
    var t = document.createElement('textarea');
    t.value = text; t.style.position='fixed'; t.style.opacity='0';
    document.body.appendChild(t); t.select();
    try{ document.execCommand('copy'); ok(); }catch(e){ toast('复制失败'); }
    document.body.removeChild(t);
  }
}
function copyBtn(getText){
  var b = document.createElement('button');
  b.className='btn mini'; b.textContent='复制';
  b.addEventListener('click',function(){ copyText(getText()); });
  return b;
}
function errBox(msg){
  var e = document.createElement('div'); e.className='err on'; e.textContent = msg; return e;
}

/* ================= 图标 ================= */
var ICONS = {
  data:'<path d="M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Z"/><path d="M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  text:'<path d="M4 6h16M4 11h12M4 16h16M4 21h8"/>',
  time:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  gen:'<path d="m12 3 2.2 5.1 5.5.5-4.2 3.6 1.3 5.4L12 14.8 7.2 17.6l1.3-5.4L4.3 8.6l5.5-.5L12 3Z"/>',
  dev:'<path d="m8.5 8.5-4 3.5 4 3.5M15.5 8.5l4 3.5-4 3.5M13.5 5.5l-3 13"/>',
  img:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 4.6-4.2 3.2 2.9 3-2.7L20 17.5"/>',
  game:'<rect x="3.5" y="6.5" width="17" height="11" rx="5"/><path d="M7.5 10.3v3.4M5.8 12h3.4"/><circle cx="15.6" cy="10.9" r=".85"/><circle cx="17.4" cy="13.1" r=".85"/>',
  all:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>'
};
function icon(k){ return '<svg viewBox="0 0 24 24">'+(ICONS[k]||ICONS.dev)+'</svg>'; }

/* ================= 分类 ================= */
var CATS = [
  {id:'data', name:'数据格式'},
  {id:'text', name:'文本处理'},
  {id:'time', name:'时间日期'},
  {id:'gen',  name:'生成器'},
  {id:'dev',  name:'开发辅助'},
  {id:'img',  name:'图片'},
  {id:'game', name:'游戏下载'}
];
function catName(id){ for(var i=0;i<CATS.length;i++){ if(CATS[i].id===id) return CATS[i].name; } return id; }

// ================= 条目注册 =================
var TOOLS = [];

function registerTool(t){ TOOLS.push(t); }

// 已收录：BLACKOUT SWAT 网页版（浏览器直接玩，不自建页面）
registerTool({
  id: 'blackout-swat-web',
  name: 'BLACKOUT SWAT 网页版',
  cat: 'game',
  tags: ['网页版','免安装','FPS'],
  desc: '直接在浏览器里开打的战术射击训练场，打开即玩',
  link: 'https://bko-cn.github.io/bko/'
});

// 已收录：BLACKOUT SWAT 下载页（单文件 html）
registerTool({
  id: 'blackout-swat',
  name: 'BLACKOUT SWAT',
  cat: 'game',
  tags: ['战术射击','r109','8.71 MB'],
  desc: '单文件免安装的训练场景，8.7 MB 双击即玩',
  link: 'https://bko-cn.github.io/bko/d/'
});

// 已收录：守夜人（站内页面，单文件）
registerTool({
  id: 'nightwatch',
  name: '守夜人',
  cat: 'game',
  tags: ['网页版','剧情','单文件'],
  desc: '灯塔守夜人，进来直接玩，不用下载',
  link: 'games/nightwatch.html'
});

// 添加条目的结构示例（拷贝后改字段即可）：
// registerTool({
//   id: 'unique-name',
//   name: '显示名称',
//   cat: 'data',             // data | text | time | gen | dev | img | game
//   tags: ['标签1','标签2'],
//   desc: '一句话说明',
//   html: '<div class="card">...</div>',
//   mount: function(root){ 在这里绑定输入、计算与输出 }
// });
// 如果是跳到外部页面或站内单独页面，只写 link，把 html / mount 去掉。
// link 写相对路径时指向本仓库里的文件，写 https:// 开头时跳到外部站点。

/* ================= 导出到全局 ================= */
window.TBX = {
  $:$, $$:$$, esc:esc, toast:toast, copyText:copyText, copyBtn:copyBtn,
  errBox:errBox, icon:icon, CATS:CATS, catName:catName, TOOLS:TOOLS, registerTool:registerTool
};
})();
