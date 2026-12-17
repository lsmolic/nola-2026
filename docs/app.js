const map=L.map('map',{zoomControl:false,maxZoom:19}).setView([29.956,-90.076],13)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{referrerPolicy:"origin",attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(map)
L.control.zoom({position:'bottomright'}).addTo(map)
const layer=L.layerGroup().addTo(map),nav=document.querySelector('nav'),cats=['Sights & stay','Arts','Drinks','Music','Events','Food'],color=['158373','8154af','c04979','336ac2','ce8313','d95032']
const icon=c=>'<i style="background:#'+color[c]+'">'+['⚜','✎','<svg width=17 height=17 viewBox="0 0 20 20" fill=none stroke=white stroke-width=2><path d="M2 3h16l-8 9zM10 12v6m-5 0h10"/></svg>','♫','★','♨'][c]+'</i>'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let cat=-1
const control=L.control();control.onAdd=()=>{const b=document.createElement('button');b.id='fit';b.textContent='⛶  Fit pins';L.DomEvent.disableClickPropagation(b);b.onclick=fit;return b};control.addTo(map)
function fit(){const pts=layer.getLayers().map(m=>m.getLatLng());if(pts.length)map.fitBounds(pts,{padding:[40,40],maxZoom:16})}
fetch('places.json?v=stay1').then(r=>r.json()).then(data=>{
function draw(reset=true){
layer.clearLayers();map.closePopup();list.replaceChildren()
Array.from(nav.children).forEach((b,i)=>b.classList.toggle('active',i===cat+1))
let n=0
for(const [name,c,xy,a,d,link] of data){
if(cat!==-1&&cat!==c||![name,a,d].join(' ').toLowerCase().includes(q.value.trim().toLowerCase()))continue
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
q.oninput=()=>draw();draw(false)
})
