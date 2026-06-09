const MTR = {
  lineByCode(c){return MTR_LINES.find(l=>l.code===c)},
  staName(line,sta){const l=this.lineByCode(line);const s=l&&l.stations.find(x=>x[0]===sta);return s?s[1]:sta},

  async fetchEta(line,sta){
    const url=`https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=${line}&sta=${sta}&lang=TC`;
    const r=await fetch(url);
    const j=await r.json();
    if(j.status!==1) throw new Error(j.message||'no data');
    return j.data[`${line}-${sta}`]||{};
  },

  async render(){
    const wrap=document.getElementById('mtr-list');
    const cfgs=Store.mtr();
    if(!cfgs.length){wrap.innerHTML='<div class="empty">尚未新增線路<br>點下方按鈕加入常用線路</div>';return}
    wrap.innerHTML=cfgs.map((c,i)=>{
      const l=this.lineByCode(c.line);
      return `<div class="card" data-i="${i}">
        <div class="card-top">
          <div><div class="card-title">${l?l.name:c.line} · ${this.staName(c.line,c.sta)}</div>
          <div class="card-sub">往 ${c.destName}</div></div>
          <button class="card-del" data-del-mtr="${i}">刪除</button>
        </div>
        <div class="eta-body loading">載入中…</div>
      </div>`;
    }).join('');
    cfgs.forEach((c,i)=>this._load(c,i));
  },

  async _load(c,i){
    const body=document.querySelector(`#mtr-list .card[data-i="${i}"] .eta-body`);
    if(!body)return;
    try{
      const d=await this.fetchEta(c.line,c.sta);
      const list=(d[c.dir]||[]).slice(0,3);
      if(!list.length){body.className='eta-body eta-err';body.textContent='暫無班次';return}
      const mins=list.map(t=>parseInt(t.ttnt,10));
      const m0=mins[0];
      const big=m0<=0?'即將':m0;
      const rest=mins.slice(1).filter(m=>!isNaN(m)).map(m=>m<=0?'即將':m+'分').join(' · ');
      body.className='eta-body';
      body.innerHTML=`<div class="eta-row"><span class="eta-big ${m0<=1?'eta-soon':''}">${big}</span>`
        +(m0<=0?'':'<span class="eta-unit">分鐘後到</span>')+`</div>`
        +(rest?`<div class="eta-next">之後 ${rest}</div>`:'')
        +(d.isdelay==='Y'?'<div class="eta-err">⚠ 班次延誤</div>':'');
    }catch(e){
      body.className='eta-body eta-err';
      body.textContent='⚠ 無法取得即時數據';
    }
  },

  openAdd(){
    const lineOpts=MTR_LINES.map(l=>`<option value="${l.code}">${l.name}</option>`).join('');
    App.modal(`<h2>新增地鐵線路</h2>
      <div class="field"><label>線路</label><select id="m-line">${lineOpts}</select></div>
      <div class="field"><label>車站</label><select id="m-sta"></select></div>
      <div class="field"><label>方向</label><div class="dir-toggle" id="m-dir"></div></div>
      <button class="btn" id="m-save">儲存</button>
      <button class="btn btn-ghost" data-close>取消</button>`);
    const lineSel=document.getElementById('m-line');
    const staSel=document.getElementById('m-sta');
    const dirBox=document.getElementById('m-dir');
    let dir='UP';
    const fillSta=()=>{const l=this.lineByCode(lineSel.value);
      staSel.innerHTML=l.stations.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join('')};
    const fillDir=()=>{const l=this.lineByCode(lineSel.value);
      dirBox.innerHTML=`<button data-d="UP" class="${dir==='UP'?'on':''}">往 ${l.dest.UP}</button>
        <button data-d="DOWN" class="${dir==='DOWN'?'on':''}">往 ${l.dest.DOWN}</button>`;
      dirBox.querySelectorAll('button').forEach(b=>b.onclick=()=>{dir=b.dataset.d;fillDir()})};
    lineSel.onchange=()=>{fillSta();fillDir()};
    fillSta();fillDir();
    document.getElementById('m-save').onclick=()=>{
      const l=this.lineByCode(lineSel.value);
      Store.addMtr({line:lineSel.value,sta:staSel.value,dir,destName:l.dest[dir]});
      App.closeModal();this.render();
    };
  }
};
