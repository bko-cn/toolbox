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
  all:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>'
};
function icon(k){ return '<svg viewBox="0 0 24 24">'+(ICONS[k]||ICONS.dev)+'</svg>'; }

var CATS = [
  {id:'data', name:'数据格式'},
  {id:'text', name:'文本处理'},
  {id:'time', name:'时间日期'},
  {id:'gen',  name:'生成器'},
  {id:'dev',  name:'开发辅助'},
  {id:'img',  name:'图片'}
];
function catName(id){ for(var i=0;i<CATS.length;i++){ if(CATS[i].id===id) return CATS[i].name; } return id; }

var TOOLS = [];

/* --- JSON 格式化 --- */
TOOLS.push({
  id:'json', name:'JSON 格式化', cat:'data', tags:['JSON','校验'],
  desc:'格式化、压缩与语法校验，出错时给出位置提示。',
  html:
    '<div class="card"><div class="card-t">输入 JSON</div>'+
      '<textarea id="jIn" spellcheck="false" placeholder=\'{"name":"doubao","tools":[1,2,3]}\'></textarea>'+
      '<div class="row"><button class="btn primary" id="jFmt">格式化</button>'+
      '<button class="btn" id="jMin">压缩</button><button class="btn" id="jVal">仅校验</button>'+
      '<button class="btn" id="jClr">清空</button></div>'+
      '<div class="err" id="jErr"></div>'+
    '</div>'+
    '<div class="card"><div class="card-t">结果 <span id="jStatus" class="hint"></span></div>'+
      '<div class="out muted" id="jOut">等待输入…</div>'+
      '<div class="row"><span id="jCopy"></span><button class="btn mini" id="jQuote">转义为字符串</button></div>'+
    '</div>',
  mount:function(root){
    var inp=$('#jIn',root), out=$('#jOut',root), err=$('#jErr',root), st=$('#jStatus',root);
    var last='';
    function parse(){
      err.classList.remove('on');
      if(!inp.value.trim()){ err.textContent='内容为空'; err.classList.add('on'); return null; }
      try{ return JSON.parse(inp.value); }
      catch(e){
        var m=e.message||String(e);
        var mm=m.match(/position (\d+)/);
        var extra='';
        if(mm){
          var p=+mm[1], before=inp.value.slice(0,p);
          var line=before.split('\n').length, col=p-before.lastIndexOf('\n');
          extra='\n位置：第 '+line+' 行，第 '+col+' 列';
        }
        err.textContent='解析失败：'+m+extra;
        err.classList.add('on'); st.textContent='';
        return null;
      }
    }
    function show(txt,ok){
      out.textContent=txt; out.classList.remove('muted'); last=txt;
      st.textContent = ok||'';
    }
    $('#jFmt',root).addEventListener('click',function(){
      var o=parse(); if(o===null) return;
      show(JSON.stringify(o,null,2),'✓ 合法 JSON');
    });
    $('#jMin',root).addEventListener('click',function(){
      var o=parse(); if(o===null) return;
      show(JSON.stringify(o),'✓ 已压缩');
    });
    $('#jVal',root).addEventListener('click',function(){
      var o=parse(); if(o===null) return;
      var n = Array.isArray(o)? o.length+' 项数组' : (typeof o==='object'&&o? Object.keys(o).length+' 个字段' : typeof o);
      show('✓ JSON 合法\n类型：'+n,'✓ 校验通过');
    });
    $('#jClr',root).addEventListener('click',function(){
      inp.value=''; last=''; out.textContent='等待输入…'; out.classList.add('muted');
      st.textContent=''; err.classList.remove('on');
    });
    $('#jQuote',root).addEventListener('click',function(){
      if(!last) return toast('先格式化一次');
      last=JSON.stringify(last); out.textContent=last; toast('已转为字符串字面量');
    });
    $('#jCopy',root).appendChild(copyBtn(function(){ return last; }));
  }
});

