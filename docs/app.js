const map=L.map('map',{zoomControl:false,maxZoom:19}).setView([29.956,-90.076],13)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{referrerPolicy:"origin",attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(map)
L.control.zoom({position:'bottomright'}).addTo(map)
const layer=L.layerGroup().addTo(map),nav=document.querySelector('nav'),cats=['Sights & stay','Arts','Drinks','Music','Events','Food'],color=['158373','8154af','c04979','336ac2','ce8313','d95032']
const icon=c=>'<i style="background:#'+color[c]+'">'+['⚜','✎','<svg width=17 height=17 viewBox="0 0 20 20" fill=none stroke=white stroke-width=2><path d="M2 3h16l-8 9zM10 12v6m-5 0h10"/></svg>','♫','★','<svg aria-hidden="true" width="1.1em" height="1.1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3v5a4 4 0 0 0 8 0V3M7 3v7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M5.6 11h2.8l.2 10a1.6 1.6 0 0 1-3.2 0zM20.8 3v18a1.6 1.6 0 0 1-3.2 0v-7h-3.2C14.4 8 16 4 19 2q1.8-1 1.8 1Z"/></svg>'][c]+'</i>'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let cat=-1
const control=L.control();control.onAdd=()=>{const b=document.createElement('button');b.id='fit';b.textContent='⛶  Fit pins';L.DomEvent.disableClickPropagation(b);b.onclick=fit;return b};control.addTo(map)
function fit(){const pts=layer.getLayers().map(m=>m.getLatLng());if(pts.length)map.fitBounds(pts,{padding:[40,40],maxZoom:16})}
const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const localDate=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'})
function hoursHTML(h,compact=false,now=new Date()){
  const parts=Object.fromEntries(localDate.formatToParts(now).map(x=>[x.type,x.value]))
  const start=Date.UTC(+parts.year,+parts.month-1,+parts.day)
  function day(offset){
    const date=new Date(start+offset*86400000)
    const m=date.getUTCMonth()+1, d=date.getUTCDate(), w=date.getUTCDay()
    let hours=h.days?.[w] || h.fallback || 'Hours unavailable'
    if(h.summer && m>=4 && m<=9) hours=h.summer
    if(h.noma && m===12 && [24,31].includes(d)) hours='10 am–3 pm'
    if(h.noma && ((m===12 && d===25)||(m===1 && d===1))) hours='Closed'
    return '<div class="day"><span>'+(offset?weekdays[w]:'Today')+'</span><span>'+esc(hours)+'</span></div>'
  }
  const label=h.label?'<div class="hours-label">'+esc(h.label)+'</div>':''
  const today=day(0)
  if(!h.days) return '<div class="hours muted">'+today+'</div>'
  if(compact) return '<div class="hours">'+today+label+'</div>'
  const source=h.source?'<a target="_blank" rel="noopener" href="'+esc(h.source)+'">Venue hours ↗</a>':''
  return '<div class="hours">'+label+'<details><summary title="Show weekly hours">'+today+'</summary>'+
    [1,2,3,4,5,6].map(day).join('')+'<div class="hours-label">New Orleans time · Holiday hours may vary.</div>'+source+'</details></div>'
}
fetch('places.json?v=trail1',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
function draw(reset=true){
layer.clearLayers();map.closePopup();list.replaceChildren()
Array.from(nav.children).forEach((b,i)=>b.classList.toggle('active',i===cat+1))
let n=0
for(const [name,c,xy,a,d,link,h={},note=""] of data){
if(cat!==-1&&cat!==c)continue
n++
const query=encodeURIComponent(h.pinQuery && xy ? xy.join(',') : (a?(c===4||c===3||c===1?'':name+' ')+a:name+' New Orleans'))
const info=()=>'<h2>'+esc(name)+'</h2>'+esc(a||'Venue pending')+hoursHTML(h)+'<p>'+esc(d)+'</p>'+(note?'<blockquote>“'+esc(note)+ '”</blockquote>':'')+'<a target="_blank" href="https://www.google.com/maps/search/?api=1&query='+query+'">Google Maps ↗</a>'+(link?.startsWith('https://')?' &nbsp; <a target="_blank" href="'+esc(link)+'">Source ↗</a>':'')+(xy?'<details><summary>Google map</summary><iframe loading=lazy src="https://maps.google.com/maps?q='+query+'&output=embed"></iframe></details>':'')
const row=document.createElement('div');list.append(row);row.className='row';row.tabIndex=0
row.innerHTML=icon(c)+'<div><b>'+esc(name)+'</b><span>'+esc(a||'Venue pending')+'</span>'+hoursHTML(h,true)+'</div>'
const select=()=>{document.querySelector('.chosen')?.classList.remove('chosen');row.classList.add('chosen')}
if(xy){
const same=data.filter(x=>String(x[2])===String(xy))
const m=L.marker(xy,{title:name,icon:L.divIcon({className:'pin',html:icon(c),iconSize:[36,36],iconAnchor:[18+(same.length>1?(name===same[0][0]?18:-18):0),18],popupAnchor:[0,-17]})}).addTo(layer).bindPopup(info,{autoPanPaddingTopLeft:[8,64]})
m.on('popupopen',e=>{select();row.scrollIntoView({block:'nearest'});e.popup.getElement().querySelectorAll("details").forEach(el=>el.ontoggle=()=>{e.popup._updatePosition();e.popup._adjustPan()})})
row.onclick=()=>{map.setView(xy,16,{animate:false});m.openPopup()}
}else row.onclick=e=>{if(!e.target.closest('details,a,summary')){select();row.querySelector('div').innerHTML=info()}}
row.onkeydown=e=>{if(e.key==='Enter'&&e.target===row)row.click()}
}
count.textContent=n?n+' places · '+layer.getLayers().length+' pins':'No matches'
document.querySelector('aside').scrollTop=0
if(reset)fit()
}
;['All places',...cats].forEach((s,i)=>{const b=document.createElement('button');nav.append(b);b.innerHTML=(i?icon(i-1):'')+s;b.onclick=()=>{cat=i-1;draw()}})
draw(false)
let displayedDay = localDate.format(new Date())
function updateDay() {
  const current = localDate.format(new Date())
  if (current !== displayedDay) {
    displayedDay = current
    draw(false)
  }
}
document.addEventListener('visibilitychange', updateDay)
setInterval(updateDay, 60000)
})

