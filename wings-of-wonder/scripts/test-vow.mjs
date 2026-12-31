import vm from 'node:vm';import fs from 'node:fs';import assert from 'node:assert/strict';
const context=vm.createContext({Math,JSON,Date});vm.runInContext(fs.readFileSync('src/vow.js','utf8').split('\n// VOW_UI')[0]+';globalThis.V=Vow',context);const V=context.V;
let seed=5;const rng=()=>(seed=(seed*1664525+1013904223)%4294967296)/4294967296;
const D=Date.UTC(2027,0,9)/864e5,T0=D*864e5+3*36e5,h=36e5,day=864e5;// Saturday 9 January, 03:00 server time
// Once a week, on Saturday.
assert.equal(new Date(D*day).getUTCDay(),6);for(let i=-3;i<4;i++)assert.equal(V.open(T0+i*day),i===0,'only Saturday');assert.equal(V.period(T0+3*day),D);assert.equal(V.next(T0+day),(D+7)*day);assert.equal(V.ends(V.period(T0)),(D+1)*day);
for(let i=0;i<60;i++)assert.ok(V.next(T0+i*day)-(T0+i*day)<=7*day);
let {v,due}=V.roll(undefined,T0);assert.ok(V.valid(v));assert.equal(due,null);assert.equal(v.gifts.rose,V.freeRoses);
// Without a pair: friendship and light for the globe, no points.
let r=V.send(v,'kael','rose',1,'hello',T0);assert.ok(r.ok&&!r.partner);assert.equal(V.score(v),0);assert.equal(v.lock,V.gifts.rose.lock);assert.equal(r.intim,110);
assert.equal(V.send(v,'kael','rose',5,'',T0).err,'few');assert.equal(V.send(v,'kael','gem',1,'',T0).err,'gift');
// One friend per event; treats of both count double.
assert.ok(V.bond(v,'nyra'));assert.ok(!V.bond(v,'kael'),'one friend per event');
v.gifts.ring=3;r=V.send(v,'nyra','ring',2,'I met you on a beautiful day',T0);assert.ok(r.ok&&r.partner&&r.reply,'the first gift is always answered');
assert.equal(r.msg.length,V.msgMax);assert.equal(V.score(v),V.mutual*(960+V.gifts[r.reply].pts));assert.equal(r.gained,V.score(v));assert.ok(v.bond>0);
// Aether Globe levels and stats.
assert.equal(V.lockLevel(0).lv,0);assert.equal(V.lockLevel(V.lockStep).lv,1);assert.equal(V.lockLevel(V.lockStep*3).lv,2);
v.lock=V.lockStep*3;assert.equal(V.bonus({vow:v}).attack,2*V.lockStats.attack);
// Goals need the day's score; claimed once.
assert.ok(V.claimGoal(v,0).give);assert.equal(V.claimGoal(v,0),null);
// Shop and packs: only on the day, limits, wallet.
const w={gold:5000,scales:100};assert.equal(V.buy(v,'rose',w,T0+2*day).err,'closed');let b=V.buy(v,'rose',w,T0);assert.ok(b.ok);assert.equal(w.gold,3000);assert.equal(V.buy(v,'p2',w,T0).err,'prisms');
b=V.buy(v,'p1',w,T0);assert.ok(b.ok);assert.equal(w.scales,45);assert.equal(V.buy(v,'p1',{gold:0,scales:999},T0).err,'limit');
const rest=V.take(v,b.give);assert.equal(Object.keys(rest).join(),"chest1");assert.ok(!V.wares.some(x=>x.cost.crystal)&&!/crystal|pearl/i.test(JSON.stringify([V.names,V.goals,V.ranks,V.part,V.packs,V.transferCost]).replace(/pairpearl/g,"")),"no crystal or pearl in the event");
// Treats of the dungeons: the first 20 wins of the day, enough for the goals: about half of them after 8 wins, all after 20.
assert.equal(V.drop(v,T0+2*day),null,'no treats on other days');const sum={rose:0,ring:0,box:0};let at8=0;for(let i=1;i<=V.dropDaily;i++){const g=V.drop(v,T0);assert.ok(g.rose);for(const k in g)sum[k]+=g[k];if(i===8)at8=V.giftIds.reduce((a,k)=>a+sum[k]*V.gifts[k].pts,0)*V.mutual}
assert.equal(V.drop(v,T0),null);assert.deepEqual({...sum},{rose:20,ring:5,box:2});const all=V.giftIds.reduce((a,k)=>a+sum[k]*V.gifts[k].pts,0)*V.mutual;assert.ok(at8>=V.goals[1].at&&at8<V.goals[2].at,'8 wins '+at8);assert.ok(all>=V.goals.at(-1).at,'20 wins '+all);
assert.equal(V.lantern(v,false,Math.random,()=>true,T0),null,'before the parade');const P0=D*day+V.parade[0]*6e4+5*6e4;assert.ok(V.paradeOn(P0)&&!V.paradeOn(P0+h)&&!V.paradeOn(P0+day)&&V.paradeNext(T0)===D*day+V.parade[0]*6e4&&V.paradeNext(P0)>P0+day);
const got={};for(let i=0;i<V.paradeCap;i++){const g=V.lantern(v,i%3===0,Math.random,id=>id!=='relics',P0);assert.ok(g);for(const k in g)got[k]=(got[k]||0)+g[k]}assert.equal(V.lantern(v,true,Math.random,()=>true,P0),null);assert.ok(v.vg===V.paradeGold&&!got.relicDust&&V.valid(v));
assert.ok(V.valid(v));
// Ranking: 20 places, AI pairs labelled, top three need the high mark.
const board=V.board(D,V.closeAt(D),{me:true,names:['Reina','Nyra'],score:12000});assert.equal(board.length,20);
assert.ok(board.every(x=>!x.couple||x.couple.score>=x.need));assert.ok(board.some(x=>x.couple?.me));assert.ok(V.couples(D).every(c=>c.ai));
assert.equal(V.rankOf(100,D),0,'under the mark is not listed');
// After 18:00 the day closes: score frozen, ranking paid once.
const T1=V.closeAt(D)+60e3;v.pts=6000;v.back=1000;let o=V.roll(v,T1);assert.ok(o.v.paid===D&&o.v.last.day===D);
const sc=o.v.last.score;assert.equal(sc,14000);assert.equal(V.roll(o.v,T1+1000).due,null,'paid once');
o.v.gifts.rose=2;V.send(o.v,'nyra','rose',1,'',T1);assert.equal(V.score(o.v),sc,'the ranking is closed after 18:00');
// Sunday: the day is over, goals reached but not claimed come by themselves, treats stay and can still be given, without points; the EXP buff after No.1.
const T2=(D+1)*day+60e3,q=V.roll(o.v,T2),n=q.v;assert.equal(q.late.length,3);assert.equal(n.pts,0);assert.equal(n.goal.length,0);assert.equal(JSON.stringify(n.buys),"{}");assert.equal(n.frozen,undefined);assert.equal(n.partner,'nyra');assert.equal(V.roll(n,T2+day).late.length,0);
assert.equal(V.buffOn(n,T2),o.v.last.rank===1?V.expBuff:0);assert.equal(V.buffOn({...n,buff:D+1},T2),V.expBuff);const lk=n.lock;r=V.send(n,'nyra','rose',1,'',T2);assert.ok(r.ok);assert.equal(V.score(n),0);assert.ok(n.lock>lk);
// No free candies and no payment on the days between; next Saturday brings candies and a free choice of the friend.
const m=V.roll(n,T2+2*day);assert.equal(m.due,null);assert.equal(m.v.gifts.rose,n.gifts.rose);const s=V.roll(m.v,T0+7*day).v;assert.equal(s.gifts.rose,n.gifts.rose+V.freeRoses);assert.equal(s.partner,null);
// A day that was never looked at again is settled when she comes back; a save of the couple event keeps its friend, treats and globe.
const s2=V.fresh(T0);V.bond(s2,'pip');s2.pts=900;s2.back=110;const late=V.roll(s2,(D+9)*day);assert.ok(late.due&&late.due.give,'reward for taking part');assert.equal(late.v.partner,null);
const old={...V.fresh(T0),period:17,day:D-3,partner:'kael',lock:900,gifts:{rose:7,ring:2,box:1}};assert.ok(V.valid(old));const o2=V.roll(old,T0-2*day).v;assert.ok(V.valid(o2)&&o2.partner==='kael'&&o2.gifts.ring===2&&o2.gifts.rose===7&&o2.lock===900);
{const c=V.roll({...V.fresh(T0),crystal:75},T0).v;assert.ok(c.crystal===0&&c.gifts.ring===2&&c.gifts.rose===V.freeRoses+2&&V.valid(c),'old crystals become treats')}
assert.ok(V.valid(late.v));assert.ok(!V.valid({...n,gifts:{rose:-1,ring:0,box:0}}));assert.ok(!V.valid({...n,buys:{p1:5}}));assert.ok(!V.valid({...n,partner:'<x>'}));
{const w=V.fresh(T0);V.bond(w,'kael');w.pts=9000;w.back=9000;const a=V.roll(w,T2).v;assert.deepEqual(JSON.parse(JSON.stringify(a.sh)),{d:D,p:'kael',s:36000},'the winners stand on the ship');assert.ok(V.valid(a));assert.ok(V.valid(V.roll(a,T0+7*day).v)&&V.roll(a,T0+7*day).v.sh.d===D,'still there on the next Saturday morning');assert.equal(late.v.sh,undefined);assert.ok(!V.valid({...a,sh:{d:1,p:'<b>',s:1}}))}
console.log('PASS Two Wings: Saturdays only, treats from the first 20 wins, one friend, points when both give, globe, goals, shop, lanterns of the parade, ranking paid once, old saves');

