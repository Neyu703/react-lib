// Contact sheet: every block of a group at three moments and under the pointer. Needs a global Playwright.
//   node demo/effects/build.mjs effekte.html
//   node demo/effects/frames.cjs effekte.html <group button> <sheet.png> [light|dark] [width] [Block,Block]
const {chromium}=require('playwright');
(async()=>{
const [,, page, group, out, scheme='light', width='1280', only='']=process.argv;
const b=await chromium.launch();const errors=[];
const p=await b.newPage({viewport:{width:+width,height:900},colorScheme:scheme});
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text().slice(0,200)));
await p.goto(require('node:url').pathToFileURL(require('node:path').resolve(page)).href);
await p.getByRole('button',{name:group,exact:true}).click();
let ids=await p.$$eval('section',s=>s.map(x=>x.id));
if(only) ids=ids.filter(i=>only.split(',').includes(i));
const rows=[];
for(const id of ids){
  const s=p.locator('#'+id);
  await s.evaluate(e=>e.scrollIntoView({block:'center'}));
  await p.mouse.move(2,450);
  await s.getByRole('button',{name:'Nochmal'}).evaluate(e=>e.click());
  const shots=[];
  const stage=s.locator('.stage');
  const shot=async()=>shots.push((await stage.screenshot()).toString('base64'));
  await p.waitForTimeout(120);await shot();
  await p.waitForTimeout(500);await shot();
  await p.waitForTimeout(1800);await shot();
  const box=await stage.boundingBox();
  if(box){for(let i=0;i<=8;i++){await p.mouse.move(box.x+box.width*(0.3+i*0.05),box.y+box.height*0.5);await p.waitForTimeout(30);}
  await p.waitForTimeout(150);await shot();}
  rows.push({id,shots});
}
const q=await b.newPage({viewport:{width:1600,height:200}});
await q.setContent('<body style="margin:0;background:#c0c;font:14px sans-serif">'+rows.map(r=>`<div style="display:flex;gap:4px;margin-bottom:4px;align-items:flex-start"><b style="width:100px;color:#fff">${r.id}</b>`+r.shots.map(x=>`<img style="width:370px;max-height:260px;object-fit:contain" src="data:image/png;base64,${x}">`).join('')+'</div>').join(''));
await q.screenshot({path:out,fullPage:true});
console.log([...new Set(errors)]);await b.close();})();
