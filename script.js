const select = selector => document.querySelector(selector)
const header = select('header')
const menu = select('.menu')
const links = [...document.querySelectorAll('nav a')]
const sections = links.map(a=>select(a.hash))
function navigation() {
  header.classList.toggle('scrolled', scrollY > 30)
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight-3
  const current = end ? sections.length-1 : sections.reduce((active,section,i) =>
    section.getBoundingClientRect().top <= innerHeight*.37 ? i : active,0)
  links.forEach((link,i) => {
    if(i===current) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
function toggleMenu(state) {
  header.classList.toggle('open',state)
  menu.setAttribute('aria-expanded',String(state))
  menu.setAttribute('aria-label',state ? 'Close navigation' : 'Open navigation')
}
menu.onclick = () => toggleMenu(!header.classList.contains('open'))
document.addEventListener('click', e => {
  if(!menu.contains(e.target)) toggleMenu(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin',e=>{
  if(!e.target.closest('nav,.menu')) toggleMenu(false)
})
addEventListener('scroll',navigation,{passive:true})
addEventListener('resize',()=>{if(innerWidth>700)toggleMenu(false);navigation()})
navigation()
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tashkent',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
function updateTime() {
  const local=clock.format(new Date())
  select('time').dateTime=local
  select('time').textContent=local+' UZT'
}
updateTime()
setInterval(updateTime,10000)
select('#year').textContent=new Date().getFullYear()
const scenes=[...document.querySelectorAll('.landscape img')]
const titles=['Alpine sunset','Desert twilight','Starlit lake']
let current=0
function change(step) {
  current=(current+step+scenes.length)%scenes.length
  scenes.forEach((s,i)=>s.classList.toggle('active',i===current))
  select('.step').textContent=String(current+1).padStart(2,'0')
  select('.track').style.setProperty('--pos',current*100+'%')
  select('#scene-name').textContent=titles[current]
}
select('.previous').onclick=()=>change(-1)
select('.next').onclick=()=>change(1)
select('.scenes').onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')change(e.key==='ArrowLeft'?-1:1)
}
const modal=select('dialog')
const detail=select('#detail')
document.querySelectorAll('article').forEach(article=>{
  const trigger=article.querySelector('button')
  trigger.onclick=()=>{
    const title=document.createElement('h2')
    title.id='detail-title'
    title.textContent=trigger.textContent
    const visual=article.querySelector('.visual').cloneNode(true)
    if(visual.querySelector('img'))visual.querySelector('img').loading='eager'
    detail.replaceChildren(visual,article.querySelector('.tags').cloneNode(true),title,article.querySelector('template').content.cloneNode(true))
    modal.showModal()
    modal.scrollTop=0
  }
})
select('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
