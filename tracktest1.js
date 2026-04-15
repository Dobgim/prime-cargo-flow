
// ===== Loader =====
document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>document.getElementById('page-loader').classList.add('hidden'),1500));
setTimeout(()=>{const l=document.getElementById('page-loader');if(l&&!l.classList.contains('hidden'))l.classList.add('hidden')},4000);
window.addEventListener('scroll',()=>document.getElementById('navbar').classList.toggle('scrolled',window.scrollY>60));
document.getElementById('hamburger').addEventListener('click',function(){this.classList.toggle('open');document.getElementById('navLinks').classList.toggle('open')});

// ===== Globals =====
let map=null, pkgMarker=null, curvePoints=[], animFrame=null;

// ===== Geocode via Nominatim =====
async function geocode(place){
  try{
    const r=await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}&limit=1`);
    const d=await r.json();
    if(d&&d.length)return[parseFloat(d[0].lat),parseFloat(d[0].lon)];
  }catch(e){}
  return null;
}

// ===== Status helpers =====
const STATUS_STEPS=['PENDING','PICKED UP','IN TRANSIT','OUT FOR DELIVERY','DELIVERED'];
const STATUS_PCT={PENDING:0,'PICKED UP':18,'IN TRANSIT':50,'OUT FOR DELIVERY':82,DELIVERED:100,'ON HOLD':30};
function pillClass(s){return{PENDING:'pill-pending','PICKED UP':'pill-pickedup','IN TRANSIT':'pill-intransit','OUT FOR DELIVERY':'pill-outfordelivery',DELIVERED:'pill-delivered','ON HOLD':'pill-onhold'}[s]||'pill-pending'}

// ===== Generate smooth Bezier curve =====
function buildCurve(a,b){
  const pts=[];
  const midLat=(a[0]+b[0])/2, midLng=(a[1]+b[1])/2;
  const dist=Math.sqrt(Math.pow(b[0]-a[0],2)+Math.pow(b[1]-a[1],2));
  const off=dist*0.2;
  const ctrl=[midLat+off,midLng];
  for(let t=0;t<=1;t+=0.005){
    pts.push([
      (1-t)*(1-t)*a[0]+2*(1-t)*t*ctrl[0]+t*t*b[0],
      (1-t)*(1-t)*a[1]+2*(1-t)*t*ctrl[1]+t*t*b[1]
    ]);
  }
  return pts;
}

// ===== Animate package marker along curve =====
function animatePackage(targetPct){
  if(!curvePoints.length||!pkgMarker)return;
  const targetIdx=Math.floor((targetPct/100)*(curvePoints.length-1));
  let currentIdx=0;
  // Find current position
  const cur=pkgMarker.getLatLng();
  let minDist=Infinity;
  curvePoints.forEach((p,i)=>{
    const d=Math.pow(p[0]-cur.lat,2)+Math.pow(p[1]-cur.lng,2);
    if(d<minDist){minDist=d;currentIdx=i}
  });

  if(currentIdx===targetIdx)return;
  const step=currentIdx<targetIdx?1:-1;
  let i=currentIdx;

  function tick(){
    if((step>0&&i>=targetIdx)||(step<0&&i<=targetIdx)){
      pkgMarker.setLatLng(curvePoints[targetIdx]);
      return;
    }
    i+=step;
    pkgMarker.setLatLng(curvePoints[i]);
    animFrame=requestAnimationFrame(tick);
  }
  if(animFrame)cancelAnimationFrame(animFrame);
  // Use interval for slower, smoother movement
  let pos=currentIdx;
  const timer=setInterval(()=>{
    if((step>0&&pos>=targetIdx)||(step<0&&pos<=targetIdx)){
      clearInterval(timer);
      pkgMarker.setLatLng(curvePoints[targetIdx]);
      return;
    }
    pos+=step*2; // move 2 points per frame for smooth speed
    if(pos<0)pos=0;
    if(pos>=curvePoints.length)pos=curvePoints.length-1;
    pkgMarker.setLatLng(curvePoints[pos]);
  },16); // ~60fps
}

// ===== Build map =====
async function buildMap(origin,dest,status){
  const a=await geocode(origin);
  const b=await geocode(dest);
  if(!a||!b){document.getElementById('shipMap').innerHTML='<div style="display:flex;align-items:center;justify-content:center;height:100%;background:#f1f5f9;color:#64748b;font-size:14px">📍 Map unavailable for these locations</div>';return}

  if(map){map.remove();map=null}

  map=L.map('shipMap',{scrollWheelZoom:false,zoomControl:true}).fitBounds([a,b],{padding:[70,70]});

  // Google Maps tiles (satellite hybrid for premium look)
  L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',{
    subdomains:['mt0','mt1','mt2','mt3'],
    attribution:'© Google Maps',
    maxZoom:20
  }).addTo(map);

  // Origin marker
  L.marker(a,{icon:L.divIcon({className:'',html:'<div style="width:18px;height:18px;background:#16a34a;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.35)"></div>',iconSize:[18,18],iconAnchor:[9,9]})}).addTo(map).bindPopup('<div style="font-weight:700;font-size:13px">📤 Origin</div><div style="font-size:12px;color:#555">'+origin+'</div>');

  // Dest marker
  L.marker(b,{icon:L.divIcon({className:'',html:'<div style="width:18px;height:18px;background:#dc2626;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.35)"></div>',iconSize:[18,18],iconAnchor:[9,9]})}).addTo(map).bindPopup('<div style="font-weight:700;font-size:13px">📥 Destination</div><div style="font-size:12px;color:#555">'+dest+'</div>');

  // Build route curve
  curvePoints=buildCurve(a,b);

  // Dashed background line
  L.polyline(curvePoints,{color:'#94a3b8',weight:2,dashArray:'6,8',opacity:.5}).addTo(map);

  // Active colored portion
  const pct=STATUS_PCT[status]||0;
  const idx=Math.floor((pct/100)*(curvePoints.length-1));
  if(idx>0){
    L.polyline(curvePoints.slice(0,idx+1),{color:'#0891b2',weight:4,opacity:.85}).addTo(map);
  }

  // Package marker at origin first, then animate
  pkgMarker=L.marker(curvePoints[0],{
    icon:L.divIcon({className:'',html:'<div class="pkg-icon">📦</div>',iconSize:[40,40],iconAnchor:[20,20]}),
    zIndexOffset:1000
  }).addTo(map);
  pkgMarker.bindPopup('<div style="font-weight:700;font-size:13px">📦 Your Package</div><div style="font-size:12px;color:#555">Status: '+status+'</div>');

  // Animate package sliding to current position
  setTimeout(()=>animatePackage(pct),600);
  setTimeout(()=>map.invalidateSize(),300);
}

// ===== URL param auto-track =====
document.addEventListener('DOMContentLoaded',()=>{
  const id=new URLSearchParams(window.location.search).get('id');
  if(id){document.getElementById('trackInput').value=id;trackPackage()}
});
document.getElementById('trackInput').addEventListener('keypress',e=>{if(e.key==='Enter')trackPackage()});

// ===== MAIN TRACK FUNCTION =====
async function trackPackage(){
  const inp=document.getElementById('trackInput');
  const val=inp.value.trim().toUpperCase();
  const res=document.getElementById('trackingResult');
  const ld=document.getElementById('loadingState');
  if(!val){inp.focus();inp.style.borderColor='var(--gold)';return}
  inp.style.borderColor='';
  res.classList.remove('visible');
  ld.style.display='block';

  await new Promise(r => setTimeout(r, 600)); // UI effect
  
  ld.style.display='none';
  let s;
  try {
    s = await (typeof getShipmentAsync === 'function' ? getShipmentAsync(val) : getShipment(val));
  } catch(err) {
    s = getShipment(val);
  }

  if(!s){alert("We could not find shipment: '"+val+"'. Please verify and try again.");return}
  res.classList.add('visible');

    // Populate
    document.getElementById('rId').textContent=s.id;
    document.getElementById('rSvc').textContent=s.service||'--';
    const pill=document.getElementById('rPill');
    pill.textContent='● '+s.status;
    pill.className='pill '+pillClass(s.status);

    // Sender
    document.getElementById('rSN').textContent=s.shipperName||'Not Provided';
    document.getElementById('rSP').textContent=s.shipperPhone||'--';
    document.getElementById('rSE').textContent=s.shipperEmail||'--';
    document.getElementById('rSA').textContent=s.shipperAddress||'--';

    // Receiver
    document.getElementById('rRN').textContent=s.receiverName||'Not Provided';
    document.getElementById('rRP').textContent=s.receiverPhone||'--';
    document.getElementById('rRE').textContent=s.receiverEmail||'--';
    document.getElementById('rRA').textContent=s.receiverAddress||'--';

    // Details
    document.getElementById('rOri').textContent=s.origin||'--';
    document.getElementById('rDst').textContent=s.destination||'--';
    document.getElementById('rWt').textContent=s.weight||'--';
    document.getElementById('rPt').textContent=s.pieceType||'--';
    document.getElementById('rSd').textContent=s.shipDate||'--';
    document.getElementById('rEta').textContent=s.eta||'--';

    // Description
    if(s.description){document.getElementById('rDescWrap').style.display='block';document.getElementById('rDesc').textContent=s.description}
    else{document.getElementById('rDescWrap').style.display='none'}

    // Progress
    const pct=STATUS_PCT[s.status]||0;
    document.getElementById('pFill').style.width=pct+'%';
    const si=STATUS_STEPS.indexOf(s.status);
    for(let i=0;i<5;i++){document.getElementById('pL'+i).className=i<=si?'on':''}

    // Timeline
    const tl=document.getElementById('rTL');
    tl.innerHTML='';
    if(s.events&&s.events.length){
      s.events.forEach((ev,i)=>{
        const dot=i===0&&s.status!=='DELIVERED'?'now':(s.status==='DELIVERED'||i>0?'ok':'');
        tl.innerHTML+=`<div class="tl-item"><div class="tl-dot-wrap"><div class="tl-dot ${dot}"></div>${i<s.events.length-1?'<div class="tl-line"></div>':''}</div><div><div class="tl-time">${ev.time}</div><div class="tl-title">${ev.title}</div><div class="tl-loc">📍 ${ev.loc}</div></div></div>`;
      });
    }else{tl.innerHTML='<p style="color:#94a3b8;font-size:13px;font-style:italic">No tracking events recorded yet.</p>'}

    // Map
    if(s.origin&&s.destination)buildMap(s.origin,s.destination,s.status);

    // Scroll
    setTimeout(()=>{
      const y=res.getBoundingClientRect().top+window.scrollY-100;
      window.scrollTo({top:y,behavior:'smooth'});
    },200);
  },900);
}

// ===== Download PDF =====
async function downloadPDF(){
  const el=document.getElementById('invoicePrint');
  const btn=document.getElementById('dlBtn');
  btn.textContent='⏳ Generating...';btn.disabled=true;
  try{
    const c=await html2canvas(el,{scale:2,useCORS:true,allowTaint:true,backgroundColor:'#fff',logging:false});
    const img=c.toDataURL('image/png');
    const{jsPDF}=window.jspdf;
    const pdf=new jsPDF('p','mm','a4');
    const w=pdf.internal.pageSize.getWidth();
    const h=(c.height*w)/c.width;
    const ph=pdf.internal.pageSize.getHeight();
    let left=h,pos=0;
    pdf.addImage(img,'PNG',0,pos,w,h);
    left-=ph;
    while(left>0){pos-=ph;pdf.addPage();pdf.addImage(img,'PNG',0,pos,w,h);left-=ph}
    pdf.save('PrimeCargoFlow_'+document.getElementById('rId').textContent+'_Receipt.pdf');
  }catch(e){console.error(e);alert('PDF generation failed. Try using Print instead.')}
  btn.textContent='📥 Download Receipt';btn.disabled=false;
}
