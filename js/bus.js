const Bus = {
  _stopName:{}, // stop_id -> 中文名 缓存

  _loadStopCache(){const c=Store.kmbCache();if(c&&c.stopName)this._stopName=c.stopName},
  _saveStopCache(){Store.setKmbCache({stopName:this._stopName,ts:Date.now()})},

  async stopName(id){
    if(this._stopName[id])return this._stopName[id];
    try{
      const r=await fetch(`https://data.etabus.gov.hk/v1/transport/kmb/stop/${id}`).then(r=>r.json());
      this._stopName[id]=r.data.name_tc;this._saveStopCache();
      return r.data.name_tc;
    }catch{return id}
  },

  async routeStops(route,bound,st){
    const d=bound==='O'?'outbound':'inbound';
    const r=await fetch(`https://data.etabus.gov.hk/v1/transport/kmb/route-stop/${route}/${d}/${st}`).then(r=>r.json());
    return r.data;
  },

  async routeMeta(route,bound,st){
    const d=bound==='O'?'outbound':'inbound';
    const r=await fetch(`https://data.etabus.gov.hk/v1/transport/kmb/route/${route}/${d}/${st}`).then(r=>r.json());
    return r.data;
  },

  async fetchEta(stop,route,st){
    const r=await fetch(`https://data.etabus.gov.hk/v1/transport/kmb/eta/${stop}/${route}/${st}`).then(r=>r.json());
    return r.data.filter(e=>e.eta);
  },

  render(){
    this._loadStopCache();
    const wrap=document.getElementById('bus-list');
    const cfgs=Store.bus();
    if(!cfgs.length){wrap.innerHTML='<div class="empty">尚未新增巴士<br>點下方按鈕加入常用路線</div>';return}
    wrap.innerHTML=cfgs.map((c,i)=>`<div class="card" data-i="${i}">
      <div class="card-top">
        <div><div class="card-title">${c.route} 往 ${c.dest}</div>
        <div class="card-sub">${c.stopName}</div></div>
        <button class="card-del" data-del-bus="${i}">刪除</button>
      </div>
      <div class="eta-body loading">載入中…</div>
    </div>`).join('');
    cfgs.forEach((c,i)=>this._load(c,i));
  },

  async _load(c,i){
    const body=document.querySelector(`#bus-list .card[data-i="${i}"] .eta-body`);
    if(!body)return;
    try{
      const list=(await this.fetchEta(c.stop,c.route,c.st))
        .filter(e=>e.dir===c.bound)
        .map(e=>Math.round((new Date(e.eta)-Date.now())/60000))
        .filter(m=>m>=0).sort((a,b)=>a-b).slice(0,3);
      if(!list.length){body.className='eta-body eta-err';body.textContent='暫無班次';return}
      const m0=list[0];
      const unit=c.isOrig?'分鐘後開出':'分鐘後到';
      const rest=list.slice(1).map(m=>m+'分').join(' · ');
      body.className='eta-body';
      body.innerHTML=`<div class="eta-row"><span class="eta-big ${m0<=2?'eta-soon':''}">${m0===0?'即將':m0}</span>`
        +(m0===0?'':`<span class="eta-unit">${unit}</span>`)+`</div>`
        +(rest?`<div class="eta-next">之後 ${rest}</div>`:'');
    }catch(e){
      body.className='eta-body eta-err';body.textContent='⚠ 無法取得即時數據';
    }
  },

  openAdd(){
    App.modal(`<h2>新增巴士</h2>
      <div class="field"><label>路線號</label>
        <div style="display:flex;gap:8px">
          <input id="b-route" placeholder="例如 1A" autocapitalize="characters">
          <button class="btn" style="width:auto;padding:0 18px;white-space:nowrap;flex:none" id="b-find">查詢</button>
        </div>
      </div>
      <div id="b-loading" class="loading" style="display:none">載入站點…</div>
      <div class="field" id="b-stopwrap" style="display:none">
        <label>方向 / 站點</label>
        <select id="b-stop"></select>
      </div>
      <button class="btn" id="b-save" style="display:none">儲存</button>
      <button class="btn btn-ghost" data-close>取消</button>`);
    const routeInp=document.getElementById('b-route');
    const stopSel=document.getElementById('b-stop');
    let opts=[];
    const find=async()=>{
      const route=routeInp.value.trim().toUpperCase();
      if(!route)return;
      document.getElementById('b-loading').style.display='block';
      document.getElementById('b-loading').textContent='載入站點…';
      document.getElementById('b-stopwrap').style.display='none';
      document.getElementById('b-save').style.display='none';
      opts=[];
      const combos=[['O','1'],['I','1'],['O','2'],['I','2']];
      for(const [bound,st] of combos){
        try{
          const meta=await this.routeMeta(route,bound,st);
          const dest=meta.dest_tc;
          const ss=await this.routeStops(route,bound,st);
          if(!ss.length)continue;
          const names=await Promise.all(ss.map(s=>this.stopName(s.stop)));
          ss.forEach((s,idx)=>opts.push({stop:s.stop,st,bound,dest,name:names[idx],seq:idx+1}));
        }catch{}
      }
      document.getElementById('b-loading').style.display='none';
      if(!opts.length){
        document.getElementById('b-loading').style.display='block';
        document.getElementById('b-loading').textContent='⚠ 找不到此路線或無法連線';
        return;
      }
      stopSel.innerHTML=opts.map((o,k)=>`<option value="${k}">[往${o.dest}] ${o.seq}. ${o.name}</option>`).join('');
      document.getElementById('b-stopwrap').style.display='block';
      document.getElementById('b-save').style.display='block';
    };
    document.getElementById('b-find').onclick=find;
    routeInp.onkeydown=e=>{if(e.key==='Enter')find()};
    document.getElementById('b-save').onclick=()=>{
      const o=opts[+stopSel.value];if(!o)return;
      Store.addBus({route:routeInp.value.trim().toUpperCase(),stop:o.stop,st:o.st,
        bound:o.bound,dest:o.dest,stopName:o.name,isOrig:o.seq===1});
      App.closeModal();this.render();
    };
  }
};
