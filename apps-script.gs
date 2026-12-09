/*  AOTGA · TSS Quiz — Google Sheets backend (Apps Script)
    วิธีใช้: ดู README (สร้าง Google Sheet → Extensions → Apps Script → วางโค้ดนี้ → Deploy → Web app)  */

const SS = SpreadsheetApp.getActiveSpreadsheet();
const A_HEAD = ['ts','empId','name','points','correct','total','mode'];
const C_HEAD = ['id','ts','fromId','fromName','toId','toName','seed','cardIds','fromScore','fromCorrect','toScore','toCorrect','status','winner','week'];

function sheet(name, head){
  let s = SS.getSheetByName(name);
  if(!s){ s = SS.insertSheet(name); s.appendRow(head); }
  return s;
}
function num(v){ return (v===undefined || v==='') ? '' : Number(v); }
function rowToCh(r){
  return { id:r[0], ts:Number(r[1]), fromId:String(r[2]), fromName:r[3], toId:String(r[4]), toName:r[5],
    seed:Number(r[6]), cardIds:JSON.parse(r[7]||'[]'),
    fromScore:Number(r[8])||0, fromCorrect:Number(r[9])||0,
    toScore:r[10]===''?null:Number(r[10]), toCorrect:r[11]===''?null:Number(r[11]),
    status:r[12], winner:r[13], week:Number(r[14])||0 };
}

function doGet(e){
  const p = e.parameter, a = p.action;
  let out = {};
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch(err){}
  try {
    if(a==='save'){
      sheet('attempts',A_HEAD).appendRow([Number(p.ts)||Date.now(), p.empId, p.name,
        Number(p.points)||0, Number(p.correct)||0, Number(p.total)||0, p.mode||'quiz']);
      out = {ok:true};
    }
    else if(a==='leaderboard'){
      const since = Number(p.since)||0, rows = sheet('attempts',A_HEAD).getDataRange().getValues(), m = {};
      for(let i=1;i<rows.length;i++){ const r=rows[i]; if(Number(r[0])<since) continue;
        const id=String(r[1]); if(!m[id]) m[id]={empId:id,name:r[2],points:0,plays:0};
        m[id].points += Number(r[3])||0; m[id].plays++; if(r[2]) m[id].name=r[2]; }
      out = Object.values(m).sort((x,y)=>y.points-x.points);
    }
    else if(a==='chCreate'){
      const id = 'c'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
      sheet('challenges',C_HEAD).appendRow([id, Number(p.ts)||Date.now(), p.fromId, p.fromName, p.toId, p.toName||'',
        p.seed||'', p.cardIds||'[]', num(p.fromScore), num(p.fromCorrect), num(p.toScore), num(p.toCorrect),
        p.status||'pending', p.winner||'', num(p.week)]);
      out = {id:id};
    }
    else if(a==='chList'){
      const id=String(p.empId), rows=sheet('challenges',C_HEAD).getDataRange().getValues(), list=[];
      for(let i=1;i<rows.length;i++){ const r=rows[i]; if(String(r[2])!==id && String(r[4])!==id) continue; list.push(rowToCh(r)); }
      out = list;
    }
    else if(a==='chUpdate'){
      const s=sheet('challenges',C_HEAD), rows=s.getDataRange().getValues();
      for(let i=1;i<rows.length;i++){ if(String(rows[i][0])===String(p.id)){
        const set=(col,val)=>{ if(val!==undefined && val!=='') s.getRange(i+1,col+1).setValue(val); };
        set(5,p.toName); set(10,p.toScore); set(11,p.toCorrect); set(12,p.status); set(13,p.winner);
        out={ok:true}; break; } }
    }
    else out = {error:'unknown action'};
  } catch(err){ out = {error:String(err)}; }
  finally { try{ lock.releaseLock(); }catch(e2){} }
  const payload = JSON.stringify(out);
  if(p.callback){
    return ContentService.createTextOutput(p.callback + '(' + payload + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(payload).setMimeType(ContentService.MimeType.JSON);
}
