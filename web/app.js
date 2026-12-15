const $=s=>document.querySelector(s), tabs=[...document.querySelectorAll('nav button')], dialog=$('dialog')
let videos=[], gifs=[], mode=0, results=[], count=0
function download(a,item){
 a.href=item.path
 a.download='lulu-'+item.date+'-'+item.path.split('/').pop()
 a.setAttribute('aria-label','下载'+item.name)
}
function preview(item){
 const v=item.parent||item, media=document.createElement(item.parent?'img':'video')
 if(item.parent){media.alt=item.name;media.src=item.path}
 else{
  media.controls=true;media.autoplay=true;media.playsInline=true;media.poster=item.cover
  media.src=v.codec_name==='h264'?v.path:v.base+'play.mp4'
  media.onerror=()=>{if(media.getAttribute('src')!==v.path)media.src=v.path;else $('dialog p').textContent='浏览器无法播放，请下载原片或查看抖音原页。'}
 }
 $('#player').replaceChildren(media)
 $('h2').textContent=item.name
 $('dialog p').textContent=item.date+' · '+(item.parent?[item.note,item.usage].filter(Boolean).join(' · '):v.width+' × '+v.height+' · '+v.duration.toFixed(1)+' 秒')
 $('#save').textContent=item.parent?'下载 GIF ↓':'下载原片 ↓'
 download($('#save'),item);$('#source').href=v.url
 $('#related').replaceChildren()
 for(const g of [v,...v.children]){
  if(g===item)continue
  const b=document.createElement('button')
  if(g===v)b.textContent='▶ 看视频'
  else{const img=new Image();img.src=g.path;img.alt=g.name;b.title=g.name;b.append(img)}
  b.onclick=()=>preview(g);$('#related').append(b)
 }
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.onclose=()=>$('#player').replaceChildren()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function more(){
 for(const x of results.slice(count,count+16)){
  const card=$('template').content.firstElementChild.cloneNode(true)
  const img=card.querySelector('img')
  img.src=x.cover||x.path;img.alt=x.name
  card.querySelector('b').textContent=mode?'GIF · '+x.duration.toFixed(1)+'s':'▶ 0:'+String(Math.round(x.duration)).padStart(2,'0')
  card.querySelector('button').onclick=()=>preview(x)
  card.querySelector('strong').textContent=x.name;card.title=x.name
  card.querySelector('small').textContent=x.date+(mode?'':' · '+x.children.length+' GIF')
  download(card.querySelector('a'),x)
  $('#grid').append(card);count++
 }
 $('#more').hidden=count>=results.length
}
function render(){
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
 const term=$('input').value.toLowerCase().trim()
 results=(mode?gifs:videos).filter(x=>x.search.includes(term))
 if($('select').selectedIndex)results.reverse()
 $('#grid').replaceChildren();count=0
 $('#empty').textContent=results.length?'':'没有匹配的资源，换个关键词试试。'
 more()
}
async function init(){
 const read=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()}
 const [list,cat]=await Promise.all([read('index.json'),read('gif-catalog.json')])
 const notes=new Map(cat.gifs.map(x=>[x.path,x]))
 videos=list.sort((a,b)=>b.published_at.localeCompare(a.published_at))
 for(const v of videos){
  v.date=v.published_at.slice(0,10);v.base='web/media/'+v.date+'/';v.cover=v.base+'cover.jpg'
  v.name=v.caption.split('#')[0].trim()||v.title
  v.search=[v.caption,v.title,v.id,v.date].join(' ').toLowerCase()
  v.children=v.gifs.map(g=>{
   const n=notes.get(g.path)||{}
   const item={...g,...n,parent:v,date:v.date,name:n.meaning||v.name}
   item.search=[v.search,item.name,n.note,n.usage].join(' ').toLowerCase()
   return item
  })
  gifs.push(...v.children)
 }
 $('#summary').textContent=videos.length+' 期短片　·　'+gifs.length+' 张动态表情'
 $('#author').href=videos[0].profile
 tabs.forEach((b,i)=>b.onclick=()=>{mode=i;render()})
 $('input').oninput=render;$('select').onchange=render;$('#more').onclick=more;render()
}
init().catch(()=>$('#summary').textContent='清单加载失败，请刷新重试。')
