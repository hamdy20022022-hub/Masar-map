(function(){
  const data = window.MASAR_DATA || {};
  const govs = Array.isArray(data.governorates) ? data.governorates : (typeof governorates !== "undefined" ? governorates : []);
  const places = Array.isArray(data.destinations) ? data.destinations : (typeof destinations !== "undefined" ? destinations : []);
  const map = new maplibregl.Map({
    container:"map",
    center:[47.55,15.55],
    zoom:4.55,
    pitch:58,
    bearing:-12,
    maxPitch:82,
    minZoom:3.2,
    maxZoom:15,
    attributionControl:{compact:true},
    style:{
      version:8,
      sources:{
        masarBase:{type:"raster",tiles:["https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"],tileSize:256,attribution:"© OpenStreetMap contributors © CARTO",maxzoom:19},
      },
      layers:[
        {id:"background",type:"background",paint:{"background-color":"#142c27"}},
        {id:"basemap",type:"raster",source:"masarBase",paint:{"raster-opacity":0.92,"raster-saturation":-0.45,"raster-contrast":0.08}},
      ],
      sky:{"sky-color":"#a7b7b1","horizon-color":"#e1d3b6","fog-color":"#d6c9ac","fog-ground-blend":0.2,"horizon-fog-blend":0.1,"sky-horizon-blend":0.4}
    }
  });
  const $=id=>document.getElementById(id);
  const markerRecords=[];
  let activeTab="destinations",activeCategory="all",selected=null;
  const safe=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const img=(v)=>v?"/"+String(v).replace(/^\//,""):"/hero.jpg";
  function markerElement(kind){
    const el=document.createElement("button");
    el.className="masar-marker"+(kind==="destination"?" destination":"");
    el.type="button";el.setAttribute("aria-label",kind==="destination"?"وجهة سياحية":"محافظة");
    return el;
  }
  function selectPlace(item,kind,fly=true){
    selected={...item,_kind:kind};
    $("selectedCard").classList.remove("hidden");
    const title=item.ar||item.name||"وجهة";
    const subtitle=kind==="governorate"?"محافظة يمنية":(govs.find(g=>g.slug===item.gov)?.ar||"اليمن");
    const description=item.descAr||item.longAr||"اكتشف تفاصيل هذه الوجهة ومعالمها السياحية في مسار.";
    $("selectedCard").innerHTML='<img src="'+safe(img(item.image))+'" alt=""><div class="selected-copy"><strong>'+safe(title)+'</strong><p>'+safe(subtitle)+' · '+safe(description.slice(0,90))+'</p>'+(kind==="destination"?'<a href="/destinations/'+encodeURIComponent(item.id)+'">استكشف الوجهة ←</a>':'<a href="/governorates/'+encodeURIComponent(item.slug)+'">اكتشف المحافظة ←</a>')+'</div>';
    document.querySelectorAll(".place-card").forEach(el=>el.classList.toggle("selected",el.dataset.key===String(item.id||item.slug)));
    if(fly&&Number.isFinite(+item.lat)&&Number.isFinite(+item.lng))map.flyTo({center:[+item.lng,+item.lat],zoom:kind==="destination"?9.1:7.2,pitch:62,bearing:-18,duration:1800,essential:true});
  }
  function addMarker(item,kind){
    if(!Number.isFinite(+item.lat)||!Number.isFinite(+item.lng))return;
    const el=markerElement(kind);
    const marker=new maplibregl.Marker({element:el,anchor:"center"})
      .setLngLat([+item.lng,+item.lat]).addTo(map);
    el.addEventListener("click",()=>selectPlace(item,kind,false));
    markerRecords.push({marker,item,kind});
  }
  function renderList(){
    const query=$("mapSearch").value.trim().toLowerCase();
    const source=activeTab==="governorates"?govs:places;
    const filtered=source.filter(item=>{
      const text=[item.ar,item.en,item.descAr,item.capitalAr].filter(Boolean).join(" ").toLowerCase();
      const matchesQuery=!query||text.includes(query);
      const matchesCategory=activeTab==="governorates"||activeCategory==="all"||item.category===activeCategory;
      return matchesQuery&&matchesCategory;
    });
    $("resultCount").textContent=activeTab==="governorates"?"22 محافظة":filtered.length+" وجهة";
    $("listTitle").textContent=activeTab==="governorates"?"محافظات اليمن":"وجهات تستحق الاكتشاف";
    $("categoryFilters").style.display=activeTab==="governorates"?"none":"flex";
    $("placeList").innerHTML=filtered.length?filtered.map(item=>{
      const key=item.id||item.slug;
      const detail=activeTab==="governorates"?(item.capitalAr?"العاصمة: "+item.capitalAr:"محافظة يمنية"):(govs.find(g=>g.slug===item.gov)?.ar||"اليمن")+" · "+(item.category==="historic"?"تاريخية":item.category==="nature"?"طبيعة":item.category==="beach"?"شاطئ":"وجهة سياحية");
      return '<button class="place-card" type="button" data-key="'+safe(key)+'"><img loading="lazy" src="'+safe(img(item.image))+'" alt=""><span class="place-info"><strong>'+safe(item.ar)+'</strong><small>'+safe(detail)+'</small></span><span class="place-arrow">←</span></button>';
    }).join(""):'<div class="empty-list">لا توجد نتائج مطابقة لبحثك.</div>';
    $("placeList").querySelectorAll(".place-card").forEach((el,index)=>el.addEventListener("click",()=>selectPlace(filtered[index],activeTab==="governorates"?"governorate":"destination")));
    markerRecords.forEach(({marker,item,kind})=>{
      const key=item.id||item.slug;
      const visible=(activeTab==="governorates"?kind==="governorate":kind==="destination")&&
        (!query||[item.ar,item.en,item.descAr].filter(Boolean).join(" ").toLowerCase().includes(query))&&
        (kind!=="destination"||activeCategory==="all"||item.category===activeCategory);
      marker.getElement().style.display=visible?"block":"none";
    });
  }
  let terrainEnabled=false;
  function disableTerrain(message){
    if(!terrainEnabled)return;
    terrainEnabled=false;
    try{map.setTerrain(null);}catch(e){}
    if(map.getLayer("terrain-shade"))map.removeLayer("terrain-shade");
    const status=$("mapStatus");
    if(status){status.textContent=message||"الخريطة جاهزة — الوضع المسطح متاح";status.classList.add("fallback");}
    $("mode3d").classList.remove("active");$("mode2d").classList.add("active");
  }
  map.on("load",()=>{
    try{
      map.addSource("masarTerrain",{type:"raster-dem",tiles:["https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png"],tileSize:256,encoding:"terrarium",maxzoom:15});
      map.addLayer({id:"terrain-shade",type:"hillshade",source:"masarTerrain",paint:{"hillshade-exaggeration":0.55,"hillshade-shadow-color":"#174d43","hillshade-highlight-color":"#f1e8d3","hillshade-accent-color":"#71807b","hillshade-illumination-direction":315}});
      map.setTerrain({source:"masarTerrain",exaggeration:1.2});
      terrainEnabled=true;
    }catch(e){console.warn("Terrain unavailable; keeping base map:",e);disableTerrain("الخريطة جاهزة — التضاريس غير متاحة حاليًا");}
    govs.forEach(g=>addMarker(g,"governorate"));
    places.forEach(p=>addMarker(p,"destination"));
    renderList();
    const bounds=new maplibregl.LngLatBounds();
    govs.forEach(g=>{if(Number.isFinite(+g.lat)&&Number.isFinite(+g.lng))bounds.extend([+g.lng,+g.lat]);});
    if(!bounds.isEmpty())map.fitBounds(bounds,{padding:{top:120,bottom:100,left:100,right:410},maxZoom:5.4,duration:1500});
    const status=$("mapStatus");
    if(terrainEnabled){status.classList.add("done");setTimeout(()=>status.remove(),900);}
    else{status.textContent="الخريطة جاهزة — الوضع المسطح";status.classList.add("fallback");setTimeout(()=>status.classList.add("done"),2200);setTimeout(()=>status.remove(),2800);}
    map.resize();
  });
  map.on("error",e=>{
    if(e?.error)console.warn("Map resource:",e.error.message);
    if(e?.sourceId==="masarTerrain"||e?.source?.id==="masarTerrain")disableTerrain("الخريطة جاهزة — تعذر تحميل التضاريس، تم تشغيل الخريطة المسطحة");
  });
  $("mode3d").addEventListener("click",()=>{map.easeTo({pitch:terrainEnabled?60:48,bearing:-12,duration:1400});$("mode3d").classList.add("active");$("mode2d").classList.remove("active");});
  $("mode2d").addEventListener("click",()=>{map.easeTo({pitch:0,bearing:0,duration:1200});$("mode2d").classList.add("active");$("mode3d").classList.remove("active");});
  $("zoomIn").addEventListener("click",()=>map.zoomTo(map.getZoom()+1,{duration:350}));
  $("zoomOut").addEventListener("click",()=>map.zoomTo(map.getZoom()-1,{duration:350}));
  $("resetView").addEventListener("click",()=>{const b=new maplibregl.LngLatBounds();govs.forEach(g=>{if(Number.isFinite(+g.lat)&&Number.isFinite(+g.lng))b.extend([+g.lng,+g.lat]);});map.fitBounds(b,{padding:{top:120,bottom:100,left:100,right:410},maxZoom:5.4,duration:1300});});
  $("mapSearch").addEventListener("input",renderList);
  document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{activeTab=tab.dataset.tab;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===tab));renderList();}));
  document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{activeCategory=btn.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===btn));renderList();}));
  map.addControl(new maplibregl.NavigationControl({showCompass:true,showZoom:false,visualizePitch:true}),"bottom-left");
  window.addEventListener("resize",()=>map.resize());
})();