(function(){
  try{maplibregl.setRTLTextPlugin("https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.3.0/dist/mapbox-gl-rtl-text.js",null,true);}catch(error){console.warn("RTL text plugin:",error);}
  // سجل مشاهدة مشهد البداية فور بدء السكربت، وليس بعد اكتمال تحميل الخريطة.
  // هذا يمنع تكرار الحركة حتى عند تحديث الصفحة أثناء تحميل البلاطات.
  const INTRO_KEY="masar-map-intro-seen-v2";
  let introSeen=false;
  try{introSeen=localStorage.getItem(INTRO_KEY)==="1";}catch(e){}
  try{
    if(document.cookie.split("; ").some(item=>item==="masarMapIntroSeen=1"))introSeen=true;
    if(!introSeen)document.cookie="masarMapIntroSeen=1; Max-Age=31536000; Path=/; SameSite=Lax";
    if(!introSeen)localStorage.setItem(INTRO_KEY,"1");
  }catch(e){}
  const data = window.MASAR_DATA || {};
  const govs = Array.isArray(data.governorates) ? data.governorates : (typeof governorates !== "undefined" ? governorates : []);
  const places = Array.isArray(data.destinations) ? data.destinations : (typeof destinations !== "undefined" ? destinations : []);
  const map = new maplibregl.Map({
    container:"map",
    center:[47.55,15.55],
    zoom:5.25,
    pitch:64,
    bearing:-12,
    maxPitch:82,
    minZoom:4.6,
    maxZoom:17,
    maxBounds:[[41.0,11.0],[56.0,20.5]],
    attributionControl:{compact:true},
    style:"https://tiles.openfreemap.org/styles/bright"
  });
  const $=id=>document.getElementById(id);
  const markerRecords=[];
  let activeTab="destinations",activeCategory="all",selected=null;
  const safe=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const img=(v)=>v?"/"+String(v).replace(/^\//,""):"/hero.jpg";
  function markerElement(kind,item){
    const el=document.createElement("button");
    el.className="masar-marker"+(kind==="destination"?" destination":"");
    el.type="button";
    const markerName=item.ar||item.name||"وجهة";
    el.setAttribute("aria-label",markerName);
    el.title=markerName;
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
    if(fly&&Number.isFinite(+item.lat)&&Number.isFinite(+item.lng)){const landmark=["shibam","dar-al-hajar"].includes(item.id);map.flyTo({center:[+item.lng,+item.lat],zoom:kind==="destination"?(landmark?16.4:14.4):7.2,pitch:landmark?74:66,bearing:landmark?-24:-18,duration:2200,essential:true});}
  }
  function addMarker(item,kind){
    if(!Number.isFinite(+item.lat)||!Number.isFinite(+item.lng))return;
    const el=markerElement(kind,item);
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
  function add3DBuildings(){
    try{
      if(!map.getSource("openmaptiles")||map.getLayer("masar-3d-buildings"))return;
      const layers=map.getStyle().layers||[];
      const firstSymbol=layers.find(layer=>layer.type==="symbol");
      map.addLayer({
        id:"masar-3d-buildings",
        type:"fill-extrusion",
        source:"openmaptiles",
        "source-layer":"building",
        minzoom:10,
        filter:["all",["==",["geometry-type"],"Polygon"],["!=",["get","hide_3d"],true]],
        paint:{
          "fill-extrusion-color":["interpolate",["linear"],["coalesce",["to-number",["get","render_height"]],["to-number",["get","height"]],8],0,"#66877b",30,"#b8a889",100,"#e0c99f"],
          "fill-extrusion-height":["max",["coalesce",["to-number",["get","render_height"]],["to-number",["get","height"]],["*",["to-number",["get","building:levels"]],3.2],6],6],
          "fill-extrusion-base":["coalesce",["to-number",["get","render_min_height"]],["to-number",["get","min_height"]],["*",["to-number",["get","building:min_level"]],3.2],0],
          "fill-extrusion-opacity":0.99,
          "fill-extrusion-vertical-gradient":true
        }
      },firstSymbol?firstSymbol.id:undefined);
      map.addLayer({
        id:"masar-3d-building-edges",
        type:"line",
        source:"openmaptiles",
        "source-layer":"building",
        minzoom:12,
        filter:["==",["geometry-type"],"Polygon"],
        paint:{
          "line-color":"#6f5945",
          "line-width":["interpolate",["linear"],["zoom"],12,0.25,16,0.8],
          "line-opacity":0.48
        }
      },firstSymbol?firstSymbol.id:undefined);
    }catch(error){console.warn("3D building layer unavailable:",error);}
  }
  function improveBaseMap(){try{(map.getStyle().layers||[]).forEach(layer=>{const id=layer.id.toLowerCase();if(layer.type==="background")map.setPaintProperty(layer.id,"background-color","#d9d2bd");if(layer.type==="fill"&&id.includes("water"))map.setPaintProperty(layer.id,"fill-color","#075477");if(layer.type==="fill"&&(id.includes("landcover")||id.includes("landuse")))map.setPaintProperty(layer.id,"fill-color","#d6cfb8");if(layer.type==="line"&&id.includes("boundary"))map.setPaintProperty(layer.id,"line-color","#8b7358");});}catch(error){console.warn("Base map styling:",error);}}
  map.on("style.load",()=>{improveBaseMap();add3DBuildings();});
  let terrainEnabled=false;
  function disableTerrain(message){
    terrainEnabled=false;
    try{map.setTerrain(null);}catch(e){}
    try{if(map.getLayer("terrain-shade"))map.removeLayer("terrain-shade");}catch(e){}
    const status=$("mapStatus");
    if(status){status.textContent=message||"الخريطة جاهزة — الوضع المسطح متاح";status.classList.add("fallback");}
    $("mode3d").classList.remove("active");$("mode2d").classList.add("active");
  }
  map.on("load",()=>{
    try{
      map.addSource("masarTerrain",{type:"raster-dem",tiles:["https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png"],tileSize:256,encoding:"terrarium",maxzoom:15});
      map.addLayer({id:"terrain-shade",type:"hillshade",source:"masarTerrain",paint:{"hillshade-exaggeration":0.82,"hillshade-shadow-color":"#174d43","hillshade-highlight-color":"#f1e8d3","hillshade-accent-color":"#71807b","hillshade-illumination-direction":315}});
      map.setTerrain({source:"masarTerrain",exaggeration:1.7});
      terrainEnabled=true;
    }catch(e){console.warn("Terrain unavailable; keeping base map:",e);disableTerrain("الخريطة جاهزة — التضاريس غير متاحة حاليًا");}
    govs.forEach(g=>addMarker(g,"governorate"));
    places.forEach(p=>addMarker(p,"destination"));
    renderList();
    const bounds=new maplibregl.LngLatBounds([42.5,12.0],[54.7,19.5]);
    map.fitBounds(bounds,{padding:{top:105,bottom:95,left:90,right:90},maxZoom:5.7,minZoom:4.8,duration:introSeen?0:1200});
    const status=$("mapStatus");
    if(terrainEnabled){status.classList.add("done");setTimeout(()=>status.remove(),900);}
    else{status.textContent="الخريطة جاهزة — الوضع المسطح";status.classList.add("fallback");setTimeout(()=>status.classList.add("done"),2200);setTimeout(()=>status.remove(),2800);}
    // التضاريس تحسين اختياري؛ لا نسمح لتعثر بلاطات الارتفاع بحجب الخريطة الأساسية.
    setTimeout(()=>{try{if(terrainEnabled&&!map.isSourceLoaded("masarTerrain"))disableTerrain("الخريطة جاهزة — تعذر تحميل التضاريس، تم تشغيل الخريطة الأساسية");}catch(e){disableTerrain("الخريطة جاهزة — تم تشغيل الخريطة الأساسية");}},10000);
    map.resize();
  });
  map.on("error",e=>{
    if(e?.error)console.warn("Map resource:",e.error.message);
    if(e?.sourceId==="masarTerrain"||e?.source?.id==="masarTerrain")disableTerrain("الخريطة جاهزة — تعذر تحميل التضاريس، تم تشغيل الخريطة المسطحة");
  });
  $("mode3d").addEventListener("click",()=>{map.easeTo({pitch:terrainEnabled?68:54,bearing:-12,duration:1400});$("mode3d").classList.add("active");$("mode2d").classList.remove("active");});
  $("mode2d").addEventListener("click",()=>{map.easeTo({pitch:0,bearing:0,duration:1200});$("mode2d").classList.add("active");$("mode3d").classList.remove("active");});
  $("zoomIn").addEventListener("click",()=>map.zoomTo(map.getZoom()+1,{duration:350}));
  $("zoomOut").addEventListener("click",()=>map.zoomTo(map.getZoom()-1,{duration:350}));
  $("resetView").addEventListener("click",()=>{const b=new maplibregl.LngLatBounds([42.5,12.0],[54.7,19.5]);map.fitBounds(b,{padding:{top:105,bottom:95,left:90,right:90},maxZoom:5.7,minZoom:4.8,duration:1300});});
  const panelToggle=$("panelToggle"),panelClose=$("panelClose");
  function setPanelOpen(open){
    document.body.classList.toggle("panel-open",open);
    panelToggle.setAttribute("aria-expanded",String(open));
    map.resize();
  }
  panelToggle.addEventListener("click",()=>setPanelOpen(true));
  panelClose.addEventListener("click",()=>setPanelOpen(false));
  document.addEventListener("keydown",event=>{if(event.key==="Escape")setPanelOpen(false);});
  $("mapSearch").addEventListener("input",renderList);
  document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{activeTab=tab.dataset.tab;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===tab));renderList();}));
  document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{activeCategory=btn.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===btn));renderList();}));
  map.addControl(new maplibregl.NavigationControl({showCompass:true,showZoom:false,visualizePitch:true}),"bottom-left");
  window.addEventListener("resize",()=>map.resize());
})();