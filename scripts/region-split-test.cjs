const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ui={},el=id=>ui[id]??={value:'',querySelectorAll:()=>[],style:{},classList:{toggle(){}}};
const ctx={document:{getElementById:el},window:{location:{}},console,localStorage:{getItem(){return null},setItem(){}},location:{},alert:console.log,confirm:()=>true,clearTimeout,setTimeout};
const s=fs.readFileSync('app.js','utf8');
vm.runInNewContext(s.slice(0,s.indexOf('window.FortuneApp ='))+`
renderDeferred=renderLearningEntryStatus=renderAll=saveAll=()=>{};
Object.assign(window,{editBatch,parseOrders,saveParsed,renderOrders,removeCustomer,deleteSavedOrder,get:()=>({parsed,orders,customers}),add:()=>customers.push({id:'a',name:'测试'})});
})();`,ctx);
const a=ctx.window;
el("defaultType").value="特码";el('defaultRegion').value="澳门";
function run(t,total){
 el('orderInput').value=t;a.parseOrders();const p=a.get().parsed;
 console.log(t,p.map(o=>[o.region,o.targets.join(' '),o.total]),el('parseStatus').textContent);
 assert.equal(p.reduce((n,o)=>n+o.total,0),total);
}
el("defaultRegion").value="港澳";
for(const text of ["香港 01 各10 澳门 02 各20","香港\n01各10\n澳门\n02各20","港01各10澳02各20","01各10港 02各20澳"]){
 run(text,30);assert.deepEqual(a.get().parsed.map(o=>[o.region,o.targets[0],o.amount]),[["香港","01",10],["澳门","02",20]]);
}
a.saveParsed();assert.equal(a.get().orders.length,2);
run("香港\n17*31*46*23各10斤\n澳门\n蛇.狗\n虎.兔\n猴.鼠\n二连肖各20",100);
el('defaultRegion').value='港澳';
run("澳门08.20.44.04.07.12.24.36.48.各号5\n32.30.各十斤\n\n香港32.12.24.36.48.10.08.20.各五斤（共105）",105);
assert.deepEqual(a.get().parsed.map(o=>[o.region,o.total]),[['澳门',45],['澳门',20],['香港',40]]);
const before=a.get().orders.length; a.saveParsed(); assert.equal(a.get().orders.length,before+3);
