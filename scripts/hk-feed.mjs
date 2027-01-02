import fs from "node:fs";
const html=process.argv[2]?fs.readFileSync(process.argv[2],"utf8"):await fetch("https://homehk.org/marksix",{signal:AbortSignal.timeout(20000)}).then(r=>r.text());
const m=html.match(/第\s*(\d{2})\/(\d{3})\s*期（(\d{4}-\d\d-\d\d)）六合彩攪珠結果：([\d ]+)，特別號碼\s*(\d{1,2})。/);
if(!m) throw Error("HK format");
const nums=[...m[4].trim().split(/\s+/),m[5]].map(Number);
const age=Date.now()-Date.parse(m[3]+"T00:00:00+08:00");
if(!m[3].startsWith("20"+m[1])||!+m[2]||!(age>=0&&age<=8*86400000)||nums.length!==7||new Set(nums).size!==7||!nums.every(n=>n>=1&&n<=49)) throw Error("invalid draw");
const record={expect:"20"+m[1]+m[2],openTime:m[3],openCode:nums.map(n=>String(n).padStart(2,"0")).join(","),source:"HomeHK 备用"};
if(fs.existsSync("latest.json")){
 const old=JSON.parse(fs.readFileSync("latest.json","utf8"));
 if(old.expect>record.expect||old.openTime>record.openTime||old.expect===record.expect&&old.openCode!==record.openCode) throw Error("draw conflict");
}
fs.writeFileSync("latest.json",JSON.stringify(record)+"\n");
