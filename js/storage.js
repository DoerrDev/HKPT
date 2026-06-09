const Store = {
  _get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},
  _set(k,v){localStorage.setItem(k,JSON.stringify(v))},

  mtr(){return this._get('mtr_configs',[])},
  addMtr(c){const a=this.mtr();a.push(c);this._set('mtr_configs',a)},
  delMtr(i){const a=this.mtr();a.splice(i,1);this._set('mtr_configs',a)},

  bus(){return this._get('bus_configs',[])},
  addBus(c){const a=this.bus();a.push(c);this._set('bus_configs',a)},
  delBus(i){const a=this.bus();a.splice(i,1);this._set('bus_configs',a)},

  lights(){return this._get('lights',[])},
  addLight(c){const a=this.lights();a.push(c);this._set('lights',a)},
  delLight(i){const a=this.lights();a.splice(i,1);this._set('lights',a)},

  kmbCache(){return this._get('kmb_cache',null)},
  setKmbCache(v){this._set('kmb_cache',v)},

  geo(){return this._get('last_geo',null)},
  setGeo(v){this._set('last_geo',v)}
};
