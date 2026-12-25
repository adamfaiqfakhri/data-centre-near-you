// Checks the model inside index.html. Run: node test.mjs
import assert from 'node:assert/strict';import fs from 'node:fs';
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const src=html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const {calc,rules,local,towerCheck,COOL,STATES,BASIC,COMPANIES}=new Function(src+';return{calc,rules,local,towerCheck,COOL,STATES,BASIC,COMPANIES}')();
const near=(a,b,t=.01)=>assert.ok(Math.abs(a/b-1)<t,`${a} is not close to ${b}`);
const base={mw:100,full:100,state:'Johor',...BASIC};
near(calc(base).water,4.2);                         // AMRO: 4.2 million litres a day for 100 MW
near(calc({...base,full:70}).mwh,100*.7*1.3*8760);  // hand calculation
near(calc({...base,full:70}).homes,797160/4.44);
near(calc(base).build,3.99e9);
assert.equal(calc({...base,recycled:100}).tap,0);
assert.equal(calc({...base,renew:100}).carbon,0);
assert.ok(calc({...base,cool:'air'}).mwh>calc(base).mwh&&calc({...base,cool:'air'}).tap<calc(base).tap); // the cooling trade-off
assert.deepEqual(calc({...base,mw:200}).jobsRun,[200,400]);assert.deepEqual(calc({...base,mw:200}).jobsBuild,[1600,2400]); // MITI figures
assert.ok(towerCheck()>1.5&&towerCheck()<2.2);      // physics lands inside the published range
const miss=s=>rules(s).filter(r=>r[0]==='fail').length;
assert.equal(miss(base),2);                         // Johor: tap water, thin reserve
assert.equal(miss({...base,state:'Penang'}),0);
assert.equal(miss({...base,cool:'liquid'}),0);
assert.equal(miss({...base,cool:'air'}),1);         // power overhead
near(calc({...base,state:'Sabah'}).gridShare,130/1232);assert.ok(calc({...base,state:'Sarawak'}).carbon<calc(base).carbon/3);
const map=JSON.parse(fs.readFileSync(new URL('./src/map.json',import.meta.url)));assert.deepEqual(Object.keys(map).sort(),Object.keys(STATES).sort()); // every state on the map has figures
for(const state in STATES)for(const cool in COOL)for(const v of Object.values(calc({...base,state,cool})).flat())assert.ok(Number.isFinite(v));
assert.match(local({...base,state:'Kedah'}),/no spare water/);assert.match(local({...base,state:'Sabah'}),/10\.6%/);assert.match(local({...base,cool:'liquid'}),/favours/);
for(const state in STATES)assert.ok(!/undefined|null|NaN/.test(local({...base,state})));
near(calc({...base,full:70}).homeShare,.159);assert.ok(calc({...base,state:'Labuan'}).homeShare>1);near(calc(base).pools,1.68);
assert.deepEqual(Object.keys(COMPANIES).sort(),Object.keys(STATES).sort());for(const c of Object.values(COMPANIES).flat()){assert.equal(c.length,5);assert.match(c[4],/^https:/)}
for(const k in STATES)assert.ok(fs.readFileSync(new URL('./src/looks.js',import.meta.url),'utf8').includes(k)); // every state has its own look
console.log('all checks passed');
