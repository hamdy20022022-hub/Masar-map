/* MASAR — curated destination media and verified restaurant listings.
   Direct photo URLs below are published by the Permanent Mission of Yemen to the UN.
   YouTube entries are actual watch URLs; when no matching clip was confirmed, no video is assigned.
*/
(function () {
  const D = window.MASAR_DATA;
  if (!D) return;
  const enc = (s) => encodeURIComponent(s);
  const media = {
    // Permanent Mission of Yemen to the UN — Photos from Yemen
    "dar-al-hajar": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/dar_alhajar.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "old-sanaa": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_6.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "socotra-island": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_3.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "shibam": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_7.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "bab-al-yemen": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/download_4.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "detwah": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_2.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "dixam": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/socotra1.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "mukalla-corniche": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_10.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "jabal-sabir": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_14.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "ibb-terraces": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_15.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    "aden": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_12.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
    // Wikimedia Commons — file pages provide the original contributor and license details.
    "ibb-old-city": { image: "https://www.un.int/yemen/sites/www.un.int/files/Yemen/images_15.jpg", source: "https://www.un.int/yemen/media/photos-yemen" },
  };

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
  // Only entries explicitly listed in the curated online media map below are restored.
  D.destinations.forEach((d) => {
    d.image = "";
    d.gallery = [];
    delete d.imageSourceUrl;
  });

  D.destinations.forEach((d) => {
    const gov = D.govBySlug(d.gov);
    const query = `${d.ar} ${gov ? gov.ar : "اليمن"}`;
    const found = media[d.id];
    if (found) {
      d.image = found.image;
      d.gallery = [found.image];
      d.imageSourceUrl = found.source;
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