/* --- Base64 --- */
TOOLS.push({
  id:'base64', name:'Base64 编解码', cat:'data', tags:['Base64','UTF-8'],
  desc:'支持中文的 UTF-8 编码与解码，可切换 URL 安全字符集。',
  html:
    '<div class="card"><div class="card-t">输入</div>'+
      '<textarea id="bIn" spellcheck="false" placeholder="要编码或解码的文本"></textarea>'+
      '<div class="row"><label class="chk"><input type="checkbox" id="bUrl">URL 安全（-_ 代替 +/）</label></div>'+
      '<div class="row"><button class="btn primary" id="bEnc">编码 →</button>'+
      '<button class="btn" id="bDec">← 解码</button><button class="btn" id="bClr">清空</button></div>'+
      '<div class="err" id="bErr"></div>'+
    '</div>'+
    '<div class="card"><div class="card-t">结果 <span id="bCopy"></span></div>'+
      '<div class="out muted" id="bOut">等待输入…</div></div>',
  mount:function(root){
    var inp=$('#bIn',root), out=$('#bOut',root), err=$('#bErr',root), urlSafe=$('#bUrl',root);
    var res='';
    function enc(s){
      var bytes=new TextEncoder().encode(s), bin='';
      for(var i=0;i<bytes.length;i++) bin+=String.fromCharCode(bytes[i]);
      var b=btoa(bin);
      if(urlSafe.checked) b=b.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
      return b;
    }
    function dec(s){
      s=s.replace(/-/g,'+').replace(/_/g,'/');
      while(s.length%4) s+='=';
      var bin=atob(s), arr=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
      return new TextDecoder().decode(arr);
    }
    function run(fn){
      err.classList.remove('on');
      try{
        res=fn(inp.value);
        out.textContent=res; out.classList.remove('muted');
      }catch(e){
        err.textContent='处理失败：'+(e.message||e)+'（解码时请确认输入是合法 Base64）';
        err.classList.add('on');
      }
    }
    $('#bEnc',root).addEventListener('click',function(){ run(enc); });
    $('#bDec',root).addEventListener('click',function(){ run(dec); });
    $('#bClr',root).addEventListener('click',function(){
      inp.value=''; res=''; out.textContent='等待输入…'; out.classList.add('muted'); err.classList.remove('on');
    });
    $('#bCopy',root).appendChild(copyBtn(function(){ return res; }));
  }
});

/* --- URL 编解码 --- */
TOOLS.push({
  id:'url', name:'URL 编解码', cat:'data', tags:['encodeURI','查询参数'],
  desc:'整串编解码，或解析查询参数为键值表。',
  html:
    '<div class="card"><div class="card-t">输入</div>'+
      '<textarea id="uIn" spellcheck="false" placeholder="https://example.com/path?a=1&b=中文"></textarea>'+
      '<div class="row"><button class="btn primary" id="uEnc">编码</button>'+
      '<button class="btn" id="uDec">解码</button><button class="btn" id="uParse">解析参数</button></div>'+
      '<div class="err" id="uErr"></div></div>'+
    '<div class="card"><div class="card-t">结果 <span id="uCopy"></span></div>'+
      '<div class="out muted" id="uOut">等待输入…</div></div>',
  mount:function(root){
    var inp=$('#uIn',root), out=$('#uOut',root), err=$('#uErr',root), res='';
    function set(t){ res=t; out.textContent=t; out.classList.remove('muted'); }
    function guard(fn){
      err.classList.remove('on');
      try{ fn(); }catch(e){ err.textContent='处理失败：'+(e.message||e); err.classList.add('on'); }
    }
    $('#uEnc',root).addEventListener('click',function(){ guard(function(){ set(encodeURIComponent(inp.value)); }); });
    $('#uDec',root).addEventListener('click',function(){ guard(function(){ set(decodeURIComponent(inp.value)); }); });
    $('#uParse',root).addEventListener('click',function(){
      guard(function(){
        var raw=inp.value.trim();
        var qs=raw.indexOf('?')>-1? raw.slice(raw.indexOf('?')+1) : raw;
        qs=qs.split('#')[0];
        if(!qs) return set('没有找到查询参数');
        var sp=new URLSearchParams(qs), lines=[];
        sp.forEach(function(v,k){ lines.push(k+' = '+v); });
        set(lines.length? lines.join('\n') : '没有找到查询参数');
      });
    });
    $('#uCopy',root).appendChild(copyBtn(function(){ return res; }));
  }
});

/* --- 文本统计 --- */
TOOLS.push({
  id:'count', name:'文本统计', cat:'text', tags:['字数','行数'],
  desc:'实时统计字符、中文字数、单词、行数与 UTF-8 字节。',
  html:
    '<div class="card"><div class="card-t">输入文本</div>'+
      '<textarea id="cIn" spellcheck="false" style="min-height:170px" placeholder="粘贴任意文本，边打边统计"></textarea>'+
    '</div>'+
    '<div class="card"><div class="card-t">统计结果</div>'+
      '<div class="stat-grid" id="cStats"></div></div>',
  mount:function(root){
    var inp=$('#cIn',root), box=$('#cStats',root);
    var items=[['字符总数','chars'],['不含空格','noSpace'],['中文汉字','cjk'],['英文单词','words'],['行数','lines'],['段落数','paras'],['UTF-8 字节','bytes']];
    function calc(){
      var s=inp.value;
      var cjk=(s.match(/[\u4e00-\u9fa5]/g)||[]).length;
      var words=(s.match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g)||[]).length;
      var lines=s? s.split('\n').length : 0;
      var paras=s.split(/\n\s*\n/).filter(function(p){ return p.trim(); }).length;
      var bytes=new TextEncoder().encode(s).length;
      return {
        chars:s.length, noSpace:s.replace(/\s/g,'').length, cjk:cjk,
        words:words, lines:lines, paras:paras, bytes:bytes
      };
    }
    function render(){
      var d=calc();
      box.innerHTML=items.map(function(it){
        return '<div class="stat"><span>'+it[0]+'</span><b>'+d[it[1]]+'</b></div>';
      }).join('');
    }
    inp.addEventListener('input',render);
    render();
  }
});

