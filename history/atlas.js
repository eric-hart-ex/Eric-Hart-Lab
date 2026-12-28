const $=id=>document.getElementById(id),fmt=y=>(y<0?'前':'')+Math.abs(y)+'年',ord=y=>y<0?y+1:y,yearOf=t=>t<=0?t-1:t
const options=(id,labels)=>$(id).innerHTML=labels.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
const jump=(y,t)=>'<button data-year="'+y+'">'+t+'</button>'
const at=(a,y)=>a.filter(v=>v[0]<=y).at(-1)
const ranges=[[-221,-207],[-202,8],[25,220],[317,420],[581,618],[618,689],[705,907],[960,1279],[1280,1367],[1368,1644],[1645,1912]]
function mapIndex(y){
 const k=ranges.findIndex(([a,b])=>y>=a&&y<=b)
 return k<0?maps.reduce((i,m,j)=>Math.abs(m[0]-y)<Math.abs(maps[i][0]-y)?j:i,0):[0,1,1,2,3,4,4,5,6,7,8][k]
}
let year=-221
function drawMap(i){
 const [t,id,name,note]=maps[i]
 $('plate').value=i
 $('mapTitle').textContent=(year < -221?'尚未到秦统一 · 以下为后世对照。':'')+(year===t&&[8,3,4,5,6].includes(id)?'当年图版':'参照图版 · 非当年精确边界')+'　'+name
 $('map').alt=name;$('zoom').href=id+'.jpg'
 if($('map').getAttribute('src')!==id+'.jpg')$('map').src=id+'.jpg'
 $('caption').textContent=note
 $('credit').innerHTML=(id===8?'现代复原示意 · 2023，边界证据有限':'Herrmann 历史地图集 · 1935')+'　<a target="_blank" rel="noopener" href="'+sources[id]+'">原图与出处 ↗</a>'
}
options('plate',maps.map(m=>m[2]));$('plate').onchange=()=>drawMap(+$('plate').value)
options('period',stages.map(([y,t])=>fmt(y)+'起 · '+t))
$('period').onchange=()=>show(stages[$('period').value][0])
$('epochs').innerHTML=[-221,-100,350,600,660,1141,1290,1580,1760].map((y,i)=>jump(y,['秦','汉','东晋','隋','唐','宋金','元','明','清'][i]+' '+fmt(y))).join('')
$('all').innerHTML=events.map(([y,e])=>'<div class="entry">'+jump(y,fmt(y))+' '+e+'</div>').join('')
function show(y){
 year=Math.min(1912,Math.max(-600,Math.trunc(y)||1))
 const stage=at(stages,year)
 $('period').value=stages.indexOf(stage);$('date').textContent='公元'+fmt(year)
 $('stage').textContent=stage[1]+' · '+stage[2]
 $('year').value=Math.abs(year);$('bc').value=Math.sign(year);$('axis').value=ord(year)
 $('axis').setAttribute('aria-valuetext',fmt(year))
 drawMap(mapIndex(year))
 const live=people.filter(([,a,b])=>a<=year&&year<=b).map(p=>p[0]).join('、')
 $('alive').textContent=fmt(year)+' · '+(live||'收录人物中无人在世')
 $('sync').innerHTML='<b>'+fmt(year)+' · '+stage[1]+'</b>'+at(world,year).slice(1).map(s=>'<div class="entry">'+s+'</div>').join('')+'<small>区域概况与同年事件选录</small>'
 const idx=events.findIndex(e=>e[0]>=year),start=Math.min(events.length-3,Math.max(0,idx-1))
 $('events').innerHTML=events.slice(start,start+3).map(([d,s])=>'<div class="entry">'+jump(d,fmt(d))+' '+(d===year?'<b>'+s+'</b>':s)+'</div>').join('')
 for(const b of document.querySelectorAll('[data-year]'))b.classList.toggle('on',+b.dataset.year===year)
 $('ad').value=year;reverse()
 const eraIndex=eras.findIndex(([,a,b])=>year>=a&&year<=b)
 if(eraIndex>=0){$('era').value=eraIndex;$('nth').value=year-eras[eraIndex][1]+1;forward()}
 const f=[[-221,-207],[ -202,8],[25,220],[581,617],[618,906],[960,1126],[1271,1367],[1368,1643],[1644,1912]].findIndex(([a,b])=>year>=a&&year<=b)
 if(f>=0&&+$('lineage').value!==f){$('lineage').value=f;genealogy()}
 $('geneNote').textContent=(f===+$('lineage').value?'同期朝代选录 · ':'对照世系 · ')+families[$('lineage').value][1]
 
}
$('axis').oninput=e=>show(yearOf(+e.target.value))
$('go').onclick=()=>show(+$('bc').value*Math.max(1,+$('year').value))
$('year').onkeydown=e=>{if(e.key==='Enter')$('go').click()}
$('prev').onclick=()=>show(yearOf(ord(year)-1));$('next').onclick=()=>show(yearOf(ord(year)+1))
document.addEventListener('click',e=>{if(e.target.dataset.year){show(+e.target.dataset.year);window.scrollTo(0,0)}})
$('living').onclick=()=>$('alive').scrollIntoView({block:'center'})
function compare(){
 const pair=[$('a'),$('b')].map(el=>people[el.value])
 const lo=Math.min(...pair.map(p=>ord(p[1]))),hi=Math.max(...pair.map(p=>ord(p[2])))
 const a=Math.max(...pair.map(p=>p[1])),b=Math.min(...pair.map(p=>p[2]))
 const approx=pair.some(p=>p[4])?'约':''
 $('verdict').textContent=pair[0]===pair[1]?'请选择两位不同的人物':a<b?'有交集 · '+approx+fmt(a)+'至'+fmt(b)+'，首尾年份相差'+(ord(b)-ord(a))+'年':a===b?'仅同一年出现，需按月日核实':'没有重叠 · 去世与出生年份相差'+approx+(ord(a)-ord(b))+'年'
 $('bars').innerHTML=pair.map(([n,s,e,url,u],i)=>'<b>'+n+'</b>　'+(u?'约':'')+fmt(s)+' — '+fmt(e)+'　<a href="'+url+'" target="_blank" rel="noopener">资料 ↗</a><div class="bar '+(i?'gold':'')+'"><i style="margin-left:'+100*(ord(s)-lo)/(hi-lo+1)+'%;width:'+100*(ord(e)-ord(s)+1)/(hi-lo+1)+'%"></i></div>').join('')
}
for(const id of ['a','b']){options(id,people.map(p=>p[0]));$(id).onchange=compare}
$('b').value=1;compare()
for(let i=0;i<people.length;i+=2){let b=document.createElement('button');b.textContent=people[i][0]+' × '+people[i+1][0];b.onclick=()=>{$('a').value=i;$('b').value=i+1;compare()};$('pairs').append(b)}
const families=[
['秦','《史记·秦始皇本纪》','秦始皇 嬴政|-221','秦二世 胡亥|-210|父子'],
['西汉','《汉书》高帝纪、文帝纪、景帝纪、武帝纪','汉高祖 刘邦|-202','汉文帝 刘恒|-180|父子','汉景帝 刘启|-157|父子','汉武帝 刘彻|-141|父子'],
['东汉','《后汉书》光武帝纪、明帝纪、章帝纪','光武帝 刘秀|25','明帝 刘庄|57|父子','章帝 刘炟|75|父子'],
['隋','《隋书》高祖纪、炀帝纪','隋文帝 杨坚|581','隋炀帝 杨广|604|父子'],
['唐','《旧唐书》高祖至玄宗本纪。睿宗母亲为武则天。','唐高祖 李渊|618','唐太宗 李世民|626|父子','唐高宗 李治|649|父子','唐睿宗 李旦|684|父子','唐玄宗 李隆基|712|父子','唐肃宗 李亨|756|父子'],
['北宋','《宋史》太祖至仁宗本纪','宋太祖 赵匡胤|960','宋太宗 赵光义|976|兄弟','宋真宗 赵恒|997|父子','宋仁宗 赵祯|1022|父子'],
['元','《元史》世祖、成宗本纪','元世祖 忽必烈|1271|定国号大元','元成宗 铁穆耳|1294|祖孙 · 经皇太子真金'],
['明','《明史》太祖至英宗本纪。建文帝为太祖之孙、成祖之侄。','明太祖 朱元璋|1368','明成祖 朱棣|1402|父子','明仁宗 朱高炽|1424|父子','明宣宗 朱瞻基|1425|父子','明英宗 朱祁镇|1435|父子','明代宗 朱祁钰|1449|兄弟'],
['清','《清史稿》本纪及故宫博物院帝系资料。末两条按血缘标注，不同于宗法承嗣。','太宗 皇太极|1636|改国号为清','顺治 福临|1643|父子','康熙 玄烨|1661|父子','雍正 胤禛|1722|父子','乾隆 弘历|1735|父子','嘉庆 颙琰|1796|父子','道光 旻宁|1820|父子','咸丰 奕詝|1850|父子','同治 载淳|1861|父子','光绪 载湉|1875|堂兄弟','宣统 溥仪|1908|伯侄 · 经载沣']]
options('lineage',families.map(f=>f[0]))
function genealogy(){
 const [n,ref,...nodes]=families[$('lineage').value]
 $('geneNote').textContent=n+' · '+ref
 $('tree').innerHTML=nodes.map((v,i)=>{const [t,y,r]=v.split('|');return (r?'<small>'+(i?'↓ ':'')+r+'</small>':'')+jump(y,t+' · '+fmt(+y))}).join('')
}
$('lineage').onchange=genealogy;genealogy()
const eras='汉建元 -140 -135,汉元封 -110 -105,东汉建武 25 56,唐贞观 627 649,唐开元 713 741,唐天宝 742 756,宋建隆 960 963,宋元祐 1086 1094,宋绍兴 1131 1162,元至元（世祖） 1264 1294,明洪武 1368 1398,明建文 1399 1402,明永乐 1403 1424,明洪熙 1425 1425,明宣德 1426 1435,明正统 1436 1449,明景泰 1450 1457,明天顺 1457 1464,明成化 1465 1487,明弘治 1488 1505,明正德 1506 1521,明嘉靖 1522 1566,明隆庆 1567 1572,明万历 1573 1620,明泰昌 1620 1620,明天启 1621 1627,明崇祯 1628 1644,清崇德 1636 1643,清顺治 1644 1661,清康熙 1662 1722,清雍正 1723 1735,清乾隆 1736 1795,清嘉庆 1796 1820,清道光 1821 1850,清咸丰 1851 1861,清同治 1862 1874,清光绪 1875 1908,清宣统 1909 1911'.split(',').map(v=>{let [n,a,b]=v.split(' ');return [n,+a,+b]})
options('era',eras.map(e=>e[0]));$('era').value=eras.findIndex(e=>e[0]==='清乾隆')
function forward(){
 const [n,a,b]=eras[$('era').value],k=+$('nth').value
 $('nth').max=b-a+1
 $('forward').innerHTML=Number.isInteger(k)&&k>0&&k<=b-a+1?jump(a+k-1,n+(k===1?'元':k)+'年 → '+fmt(a+k-1)):'请输入 1 至 '+(b-a+1)+' 的整数'
}
function reverse(){
 const y=+$('ad').value
 $('reverse').textContent=Number.isInteger(y)&&y?eras.filter(([,a,b])=>a<=y&&y<=b).map(([n,a])=>n+(a===y?'元':y-a+1)+'年').join(' ／ ')||'该年未收录对应年号':'请输入有效年份'
}
$('era').onchange=()=>{$('nth').value=1;forward()};$('nth').oninput=forward;$('ad').oninput=reverse;forward()
function search(){
 $('placeList').innerHTML=places.filter(p=>p.join('').includes($('query').value.trim())).map(([a,b,c])=>'<div class="entry"><b>'+a+'</b> → '+b+'<br><small>'+c+'</small></div>').join('')||'暂无对应地名'
}
$('query').oninput=search;search();show(-221)
