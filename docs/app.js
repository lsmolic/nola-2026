const map=L.map('map',{zoomControl:false,maxZoom:19}).setView([29.956,-90.076],13)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{referrerPolicy:"origin",attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(map)
L.control.zoom({position:'bottomright'}).addTo(map)
const layer=L.layerGroup().addTo(map),nav=document.querySelector('nav'),cats=['Sights & stay','Arts','Drinks','Music','Events','Food'],color=['158373','8154af','c04979','336ac2','ce8313','d95032']
const icon=c=>'<i style="background:#'+color[c]+'">'+['⚜','✎','<svg width=17 height=17 viewBox="0 0 20 20" fill=none stroke=white stroke-width=2><path d="M2 3h16l-8 9zM10 12v6m-5 0h10"/></svg>','♫','★','♨'][c]+'</i>'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let cat=-1
const control=L.control();control.onAdd=()=>{const b=document.createElement('button');b.id='fit';b.textContent='⛶  Fit pins';L.DomEvent.disableClickPropagation(b);b.onclick=fit;return b};control.addTo(map)
function fit(){const pts=layer.getLayers().map(m=>m.getLatLng());if(pts.length)map.fitBounds(pts,{padding:[40,40],maxZoom:16})}
fetch('places.json?v=guide3').then(r=>r.json()).then(data=>{
function draw(reset=true){
layer.clearLayers();map.closePopup();list.replaceChildren()
Array.from(nav.children).forEach((b,i)=>b.classList.toggle('active',i===cat+1))
let n=0
for(const [name,c,xy,a,d,link] of data){
if(cat!==-1&&cat!==c)continue
n++
const query=encodeURIComponent((a?(c===4||c===3||c===1?'':name+' ')+a:name+' New Orleans'))
const info='<h2>'+esc(name)+'</h2>'+esc(a||'Venue pending')+'<p>'+esc(d)+'</p><a target="_blank" href="https://www.google.com/maps/search/?api=1&query='+query+'">Google Maps ↗</a>'+(link?.startsWith('https://')?' &nbsp; <a target="_blank" href="'+esc(link)+'">Source ↗</a>':'')+(xy?'<details><summary>Google map</summary><iframe loading=lazy src="https://maps.google.com/maps?q='+query+'&output=embed"></iframe></details>':'')
const row=document.createElement('div');list.append(row);row.className='row';row.tabIndex=0
row.innerHTML=icon(c)+'<div><b>'+esc(name)+'</b><span>'+esc(a||'Venue pending')+'</span></div>'
const select=()=>{document.querySelector('.chosen')?.classList.remove('chosen');row.classList.add('chosen')}
if(xy){
const same=data.filter(x=>String(x[2])===String(xy))
const m=L.marker(xy,{title:name,icon:L.divIcon({className:'pin',html:icon(c),iconSize:[36,36],iconAnchor:[18+(same.length>1?(name===same[0][0]?18:-18):0),18],popupAnchor:[0,-17]})}).addTo(layer).bindPopup(info)
m.on('popupopen',e=>{select();row.scrollIntoView({block:'nearest'});e.popup.getElement().querySelector("details").ontoggle=()=>map.panInside(m.getLatLng(),{paddingTopLeft:[20,Math.min(450,map.getSize().y-30)]})})
row.onclick=()=>{map.setView(xy,16,{animate:false});m.openPopup()}
}else row.onclick=()=>{select();row.querySelector('div').innerHTML=info}
row.onkeydown=e=>{if(e.key==='Enter'&&e.target===row)row.click()}
}
count.textContent=n?n+' places · '+layer.getLayers().length+' pins':'No matches'
document.querySelector('aside').scrollTop=0
if(reset)fit()
}
;['All places',...cats].forEach((s,i)=>{const b=document.createElement('button');nav.append(b);b.innerHTML=(i?icon(i-1):'')+s;b.onclick=()=>{cat=i-1;draw()}})
draw(false)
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
  let timer
  function message(text) {
    clearTimeout(timer)
    status.textContent = text
    timer = setTimeout(()=>status.textContent='',8000)
  }
  function locateDevice(automatic = false) {
    map.closePopup()
    if (!navigator.geolocation) return message('Location is unavailable in this browser.')
    clearTimeout(timer)
    status.textContent = 'Finding your location…'
    button.disabled = true
    position.clearLayers()
    navigator.geolocation.getCurrentPosition(({coords}) => {
      button.disabled = false
      const point = [coords.latitude,coords.longitude]
      L.circle(point,{radius:coords.accuracy,color:'#1769e0',weight:1,fillOpacity:.11,interactive:false}).addTo(position)
      L.marker(point,{title:'Your location',zIndexOffset:1500,icon:L.divIcon({className:'device-dot',iconSize:[20,20]})})
        .bindTooltip('Your location at '+new Date().toLocaleTimeString()).addTo(position)
      if (!automatic || map.getCenter().distanceTo(point) < 30000) map.setView(point,16,{animate:false})
      message('Located within '+Math.round(coords.accuracy*3.281)+' ft')
    },error=>{
      button.disabled = false
      message(error.code===1?'Tap the crosshair to retry. If blocked, allow Location in the browser’s site settings first.':'Couldn’t locate you. Check GPS and tap again.')
    },{enableHighAccuracy:true,timeout:15000,maximumAge:0})
  }
  button.onclick = () => locateDevice()
  locateDevice(true)
  return box
}
locate.addTo(map)
