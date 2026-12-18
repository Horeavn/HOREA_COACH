import {dateText,numberText,moneyText} from './CoachManager.js';
export class PdfManager {
  static print(report,start,end){
    const w=window.open('','_blank');if(!w)throw Error('Hãy cho phép mở cửa sổ in.');const d=w.document;
    d.open();d.write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>HOREA PICKLEBALL COACH - Bảng giờ dạy</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:14px Arial,sans-serif;color:#102a43;max-width:850px;margin:24px auto;padding:0 12px}header{text-align:center;margin-bottom:22px}.logo{display:inline-block;background:#102a43;color:#fff;border-radius:10px;padding:10px;font-weight:800;font-size:20px}h1{font-size:21px}h2{font-size:17px}table{border-collapse:collapse;width:100%;margin:18px 0;font-size:12px}td,th{padding:9px 6px;border:1px solid #b8c6d4;text-align:left}td:nth-last-child(-n+2),th:nth-last-child(-n+2){text-align:right;white-space:nowrap}th,tfoot td{background:#edf2f7;font-weight:700}tr{break-inside:avoid}thead{display:table-header-group}tfoot{display:table-row-group}button{padding:14px;background:#102a43;color:white;border:0;border-radius:8px;font-size:16px}small{display:block;margin-top:12px}@media print{button,small{display:none}body{margin:0;padding:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body></body></html>');d.close();
    const add=(tag,value,parent=d.body)=>{const el=d.createElement(tag);el.textContent=value;parent.append(el);return el;};
    const header=add('header','');add('span','HH',header).className='logo';add('h1','HOREA PICKLEBALL COACH',header);add('h2','BẢNG ĐỐI CHIẾU GIỜ DẠY',header);add('p',(start?'Từ '+dateText(start):'Từ đầu')+' · '+(end?'Đến '+dateText(end):'Tất cả ngày sau đó'),header);
    if(!start&&!end)header.lastChild.textContent='Tất cả các ngày';
    const table=add('table','');const head=add('thead','',table),body=add('tbody','',table),foot=add('tfoot','',table);const row=(parent,values,tag='td')=>{const tr=add('tr','',parent);values.forEach(v=>add(tag,v,tr));return tr;};
    row(head,['Ngày dạy','Hình thức','Học viên','Số giờ','Tiền công (đ)'],'th');report.rows.forEach(r=>row(body,[dateText(r.date),r.type,r.customer,numberText(r.minutes/60),r.amount==null?'—':numberText(r.amount)]));
    const total=row(foot,['TỔNG CỘNG',numberText(report.minutes/60),numberText(report.amount)]);total.firstChild.colSpan=3;
    add('p',`${report.rows.length} dòng · Tổng tiền đã nhập: ${moneyText(report.amount)}`);if(report.missing)add('p',`${report.missing} dòng chưa nhập tiền công (không cộng vào tổng tiền).`);
    add('button','In / Lưu PDF').onclick=()=>w.print();add('small','Trên iPhone: chọn In, mở bản xem trước và chia sẻ → Lưu vào Tệp.');w.focus();
  }
}
