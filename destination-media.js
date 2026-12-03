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

  // ── Fallback for images that fail to load: 1) retry via wsrv.nl image proxy, 2) neutral placeholder ──
  const PLACEHOLDER = "data:image/svg+xml;utf8," + enc('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#e3ebe6"/><text x="400" y="262" text-anchor="middle" font-family="Tahoma,Arial,sans-serif" font-size="30" fill="#5b766d">الصورة غير متاحة حاليًا</text></svg>');
  document.addEventListener("error", function (e) {
    const img = e.target;
    if (!img || img.tagName !== "IMG") return;
    const src = img.getAttribute("src") || "";
    if (!/^https?:/i.test(src)) return;              // local files (logos, bundled images) are never touched
    const step = +(img.dataset.mfb || 0);
    if (step === 0 && src.indexOf("https://commons.wikimedia.org/wiki/Special:FilePath/") === 0) {
      img.dataset.mfb = "1";
      img.src = "https://wsrv.nl/?w=1280&output=jpg&url=" + enc(src.replace(/\?.*$/, ""));
      return;
    }
    if (step < 2) { img.dataset.mfb = "2"; img.src = PLACEHOLDER; }
  }, true);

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
  const fileUrl = (f) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + enc(f.replace(/ /g, "_")) + "?width=" + WIDTH;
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
    { id:"rest-shabwa-socotra", gov:"socotra", ar:"سلسلة مطاعم شبوة", en:"Shabwa Restaurant Chain", address:"الفرع الجديد: شارع المجمع القضائي، تحت فندق بحر العرب؛ الفرع القديم: شارع شبوة، حديبو، سقطرى", phone:"+967 777 734 552", lat:12.65, lng:54.03 }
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
})();
