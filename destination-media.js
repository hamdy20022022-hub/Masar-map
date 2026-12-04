/* MASAR — curated destination media and verified restaurant listings.
   Photos: Wikimedia Commons only. Every file name below was read from a Commons search result whose
   file name itself names the destination (no guessed names). The image URL is Commons' Special:FilePath
   (a stable redirect to the current picture, resized); "مصدر الصورة" opens the file's Commons page, which
   shows the photographer and the license. Destinations with no clearly-named Commons photo have NO image
   here on purpose (the site shows "لا تتوفر صورة موثّقة") — add one from the admin panel when you have it.
   If an image cannot be loaded (blocked host / no internet) the site retries through a public image proxy
   and finally shows a neutral placeholder instead of a broken-image icon.
   YouTube entries are actual watch URLs; when no matching clip was confirmed, no video is assigned.
*/
(function () {
  const D = window.MASAR_DATA;
  if (!D) return;
  const enc = (s) => encodeURIComponent(s);

  // ── Images load through wsrv.nl; if that fails: 1) Wikimedia directly, 2) neutral placeholder ──
  const PLACEHOLDER = "data:image/svg+xml;utf8," + enc('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#e3ebe6"/><text x="400" y="262" text-anchor="middle" font-family="Tahoma,Arial,sans-serif" font-size="30" fill="#5b766d">الصورة غير متاحة حاليًا</text></svg>');
  function fallback(img) {
    const src = img.getAttribute("src") || "";
    if (!/^https?:/i.test(src)) return;              // local files (logos, bundled images) are never touched
    const step = +(img.dataset.mfb || 0);
    const m = src.match(/^https:\/\/wsrv\.nl\/\?.*[?&]url=([^&]+)/);
    if (step === 0 && m) {                            // proxy failed -> try Wikimedia directly
      img.dataset.mfb = "1";
      img.src = decodeURIComponent(m[1]);
      return;
    }
    if (step < 2) { img.dataset.mfb = "2"; img.src = PLACEHOLDER; }
  }
  document.addEventListener("error", function (e) {
    const img = e.target;
    if (img && img.tagName === "IMG") fallback(img);
  }, true);

  // A blocked host may never answer, so no "error" event fires and the picture just hangs.
  // If a visible Wikimedia/proxy image is still loading after 7 s, move it on to the next fallback.
  const loadingSince = new WeakMap();
  setInterval(function () {
    const vh = window.innerHeight || 800;
    document.querySelectorAll("img").forEach(function (img) {
      const src = img.getAttribute("src") || "";
      if (img.complete || !/^https:\/\/(commons\.wikimedia\.org|wsrv\.nl)\//i.test(src)) { loadingSince.delete(img); return; }
      const r = img.getBoundingClientRect();
      if ((!r.width && !r.height) || r.bottom < -200 || r.top > vh + 200) { loadingSince.delete(img); return; }
      const rec = loadingSince.get(img);
      if (!rec || rec.src !== src) { loadingSince.set(img, { src: src, t: Date.now() }); return; }
      if (Date.now() - rec.t > 7000) { loadingSince.delete(img); fallback(img); }
    });
  }, 1500);

  // ── Wikimedia Commons photos: destination id -> [file names] (first = main image, the rest = gallery) ──
  const COMMONS = {
    "shibam": ["Shibam Wadi Hadhramaut Yemen.jpg", "Shibam, Yemen 01.jpg", "Shibam details Wadi Hadhramaut Yemen.jpg"],
    "old-sanaa": ["Old City, Sana'a.JPG", "Old City of Sana'a-111111.jpg", "Old Sana'a, Yemen (14211436599).jpg"],
    "marib-dam": ["Marib dam.jpg"],
    "old-marib": ["Old Marib.JPG", "Ancient Ma'rib 01.jpg"],
    "socotra-island": ["Dragon's Blood Tree, Socotra Island, Yemen (14495062030).jpg", "Dragon's Blood Trees, Socotra Island (12455632274).jpg", "Dragonblood tree in Socotra 2.jpg", "The beauty of Socotra Island, Yemen اليمن.jpg"],
    "bab-al-yemen": ["Bab Al Yemen in Sana'a.JPG", "Bab al-Yaman - Yemen - Sana'a.jpg", "Bab al Yemen.jpg"],
    "dar-al-hajar": ["Dar Al Hajar, Wadi Dhahr, Yemen (4325704846).jpg", "Dar al hajar.jpg", "Rock Palace, Yemen (12672026784).jpg"],
    "wadi-dhahr": ["Wadi Dhar.jpg", "Dar al Hajar (دار الحجر), Wadi Dhahr - وادي ظهر (2286454687).jpg"],
    "great-mosque-sanaa": ["Great Mosque of Sana'a1.jpg"],
    "national-museum-sanaa": ["Sana' national museum 00.JPG"],
    "souq-al-milh": ["Souk Al Milh, Sana, Yemen (4324865585).jpg", "Souk Al Milh, Sana, Yemen (4325078672).jpg"],
    "bani-matar-falls": ["Bani Matar Waterfall 01.JPG", "Bani Matar Waterfall 06.JPG"],
    "haraz-mountains": ["Haraz Mountains, Yemen (12633745063).jpg", "Haraz Mountains, Yemen (14616928081).jpg", "Manakhah, Yemen.jpg"],
    "shibam-kawkaban": ["Shibam Kawkaban, Yemen.JPG", "Shibam from Kawkaban, Haraz Mountains, Yemen (4324900403).jpg"],
    "saada-old-city": ["Sa'dah 02.jpg"],
    "al-hadi-mosque": ["Al-Hadi Mosque-Portal.JPG"],
    "thula": ["Thula, Yemen (24334962169).jpg", "Thula, Yemen (15452379067).jpg", "Thula city.JPG", "Thula fortification.jpg"],
    "arsh-bilqis": ["Barran Temple.jpg", "Bar'an temple 1986-3.jpg", "Bar'an temple 1986-1.jpg"],
    "awwam-temple": ["Awwam Temple.jpg"],
    "jibla": ["Jibla, Yemen (14159866964).jpg", "Jibla, Yemen (15452313647).jpg", "Jibla, Yemen (13081427665).jpg"],
    "ibb-old-city": ["Ibb, Yemen (4324378469).jpg", "Ibb, Yemen (4325126410).jpg"],
    "jabal-badan": ["Ḩaysān, Jabal al‑Duqayq, Ba'dan (Ibb).jpg"],
    "raymah-mountains": ["مدرجات زراعيه ريمه بني هتار.JPG"],
    "zabid": ["Zabid, Yemen.jpg", "Zebid 1987.jpg"],
    "kamaran-island": ["Kamaran Island mangrove.jpg"],
    "qahira-castle-taiz": ["Cairo Castle Taiz,Yemen.jpg", "20-09-27 01 Al-Qahira Castle, Taiz (50393755836).jpg", "Cairo Castle GardenTaiz,Yemen.jpg"],
    "mocha-port": ["Mokha panorama (Delcampe, anonym).jpg"],
    "jabal-sabir": ["Taiz JABAL SABER (15173331228).jpg", "Jabal saber (15963903633).jpg", "Taiz - sabir (16296315829).jpg"],
    "sira-fortress": ["SIRA 20150829 115048.jpg"],
    "aidrus-mosque": ["جامع العيدروس (15983).jpg"],
    "aden-national-museum": ["National museum of Yemen aden.jpg"],
    "crater-market": ["مدينة كريتر عدن.jpg"],
    "aden-tanks": ["Cisterns of Tawila Aden.jpg", "Cisterns of Tawila.jpg", "Cisterns of Tawila - صهاريج عدن - panoramio.jpg"],
    "shabwa-ancient": ["Schabwa.jpg"],
    "bir-ali": ["Bir Ali Beach Shabwah Yemen.jpg", "Bir Ali-Shabwah.JPG", "BirAli Crater.JPG"],
    "wadi-doan": ["161 Vadi Doan.jpg"],
    "mukalla-corniche": ["YEMEN MUKALLA.jpg"],
    "seiyun-palace": ["Sultan Al Kathiri Palace Seiyun Yemen.jpg", "Sultan Al Kathiri Palace, Seiyun (2285894903).jpg", "Al Kathiri Palace Seiyun.jpg"],
    "tarim": ["13 Tarim (10).jpg"],
    "ghuwayzi-fort": ["حصن الغويزي.jpg"],
    "mukalla-sultan-palace": ["Sultan al-Quaiti Palace.jpg"],
    "hawf-reserve": ["محمية حوف المهرة.jpg"],
    "dixam": ["Dixam plateau (6407168437).jpg", "Dragon’s blood trees, Diksam plateau, Socotra Island.jpg", "Socotra -Dixam00.JPG", "Dixam canyon (6407166887).jpg"],
    "hoq-cave": ["Al Hoq Cave with Brahmi Greek Aramaic and other inscriptions, Socotra Yemen 01.jpg", "Hoq Cave Speleothem, Socotra Island.jpg"],
  };
  const WIDTH = 1280;
  const directUrl = (f) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + enc(f.replace(/ /g, "_"));
  // wsrv.nl is the primary host: the site owner confirmed it opens inside Yemen (Wikimedia itself is blocked there).
  const fileUrl = (f) => "https://wsrv.nl/?w=" + WIDTH + "&output=jpg&q=82&url=" + enc(directUrl(f));
  const filePage = (f) => "https://commons.wikimedia.org/wiki/File:" + enc(f.replace(/ /g, "_"));

  // One dedicated clip for Bab Al-Yemen, plus a real Yemen destination compilation
  // whose description explicitly lists the sites below.
  const babVideo = "https://www.youtube.com/watch?v=jbFc2ZlndYc";
  const yemenCompilation = "https://www.youtube.com/watch?v=QxXfmRIKBGU";
  const compilationIds = new Set([
    "old-sanaa", "bab-al-yemen", "great-mosque-sanaa", "national-museum-sanaa",
    "arsh-bilqis", "marib-dam", "haraz-mountains", "al-hajjarah", "al-saleh-mosque",
    "aden-tanks", "sira-castle", "gold-mohur", "socotra-island", "detwah", "arher-beach",
    "dixam", "hoq-cave", "jabal-sabir", "jibla", "shibam", "wadi-doan", "zabid",
    "thula-fortress", "ibb-terraces", "damt-hot-springs"
  ]);
  // Remove all bundled/demo/placeholder photos from every destination first.
  // Only entries explicitly listed in the COMMONS map above are restored.
  D.destinations.forEach((d) => {
    d.image = "";
    d.gallery = [];
    delete d.imageSourceUrl;
  });

  D.destinations.forEach((d) => {
    const gov = D.govBySlug(d.gov);
    const query = `${d.ar} ${gov ? gov.ar : "اليمن"}`;
    const files = COMMONS[d.id];
    if (files && files.length) {
      d.gallery = files.map(fileUrl);
      d.image = d.gallery[0];
      d.imageSourceUrl = filePage(files[0]);
      d.imageSourceUrls = files.map(filePage);
    }
    d.imageSearchUrl = `https://www.google.com/search?tbm=isch&q=${enc(query)}`;
    d.youtubeUrl = `https://www.youtube.com/results?search_query=${enc(query + " اليمن")}`;
    if (d.id === "bab-al-yemen") d.youtubeVideoUrl = babVideo;
    else if (compilationIds.has(d.id)) d.youtubeVideoUrl = yemenCompilation;
  });

  const maps = (name, address) => `https://www.google.com/maps/search/?api=1&query=${enc(name + "، " + address)}`;
  const restaurants = [
    { id:"rest-shaibany-sanaa", gov:"amanat-al-asimah", ar:"مطاعم الشيباني", en:"Al-Shaibany Restaurants", address:"شارع حدة، قرب مجمع الأمم المتحدة، صنعاء", phone:"8009008", website:"https://www.alshaibany.com/en", lat:15.326, lng:44.189 },
    { id:"rest-alkindi-sanaa", gov:"amanat-al-asimah", ar:"مطعم الكندي للكباب", en:"Alkindi Kebab Restaurant", address:"الصافية، أمام بوابة الضرائب، صنعاء", phone:"+967 774 055 540", lat:15.343, lng:44.208 },
    { id:"rest-royal-sanaa", gov:"amanat-al-asimah", ar:"المطعم الملكي", en:"Royal Restaurant", address:"شارع خولان، مقابل مستشفى الثورة، مبنى نادي الأهلي، صنعاء", lat:15.355, lng:44.222 },
    { id:"rest-khatib-sanaa", gov:"amanat-al-asimah", ar:"مطعم الخطيب", en:"Al-Khatib Restaurant", address:"شارع الستين، صنعاء", phone:"+967 1 215 692", lat:15.36, lng:44.19 },
    { id:"rest-marasim-aden", gov:"aden", ar:"مطاعم المراسيم", en:"Al Marasim Restaurants", address:"عدن، اليمن", phone:"+967 2 348 943", lat:12.80, lng:45.03 },
    { id:"rest-shawati-aden", gov:"aden", ar:"مطاعم شواطئ عدن السياحية", en:"Shawati Aden Tourist Restaurant", address:"الشيخ عثمان، عدن", phone:"+967 2 326 808", lat:12.88, lng:45.03 },
    { id:"rest-kawthar-aden", gov:"aden", ar:"مطعم كوثر للمأكولات البحرية", en:"Kawthar Seafood Restaurant", address:"شارع عبدالعزيز، الشيخ عثمان، عدن", phone:"+967 770 618 799", lat:12.88, lng:45.02 },
    { id:"rest-baladi-aden", gov:"aden", ar:"مطاعم بلدي والأسماك", en:"Baladi Restaurants & Fish", address:"خط صيرة، عدن", phone:"+967 774 927 126", lat:12.77, lng:45.04 },
    { id:"rest-dreamcity-taiz", gov:"taiz", ar:"مطاعم دريم سيتي", en:"Dream City Restaurants", address:"الحوبان، مقابل حديقة دريم لاند، تعز", phone:"+967 771 010 207", lat:13.59, lng:44.06 },
    { id:"rest-shamiri-taiz", gov:"taiz", ar:"مطعم الشميري", en:"Al-Shamiri Restaurant", address:"حي المسبح، جولة المسبح، تعز", phone:"+967 4 259 472", lat:13.58, lng:44.02 },
    { id:"rest-madinti-taiz", gov:"taiz", ar:"مطعم مدينتي", en:"Madinati Restaurant", address:"جولة حوض الأشرف، تعز", lat:13.59, lng:44.03 },
    { id:"rest-corniche-mukalla", gov:"hadramawt", ar:"مطاعم ومطابخ الكورنيش", en:"Corniche Restaurants & Kitchens", address:"مجمع الكورنيش، شارع الستين، المكلا", phone:"+967 777 494 666", website:"https://www.corniche-ctc.com/project/corniche-tourist-restaurants/", lat:14.54, lng:49.13 },
    { id:"rest-amoudi-mukalla", gov:"hadramawt", ar:"مطعم العمودي", en:"Al Amoudi Restaurant", address:"فوة، المكلا", phone:"+967 770 799 478", lat:14.54, lng:49.12 },
    { id:"rest-mathaq-marib", gov:"marib", ar:"مطاعم المذاق اليمني", en:"Almathaq Alyemeni", address:"مدينة مأرب، اليمن", phone:"+967 779 771 002", lat:15.46, lng:45.33 },
    { id:"rest-shaibani-marib", gov:"marib", ar:"مطاعم الشيباني سبأ", en:"Shaibani Saba'a Restaurants", address:"شارع الأربعين، مأرب", phone:"+967 6 305 111", lat:15.46, lng:45.33 },
    { id:"rest-shabwa-socotra", gov:"socotra", ar:"سلسلة مطاعم شبوة", en:"Shabwa Restaurant Chain", address:"الفرع الجديد: شارع المجمع القضائي، تحت فندق بحر العرب؛ الفرع القديم: شارع شبوة، حديبو، سقطرى", phone:"+967 777 734 552", lat:12.65, lng:54.03 },
    // ذمار — الاسمان من طلب صاحب الموقع؛ لم أجد لهما عنوانًا أو رقمًا موثّقًا، فالعنوان على مستوى المدينة فقط
    { id:"rest-hisn-dhamar", gov:"dhamar", ar:"مطعم الحصن", en:"Al-Hisn Restaurant", address:"مدينة ذمار", lat:14.5427, lng:44.4051 },
    { id:"rest-bardais-dhamar", gov:"dhamar", ar:"مطعم بردايس", en:"Bardais Restaurant", address:"مدينة ذمار", lat:14.5427, lng:44.4051 },
  ];
  restaurants.forEach((r) => {
    if (D.destById(r.id)) return;
    const mapUrl = maps(r.ar, r.address);
    D.destinations.push({
      id:r.id, gov:r.gov, category:"restaurant", ar:r.ar, en:r.en,
      gq:`${r.ar}، ${r.address}`, lat:r.lat, lng:r.lng,
      rating:0, reviews:0, image:"", gallery:[],
      descAr:`${r.ar} — عنوان الفرع: ${r.address}.${r.phone ? ` هاتف: ${r.phone}.` : ""}`,
      descEn:`${r.en}. Address: ${r.address}.`,
      longAr:`العنوان: ${r.address}. ${r.phone ? `للتواصل: ${r.phone}. ` : ""}يرجى فتح رابط الخريطة أو الموقع الرسمي للتحقق من الفرع وساعات العمل قبل الزيارة.`,
      hours:"يرجى التحقق من ساعات العمل الحالية", fee:"بحسب الطلب",
      bestTime:"تحقق قبل الزيارة", access:"افتح موقع الفرع على خرائط Google",
      imageSearchUrl:`https://www.google.com/search?tbm=isch&q=${enc(r.ar + " " + r.address)}`,
      youtubeUrl:`https://www.youtube.com/results?search_query=${enc(r.ar + " " + r.address)}`,
      mapUrl, restaurantWebsite:r.website || "", phone:r.phone || "", address:r.address
    });
  });
  // ── حدائق ومواقع ترفيهية ──────────────────────────────────────────────────────────────────────
  // كل مكان أدناه ورد اسمه في المصدر المذكور في حقل src (يظهر في الموقع كزر «مصدر المعلومة»).
  // الإحداثيات (lat/lng) مكتوبة فقط حين ذكرها المصدر نفسه؛ وإلا يُترك المكان بلا إحداثيات
  // ويُعرض على خرائط Google بالبحث عن اسمه. لا صور هنا عمدًا (لا صورة موثّقة).
  // note = ملاحظة صادقة عن حالة المكان كما قالها المصدر (قد يكون التاريخ قديمًا).
  const SRC = {
    saba: "https://www.saba.ye/en/news3458226.htm",
    hotel: "https://www.hotelinmap.com/country/ye/amusement_park/",
    kupi: "https://www.kupi.com/en-ae/explore/yemen-republic-of/aden/fun-city-park",
    kamasri: "https://rcdb.com/9461.htm",
    sanaaCity: "https://rcdb.com/21279.htm",
    elephant: "https://al-ain.com/article/coast-aden-yemen",
    sukoon: "https://www.aljazeera.net/misc/2017/7/31/%d9%85%d8%aa%d9%86%d8%b2%d9%87-%d8%a7%d9%84%d8%b3%d9%83%d9%88%d9%86-%d9%85%d8%aa%d9%86%d9%81%d8%b3-%d8%a3%d9%87%d9%84-%d8%aa%d8%b9%d8%b2-%d8%a7%d9%84%d9%8a%d9%85%d9%86%d9%8a%d8%a9",
    taizClub: "https://al-ain.com/article/yemen-taiz-tourist-esort",
    hodeidah: "https://rcdb.com/14340.htm",
    mukalla: "https://rcdb.com/23746.htm",
    abyan: "https://www.adngad.net/news/857873",
    lahj: "https://www.almashhad.news/476165",
    shabwa: "https://almushahid.net/74612/",
    hotels: "https://www.mapsofworld.com/yemen/hotels/",
    booking: "https://www.booking.com/country/ye.html",
    tripadv: "https://www.tripadvisor.in/LocalMaps-g294014-Yemen-Area.html",
    atma: "https://www.aletihad.ae/articleamp/22164/2009/«عتمة»-أول-محمية-في-اليمن-تتعرض-للتدمير-والتحطيب",
    plizio: "https://www.plizio.com/yemen-attractions/",
    intparks: "https://www.internationalparks.org/parks-directory/yemen.html",
    wikiIsl: "https://en.wikipedia.org/wiki/List_of_islands_of_Yemen",
    connolly: "https://www.connollycove.com/attractions-in-yemen/",
    orange: "https://www.orangesmile.com/travelguide/yemen/index.htm",
    raseef: "https://raseef22.net/english/article/1092532-yemen-in-photos-a-love-letter-to-yemens-beauty-beyond-the-war"
  };
  const venues = [
    // أمانة العاصمة — حدائق (المصدر: وكالة سبأ، حدائق ومتنزهات أمانة العاصمة)
    { id:"garden-thawra-sanaa", gov:"amanat-al-asimah", category:"garden", ar:"حديقة الثورة", en:"Al-Thawra Park", address:"حي الحصبة، قرب دوّار الساعة، شارع المطار، صنعاء", src:SRC.saba,
      desc:"من الحدائق الكبرى في أمانة العاصمة، تقع قرب دوّار الساعة في حي الحصبة على شارع المطار." },
    { id:"garden-zoo-sanaa", gov:"amanat-al-asimah", category:"garden", ar:"حديقة الحيوان بصنعاء", en:"Sanaa Zoo", address:"شارع تعز، تقاطع الأصبحي، صنعاء", src:SRC.saba,
      desc:"حديقة الحيوان في صنعاء، عند تقاطع الأصبحي بشارع تعز، وتُصنَّف ضمن الحدائق الكبرى في الأمانة." },
    { id:"garden-wahda-sanaa", gov:"amanat-al-asimah", category:"garden", ar:"حديقة الوحدة", en:"Al-Wahda Garden", address:"مديرية الوحدة، شارع الجزائر، صنعاء", src:SRC.saba,
      desc:"حديقة متوسطة المساحة في مديرية الوحدة على شارع الجزائر." },
    { id:"garden-berlin-sanaa", gov:"amanat-al-asimah", category:"garden", ar:"حديقة برلين", en:"Berlin Garden", address:"مديرية آزال، نقم، صنعاء", src:SRC.saba,
      desc:"حديقة في مديرية آزال بمنطقة نقم." },
    { id:"garden-26sep-sanaa", gov:"amanat-al-asimah", category:"garden", ar:"حديقة 26 سبتمبر", en:"26 September Garden", address:"مديرية الصافية، صنعاء", src:SRC.saba,
      desc:"حديقة في مديرية الصافية بصنعاء." },
    // أمانة العاصمة — ترفيه
    { id:"leisure-citypark-sanaa", gov:"amanat-al-asimah", category:"leisure", ar:"مدينة صنعاء الترفيهية (سيتي بارك)", en:"Sanaa City Park", address:"صنعاء", src:SRC.sanaaCity,
      desc:"مدينة ملاهٍ عائلية في صنعاء تضم ألعابًا ميكانيكية." },
    { id:"leisure-funcity-sanaa", gov:"amanat-al-asimah", category:"leisure", ar:"فن سيتي صنعاء", en:"Fun City Sanaa", address:"شارع حدة، صنعاء", lat:15.3205772, lng:44.2014007, src:SRC.hotel,
      desc:"مدينة ألعاب ترفيهية للعائلات والأطفال على شارع حدة." },
    { id:"leisure-watercity-shamlan", gov:"amanat-al-asimah", category:"leisure", ar:"المدينة المائية الترفيهية — شملان", en:"Water City Entertainment, Shamlan", address:"شملان، صنعاء", lat:15.4002003, lng:44.1534469, src:SRC.hotel,
      desc:"مدينة مائية ترفيهية في منطقة شملان بصنعاء." },
    // عدن
    { id:"leisure-seera-aden", gov:"aden", category:"leisure", ar:"مدينة الملاهي صيرة (فن سيتي)", en:"Seera Fun City", address:"صيرة، كريتر، عدن", lat:12.7782013, lng:45.0453384, src:SRC.kupi,
      desc:"مجمّع ترفيهي عائلي في كريتر بعدن يضم ألعابًا للأطفال وألعابًا ميكانيكية ومقاهي." },
    { id:"leisure-kamasri-aden", gov:"aden", category:"leisure", ar:"حديقة الكمسري للألعاب", en:"Al-Kamasri Fun Park", address:"عدن", src:SRC.kamasri,
      desc:"حديقة ألعاب في عدن." },
    { id:"leisure-elephantbay-aden", gov:"aden", category:"leisure", ar:"منتجع خليج الفيل", en:"Elephant Bay Resort", address:"التواهي، عدن", src:SRC.elephant,
      desc:"منتجع ساحلي في مديرية التواهي بعدن." },
    // تعز
    { id:"leisure-dreamland-taiz", gov:"taiz", category:"leisure", ar:"حديقة دريم لاند", en:"Dreamland Park", address:"الحوبان، تعز", lat:13.608249, lng:44.0832544, src:SRC.hotel,
      desc:"حديقة ألعاب ترفيهية في منطقة الحوبان بتعز." },
    { id:"garden-sukoon-taiz", gov:"taiz", category:"garden", ar:"متنزه السكون", en:"Al-Sukoon Park", address:"منطقة التربة، جنوب محافظة تعز", src:SRC.sukoon,
      desc:"متنزه أُنشئ على منحدر صخري يطل على وادي الحنان، فيه ممرات وجسور معلّقة بين الصخور والكهوف وأشجار ومسجد صغير منحوت في الجبل ومزرعة فواكه.",
      note:"ذكرت الجزيرة (2017) أن العمل فيه لم يكتمل." },
    { id:"garden-taizclub-taiz", gov:"taiz", category:"garden", ar:"نادي تعز السياحي", en:"Taiz Tourist Club", address:"مدينة تعز", src:SRC.taizClub,
      desc:"منتزه سياحي من أقدم المتنزهات في مدينة تعز.",
      note:"أعادت السلطة المحلية افتتاحه بحسب خبر العين الإخبارية (لا يذكر الخبر تاريخًا دقيقًا لهذه الصفحة)." },
    // إب
    { id:"leisure-salamland-ibb", gov:"ibb", category:"leisure", ar:"حديقة السلام لاند", en:"Salam Land Park", address:"شارع الجامعة، إب", lat:13.9617791, lng:44.1761156, src:SRC.hotel,
      desc:"حديقة ألعاب ترفيهية للعائلات في مدينة إب." },
    // الحديدة
    { id:"leisure-hodeidahland-hodeidah", gov:"hodeidah", category:"leisure", ar:"حديقة حديدة لاند", en:"Ores Land Park (Hodeidah Land)", address:"الحديدة", lat:14.785472, lng:42.971996, src:SRC.hodeidah,
      desc:"حديقة ألعاب ترفيهية في مدينة الحديدة." },
    // حضرموت
    { id:"leisure-benhalabi-mukalla", gov:"hadramawt", category:"leisure", ar:"ملاهي بن هلابي", en:"Ben Halabi Amusement Park", address:"المكلا", lat:14.53966, lng:49.170126, src:SRC.mukalla,
      desc:"ملاهٍ عائلية في مدينة المكلا." },
    { id:"garden-seiyun-hadramawt", gov:"hadramawt", category:"garden", ar:"حديقة سيئون العامة", en:"Seiyun Public Garden", address:"سيئون، وادي حضرموت",
      desc:"حديقة عامة في سيئون ورد ذكرها ضمن مشروع تأهيل الحدائق والساحات العامة في سيئون وتريم وشبام (خبر عام 2011).",
      note:"المعلومة من خبر قديم؛ تحقق من وضع الحديقة الحالي." },
    // أبين
    { id:"garden-shuhada-zinjibar", gov:"abyan", category:"garden", ar:"حديقة ومنتزه ساحة الشهداء", en:"Martyrs' Square Garden & Park", address:"زنجبار، أبين", src:SRC.abyan,
      desc:"حديقة ومنتزه عائلي في زنجبار، فيه ألعاب أطفال وصالة مكيفة للألعاب الإلكترونية وحديقة «22 مايو» المفتوحة ومساحات خضراء وحديقة مخصصة للنساء والأطفال والعائلات وبوفيهات." },
    // لحج
    { id:"garden-lahj-grand", gov:"lahij", category:"garden", ar:"حديقة لحج الكبرى", en:"Lahij Grand Park", address:"بين منطقتي المحلة وجلاجل، لحج (نحو 25 كم من عدن)", src:SRC.lahj,
      desc:"مشروع ترفيهي حديث في لحج بمساحات خضراء وأماكن جلوس للعائلات ونافورة وألعاب أطفال.",
      note:"كان المواطنون ينتظرون افتتاحها بحسب المصدر؛ تحقق من افتتاحها قبل الزيارة." },
    // شبوة — عتق
    { id:"garden-greenland-ataq", gov:"shabwah", category:"garden", ar:"حديقة جرين لاند", en:"Green Land Park", address:"مخطط 112، عتق، شبوة", src:SRC.shabwa,
      desc:"إحدى ثلاث حدائق ومنتزهات أُعلن العمل في إنشائها بمدينة عتق.",
      note:"المصدر خبر عن بدء الإنشاء؛ تحقق من الافتتاح قبل الزيارة." },
    { id:"garden-oasis-ataq", gov:"shabwah", category:"garden", ar:"حديقة الواحة", en:"Al-Waha Park", address:"مخطط 611، عتق، شبوة", src:SRC.shabwa,
      desc:"إحدى ثلاث حدائق ومنتزهات أُعلن العمل في إنشائها بمدينة عتق.",
      note:"المصدر خبر عن بدء الإنشاء؛ تحقق من الافتتاح قبل الزيارة." },
    { id:"garden-hadara-ataq", gov:"shabwah", category:"garden", ar:"منتزه شبوة الحضارة", en:"Shabwa Civilization Park", address:"مثلث النصب، وسط مدينة عتق، شبوة", src:SRC.shabwa,
      desc:"إحدى ثلاث حدائق ومنتزهات أُعلن العمل في إنشائها بمدينة عتق، وتتوسط تقاطع الشوارع عند مثلث النصب.",
      note:"المصدر خبر عن بدء الإنشاء؛ تحقق من الافتتاح قبل الزيارة." },
    { id:"hotel-sheba-sanaa", gov:"amanat-al-asimah", category:"hotel", ar:"فندق سبأ (Sheba Hotel)", en:"Sheba Hotel", address:"صنعاء", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-arabiafelix-sanaa", gov:"amanat-al-asimah", category:"hotel", ar:"فندق العربية السعيدة (Arabia Felix Hotel)", en:"Arabia Felix Hotel", address:"صنعاء", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-lamar-sanaa", gov:"amanat-al-asimah", category:"hotel", ar:"فندق لمار (Lamar Hotel)", en:"Lamar Hotel", address:"صنعاء", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-burjsalam-sanaa", gov:"amanat-al-asimah", category:"hotel", ar:"فندق برج السلام (Burj al Salam)", en:"Burj Al Salam Hotel", address:"صنعاء", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-mercure-sanaa", gov:"amanat-al-asimah", category:"hotel", ar:"فندق ميركيور صنعاء السعيد (Mercure Sanaa Al Saeed)", en:"Mercure Sanaa Al Saeed", address:"صنعاء", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-mercure-aden", gov:"aden", category:"hotel", ar:"فندق ميركيور عدن (Mercure Aden)", en:"Mercure Aden", address:"عدن", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-lotus-aden", gov:"aden", category:"hotel", ar:"فندق ولوتس ريزورت (Lotus Hotel & Resort)", en:"Lotus Hotel & Resort", address:"خور مكسر، عدن", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-coral-aden", gov:"aden", category:"hotel", ar:"فندق كورال عدن (Coral Hotel Aden)", en:"Coral Hotel Aden", address:"خور مكسر، عدن", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-marriott-aden", gov:"aden", category:"hotel", ar:"فندق ماريوت عدن (Marriott Aden Hotel)", en:"Marriott Aden Hotel", address:"عدن", src:SRC.booking,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-saeed-taiz", gov:"taiz", category:"hotel", ar:"فندق السعيد تعز (Al Saeed Hotel Taiz)", en:"Al Saeed Hotel Taiz - MGallery", address:"تعز", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-hadramout-mukalla", gov:"hadramawt", category:"hotel", ar:"فندق حضرموت (Hadhramout Hotel)", en:"Hadhramout Hotel", address:"المكلا", src:SRC.hotels,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-ramada-mukalla", gov:"hadramawt", category:"hotel", ar:"فندق رمادا المكلا (Ramada Al-Mukalla)", en:"Ramada Al-Mukalla Hotel", address:"المكلا", src:SRC.tripadv,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-royal-seiyun", gov:"hadramawt", category:"hotel", ar:"فندق رويال سيئون (Royal Seiyun Hotel)", en:"Royal Seiyun Hotel", address:"سيئون", src:SRC.booking,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-taj-socotra", gov:"socotra", category:"hotel", ar:"فندق تاج سقطرى (Taj Socotra Hotel)", en:"Taj Socotra Hotel", address:"حديبو، سقطرى", src:SRC.tripadv,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-summerland-socotra", gov:"socotra", category:"hotel", ar:"فندق سمر لاند (Summer Land Hotel)", en:"Summer Land Hotel", address:"سقطرى", src:SRC.tripadv,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"hotel-ibbgarden-ibb", gov:"ibb", category:"hotel", ar:"فندق إب جاردن (Ibb Garden Hotel)", en:"Ibb Garden Hotel", address:"إب", src:SRC.tripadv,
      desc:"فندق مُدرج في دليل الفنادق المذكور في المصدر؛ تحقق من الحجز والأسعار قبل السفر." },
    { id:"atma-reserve", gov:"dhamar", category:"nature", ar:"محمية عتمة", en:"Atma Reserve", address:"على بُعد نحو 55 كم من مدينة ذمار", src:SRC.atma,
      desc:"أول محمية طبيعية في اليمن بمساحة نحو 460 كم²؛ جبال وغابات وأحراش وينابيع، وفيها حمّامان طبيعيان بمياه كبريتية ساخنة (حمام مقفد وحمام السبلة) وحصون قديمة على القمم.",
      note:"ذكر المصدر (2009) تعرضها للتحطيب العشوائي؛ تحقق من الوضع الحالي." },
    { id:"sharma-reserve", gov:"hadramawt", category:"nature", ar:"محمية شرمة", en:"Sharma Protected Area", address:"ساحل حضرموت", src:SRC.plizio,
      desc:"محمية طبيعية ساحلية في حضرموت." },
    { id:"bura-reserve", gov:"hodeidah", category:"nature", ar:"محمية برع", en:"Bura Reserve", address:"الحديدة", src:SRC.intparks,
      desc:"محمية طبيعية جبلية مدرجة في دليل المتنزهات الوطنية لليمن." },
    { id:"aden-wetlands", gov:"aden", category:"nature", ar:"الأراضي الرطبة بعدن", en:"Aden Wetlands", address:"عدن", src:SRC.intparks,
      desc:"منطقة رطبة ساحلية في عدن مدرجة ضمن المحميات اليمنية." },
    { id:"jabal-sharaf-raymah", gov:"raymah", category:"nature", ar:"جبل شرف", en:"Jabal Sharaf", address:"ريمة", src:SRC.raseef,
      desc:"موقع طبيعي جبلي في محافظة ريمة." },
    { id:"wadi-bulbal-raymah", gov:"raymah", category:"valley", ar:"وادي بلبل", en:"Wadi Bulbal", address:"بين الجعفرية والجبين، ريمة", src:SRC.raseef,
      desc:"وادٍ في ريمة يقع بين الجعفرية والجبين." },
    { id:"qalt-falls-mahwit", gov:"al-mahwit", category:"nature", ar:"شلال القلط", en:"Al-Qalt Waterfall", address:"منطقة الأعروق، المحويت", src:SRC.raseef,
      desc:"شلال في محافظة المحويت بمنطقة الأعروق." },
    { id:"wadi-jardan-shabwah", gov:"shabwah", category:"valley", ar:"وادي جردان", en:"Wadi Jardan", address:"شبوة", src:SRC.raseef,
      desc:"وادٍ في محافظة شبوة." },
    { id:"wadi-siham-hodeidah", gov:"hodeidah", category:"valley", ar:"وادي سهام", en:"Wadi Siham", address:"الحديدة (تهامة)", src:SRC.plizio,
      desc:"وادٍ في تهامة بمحافظة الحديدة." },
    { id:"wadi-zabid-hodeidah", gov:"hodeidah", category:"valley", ar:"وادي زبيد", en:"Wadi Zabid", address:"زبيد، الحديدة", src:SRC.plizio,
      desc:"وادٍ زراعي في منطقة زبيد بتهامة." },
    { id:"khokha-palms-hodeidah", gov:"hodeidah", category:"nature", ar:"غابات نخيل الخوخة", en:"Al-Khokha Palm Groves", address:"الخوخة، الحديدة", src:SRC.plizio,
      desc:"بساتين نخيل على ساحل تهامة قرب الخوخة." },
    { id:"abd-al-kuri", gov:"socotra", category:"island", ar:"جزيرة عبد الكوري", en:"Abd al Kuri", address:"أرخبيل سقطرى", src:SRC.wikiIsl,
      desc:"من جزر أرخبيل سقطرى." },
    { id:"samha-island", gov:"socotra", category:"island", ar:"جزيرة سمحة", en:"Samhah", address:"أرخبيل سقطرى", src:SRC.wikiIsl,
      desc:"من جزر أرخبيل سقطرى." },
    { id:"darsa-island", gov:"socotra", category:"island", ar:"جزيرة درسة", en:"Darsah", address:"أرخبيل سقطرى", src:SRC.wikiIsl,
      desc:"من جزر أرخبيل سقطرى." },
    { id:"perim-island", gov:"taiz", category:"island", ar:"جزيرة ميّون (بريم)", en:"Perim (Mayun)", address:"مضيق باب المندب", src:SRC.wikiIsl,
      desc:"جزيرة في مضيق باب المندب." },
    { id:"greater-hanish", gov:"hodeidah", category:"island", ar:"جزيرة حنيش الكبرى", en:"Greater Hanish", address:"جزر حنيش، البحر الأحمر", src:SRC.wikiIsl,
      desc:"كبرى جزر أرخبيل حنيش في البحر الأحمر." },
    { id:"jabal-zuqar", gov:"hodeidah", category:"island", ar:"جزيرة جبل زقر", en:"Jabal Zuqar", address:"جزر حنيش، البحر الأحمر", src:SRC.wikiIsl,
      desc:"جزيرة بركانية ضمن مجموعة حنيش في البحر الأحمر." },
    { id:"zubair-islands", gov:"hodeidah", category:"island", ar:"جزر الزبير", en:"Zubair Group", address:"البحر الأحمر", src:SRC.wikiIsl,
      desc:"مجموعة جزر في البحر الأحمر تضم جزيرة الزبير وجبل الطير." },
    { id:"khokha-beach", gov:"hodeidah", category:"beach", ar:"شواطئ الخوخة", en:"Al-Khokha Beaches", address:"جنوب الحديدة", src:SRC.connolly,
      desc:"شواطئ على ساحل البحر الأحمر جنوب الحديدة." },
    { id:"luhayyah-beach", gov:"hodeidah", category:"beach", ar:"شاطئ اللحية", en:"Al-Luhayyah Beach", address:"اللحية، شمال الحديدة", src:SRC.connolly,
      desc:"شاطئ في مدينة اللحية شمال محافظة الحديدة." },
    { id:"jah-beach", gov:"hodeidah", category:"beach", ar:"شاطئ الجاح", en:"Al-Jah Beach", address:"جنوب الحديدة", src:SRC.connolly,
      desc:"شاطئ على الساحل جنوب الحديدة." },
    { id:"sharma-beach", gov:"hadramawt", category:"beach", ar:"شاطئ شرمة", en:"Sharma Beach", address:"مديرية الديس، حضرموت", src:SRC.connolly,
      desc:"شاطئ في مديرية الديس بساحل حضرموت." },
    { id:"ghadeer-beach", gov:"aden", category:"beach", ar:"شاطئ الغدير", en:"Al-Ghadeer Beach", address:"منطقة الغدير، عدن", src:SRC.connolly,
      desc:"شاطئ في منطقة الغدير بمحافظة عدن." },
    { id:"ras-shouab-turtle", gov:"socotra", category:"beach", ar:"شاطئ رأس شعب (السلاحف)", en:"Ras Shouab Turtle Beach", address:"سقطرى", src:SRC.plizio,
      desc:"شاطئ في سقطرى معروف بالسلاحف البحرية." },
    { id:"bakiriyya-mosque", gov:"amanat-al-asimah", category:"historic", ar:"جامع البكيرية", en:"Al Bakiriyya Mosque", address:"ساحة قصر السلاح، صنعاء", src:SRC.connolly,
      desc:"مسجد تاريخي في ساحة قصر السلاح بصنعاء." },
    { id:"sanaa-baths", gov:"amanat-al-asimah", category:"historic", ar:"حمّامات صنعاء القديمة", en:"Old Sana'a Baths", address:"صنعاء القديمة", src:SRC.connolly,
      desc:"حمّامات تقليدية في أزقة صنعاء القديمة منها حمّام السلطان وحمّام القزالي وحمّام الشكر." },
    { id:"mutawakkil-bath", gov:"amanat-al-asimah", category:"historic", ar:"حمّام المتوكل", en:"Al-Mutawakkil Bath", address:"باب السباح، صنعاء", src:SRC.connolly,
      desc:"حمّام تاريخي عند باب السباح في صنعاء." },
    { id:"sanaa-military-museum", gov:"amanat-al-asimah", category:"museum", ar:"المتحف الحربي — صنعاء", en:"Military Museum, Sana'a", address:"صنعاء", src:SRC.connolly,
      desc:"متحف حربي في صنعاء." },
    { id:"janbiya-market", gov:"amanat-al-asimah", category:"market", ar:"سوق الجنبية", en:"Janbiya Market", address:"صنعاء القديمة", src:SRC.orange,
      desc:"سوق صنعاء المشهور ببيع الجنابي." },
    { id:"aden-lighthouse", gov:"aden", category:"historic", ar:"منارة عدن", en:"Aden Lighthouse", address:"عدن", src:SRC.connolly,
      desc:"منارة ومعلم تاريخي في عدن." },
    { id:"jund-mosque-taiz", gov:"taiz", category:"historic", ar:"جامع الجند", en:"Al-Jund Mosque", address:"شرق مدينة تعز", src:SRC.connolly,
      desc:"من أقدم المساجد التاريخية، شرق مدينة تعز." },
    { id:"taiz-national-museum", gov:"taiz", category:"museum", ar:"المتحف الوطني — تعز", en:"Taiz National Museum", address:"تعز", src:SRC.connolly,
      desc:"متحف في قصر الإمام أحمد حميد الدين سابقاً بتعز." },
    { id:"ibn-alwan-mosque", gov:"taiz", category:"historic", ar:"مسجد ومقام الشيخ أحمد بن علوان", en:"Sheikh Ahmed bin Alwan Mosque", address:"تعز", src:SRC.connolly,
      desc:"مسجد ومقام الشيخ أحمد بن علوان في تعز." },
    { id:"taiz-great-gate", gov:"taiz", category:"historic", ar:"البوابة الكبرى وسور تعز", en:"Taiz Great Gate", address:"سور تعز التاريخي", src:SRC.connolly,
      desc:"البوابة الكبرى وسور مدينة تعز التاريخي." },
    { id:"sheikh-zayed-park-taiz", gov:"taiz", category:"garden", ar:"حديقة الشيخ زايد", en:"Sheikh Zayed Park", address:"تعز", src:SRC.connolly,
      desc:"حديقة عامة في تعز بجوار البوابة الكبرى والسور." },
    { id:"wadi-dhabab-taiz", gov:"taiz", category:"valley", ar:"وادي الذباب", en:"Wadi Al-Dhabab", address:"قرب تعز", src:SRC.connolly,
      desc:"وادٍ قرب مدينة تعز." },
    { id:"hajjarah-mahwit", gov:"al-mahwit", category:"historic", ar:"مدينة الحجرة", en:"Al-Hajjarah", address:"جبال حراز، المحويت", src:SRC.orange,
      desc:"بلدة حصينة فوق الجبل." },
    { id:"tawila-mahwit", gov:"al-mahwit", category:"historic", ar:"مدينة الطويلة", en:"Tawila", address:"جبال حراز، المحويت", src:SRC.connolly,
      desc:"بلدة جبلية في منطقة حراز ضمن مسار صنعاء–الحديدة." },
    { id:"hababa-amran", gov:"amran", category:"historic", ar:"مدينة حبابة", en:"Hababa", address:"عمران", src:SRC.connolly,
      desc:"بلدة جبلية تاريخية مجاورة لثلا." },
    { id:"huwaimi-springs", gov:"lahij", category:"nature", ar:"ينابيع الحويمي الحارة", en:"Al-Huwaimi Hot Springs", address:"لحج", src:SRC.connolly,
      desc:"ينابيع حارة في محافظة لحج." },
    { id:"beit-alfaqih-market", gov:"hodeidah", category:"market", ar:"سوق بيت الفقيه الأسبوعي", en:"Beit Al-Faqih Market", address:"بيت الفقيه، الحديدة", src:SRC.connolly,
      desc:"سوق أسبوعي مشهور في بيت الفقيه." },
    { id:"hajarayn", gov:"hadramawt", category:"historic", ar:"مدينة الحجرين", en:"Al-Hajarayn", address:"حضرموت", src:SRC.connolly,
      desc:"بلدة تاريخية في حضرموت." },
    { id:"jabal-sumarah", gov:"ibb", category:"mountain", ar:"جبل سمارة", en:"Jabal Sumarah", address:"إب", src:SRC.plizio,
      desc:"جبل ومعلم طبيعي في محافظة إب." },
    { id:"ibb-green-terraces", gov:"ibb", category:"nature", ar:"مدرجات إب الخضراء", en:"Green Terraces of Ibb", address:"إب", src:SRC.plizio,
      desc:"مدرجات زراعية خضراء تشتهر بها إب." },
    { id:"bani-matar-coffee", gov:"sanaa", category:"nature", ar:"مزارع البن في بني مطر", en:"Bani Matar Coffee Farms", address:"بني مطر، صنعاء", src:SRC.plizio,
      desc:"مزارع بن في منطقة بني مطر." },
    { id:"jabal-yafa", gov:"lahij", category:"mountain", ar:"جبل يافع", en:"Jabal Yafa'", address:"يافع، لحج", src:SRC.plizio,
      desc:"جبال يافع في محافظة لحج." }
  ];
  venues.forEach((v) => {
    if (D.destById(v.id)) return;
    const q = `${v.ar}، ${v.address}`;
    D.destinations.push({
      id:v.id, gov:v.gov, category:v.category, ar:v.ar, en:v.en,
      gq:q, lat:v.lat ?? null, lng:v.lng ?? null,
      rating:0, reviews:0, image:"", gallery:[],
      descAr:v.desc, descEn:`${v.en} — ${v.address}.`,
      longAr:`${v.desc} العنوان: ${v.address}.${v.note ? " " + v.note : ""} يرجى التحقق من أوقات العمل والرسوم وحالة المكان قبل الزيارة.`,
      hours:"يرجى التحقق من ساعات العمل الحالية", fee:"تحقق قبل الزيارة", bestTime:"تحقق قبل الزيارة",
      access:"افتح الموقع على خرائط Google", address:v.address,
      imageSearchUrl:`https://www.google.com/search?tbm=isch&q=${enc(q)}`,
      youtubeUrl:`https://www.youtube.com/results?search_query=${enc(q)}`,
      infoSourceUrl:v.src || ""
    });
  });

})();
