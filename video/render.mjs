// node render.mjs stills 1,5,9 out/   or   node render.mjs film out/   (then see README for the ffmpeg line)
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';import{createRequire}from'node:module';
const{chromium}=createRequire(import.meta.url)('playwright'),here=path.dirname(fileURLToPath(import.meta.url)),src=n=>fs.readFileSync(path.join(here,'../src',n),'utf8');
const[,,mode,a,b]=process.argv,out=path.resolve(mode==='stills'?b:a),FPS=30;fs.mkdirSync(out,{recursive:true});
const cues=JSON.parse(fs.readFileSync(path.join(here,'cues.json'))),jobs=mode==='stills'?a.split(',').map(Number):Array.from({length:Math.round(cues.end*FPS)},(_,i)=>i).filter(i=>!fs.existsSync(`${out}/f${String(i).padStart(5,0)}.jpg`));
const T0=Date.now();let done=0;const total=jobs.length;
await Promise.all(Array.from({length:Math.min(4,total)},async()=>{
 const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']}),p=await br.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('CON',m.text().slice(0,300)));
 await p.goto('file://'+path.join(here,'film.html'));
 await p.addScriptTag({content:src('three.min.js')});await p.addScriptTag({content:`window.CUES=${JSON.stringify(cues)};const MAP=${src('map.json')};\n${src('model.js')}\n${src('looks.js')}\n${fs.readFileSync(path.join(here,'film.js'),'utf8')}`});
 await p.evaluate(()=>document.fonts.load('800 40px Archivo').then(()=>document.fonts.ready));
 while(jobs.length){const j=jobs.shift(),t=mode==='stills'?j:j/FPS;await p.evaluate(t=>seek(t),t);await p.screenshot({path:mode==='stills'?`${out}/s${j}.jpg`:`${out}/f${String(j).padStart(5,0)}.jpg`,type:'jpeg',quality:mode==='stills'?80:95});if(++done%100===0)console.log(done,'/',total,((Date.now()-T0)/1000).toFixed(0)+'s')}
 if(mode==='stills')console.log(await p.evaluate(()=>({HOUSES,RED})));await br.close();
}));console.log('done',total,((Date.now()-T0)/1000).toFixed(0)+'s');