// Festival Quiz (festquiz.js): one clock for everybody, points of a pair, presents once a day.
vm.runInContext(fs.readFileSync('src/quiz.js','utf8').split('// QUIZ_UI')[0]+'\n'+fs.readFileSync('src/festquiz.js','utf8').split('FESTQUIZ_UI')[0].replace(/\/\/ =+ $/,''),context);const Q=context.FestQuiz,start=D*day+Q.start*6e4,sec=1000;
assert.equal(Q.slot(T0),start,'on Saturday at 18:22');assert.equal(Q.slot(start+Q.len()-1),start);assert.equal(Q.slot(start+Q.len()),start+7*day,'then a week later');assert.ok(start+Q.len()<D*day+V.parade[1]*6e4,'over before the parade ends');
assert.equal(Q.at(start-21*sec).mode,'wait');assert.equal(Q.at(start-19*sec).mode,'pre');assert.equal(Q.at(start).mode,'ask');assert.equal(Q.at(start+Q.ask*sec).mode,'show');assert.deepEqual([Q.at(start+(Q.ask+Q.show)*sec).i,Q.at(start+Q.len()-1).i],[1,19]);
const X=V.extra[0]*day,nine=X+9*36e5,W0={};assert.equal(Q.slot(nine),X+Q.start*6e4,'one quiz a day, on a try-out day too');assert.ok(Q.canStart(nine)&&!Q.canStart(D*day+9*36e5),'she may begin it herself only on a try-out day');
assert.ok(Q.begin(W0,nine));const o0=W0.fs*1000;assert.deepEqual([Q.at(o0-15e3).mode,Q.at(o0).mode,Q.at(o0).i,Q.at(o0+Q.len()-1).i],['pre','ask',0,19]);assert.equal(Q.end(Q.at(o0).id),o0+Q.len());assert.ok(!Q.canStart(o0+5)&&!Q.canStart(o0+Q.len()+5)&&!Q.today(o0+Q.len()+5),'once a day');assert.ok(Q.slot(o0+Q.len())>=X+day);assert.ok(Q.valid(W0)&&!Q.valid({fs:-1}));Q.own=0;assert.ok(!Q.canStart(X+day-6e4),'not when the evening ends first');
const pool=['Fox','Owl','Bear','Swan'].map(name=>({q:'Who is this?',name,art:'x'})),id=Q.at(start).id,qs=Array.from({length:20},(_,i)=>Q.q(id,i,pool));
for(const [i,x] of qs.entries()){assert.equal(new Set(x.a).size,3);assert.ok(x.right>=0&&x.right<3);assert.equal(!!x.pic,Q.pictures.includes(i));assert.deepEqual(Q.q(id,i,pool),x,'the same for everybody')}
assert.equal(new Set(qs.filter(x=>!x.pic).map(x=>x.q)).size,16,'no question twice');
const play=(k,wrong)=>{const f=Q.fresh(id);for(let i=0;i<k;i++)assert.ok(Q.answer(f,wrong?(qs[i].right+1)%3:qs[i].right,start+i*(Q.ask+Q.show)*sec+3000));return f};
let f=play(20);assert.ok(!Q.answer(f,0,start+(Q.ask+1)*sec),'not after the time');assert.ok(Q.valid({fq:f})&&Q.valid({})&&!Q.valid({fq:{id:1,c:[],m:[]}}));
const his=Array.from({length:20},(_,i)=>+Q.knows(id,'Kael',i)).reduce((a,b)=>a+b);assert.equal(Q.mine(f,'Kael',20,pool).pts,20+his);assert.equal(Q.mine(play(20,1),'Kael',20,pool).pts,his,'a wrong answer takes nothing away');
{const g=Q.fresh(id);Q.answer(g,0,start+2000);Q.answer(g,1,start+7000);assert.deepEqual([g.c[0],g.m[0]],[1,70],'the last tap counts')}
let W={fq:f};assert.equal(Q.settle(W,'Reina','Kael',pool,start+Q.len()-1),null);let z=Q.settle(W,'Reina','Kael',pool,start+Q.len());assert.ok(z.rank<=3&&z.give.ascendShard>=1&&!Object.keys(z.give).some(k=>/prism|gem/i.test(k)));assert.equal(Q.settle(W,'Reina','Kael',pool,start+Q.len()+1),null,'once');
W.fq=play(20);assert.equal(Q.settle(W,'Reina','Kael',pool,start+Q.len()).give,null,'presents once a day');assert.equal(Q.settle({fq:play(9)},'Reina','Kael',pool,start+Q.len()).give,null);assert.ok(Q.settle({fq:play(10)},'Reina','Kael',pool,start+Q.len()).give);
{const best=[];for(let w=0;w<60;w++)best.push(Q.table(id+w*7*1440,20)[0].pts);const m=best.reduce((a,b)=>a+b)/60;assert.ok(m>27&&m<36,'the best simulated pair: '+m)}
assert.ok(Q.ask>=20&&Q.show>=5,'time to read, to think and to see the answer');
console.log('PASS Festival Quiz');
// Festival Pinatas (pinata.js): after the quiz, before the parade ends and before Cloud War; every blow the same; a present each once a day; the set follows the holiday.
vm.runInContext(fs.readFileSync('src/pinata.js','utf8').split('// ====')[0],context);const P=context.Pinata;{const d0=D*day,s=d0+P.start*6e4;Q.own=0;
assert.ok(s>=d0+Q.start*6e4+Q.len()&&s+P.len()<=d0+V.parade[1]*6e4&&V.parade[1]<=19*60,'quiz, pinatas, end of the parade, Cloud War: '+P.len()/1000);assert.ok(V.closeHour*60<V.parade[0]&&V.parade[0]<V.lanternAt&&V.lanternAt<Q.start);assert.ok((V.parade[1]-V.parade[0])<=30,'half an hour at most');
const u={};assert.equal(P.at(u,s-1e3).mode,'wait');assert.equal(P.at(u,s+1).mode,'on');assert.equal(P.at(u,s+P.len()).mode,'off');assert.equal(P.at(u,s+day).mode,'off');let i=-1;for(let t=0;t<P.len()/1000;t+=1){const x=P.hung(t);assert.ok(x.i>=i&&x.hp>0);i=x.i}assert.equal(i,5);
for(let k=0;k<6;k++){const g=P.take(u,k,D,Math.random,id=>id!=='relics');assert.ok(g&&!Object.keys(g).some(x=>/prism|gem|pearl|relic/i.test(x)));assert.equal(P.take(u,k,D),null,'once')}P.over(u,D);assert.equal(P.at(u,s+5).mode,'off');assert.ok(P.valid(u)&&P.valid({})&&!P.valid({pn:{d:1,g:99}}));assert.ok(P.take(u,0,D+7),'again a week later');
for(const set in P.sets){const seen=new Set();for(let w=0;w<8;w++){const r=P.row(D+w*7,set);assert.equal(r.length,6);assert.equal(new Set(r).size,6);r.forEach(c=>seen.add(c))}assert.equal(seen.size,P.sets[set].length+1,'all take turns')}for(let w=0;w<8;w++)assert.equal(P.row(D+w*7,'winter')[4],1,'Santa every Saturday of the winter');{const n={};let t=Date.UTC(2027,0,2,18);for(;t<Date.UTC(2028,0,1);t+=7*day){const k=P.season(t);n[k]=(n[k]||0)+1}assert.equal(Object.keys(n).length,10);assert.ok(Object.values(n).every(x=>x>=4&&x<=7),JSON.stringify(n));assert.equal(P.set(Date.UTC(2027,0,2)),'winter');assert.equal(P.set(Date.UTC(2027,1,13)),'party')}
assert.ok(V.euros.length===4&&V.euros.every((e,i)=>Object.keys(e.give).every(k=>V.giftIds.includes(k))&&(!i||V.worth(e.give)/e.eur>V.worth(V.euros[i-1].give)/V.euros[i-1].eur)),'packs for euros: treats only, the bigger the better');
const X=V.extra[1]*day+9*h,w={};assert.ok(!P.begin(w,X),'the quiz comes first');Q.begin(w,X);const e=w.fs*1000+Q.len();assert.equal(P.at(w,e+1).mode,'wait');assert.equal(P.at(w,e+3e4).mode,'on');assert.ok(!P.begin(w,e+3e4));assert.ok(P.begin(w,e+2*h),'later on a try-out day they wait for her');assert.equal(P.at(w,e+2*h+5e4).mode,'on');Q.own=0}
console.log('PASS Festival Pinatas');
