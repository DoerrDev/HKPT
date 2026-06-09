const App = {
  cur:'mtr', timer:null, lightTimer:null,

  init(){
    if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js').catch(()=>{});
    document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>this.switch(t.dataset.tab));
    document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>this.add(b.dataset.add));
    document.body.addEventListener('click',e=>{
      const t=e.target;
      if(t.dataset.delMtr!=null){Store.delMtr(+t.dataset.delMtr);MTR.render()}
      if(t.dataset.delBus!=null){Store.delBus(+t.dataset.delBus);Bus.render()}
      if(t.dataset.delLight!=null){Store.delLight(+t.dataset.delLight);Light.render()}
      if(t.dataset.close!=null||t.classList.contains('modal-bg'))this.closeModal();
    });
    this.switch('mtr');
    this.lightTimer=setInterval(()=>{if(this.cur==='light')Light.tick()},1000);
    this.initInstall();
  },

  _deferredPrompt:null,
  initInstall(){
    const bar=document.getElementById('install-bar');
    const btn=document.getElementById('install-btn');
    window.addEventListener('beforeinstallprompt',e=>{
      e.preventDefault();this._deferredPrompt=e;bar.style.display='flex';
    });
    btn.onclick=async()=>{
      if(!this._deferredPrompt)return;
      this._deferredPrompt.prompt();
      await this._deferredPrompt.userChoice;
      this._deferredPrompt=null;bar.style.display='none';
    };
    document.getElementById('install-x').onclick=()=>{bar.style.display='none'};
    window.addEventListener('appinstalled',()=>{bar.style.display='none'});
  },

  switch(tab){
    this.cur=tab;
    document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===tab));
    document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+tab));
    clearInterval(this.timer);
    if(tab==='mtr'){MTR.render();this.timer=setInterval(()=>MTR.render(),10000)}
    else if(tab==='bus'){Bus.render();this.timer=setInterval(()=>Bus.render(),30000)}
    else Light.render();
  },

  add(type){
    if(type==='mtr')MTR.openAdd();
    else if(type==='bus')Bus.openAdd();
    else Light.openAdd();
  },

  modal(html){
    document.getElementById('modal-root').innerHTML=`<div class="modal-bg"><div class="modal">${html}</div></div>`;
  },
  closeModal(){document.getElementById('modal-root').innerHTML=''}
};
document.addEventListener('DOMContentLoaded',()=>App.init());
