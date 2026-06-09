const Light = {
  state(l,now){
    const phase=((now-l.anchorTs)%l.cycleMs+l.cycleMs)%l.cycleMs;
    if(phase<l.redMs) return {color:'red',label:'紅燈',left:Math.ceil((l.redMs-phase)/1000)};
    return {color:'green',label:'綠燈',left:Math.ceil((l.cycleMs-phase)/1000)};
  },

  render(){
    const wrap=document.getElementById('light-list');
    const ls=Store.lights();
    if(!ls.length){wrap.innerHTML='<div class="empty">尚未新增紅綠燈<br>錄製一個週期即可離線倒數</div>';return}
    wrap.innerHTML=ls.map((l,i)=>`<div class="card light-card" data-i="${i}">
      <div class="card-top">
        <div><div class="card-title">${l.name}</div>
        <div class="card-sub">週期 ${Math.round(l.cycleMs/1000)}秒 · 紅 ${Math.round(l.redMs/1000)}秒</div></div>
        <button class="card-del" data-del-light="${i}">刪除</button>
      </div>
      <div class="eta-row"><span class="light-dot"></span><span class="eta-big">--</span><span class="eta-unit">秒</span></div>
      <div class="light-state"></div>
    </div>`).join('');
    this.tick();
  },

  tick(){
    const ls=Store.lights();const now=Date.now();
    ls.forEach((l,i)=>{
      const card=document.querySelector(`#light-list .card[data-i="${i}"]`);
      if(!card)return;
      const s=this.state(l,now);
      card.querySelector('.eta-big').className='eta-big '+s.color;
      card.querySelector('.eta-big').textContent=s.left;
      card.querySelector('.light-dot').style.background=s.color==='red'?'var(--red)':'var(--green)';
      const st=card.querySelector('.light-state');
      st.className='light-state '+s.color;
      st.textContent=`${s.label}中 · ${s.left}秒後轉${s.color==='red'?'綠':'紅'}`;
    });
  },

  openAdd(){
    App.modal(`<h2>新增紅綠燈</h2>
      <div class="field"><label>名稱</label><input id="l-name" placeholder="例如 公司樓下路口"></div>
      <div class="rec-steps" id="l-steps">
        <button class="rec-btn active" data-step="0">① 紅燈開始<div class="rec-hint">紅燈亮起一刻按下</div></button>
        <button class="rec-btn" data-step="1" disabled>② 綠燈開始<div class="rec-hint">綠燈亮起一刻按下</div></button>
        <button class="rec-btn" data-step="2" disabled>③ 下一次紅燈開始<div class="rec-hint">再次紅燈亮起一刻按下</div></button>
      </div>
      <button class="btn" id="l-save" disabled>儲存</button>
      <button class="btn btn-ghost" data-close>取消</button>`);
    const ts=[];
    const btns=[...document.querySelectorAll('#l-steps .rec-btn')];
    btns.forEach((b,k)=>b.onclick=()=>{
      ts[k]=Date.now();
      b.classList.remove('active');b.classList.add('done');
      if(btns[k+1]){btns[k+1].disabled=false;btns[k+1].classList.add('active')}
      if(k===2)document.getElementById('l-save').disabled=false;
    });
    document.getElementById('l-save').onclick=()=>{
      const name=document.getElementById('l-name').value.trim()||'紅綠燈';
      Store.addLight({name,anchorTs:ts[0],redMs:ts[1]-ts[0],cycleMs:ts[2]-ts[0]});
      App.closeModal();this.render();
    };
  }
};