// Keep the device marker independent of destination filters.
const locate = L.control({position:'topleft'})
locate.onAdd = () => {
  const box = L.DomUtil.create('div','location-control')
  L.DomEvent.disableClickPropagation(box)
  const button = L.DomUtil.create('button','locate',box)
  button.title = 'Locate me'
  button.setAttribute('aria-label',button.title)
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 0v4m0 16v4M0 12h4m16 0h4"/></svg>'
  const status = L.DomUtil.create('div','location-status',box)
  status.setAttribute('role','status')
  const position = L.layerGroup().addTo(map)
  let timer, request = 0
  function offer(text, action = 'Use my location') {
    clearTimeout(timer)
    status.textContent = text
    const actions = L.DomUtil.create('div','location-actions',status)
    const accept = L.DomUtil.create('button','accept',actions)
    accept.textContent = action
    accept.onclick = () => locateDevice()
    const skip = L.DomUtil.create('button','skip',actions)
    skip.textContent = 'Dismiss'
    skip.onclick = () => { status.textContent = ''; button.focus() }
  }
  const blocked = 'Location is blocked. In your browser’s site settings, set Location to Allow. Check that your device allows location for this browser, then retry.'
  const prompt = 'Show your position on the map? Your browser may ask for permission.'
  function failed(error) {
    button.disabled = false
    offer(error.code === 1 ? blocked : 'No location available. Check Location Services and try again.', 'Retry')
  }
  function message(text) {
    clearTimeout(timer)
    status.textContent = text
    timer = setTimeout(()=>status.textContent='',8000)
  }
  function locateDevice(automatic = false) {
    const id = ++request
    map.closePopup()
    if (!navigator.geolocation) return message('Location is unavailable in this browser.')
    clearTimeout(timer)
    status.textContent = 'Finding your location…'
    button.disabled = true
    timer = setTimeout(() => {
      button.disabled = false
      offer('Check the location icon near the address bar. If no prompt appears, open this page directly in Safari or Chrome and check site permissions.', 'Retry')
    }, 12000)
    position.clearLayers()
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if (request !== id) return
      button.disabled = false
      const point = [coords.latitude,coords.longitude]
      L.circle(point,{radius:coords.accuracy,color:'#1769e0',weight:1,fillOpacity:.11,interactive:false}).addTo(position)
      L.marker(point,{title:'Your location',zIndexOffset:1500,icon:L.divIcon({className:'device-dot',iconSize:[20,20]})})
        .bindTooltip('Your location at '+new Date().toLocaleTimeString()).addTo(position)
      if (!automatic || map.getCenter().distanceTo(point) < 30000) map.setView(point,16,{animate:false})
      clearTimeout(timer)
      status.textContent = ''
    },error => {
      if (request === id) failed(error)
    },{enableHighAccuracy:true,timeout:15000,maximumAge:0})
  }
  button.onclick = () => locateDevice()
  async function start() {
    if (!navigator.geolocation) return message('Open the HTTPS map in Safari or Chrome to use location.')
    let permission
    try {
      permission = await navigator.permissions.query({name:'geolocation'})
    } catch {
      // Some browsers support geolocation without permission queries.
    }
    if (request) return
    if (permission?.state === 'granted') locateDevice(true)
    else if (permission?.state === 'denied') offer(blocked, 'Retry')
    else offer(prompt)
  }
  start()
  return box
}
locate.addTo(map)
