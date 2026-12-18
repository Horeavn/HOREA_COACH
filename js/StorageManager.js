export const FORMAT = 'HOREA_COACH_V1';
export const emptyState = () => ({format:FORMAT, names:[], types:Array.from({length:7},(_,i)=>`1 kèm ${i+1}`), club:[], packages:[], private:[]});
export class StorageManager {
  constructor(name='HOREA_COACH') {this.name=name;this.opening=null;}
  open(){
    if(!this.opening)this.opening=new Promise((resolve,reject)=>{
      const req=indexedDB.open(this.name,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('data');
      req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();this.opening=null;};resolve(db);};
      req.onerror=()=>{this.opening=null;reject(req.error);};req.onblocked=()=>reject(Error('Hãy đóng các cửa sổ ứng dụng khác.'));
    });
    return this.opening;
  }
  async read(){const db=await this.open();return new Promise((resolve,reject)=>{
    const tx=db.transaction('data','readonly');const r=tx.objectStore('data').get('state');r.onsuccess=()=>resolve(r.result||emptyState());r.onerror=()=>reject(r.error);
  });}
  async update(change){const db=await this.open();return new Promise((resolve,reject)=>{
    const tx=db.transaction('data','readwrite');const store=tx.objectStore('data');const r=store.get('state');let state, result, error;
    r.onsuccess=()=>{try{state=r.result||emptyState();result=change(state);store.put(state,'state');}catch(e){error=e;tx.abort();}};
    tx.oncomplete=()=>resolve({state,result});tx.onabort=()=>reject(error||tx.error||Error('Không thể lưu dữ liệu.'));
  });}
  replace(state){return this.update(previous=>{Object.assign(previous,structuredClone(state));});}
}
