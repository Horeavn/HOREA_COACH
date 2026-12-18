import {FORMAT} from './StorageManager.js';
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export const dateText=d=>d.split('-').reverse().join('/');
export const numberText=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:2});
export const moneyText=n=>n==null?'—':Number(n).toLocaleString('vi-VN')+' ₫';
const clean=v=>String(v??'').trim().replace(/\s+/g,' ');
const name=v=>{const s=clean(v);if(!s||s.length>120)throw Error('Vui lòng nhập tên hợp lệ (tối đa 120 ký tự).');return s;};
const same=(a,b)=>a.toLocaleLowerCase('vi')===b.toLocaleLowerCase('vi');
const findName=(list,v)=>list.find(x=>same(x,v));
const remember=(list,v)=>{v=name(v);const old=findName(list,v);if(old)return old;list.push(v);return v;};
const date=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v)throw Error('Ngày không hợp lệ.');return v;};
// Store whole minutes to avoid rounding errors when subtracting lesson time.
export const toMinutes=v=>{const n=Number(v);if(!Number.isFinite(n)||n<=0||n>10000||Math.abs(n*60-Math.round(n*60))>1e-7)throw Error('Số giờ phải lớn hơn 0 và quy đổi được thành số phút nguyên.');return Math.round(n*60);};
const money=v=>{if(v===''||v==null)return null;const n=Number(v);if(!Number.isSafeInteger(n)||n<0||n>1e12)throw Error('Số tiền không hợp lệ.');return n;};
const id=()=>globalThis.crypto.randomUUID();
const ordered=rows=>[...rows].sort((a,b)=>a.date.localeCompare(b.date)||a.created-b.created);
export class CatalogManager {
  static save(state,key,value,original=null){if(!['names','types'].includes(key))throw Error('Danh mục không hợp lệ.');const list=state[key];value=name(value);const existing=findName(list,value);if(existing&&existing!==original)throw Error('Mục này đã tồn tại.');if(original===null)return remember(list,value);const i=list.indexOf(original);if(i<0)throw Error('Không tìm thấy mục.');if(key==='names'&&original!==value){for(const p of state.packages)if(p.customer===original)p.customer=value;for(const s of state.private)if(s.customer===original)s.customer=value;}list[i]=value;return value;}
  static remove(state,key,value){if(!['names','types'].includes(key))throw Error('Danh mục không hợp lệ.');state[key]=state[key].filter(x=>x!==value);}
}
export class ClubManager {
  static save(state,data,editId=null){const old=editId?state.club.find(x=>x.id===editId):null;if(editId&&!old)throw Error('Không tìm thấy dòng giờ dạy.');const row={id:old?.id||id(),date:date(data.date),type:remember(state.types,data.type),customer:remember(state.names,data.customer),minutes:toMinutes(data.hours),amount:money(data.amount),created:old?.created||Date.now()};if(old)state.club[state.club.indexOf(old)]=row;else state.club.push(row);return row;}
  static remove(state,rowId){state.club=state.club.filter(x=>x.id!==rowId);}
  static report(state,start='',end=''){if(start)date(start);if(end)date(end);if(start&&end&&start>end)throw Error('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.');const rows=ordered(state.club.filter(x=>(!start||x.date>=start)&&(!end||x.date<=end)));return {rows,minutes:rows.reduce((s,x)=>s+x.minutes,0),amount:rows.reduce((s,x)=>s+(x.amount??0),0),missing:rows.filter(x=>x.amount===null).length};}
  static deleteThrough(state,cutoff){date(cutoff);const result=this.report(state,'',cutoff);state.club=state.club.filter(x=>x.date>cutoff);return result;}
}
export class PackageManager {
  static used(state,packageId,exclude=null){return state.private.filter(r=>r.packageId===packageId&&r.id!==exclude).reduce((s,r)=>s+r.minutes,0);}
  static remaining(state,p){return p.minutes-this.used(state,p.id);}
  static save(state,data,editId=null){const old=editId?state.packages.find(x=>x.id===editId):null;if(editId&&!old)throw Error('Không tìm thấy gói.');const customer=remember(state.names,data.customer),minutes=toMinutes(data.hours),start=date(data.date),amount=money(data.amount);if(amount===null)throw Error('Nhập tổng giá trị gói (có thể là 0).');if(old&&(this.used(state,old.id)>minutes||state.private.some(r=>r.packageId===old.id&&(r.customer!==customer||r.date<start))))throw Error('Gói không được thấp hơn số giờ đã dạy, đổi khách hoặc có ngày bắt đầu sau buổi đã dạy.');const p={id:old?.id||id(),customer,date:start,minutes,amount};if(old)state.packages[state.packages.indexOf(old)]=p;else state.packages.push(p);return p;}
  static remove(state,packageId){state.packages=state.packages.filter(p=>p.id!==packageId);state.private=state.private.filter(r=>r.packageId!==packageId);}
}
export class PrivateManager {
  static save(state,data,editId=null){const old=editId?state.private.find(x=>x.id===editId):null;if(editId&&!old)throw Error('Không tìm thấy buổi dạy.');const customer=remember(state.names,data.customer),minutes=toMinutes(data.hours),day=date(data.date),packageId=data.packageId||null;const p=state.packages.find(x=>x.id===packageId);if(packageId&&(!p||p.customer!==customer))throw Error('Gói giờ không thuộc học viên này.');if(p&&day<p.date)throw Error('Ngày dạy không được trước ngày mua gói.');if(p&&PackageManager.used(state,p.id,editId)+minutes>p.minutes)throw Error('Số giờ dạy vượt số giờ còn lại của gói.');const r={id:old?.id||id(),date:day,customer,minutes,packageId,amount:p?null:money(data.amount),paid:p?true:Boolean(data.paid),created:old?.created||Date.now()};if(old)state.private[state.private.indexOf(old)]=r;else state.private.push(r);return r;}
  static remove(state,rowId){state.private=state.private.filter(x=>x.id!==rowId);}
  static history(state,customer=''){return ordered(state.private.filter(x=>!customer||x.customer===customer));}
}
export class BackupManager {
  static validate(s){
    if(!s||s.format!==FORMAT||!['names','types','club','packages','private'].every(k=>Array.isArray(s[k])))throw Error('Tệp không phải bản sao lưu HOREA COACH.');
    const validateNames=list=>{const seen=new Set();for(const v of list){if(typeof v!=='string'||name(v)!==v||seen.has(v.toLocaleLowerCase('vi')))throw Error('Danh mục sao lưu không hợp lệ.');seen.add(v.toLocaleLowerCase('vi'));}};validateNames(s.names);validateNames(s.types);
    const rows=(items,check)=>{const seen=new Set();for(const r of items){if(!r||typeof r.id!=='string'||!r.id||seen.has(r.id)||!Number.isSafeInteger(r.minutes)||r.minutes<1||r.minutes>600000||typeof r.customer!=='string'||name(r.customer)!==r.customer)throw Error('Dữ liệu sao lưu không hợp lệ.');seen.add(r.id);date(r.date);if(r.amount!==null&&(typeof r.amount!=='number'||money(r.amount)!==r.amount))throw Error('Số tiền sao lưu không hợp lệ.');check(r);}};
    rows(s.club,r=>{if(typeof r.type!=='string'||name(r.type)!==r.type||!Number.isFinite(r.created))throw Error('Dòng CLB không hợp lệ.');});
    rows(s.packages,p=>{if(p.amount===null)throw Error('Giá trị gói không hợp lệ.');});
    rows(s.private,r=>{if(!Number.isFinite(r.created)||typeof r.paid!=='boolean'||!(r.packageId===null||typeof r.packageId==='string'))throw Error('Buổi dạy riêng không hợp lệ.');if(r.packageId){const p=s.packages.find(x=>x.id===r.packageId);if(!p||p.customer!==r.customer||r.date<p.date||r.amount!==null||!r.paid)throw Error('Gói giờ liên kết không hợp lệ.');}});
    for(const p of s.packages)if(PackageManager.remaining(s,p)<0)throw Error('Gói giờ trong sao lưu bị âm.');
    return {format:FORMAT,names:s.names,types:s.types,club:s.club,packages:s.packages,private:s.private};
  }
}
