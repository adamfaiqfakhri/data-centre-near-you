const IN={homeKwh:370,personL:240,peakMW:21300,gef:0.740,buildUSD:9.6e6,fx:4.157,localShare:0.30,tariff:0.60,hours:8760,poolML:2.5};
const COOL={
 tower:{name:'Cooling towers',pue:1.30,wue:1.75,how:'Water evaporates and carries the heat away. Efficient on power, thirsty.'},
 air:{name:'Air-cooled chillers',pue:1.48,wue:0.05,how:'Fans and compressors push heat into hot outdoor air. Almost no water, more power.'},
 liquid:{name:'Liquid to the chip',pue:1.18,wue:0.05,how:'Warm liquid runs over the chips in a closed loop. Saves both, but only works with equipment built for it.'}};
// grid, peak and gef are set where the state is not on the Peninsular grid. margin: treated-water reserve margin %, use: state water use in million litres a day in 2024, dom: the part used by homes, homes: households in 2024
const STATES={
 Johor:{homes:1130600,dom:901,margin:14.4,yr:2026,use:1511,water:5.33},'Selangor and KL':{homes:2755099,dom:2288,margin:12.1,yr:2024,use:3879,water:5.31},
 Penang:{homes:545100,dom:495,margin:26.4,yr:2022,use:870},Kedah:{homes:565900,dom:499,margin:0,yr:2024,use:782},Perlis:{homes:94900,dom:64,margin:5.0,yr:2024,use:100},Perak:{homes:718500,dom:601,margin:null,use:999},
 'Negeri Sembilan':{homes:353200,dom:323,margin:19.1,yr:2022,use:560},Melaka:{homes:303600,dom:242,margin:5.2,yr:2024,use:457},Pahang:{homes:442400,dom:378,margin:17.3,yr:2022,use:671},
 Kelantan:{homes:390500,dom:164,margin:4.4,yr:2024,use:244},Terengganu:{homes:315500,dom:294,margin:31.8,yr:2022,use:489},
 Sabah:{homes:806300,dom:667,margin:null,use:812,peak:1232,gef:0.539,grid:'Sabah'},Labuan:{homes:26700,dom:19,margin:20.3,yr:2022,use:51,peak:1232,gef:0.539,grid:'Sabah'},Sarawak:{homes:656300,dom:599,margin:null,use:1185,peak:4887,gef:0.199,grid:'Sarawak'}};
const BASIC={cool:'tower',recycled:0,renew:30},BETTER={cool:'liquid',recycled:0,renew:80};
function calc(s){
 const st=STATES[s.state],c=COOL[s.cool],it=s.mw*s.full/100,mwh=it*c.pue*IN.hours;
 const water=it*24*c.wue/1000,rec=s.cool==='tower'?s.recycled/100:0,tap=water*(1-rec); // million litres a day
 const build=s.mw*IN.buildUSD*IN.fx;
 const homes=mwh*1000/(IN.homeKwh*12);
 return{mwh,homes,homeShare:homes/st.homes,domShare:tap/st.dom,pools:tap/IN.poolML,gridMW:s.mw*c.pue,gridShare:s.mw*c.pue/(st.peak||IN.peakMW),overhead:mwh-it*IN.hours,
  water,tap,recycledMLD:water-tap,people:tap*1e6/IN.personL,carbon:mwh*(st.gef||IN.gef)*(1-s.renew/100),
  build,local:build*IN.localShare,jobsBuild:[s.mw*8,s.mw*12],jobsRun:[s.mw,s.mw*2],
  power:mwh*1000*IN.tariff,waterBill:tap*1000*365*(st.water||5)};
}
// Physics cross-check on the water-tower figure: litres evaporated per kWh of heat, plus water drained to stop salts building up.
function towerCheck(cycles=4,evapShare=0.85,heatPerIT=1.15){const evap=3.6/2.43*evapShare*heatPerIT;return evap*cycles/(cycles-1)}
// One sentence on what is different about this state.
function local(s){
 const st=STATES[s.state];
 if(s.state==='Johor')return s.cool==='tower'&&s.recycled<100?'Johor no longer approves new sites that cool with tap water.':'Johor favours designs that need little tap water.';
 if(st.grid)return`At full load it could take ${(calc(s).gridShare*100).toFixed(1)}% of the ${st.grid} grid's peak demand.`;
 if(st.margin===null)return'No figure for spare water was found here, so ask about it.';
 if(st.margin===0)return`${s.state} had no spare water supply in ${st.yr}.`;
 return st.margin<15?`Spare water is tight here: ${st.margin}% in ${st.yr}, when 15% is recommended.`:`Water supply had more room here: ${st.margin}% spare in ${st.yr}.`;
}
function rules(s){
 const c=COOL[s.cool],r=calc(s),st=STATES[s.state],out=[];
 out.push(st.grid?['ask','New projects are reported to need at least 30% renewable power. Whether that covers '+s.state+' is not clear.']:[s.renew>=30?'pass':'fail','At least 30% renewable power, as reported for new projects.']);
 out.push([c.pue<=1.4?'pass':'fail',`Power overhead of 1.4 or less, the federal design target for the largest sites. Yours is ${c.pue}.`]);
 const cap=s.state==='Johor'?1.8:2.2;
 out.push([(cap===1.8?c.wue<cap:c.wue<=cap)?'pass':'fail',`Water use ${cap===1.8?'under':'at or under'} ${cap} litres for each computer kWh, the ${cap===1.8?'Johor limit':'federal design target'}. Yours is ${c.wue}.`]);
 if(s.state==='Johor'&&s.cool==='tower')out.push(s.recycled<100?['fail','Johor no longer approves new sites that cool with tap water.']:['ask','Johor favours air-cooled designs and has paused new water-cooled ones. Recycled water may help, but is no guarantee.']);
 if(st.margin===null)out.push(['ask','No reserve margin was found for this state, so ask the water operator.']);
 else if(r.tap>0.5&&st.margin<15)out.push(['fail',`The state's spare water, ${st.margin}% (${st.yr}), is below the 15% the regulator recommends.`]);
 return out;
}
