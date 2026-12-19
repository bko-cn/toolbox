(function(){
"use strict";
var T = window.TBX;
var $ = T.$, $$ = T.$$, esc = T.esc, toast = T.toast, copyBtn = T.copyBtn, errBox = T.errBox;
var TOOLS = T.TOOLS;

/* --- 时间戳转换 --- */
TOOLS.push({
  id:'timestamp', name:'时间戳转换', cat:'time', tags:['Unix','ISO 8601'],
  desc:'秒/毫秒自动识别，同时给出本地、UTC、ISO 与相对时间。',
  html:
    '<div class="card"><div class="card-t">时间戳 → 时间</div>'+
      '<div class="row"><input type="text" id="tTs" placeholder="1700000000 或 1700000000000" style="max-width:260px">'+
      '<button class="btn primary" id="tNow">用当前时间</button><button class="btn" id="tConv">转换</button></div>'+
      '<div style="margin-top:12px" id="tOut"></div>'+
      '<div class="err" id="tErr"></div></div>'+
    '<div class="card"><div class="card-t">时间 → 时间戳</div>'+
      '<div class="row"><input type="text" id="tDate" placeholder="2026-12-19 13:30:00" style="max-width:260px">'+
      '<button class="btn primary" id="tGo">转换</button></div>'+
      '<div style="margin-top:12px" id="tOut2"></div></div>',
  mount:function(root){
    var ts=$('#tTs',root), out=$('#tOut',root), err=$('#tErr',root);
    var dIn=$('#tDate',root), out2=$('#tOut2',root);
    function pad(n){ return String(n).padStart(2,'0'); }
    function fmtLocal(d){
      return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());
    }
    function rel(ms){
      var diff=ms-Date.now(), a=Math.abs(diff);
      var u=[['年',31536e6],['个月',2592e6],['天',864e5],['小时',36e5],['分钟',6e4],['秒',1000]];
      for(var i=0;i<u.length;i++){
        if(a>=u[i][1]){
          var n=Math.floor(a/u[i][1]);
          return (diff<0? n+u[i][0]+'前' : n+u[i][0]+'后');
        }
      }
      return '刚刚';
    }
    function kv(label,val){
      var d=document.createElement('div'); d.className='kv';
      d.innerHTML='<span>'+label+'</span><b></b>';
      d.querySelector('b').textContent=val;
      d.appendChild(copyBtn(function(){ return val; }));
      return d;
    }
    function conv(){
      err.classList.remove('on'); out.innerHTML='';
      var raw=ts.value.trim();
      if(!/^-?\d+$/.test(raw)){ err.textContent='请输入整数时间戳'; err.classList.add('on'); return; }
      var n=Number(raw);
      var ms = raw.replace('-','').length>=13 ? n : n*1000;
      var d=new Date(ms);
      if(isNaN(d.getTime())){ err.textContent='超出可解析范围'; err.classList.add('on'); return; }
      out.appendChild(kv('本地时间',fmtLocal(d)));
      out.appendChild(kv('UTC',d.toISOString().replace('T',' ').replace('Z',' UTC')));
      out.appendChild(kv('ISO',d.toISOString()));
      out.appendChild(kv('秒',String(Math.floor(ms/1000))));
      out.appendChild(kv('毫秒',String(ms)));
      out.appendChild(kv('星期','星期'+'日一二三四五六'.charAt(d.getDay())));
      out.appendChild(kv('相对',rel(ms)));
    }
    $('#tConv',root).addEventListener('click',conv);
    $('#tNow',root).addEventListener('click',function(){ ts.value=Date.now(); conv(); });
    ts.addEventListener('keydown',function(e){ if(e.key==='Enter') conv(); });

    $('#tGo',root).addEventListener('click',function(){
      out2.innerHTML='';
      var v=dIn.value.trim();
      if(!v) return;
      var d=new Date(v.replace(/-/g,'/'));
      if(isNaN(d.getTime())){ d=new Date(v); }
      if(isNaN(d.getTime())){
        out2.appendChild(errBox('无法解析该时间，试试 2026-12-19 13:30:00 格式')); return;
      }
      out2.appendChild(kv('秒',String(Math.floor(d.getTime()/1000))));
      out2.appendChild(kv('毫秒',String(d.getTime())));
      out2.appendChild(kv('ISO',d.toISOString()));
    });
    ts.value=Date.now(); conv();
  }
});

/* --- UUID --- */
TOOLS.push({
  id:'uuid', name:'UUID 生成', cat:'gen', tags:['v4','批量'],
  desc:'批量生成 v4 UUID，可选大写，点条目即复制。',
  html:
    '<div class="card"><div class="card-t">参数</div>'+
      '<div class="row">数量 <input type="number" id="uidN" value="5" min="1" max="100" style="max-width:90px">'+
      '<label class="chk"><input type="checkbox" id="uidUp">大写</label>'+
      '<label class="chk"><input type="checkbox" id="uidNoDash">去掉短横线</label>'+
      '<button class="btn primary" id="uidGo">生成</button>'+
      '<button class="btn" id="uidAll">复制全部</button></div></div>'+
    '<div class="card"><div class="card-t">结果</div><div class="list" id="uidList"></div></div>',
  mount:function(root){
    var list=$('#uidList',root), n=$('#uidN',root), up=$('#uidUp',root), noDash=$('#uidNoDash',root);
    var cache=[];
    function gen(){
      var count=Math.max(1,Math.min(100,parseInt(n.value,10)||1));
      cache=[];
      for(var i=0;i<count;i++){
        var u;
        if(window.crypto && crypto.randomUUID){ u=crypto.randomUUID(); }
        else{
          var b=new Uint8Array(16);
          (window.crypto||{}).getRandomValues ? crypto.getRandomValues(b) : b.forEach(function(_,k){ b[k]=Math.floor(Math.random()*256); });
          b[6]=(b[6]&0x0f)|0x40; b[8]=(b[8]&0x3f)|0x80;
          var h=Array.prototype.map.call(b,function(x){ return x.toString(16).padStart(2,'0'); }).join('');
          u=h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
        }
        if(noDash.checked) u=u.replace(/-/g,'');
        if(up.checked) u=u.toUpperCase();
        cache.push(u);
      }
      list.innerHTML='';
      cache.forEach(function(u){
        var d=document.createElement('div'); d.className='item';
        var s=document.createElement('span'); s.textContent=u;
        d.appendChild(s);
        d.appendChild(copyBtn(function(){ return u; }));
        list.appendChild(d);
      });
    }
    $('#uidGo',root).addEventListener('click',gen);
    $('#uidAll',root).addEventListener('click',function(){ T.copyText(cache.join('\n')); });
    gen();
  }
});

/* --- 随机密码 --- */
TOOLS.push({
  id:'password', name:'随机密码', cat:'gen', tags:['安全','强度'],
  desc:'按长度与字符集生成密码，基于浏览器加密随机源。',
  html:
    '<div class="card"><div class="card-t">参数</div>'+
      '<div class="row">长度 <input type="number" id="pLen" value="16" min="6" max="64" style="max-width:90px">'+
      '<span class="hint">6–64</span></div>'+
      '<div class="row">'+
        '<label class="chk"><input type="checkbox" id="pUp" checked>大写 A-Z</label>'+
        '<label class="chk"><input type="checkbox" id="pLow" checked>小写 a-z</label>'+
        '<label class="chk"><input type="checkbox" id="pNum" checked>数字 0-9</label>'+
        '<label class="chk"><input type="checkbox" id="pSym">符号 !@#$</label>'+
      '</div>'+
      '<div class="row"><button class="btn primary" id="pGo">生成 5 个</button></div>'+
      '<div class="err" id="pErr"></div></div>'+
    '<div class="card"><div class="card-t">结果</div><div class="list" id="pList"></div></div>',
  mount:function(root){
    var list=$('#pList',root), err=$('#pErr',root);
    var U='ABCDEFGHIJKLMNOPQRSTUVWXYZ', L='abcdefghijklmnopqrstuvwxyz', N='0123456789', S='!@#$%^&*()-_=+[]{}<>?';
    function rnd(max){
      if(window.crypto && crypto.getRandomValues){
        var a=new Uint32Array(1);
        crypto.getRandomValues(a);
        return a[0]%max;
      }
      return Math.floor(Math.random()*max);
    }
    function gen(){
      err.classList.remove('on');
      var len=Math.max(6,Math.min(64,parseInt($('#pLen',root).value,10)||16));
      var pool='';
      if($('#pUp',root).checked) pool+=U;
      if($('#pLow',root).checked) pool+=L;
      if($('#pNum',root).checked) pool+=N;
      if($('#pSym',root).checked) pool+=S;
      if(!pool){ err.textContent='至少选择一种字符集'; err.classList.add('on'); return; }
      list.innerHTML='';
      for(var i=0;i<5;i++){
        var pw='';
        for(var j=0;j<len;j++) pw+=pool.charAt(rnd(pool.length));
        var d=document.createElement('div'); d.className='item';
        var s=document.createElement('span'); s.textContent=pw;
        d.appendChild(s);
        d.appendChild(copyBtn(function(){ return pw; }));
        list.appendChild(d);
      }
    }
    $('#pGo',root).addEventListener('click',gen);
    gen();
  }
});

/* --- 颜色转换 --- */
TOOLS.push({
  id:'color', name:'颜色转换', cat:'gen', tags:['HEX','RGB','HSL'],
  desc:'HEX / RGB / HSL 互转，带取色器与实时预览。',
  html:
    '<div class="card"><div class="card-t">输入颜色</div>'+
      '<div class="row"><input type="color" id="colPick" value="#4fe3c1">'+
      '<input type="text" id="colHex" value="#4fe3c1" style="max-width:200px" spellcheck="false"></div>'+
      '<div style="margin-top:12px"><div class="swatch" id="colSw" style="background:#4fe3c1"></div></div>'+
      '<div class="err" id="colErr"></div></div>'+
    '<div class="card"><div class="card-t">各格式</div><div id="colOut"></div></div>',
  mount:function(root){
    var pick=$('#colPick',root), hex=$('#colHex',root), sw=$('#colSw',root), out=$('#colOut',root), err=$('#colErr',root);
    function normalize(v){
      v=v.trim().replace(/^#/,'');
      if(v.length===3) v=v.split('').map(function(c){ return c+c; }).join('');
      if(!/^[0-9a-fA-F]{6}$/.test(v)) return null;
      return '#'+v.toLowerCase();
    }
    function rgbOf(h){
      return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
    }
    function hslOf(r,g,b){
      r/=255;g/=255;b/=255;
      var mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2;
      if(mx!==mn){
        var d=mx-mn;
        s=l>0.5? d/(2-mx-mn) : d/(mx+mn);
        if(mx===r) h=((g-b)/d+(g<b?6:0));
        else if(mx===g) h=(b-r)/d+2;
        else h=(r-g)/d+4;
        h/=6;
      }
      return [Math.round(h*360),Math.round(s*100),Math.round(l*100)];
    }
    function kv(label,val){
      var d=document.createElement('div'); d.className='kv';
      d.innerHTML='<span>'+label+'</span><b></b>';
      d.querySelector('b').textContent=val;
      d.appendChild(copyBtn(function(){ return val; }));
      return d;
    }
    function render(h){
      err.classList.remove('on'); out.innerHTML='';
      var rgb=rgbOf(h), hsl=hslOf(rgb[0],rgb[1],rgb[2]);
      sw.style.background=h;
      pick.value=h; hex.value=h;
      out.appendChild(kv('HEX',h.toUpperCase()));
      out.appendChild(kv('RGB','rgb('+rgb.join(', ')+')'));
      out.appendChild(kv('HSL','hsl('+hsl[0]+', '+hsl[1]+'%, '+hsl[2]+'%)'));
      out.appendChild(kv('RGB 值',rgb.join(', ')));
      out.appendChild(kv('深浅',hsl[2]>62?'浅色（不适宜作正文文字）':(hsl[2]<32?'深色（适合背景）':'中等明度')));
    }
    function apply(v){
      var h=normalize(v);
      if(!h){ err.textContent='无效的 HEX 颜色，示例： #4fe3c1 或 #4fc'; err.classList.add('on'); return; }
      render(h);
    }
    hex.addEventListener('input',function(){ apply(hex.value); });
    hex.addEventListener('blur',function(){ var h=normalize(hex.value); if(h) hex.value=h; });
    pick.addEventListener('input',function(){ render(pick.value); });
    render('#4fe3c1');
  }
});

/* --- 哈希摘要 --- */
TOOLS.push({
  id:'hash', name:'哈希摘要', cat:'dev', tags:['SHA-256','SHA-1'],
  desc:'SHA-1/256/384/512 计算，全部在本地完成。',
  html:
    '<div class="card"><div class="card-t">输入</div>'+
      '<textarea id="hIn" spellcheck="false" placeholder="要计算摘要的文本"></textarea>'+
      '<div class="row"><select id="hAlg">'+
        '<option value="SHA-256">SHA-256</option><option value="SHA-1">SHA-1</option>'+
        '<option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option>'+
      '</select><button class="btn primary" id="hGo">计算</button>'+
      '<button class="btn" id="hAll">全部算法</button></div>'+
      '<div class="err" id="hErr"></div></div>'+
    '<div class="card"><div class="card-t">结果</div><div id="hOut" class="out muted">等待输入…</div></div>',
  mount:function(root){
    var inp=$('#hIn',root), out=$('#hOut',root), alg=$('#hAlg',root), err=$('#hErr',root);
    function digest(name,text){
      var data=new TextEncoder().encode(text);
      return crypto.subtle.digest(name,data).then(function(buf){
        return Array.prototype.map.call(new Uint8Array(buf),function(b){
          return b.toString(16).padStart(2,'0');
        }).join('');
      });
    }
    function run(names){
      err.classList.remove('on');
      if(!window.crypto || !crypto.subtle){
        err.textContent='当前环境不支持 Web Crypto（需要 https 或 localhost）';
        err.classList.add('on'); return;
      }
      var text=inp.value;
      if(!text){ err.textContent='先输入文本'; err.classList.add('on'); return; }
      var jobs=names.map(function(n){ return digest(n,text); });
      Promise.all(jobs).then(function(list){
        var lines=[];
        names.forEach(function(n,i){ lines.push(n+'\n'+list[i]); });
        out.textContent=lines.join('\n\n');
        out.classList.remove('muted');
      }).catch(function(e){
        err.textContent='计算失败：'+(e.message||e); err.classList.add('on');
      });
    }
    $('#hGo',root).addEventListener('click',function(){ run([alg.value]); });
    $('#hAll',root).addEventListener('click',function(){ run(['SHA-1','SHA-256','SHA-384','SHA-512']); });
  }
});

/* --- 正则测试 --- */
TOOLS.push({
  id:'regex', name:'正则测试', cat:'dev', tags:['RegExp','高亮'],
  desc:'输入表达式与测试文本，实时高亮命中并列出分组。',
  html:
    '<div class="card"><div class="card-t">表达式</div>'+
      '<div class="row" style="margin-top:0">'+
        '<input type="text" id="rPat" placeholder="\\d{3}-\\d{4}" spellcheck="false" style="max-width:100%;flex:1">'+
      '</div>'+
      '<div class="row">'+
        '<label class="chk"><input type="checkbox" id="rfG" checked>g</label>'+
        '<label class="chk"><input type="checkbox" id="rfI">i</label>'+
        '<label class="chk"><input type="checkbox" id="rfM">m</label>'+
        '<label class="chk"><input type="checkbox" id="rfS">s</label>'+
        '<span class="hint" id="rInfo"></span>'+
      '</div>'+
      '<div class="err" id="rErr"></div></div>'+
    '<div class="card"><div class="card-t">测试文本</div>'+
      '<textarea id="rTxt" spellcheck="false" placeholder="在这里粘贴用于匹配的文本"></textarea></div>'+
    '<div class="card"><div class="card-t">高亮结果</div><pre class="hl" id="rHl">等待输入…</pre></div>'+
    '<div class="card"><div class="card-t">匹配列表</div><div class="list" id="rList"></div></div>',
  mount:function(root){
    var pat=$('#rPat',root), txt=$('#rTxt',root), hl=$('#rHl',root), list=$('#rList',root),
        err=$('#rErr',root), info=$('#rInfo',root);
    function flags(){
      return ($('#rfG',root).checked?'g':'')+($('#rfI',root).checked?'i':'')+
             ($('#rfM',root).checked?'m':'')+($('#rfS',root).checked?'s':'');
    }
    function run(){
      err.classList.remove('on'); info.textContent='';
      var src=pat.value;
      if(!src){ hl.textContent='等待输入…'; list.innerHTML=''; return; }
      var re;
      try{ re=new RegExp(src,flags()); }
      catch(e){ err.textContent='表达式错误：'+e.message; err.classList.add('on'); return; }
      var text=txt.value, marks=[], matches=[], m, guard=0;
      if(re.global){
        re.lastIndex=0;
        while((m=re.exec(text))!==null && guard++<5000){
          matches.push(m);
          if(m[0]==='') re.lastIndex++;
        }
      } else {
        m=re.exec(text);
        if(m) matches.push(m);
      }
      matches.forEach(function(mm){ marks.push([mm.index, mm.index+mm[0].length]); });
      var out='', last=0;
      marks.forEach(function(p){
        out+=esc(text.slice(last,p[0]))+'<mark>'+esc(text.slice(p[0],p[1]))+'</mark>';
        last=p[1];
      });
      out+=esc(text.slice(last));
      hl.innerHTML = text? out : '等待输入…';
      list.innerHTML='';
      info.textContent=matches.length? (matches.length+' 处命中') : '无命中';
      matches.slice(0,200).forEach(function(mm,i){
        var d=document.createElement('div'); d.className='item';
        var s=document.createElement('span');
        var g=mm.slice(1).filter(function(x){ return x!==undefined; });
        s.textContent='#'+(i+1)+' '+JSON.stringify(mm[0])+(g.length? '  分组: '+g.map(function(x){ return JSON.stringify(x); }).join(', ') : '')+'  @'+mm.index;
        d.appendChild(s);
        d.appendChild(copyBtn(function(){ return mm[0]; }));
        list.appendChild(d);
      });
    }
    [pat,txt].forEach(function(el){ el.addEventListener('input',run); });
    $$('[id^="rf"]',root).forEach(function(c){ c.addEventListener('change',run); });
  }
});

/* --- 进制转换 --- */
TOOLS.push({
  id:'radix', name:'进制转换', cat:'dev', tags:['2/8/10/16'],
  desc:'二、八、十、十六进制互转，支持大整数。',
  html:
    '<div class="card"><div class="card-t">输入</div>'+
      '<div class="row" style="margin-top:0">'+
        '<input type="text" id="xIn" value="255" spellcheck="false" style="max-width:280px">'+
        '<select id="xBase"><option value="10">十进制</option><option value="2">二进制</option>'+
        '<option value="8">八进制</option><option value="16">十六进制</option></select>'+
      '</div>'+
      '<div class="err" id="xErr"></div></div>'+
    '<div class="card"><div class="card-t">结果</div><div id="xOut"></div></div>',
  mount:function(root){
    var inp=$('#xIn',root), base=$('#xBase',root), out=$('#xOut',root), err=$('#xErr',root);
    function kv(label,val){
      var d=document.createElement('div'); d.className='kv';
      d.innerHTML='<span>'+label+'</span><b></b>';
      d.querySelector('b').textContent=val;
      d.appendChild(copyBtn(function(){ return val; }));
      return d;
    }
    function run(){
      err.classList.remove('on'); out.innerHTML='';
      var raw=inp.value.trim().replace(/\s/g,'').replace(/^0[xXbB]/,function(m){ return m; });
      if(!raw){ return; }
      var b=parseInt(base.value,10);
      var neg=raw.charAt(0)==='-';
      var body=neg? raw.slice(1) : raw;
      var n=parseInt(body,b);
      if(isNaN(n)){ err.textContent='不是合法的 '+({2:'二进制',8:'八进制',10:'十进制',16:'十六进制'}[b])+' 数'; err.classList.add('on'); return; }
      var sign=neg?'-':'';
      out.appendChild(kv('十进制',sign+n.toString(10)));
      out.appendChild(kv('二进制',sign+n.toString(2)));
      out.appendChild(kv('八进制',sign+n.toString(8)));
      out.appendChild(kv('十六进制',sign+n.toString(16).toUpperCase()));
      out.appendChild(kv('ASCII 字符',n>=32&&n<127? String.fromCharCode(n) : '—'));
      out.appendChild(kv('位数（二进制）',n.toString(2).length+' bit'));
    }
    inp.addEventListener('input',run);
    base.addEventListener('change',run);
    run();
  }
});

/* --- 图片转 Base64 --- */
TOOLS.push({
  id:'img64', name:'图片转 Base64', cat:'img', tags:['DataURL','内联'],
  desc:'本地读取图片，输出 Data URL，可直接内联进 CSS/HTML。',
  html:
    '<div class="card"><div class="card-t">选择图片</div>'+
      '<div class="row" style="margin-top:0"><input type="file" id="iFile" accept="image/*"></div>'+
      '<div class="err" id="iErr"></div></div>'+
    '<div class="card"><div class="card-t">预览 <span id="iSize" class="hint"></span></div>'+
      '<img id="iPrev" class="imgprev" alt="">'+
      '<div class="out muted" id="iOut" style="max-height:200px">尚未选择图片</div>'+
      '<div class="row"><span id="iCopy"></span><button class="btn mini" id="iCss">复制为 CSS 背景</button></div></div>',
  mount:function(root){
    var file=$('#iFile',root), prev=$('#iPrev',root), out=$('#iOut',root), err=$('#iErr',root),
        size=$('#iSize',root), res='';
    function human(b){
      if(b<1024) return b+' B';
      if(b<1048576) return (b/1024).toFixed(1)+' KB';
      return (b/1048576).toFixed(2)+' MB';
    }
    prev.style.display='none';
    file.addEventListener('change',function(){
      err.classList.remove('on');
      var f=file.files&&file.files[0];
      if(!f) return;
      var fr=new FileReader();
      fr.onload=function(){
        res=String(fr.result);
        prev.src=res; prev.style.display='block';
        out.textContent=res; out.classList.remove('muted');
        size.textContent=f.name+' · '+human(f.size)+' → Base64 '+human(res.length);
      };
      fr.onerror=function(){ err.textContent='读取失败，换个文件试试'; err.classList.add('on'); };
      fr.readAsDataURL(f);
    });
    $('#iCopy',root).appendChild(copyBtn(function(){ return res; }));
    $('#iCss',root).addEventListener('click',function(){
      if(!res) return toast('先选择图片');
      T.copyText('background-image: url("'+res+'");');
    });
  }
});
})();