/* --- 命名与大小写 --- */
TOOLS.push({
  id:'case', name:'命名与大小写', cat:'text', tags:['驼峰','下划线'],
  desc:'大写、小写、标题式、驼峰、下划线、短横线互相转换。',
  html:
    '<div class="card"><div class="card-t">输入</div>'+
      '<textarea id="kIn" spellcheck="false" placeholder="hello world / user_name / myVariable"></textarea>'+
      '<div class="row">'+
        '<button class="btn" data-m="upper">UPPER</button>'+
        '<button class="btn" data-m="lower">lower</button>'+
        '<button class="btn" data-m="title">Title Case</button>'+
        '<button class="btn" data-m="camel">camelCase</button>'+
        '<button class="btn" data-m="pascal">PascalCase</button>'+
        '<button class="btn" data-m="snake">snake_case</button>'+
        '<button class="btn" data-m="kebab">kebab-case</button>'+
        '<button class="btn" data-m="const">CONST_CASE</button>'+
      '</div>'+
      '<div class="row"><button class="btn primary" id="kGo">转换</button><button class="btn" id="kClr">清空</button></div>'+
    '</div>'+
    '<div class="card"><div class="card-t">结果 <span id="kCopy"></span></div>'+
      '<div class="out muted" id="kOut">等待输入…</div></div>',
  mount:function(root){
    var inp=$('#kIn',root), out=$('#kOut',root), res='', mode='camel';
    $$('[data-m]',root).forEach(function(b){
      b.addEventListener('click',function(){
        $$('[data-m]',root).forEach(function(x){ x.classList.remove('primary'); });
        b.classList.add('primary'); mode=b.getAttribute('data-m');
        if(inp.value) go();
      });
    });
    function words(s){
      return s
        .replace(/([a-z0-9])([A-Z])/g,'$1 $2')
        .replace(/[_\-\.]+/g,' ')
        .replace(/\s+/g,' ')
        .trim()
        .split(' ').filter(Boolean);
    }
    function go(){
      var w=words(inp.value);
      if(!w.length){ res=''; out.textContent='等待输入…'; out.classList.add('muted'); return; }
      var t;
      switch(mode){
        case 'upper': t=inp.value.toUpperCase(); break;
        case 'lower': t=inp.value.toLowerCase(); break;
        case 'title': t=w.map(function(x){ return x.charAt(0).toUpperCase()+x.slice(1).toLowerCase(); }).join(' '); break;
        case 'camel': t=w.map(function(x,i){
            x=x.toLowerCase(); return i? x.charAt(0).toUpperCase()+x.slice(1) : x; }).join(''); break;
        case 'pascal': t=w.map(function(x){ x=x.toLowerCase(); return x.charAt(0).toUpperCase()+x.slice(1); }).join(''); break;
        case 'snake': t=w.map(function(x){ return x.toLowerCase(); }).join('_'); break;
        case 'kebab': t=w.map(function(x){ return x.toLowerCase(); }).join('-'); break;
        case 'const': t=w.map(function(x){ return x.toUpperCase(); }).join('_'); break;
        default: t=inp.value;
      }
      res=t; out.textContent=t; out.classList.remove('muted');
    }
    $$('[data-m]',root)[3].classList.add('primary');
    $('#kGo',root).addEventListener('click',go);
    inp.addEventListener('input',go);
    $('#kClr',root).addEventListener('click',function(){
      inp.value=''; res=''; out.textContent='等待输入…'; out.classList.add('muted');
    });
    $('#kCopy',root).appendChild(copyBtn(function(){ return res; }));
  }
});

/* ================= 导出到全局 ================= */
window.TBX = {
  $:$, $$:$$, esc:esc, toast:toast, copyText:copyText, copyBtn:copyBtn,
  errBox:errBox, icon:icon, CATS:CATS, catName:catName, TOOLS:TOOLS
};
})();
