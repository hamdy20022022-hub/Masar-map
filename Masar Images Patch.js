/* Masar Verified Destination Images Patch (629 destinations, 2+ images each) */
(function () {
  const D = window.MASAR_DATA;
  if (!D || !Array.isArray(D.destinations)) return;

  const norm = (s) =>
    String(s || "")
      .trim()
      .replace(/\s+/g, " ")
      .replace(/[أإآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه");

  const govSlugToAr = Object.create(null);
  if (Array.isArray(D.governorates)) {
    D.governorates.forEach((g) => {
      if (g && g.slug && g.ar) {
        govSlugToAr[g.slug] = String(g.ar).trim().replace(/\s+/g, " ");
      }
    });
  }

  const RAW_BY_NAME_GOV = {
  "صنعاء القديمة||أمانة العاصمة": [
    "https://upload.wikimedia.org/wikipedia/commons/6/63/%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/8/8d/%D8%B5%D9%86%D8%B9%D8%A7%D8%A1_%D8%A7%D9%84%D9%82%D8%AF%D9%8A%D9%85%D8%A9.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/San%27a03_flickr.jpg"
  ],
  "سوق الملح||أمانة العاصمة": [
    "https://meemmagazine.net/sites/default/files/2020-08/%D8%B3%D9%88%D9%82%20%D8%A7%D9%84%D9%85%D9%84%D8%AD%20%D8%A3%D9%82%D8%AF%D9%85%20%D8%A3%D8%B3%D9%88%D8%A7%D9%82%20%D8%B5%D9%86%D8%B9%D8%A7%D8%A1%20s.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/d0/Souk_Al_Milh%2C_Sana%2C_Yemen_%284325073196%29.jpg"
  ],
  "شلال بني مطر||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/1/10/Bani_Matar_Waterfall_06.JPG",
    "https://yemenfreedom.net/uploads/news/16650453537015262.jpeg"
  ],
  "دار الحجر||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/1/1c/Dar_al_hajar.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0a/Dar_al_hajar_edit.jpg"
  ],
  "مدينة شبام||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/%D8%B4%D8%A8%D8%A7%D9%85_%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA.jpg",
    "https://media.gettyimages.com/id/880575596/photo/city-of-shibam-at-night.jpg?s=612x612&w=gi&k=20&c=fejy2ZkeO_r9Oa4fithnwbHf9qqHc1cPnDEBaNP8QHU="
  ],
  "وادي دوعن||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/a/a9/Wadi_Dawan.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748388077499-1024x683.jpg"
  ],
  "كورنيش المكلا||حضرموت": [
    "https://www.hadhramaut.info/App_Images/Large/1-(3).GIF",
    "https://c8.alamy.com/comp/3DYXE1X/tourists-walking-on-the-corniche-at-mukalla-in-yemen-3DYXE1X.jpg"
  ],
  "بحيرة ديطوح||سقطرى": [
    "https://socotra360.com/wp-content/uploads/2026/11/Detwah-Lagoon-sunrise-Socotra-photo-by-Andrew-Svk-Unsplash-1.jpg",
    "https://socotraonline.com/wp-content/uploads/2021/09/logo-Pic-01-13-1024x682.jpg"
  ],
  "هضبة ديكسم||سقطرى": [
    "https://upload.wikimedia.org/wikipedia/commons/7/74/Dixam_plateau_%286407168437%29.jpg",
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcRdTCOxuLKJg6bYthsiH7KYuFz_n5SurKFcedLcevbt-Foke8N-XW2yd3vZWvUzCcm7NvSYaO4XztRJRa4"
  ],
  "شاطئ جولدمور||عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/c/c4/%D8%AC%D9%88%D9%84%D8%AF_%D9%85%D9%88%D8%B1_-_panoramio_%281%29.jpg",
    "https://photos.almashhadalaraby.com/5a74a41a3b9bd.jpeg?tag=550x0"
  ],
  "صهاريج الطويلة||عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/4/47/Cisterns_of_Tawila.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/8/81/Aden_1930-1940.jpg"
  ],
  "عرش بلقيس||مأرب": [
    "https://marib-gov.com/userimages/2018/01/1515073012blobid0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/47/Baran_Temple.jpg"
  ],
  "جبل صبر||تعز": [
    "https://upload.wikimedia.org/wikipedia/commons/f/fd/Jabal_saber_%2815963903633%29.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/12/26_na_Sabir_%289%29.jpg"
  ],
  "مدينة جبلة||إب": [
    "https://upload.wikimedia.org/wikipedia/commons/b/bc/Jibla02_flickr.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Queen_Arwa_al-Sulayhi_Masjid.jpg"
  ],
  "باب اليمن||أمانة العاصمة": [
    "https://upload.wikimedia.org/wikipedia/commons/2/26/Bab_Al_Yemen_Sanaa_Yemen.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/2e/Bab_al_Yemen.jpg"
  ],
  "الجامع الكبير بصنعاء||أمانة العاصمة": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e7/Old_City%2C_Sana%27a%2C_Yemen_%2815335600470%29.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/a/a7/Big.jame3.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Mosque%2C_Old_Sana%C3%A1%2C_Yemen.jpg/960px-Mosque%2C_Old_Sana%C3%A1%2C_Yemen.jpg"
  ],
  "المتحف الوطني — صنعاء||أمانة العاصمة": [
    "https://upload.wikimedia.org/wikipedia/commons/4/44/National_Museum_of_Yemen.jpg",
    "https://www.middleeasteye.net/sites/default/files/styles/max_2600x2600/public/1-yemen-muse.jpg.jpg?itok=NEZrqRc-"
  ],
  "جبل نقم||أمانة العاصمة": [
    "https://upload.wikimedia.org/wikipedia/commons/3/32/%D8%AC%D8%A8%D9%84_%D9%86%D9%82%D9%85_-_panoramio.jpg",
    "https://cdn.britannica.com/17/9517-004-186A0572.jpg"
  ],
  "حديقة السبعين||أمانة العاصمة": [
    "https://www.ultrasawt.com/sites/default/files/styles/news_large/public/45119532.jpg.webp?itok=LOLPgxtP",
    "http://www.xinhuanet.com/english/2020-04/07/138955184_15862654750411n.jpg"
  ],
  "فندق تاج طلحة||أمانة العاصمة": [
    "http://daleelcom.net/imgs/guides/ZmPFvarwjpg1.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-fdd3010d57fdd80f549a8f1c526cfea118bd93118100328ca7394fe030b11e9c.webp"
  ],
  "فندق موفنبيك صنعاء||أمانة العاصمة": [
    "https://ak-d.tripcdn.com/images/0221g120008jm80jy038A_R_960_660_R5_D.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-b288a525d469500f59ee13c878f0a5f61518a41a97c45446aa85f0ef4f86aee8.webp"
  ],
  "وادي ظهر||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Wadi_Dahr_-_panoramio.jpg",
    "https://www.traveladventures.org/countries/yemen/images/wadi-dhahr01.jpg"
  ],
  "جبل النبي شعيب||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/1/17/Haraz_200612_Yemen-117_%28353667919%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://yemenpedia.com/uploads/articles/img_69e3adbda2757.jpg"
  ],
  "جبال حراز (مناخة)||صنعاء": [
    "https://yemenfuture.net/upimgs/images/YF2024-04-21-539.jpg",
    "https://www.thecandytrail.com/wp-content/uploads/2020/02/haraz-mountain-villages-yemen.jpg"
  ],
  "جبل شمسان||عدن": [
    "https://alamree.net/aden_p115/1960s-aden-7.jpg",
    "https://pembrokeshire-pictures.co.uk/raf/pics/jebel_shamsan.jpg"
  ],
  "قلعة صيرة||عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6a/Sirah_Island.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://iwh.icesco.org/wp-content/uploads/2024/11/Sira-Fortress-1-1024x576.jpg"
  ],
  "مسجد العيدروس||عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/6/60/Aidarous_Mosque.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/4/42/Mosqu%C3%A9e%2C_Maghreb_%285532229002%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "متحف عدن الوطني||عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f8/National_Museum_Aden.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/National_museum_of_Yemen_aden.jpg/1280px-National_museum_of_Yemen_aden.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "سوق كريتر||عدن": [
    "https://www.alayyam.info/uploads/content/0902/3NZ33EO0-WV2IJ7/Baldih.jpg",
    "https://i.ebayimg.com/images/g/pogAAOSw4qhjX7zY/s-l400.jpg"
  ],
  "فندق موفنبيك عدن||عدن": [
    "https://ainaden.com/public/storage/images-post/lW8W6qkD7kTkMSufFPF4z4CQxJyBWn4GcnXbkt3i.jpg",
    "https://www.alndaa.net/uploads/topics/2024/02/alnedaa-2024-02-08_18-05-52_365798.jpg"
  ],
  "قلعة القاهرة||تعز": [
    "https://www.alayyam.info/uploads/content/2408/9WW16LXA-C5HOJA-EEDE/%D9%82%D9%84%D8%B9%D8%A922.webp",
    "https://upload.wikimedia.org/wikipedia/commons/f/fe/Taiz_%2815095300476%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مسجد ومدرسة الأشرفية||تعز": [
    "https://www.alaraby.co.uk/sites/default/files/2024-07/146.jpg",
    "https://www.islamicarchitecturalheritage.com/wp-content/uploads/2020/07/al-ashrafiyya-mosque-and-madrasa.jpg"
  ],
  "ميناء المخا التاريخي||تعز": [
    "https://suhail.net/userimages/2025/12/1765307782blobid0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/97/Mocha_Red_Sea_-_panoramio.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ المخا||تعز": [
    "https://yemenfuture.net/upimgs/images/YF2024-01-19-1503.jpg",
    "https://dailycoffeenews.com/wp-content/uploads/2026/08/Mokha02.jpg"
  ],
  "مدينة زبيد التاريخية||الحديدة": [
    "https://whc.unesco.org/uploads/thumbs/site_0611_0024-500-500-20150720152509.webp",
    "https://upload.wikimedia.org/wikipedia/commons/b/be/From_the_Imam%27s_guesthouse_%288682268943%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "كورنيش الحديدة||الحديدة": [
    "https://althawrah.ye/wp-content/uploads/2025/11/IMG_20251124_182850_364.jpg",
    "https://mappingmena.org/sites/default/files/styles/vanity_mirror/public/2020-10/the-ancient-corniche-al-hudaydah-castle-picture-of-the-corniche-castle-entrance-in-al-hudaydah.jpg?h=7c2037a3&itok=Zj8tOZfv"
  ],
  "جزيرة كمران||الحديدة": [
    "https://cdn.alweb.com/thumbs/arabcountriesguide/article/fit710x532/%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9-%D9%83%D9%85%D8%B1%D8%A7%D9%86-%D8%A7%D9%84%D9%8A%D9%85%D9%86%D9%8A%D8%A9.jpg",
    "https://yemendiscover.com/wp-content/uploads/2023/10/%D8%A7%D9%84%D8%AC%D8%A7%D9%85%D8%B9-%D8%A7%D9%84%D9%83%D8%A8%D9%8A%D8%B1-%D9%83%D9%85%D8%B1%D8%A7%D9%86-1.png.webp"
  ],
  "قصر سيئون||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://archiqoo.com/images/gallery/seiyun_palace.jpg"
  ],
  "مدينة تريم||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6d/Minaret_Al_Muhdhar_Mosque_Tarim_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/1/12/13_Tarim_%2810%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "قلعة الغويزي||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/4/4a/Al-Gwayzi_Fort.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/4/44/1%D8%AD%D8%B5%D9%86_%D8%A7%D9%84%D8%BA%D9%88%D9%8A%D8%B2%D9%8A.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "قصر السلطان القعيطي (متحف المكلا)||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/9/9d/Sultan_al-Quaiti_Palace.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.independentarabia.com/sites/default/files/thumbnails/image/2022/04/05/519501-519772214.JPG"
  ],
  "مدينة إب القديمة||إب": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc0ef2_%D8%A5%D8%A8%20%D8%A7%D9%84%D9%82%D8%AF%D9%8A%D9%852%D8%A9.jpg",
    "https://images.squarespace-cdn.com/content/v1/6374f134db927256bf1a29a8/1676478931955-66N59MKHUE2XX7KSBFVB/Ibb%2BYemen.png/"
  ],
  "جبل بعدان||إب": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f0/Al_Mashannah.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Al-Mashnah_Waterfal_-_Ibb.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "ظفار — عاصمة حمير||إب": [
    "https://upload.wikimedia.org/wikipedia/ar/8/83/Yarim.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://journals.openedition.org/cy/docannexe/image/1446/img-8-small580.jpg"
  ],
  "ينابيع حمام علي الحارة||ذمار": [
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Hammam_Ali_-_%D8%AD%D9%85%D8%A7%D9%85_%D8%B9%D9%84%D9%8A_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original",
    "https://arab-j.net/uploads/images/202312/image_870x_658e76916d279.webp"
  ],
  "متحف ذمار||ذمار": [
    "https://mappingmena.org/sites/default/files/styles/vanity_mirror/public/2021-06/05-24-15-7671928_0.jpg?itok=3BXfE4Kd",
    "https://goam.gov.ye/assets/mustor/16/0-dhamar_museum.jpg"
  ],
  "جبال ريمة||ريمة": [
    "https://www.alsahil.net/uploads/news/01-30-21-4695338.jpg",
    "https://www.almokha.com/cdn/shop/products/Raymah-Governorate-terraces_1500x.jpg?v=1652892589"
  ],
  "شبام كوكبان||المحويت": [
    "https://upload.wikimedia.org/wikipedia/commons/b/b8/Kawkaban_View%2C_Yemen_%2811449578805%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/c/c0/Kawkaban.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبال كحلان عفار||حجة": [
    "https://althawrah.ye/wp-content/uploads/2021/05/%D8%AD%D8%B5%D9%86.jpg",
    "https://saba.ye/storage/larage/0b6abbe1fe878800af198c18efb6e498.jpg"
  ],
  "شاطئ ميدي||حجة": [
    "http://www.xinhuanet.com/english/2020-04/01/138938739_15857487171791n.jpg",
    "https://www.alaraby.com/sites/default/files/styles/d08_standard/public/2023-03/midi%20yemen.jpg?h=08e31194&itok=nRRv4asF"
  ],
  "مدينة صعدة القديمة||صعدة": [
    "https://archiqoo.com/images/gallery/historic_city_of_saada.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Sa%27dah_02.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "سوق الطلح||صعدة": [
    "https://saadahpress.net/photo/08-11-22-859179149.jpg",
    "https://image.over-blog.com/Ntlv2daPU8MzLiqmHBcPxD2rJU8=/filters:no_upscale()/image%2F0551695%2F20231209%2Fob_3673ba_6-souk-al-thal-epicerie-yemen-d.jpg"
  ],
  "جامع الهادي||صعدة": [
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Mosque_in_Sa%27dah.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yamanyoon.com/wp-content/uploads/2017/06/%D8%A7%D9%84%D9%87%D8%A7%D8%AF%D9%8A.jpg"
  ],
  "مدينة ثلا||عمران": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Thula_Village%2C_Yemen_%2812740003103%29.jpg/1280px-Thula_Village%2C_Yemen_%2812740003103%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://upload.wikimedia.org/wikipedia/commons/5/5e/Thula_city.JPG?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة عمران القديمة||عمران": [
    "https://upload.wikimedia.org/wikipedia/commons/9/97/Amran_02.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/4/45/Amran.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة براقش الأثرية||الجوف": [
    "https://upload.wikimedia.org/wikipedia/commons/d/de/Barakisk_flickr01.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://whitelevy.fas.harvard.edu/sites/g/files/omnuum3196/files/styles/hwp_1_1__720x720_scale/public/whitelevy/files/view_of_the_temples.jpg?itok=kt7R0hZz"
  ],
  "مدينة معين (قرناو)||الجوف": [
    "https://upload.wikimedia.org/wikipedia/commons/9/93/%D9%82%D8%B1%D9%86%D8%A7%D9%88.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.alsahil.net/uploads/news/01-28-21-9318240.jpg"
  ],
  "سد مأرب||مأرب": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Jemen1988-022_hg.jpg/1280px-Jemen1988-022_hg.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://holmakhdar.org/wp-content/uploads/2020/02/%D8%A8%D9%82%D8%A7%D9%8A%D8%A7-%D8%B3%D9%88%D8%B1-%D8%B3%D8%AF-%D9%85%D8%A3%D8%B1%D8%A8-%D8%A7%D9%84%D9%82%D8%AF%D9%8A%D9%85.jpg"
  ],
  "معبد أوام (محرم بلقيس)||مأرب": [
    "https://yementourism.net/files/topics/6c23f641-0649-487c-b9ae-c4e12e49e602.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/f/ff/Awwam_Temple.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة مأرب القديمة||مأرب": [
    "https://yemenfuture.net/upimgs/images/YF2021-12-17-6284.jpg",
    "https://marib-gov.com/userimages/2018/01/1515073012blobid0.jpg"
  ],
  "رملة السبعتين||مأرب": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6a/Yemeni_Desert.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://yemenfuture.net/upimgs/images/YF2024-06-15-5019.jpg"
  ],
  "شبوة القديمة||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/71/Y%C3%A9men-104.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/8/83/%D8%B4%D8%A8%D9%88%D8%A9_%D8%A7%D9%84%D9%82%D8%AF%D9%8A%D9%85%D8%A9.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ بير علي||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/8/87/Bir_Ali-Shabwah.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://almahriah.net/imgs//ups/news/Almahriah2022-01-25-08-14-16-790984.jpg/w=1200,format=webp,quality=80,fit=cover"
  ],
  "ميناء قنا القديم||شبوة": [
    "https://nabataea.net/media/01explore/Photos/cane2.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh2jF04wjsu3gY-wlYJFeDOjUTq5pKy82tvAwuWJAQOi4vTIFIr48-q7EYX8pnasTOCYnwfijICus6ClqtRQ97ul6wsJz4dWCF6YoasNE0AilaCcwb-TNDXUzK0KM_byvMQafuPYd0xDdE/s1600/FB_IMG_1589140307575.jpg"
  ],
  "شاطئ بلحاف||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/0/08/BirAli_Crater.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://medomed.org/wp-content/uploads/2017/06/durum-Yemen-e1508925742502.jpg"
  ],
  "شاطئ شقرة||أبين": [
    "https://www.alayyam.info/uploads/content/1807/7GZ4QRHF-XU113P/%D8%B4%D8%A7%D8%B7%D8%A6-%D8%B4%D9%82%D8%B1%D8%A91.jpg",
    "https://global.unitednations.entermediadb.net/assets/mediadb/services/module/asset/downloads/preset/Libraries/Production%20Library/11-09-2024_Boats_Yemennn.jpg/image1170x530cropped.jpg"
  ],
  "دلتا أبين||أبين": [
    "https://reefyemen.net/wp-content/uploads/2026/02/2026-02-15-19-29-48_1613103.jpg",
    "https://yemenpedia.com/uploads/articles/img_69cbd1705a5f2.jpg"
  ],
  "حدائق الحسيني||لحج": [
    "https://south24.org/news/images/news/moreimages/1763225088.jpg",
    "https://www.26sepnews.net/wp-content/uploads/2024/01/bah-1-e1705166090505.jpg"
  ],
  "قصر السلطان — الحوطة||لحج": [
    "https://www.alayyam.info/uploads/content/1812/7MW7109J-PNT1R9/%D9%85%D9%86%D8%B8%D8%B1-%D8%B9%D8%A7%D9%85-%D9%84%D9%84%D9%82%D8%B5%D8%B1-%D8%AF%D8%A7%D8%B1-%D8%A7%D9%84%D8%AD%D8%AC%D8%B1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/18/Al-Hawtah_Lahj.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبال ردفان||لحج": [
    "http://www.lahjnews.net/photo/17-01-04-1576003189.jpg",
    "https://careyemen.org/wp-content/uploads/2024/04/The-mountainous-roads-of-Lahj-Governorate.jpg"
  ],
  "جبال جحاف||الضالع": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6a/%D8%AC%D8%A8%D8%A7%D9%84_%D8%A7%D9%84%D9%8A%D9%85%D9%86_%D9%82%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D8%B4%D8%B9%D8%A8%D8%AA%D9%8A%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yementourism.net/index.php/files/topics/ca99e534-dfc7-438e-a8c6-e13c3fae67b2.jpg"
  ],
  "ينابيع حمام دمت||الضالع": [
    "https://cdn.al-ain.com/images/2026/6/22/205-203002-damt-hot-springs-yemen-volcanic-health-site_700x400.jpg",
    "https://ydn.news/wp-content/uploads/2023/07/%D8%AD%D8%B1%D8%B6%D8%A9-%D8%AF%D9%85%D8%AA-%D8%A8%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%A7%D9%84%D8%B6%D8%A7%D9%84%D8%B9.png"
  ],
  "المدرسة العامرية — رداع||البيضاء": [
    "https://upload.wikimedia.org/wikipedia/ar/6/61/Amiriya_school.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://archiqoo.com/images/gallery/the_madrasa_amiriya_of_rada.jpg"
  ],
  "شاطئ نشطون||المهرة": [
    "https://storage.albiladpress.com/articles/921235c0-c37c-48dd-8854-51f75a6e0385.webp",
    "https://almahriah.net/imgs//news/main-imgs/2026/05/%D8%B3%D9%88%D8%A7%D8%AD%D9%84-%D9%86%D8%B4%D8%B7%D9%88%D9%86-%D9%81%D9%8A-%D8%A7%D9%84%D9%85%D9%87%D8%B1%D8%A9-%D8%A8%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%85%D8%A7%D9%84-%D9%88%D8%A7%D9%84%D8%A5%D9%87%D9%85%D8%A7%D9%84-%D8%AA%D9%82%D8%B1%D9%8A%D8%B1.jpg/w=1200,format=webp,quality=80,fit=cover"
  ],
  "محمية حوف||المهرة": [
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/Hawf-Mahrah-Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yementourism.net/files/topics/f70c6dde-6be4-4aef-bc24-7ea6d860374c.jpg"
  ],
  "كورنيش الغيضة||المهرة": [
    "https://almahriah.net/imgs//ups/news/Almahriah2022-04-14-12-20-42-565446.jpg/w=1200,format=webp,quality=80,fit=cover",
    "https://www.takeyourbackpack.com/CONTENT/countries/Yemen/photos/1180/yemen%20-%20ramzi-alshaikh-NNLt7IFjLlM-unsplash.jpg.webp"
  ],
  "جزيرة سقطرى||سقطرى": [
    "https://upload.wikimedia.org/wikipedia/commons/8/83/Socotra_dragon_tree.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i0.wp.com/www.bonjoursunset.com/wp-content/uploads/2024/11/Socotra-Firhmin-Forest-2.webp?fit=1000%2C1250&ssl=1"
  ],
  "شاطئ أرهر||سقطرى": [
    "https://yementourism.net/files/%D8%B4%D8%A7%D8%B7%D9%89%20%D9%82%D9%84%D9%86%D8%B3%D9%8A%D8%A9.jpg",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcT2JJRiZWuJLR8KnkaZquP_Lx2PaK2mv6IIqQS1fuQCn146fm0V02iUm90J9t0cXdezyQIWLDIipDuQ1TE"
  ],
  "كهف هوق||سقطرى": [
    "https://holmakhdar.org/wp-content/uploads/2019/07/%D8%AF%D8%A7%D8%AE%D9%84-%D9%83%D9%87%D9%81-%D8%AD%D9%88%D9%82-%D9%81%D9%8A-%D8%B3%D9%82%D8%B7%D8%B1%D9%89-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-Social-Media.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/e/ed/Hoq_Cave%2C_Socotra_Island_%2850934614243%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "محمية حومهل||سقطرى": [
    "https://www.alsahil.net/uploads/news/07-06-22-4140364.jpg",
    "https://2socotra.com/wp-content/uploads/2025/06/homhil-plateau-park-swim-socotra.webp"
  ],
  "مطاعم الشيباني||أمانة العاصمة": [
    "https://www.gpsmycity.com/img/gd_attr/45966.jpg",
    "https://alshaibanigolden.com/storage/uploads/media_67ba658fd1dde.webp"
  ],
  "مطعم الكندي للكباب||أمانة العاصمة": [
    "https://www.khbr.me/system/uploads/news/68750d1292107.jpg",
    "https://www.2dec.net/uploads/news/68752140db1f4.jpg"
  ],
  "المطعم الملكي||أمانة العاصمة": [
    "https://royal-restaurant.net/uploads/about_6a3fc5f756aa3.webp",
    "https://i.ytimg.com/vi/jOl7sbPUL1I/maxresdefault.jpg"
  ],
  "مطعم الخطيب||أمانة العاصمة": [
    "https://d2kihw5e8drjh5.cloudfront.net/eyJidWNrZXQiOiJ1dGEtaW1hZ2VzIiwia2V5IjoicGxhY2VfaW1nL240M3RpS0wyUmZtRUtSbXBpT2NIaFEiLCJlZGl0cyI6eyJyZXNpemUiOnsid2lkdGgiOjY0MCwiaGVpZ2h0Ijo2NDAsImZpdCI6Imluc2lkZSJ9LCJyb3RhdGUiOm51bGwsInRvRm9ybWF0IjogIndlYnAifX0=",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJIfclnX_bAxYRDO-b0EpXkmw/0.jpg"
  ],
  "مطاعم المراسيم||عدن": [
    "https://altnmiapress.info/photos/012023/63d57f3de51b1.jpeg",
    "https://i.ytimg.com/vi/XAv9PH0LZLA/maxresdefault.jpg"
  ],
  "مطاعم شواطئ عدن السياحية||عدن": [
    "https://daleelcom.net/imgs/guides/ea9de893-fa38-44fa-8fbb-8a560475fded.png",
    "https://play-lh.googleusercontent.com/sIzfw6HhmRudd3jV4mH3oUveC4iiNenU0nO2Ra7SJMTzb1S2j-WjoiutbXUaS60qCntwcd99YbSUmeW-0btdTPk"
  ],
  "مطعم كوثر للمأكولات البحرية||عدن": [
    "https://i.ytimg.com/vi/8v8GL23pibk/maxresdefault.jpg",
    "https://shabwahalyoum.com/photos/102025/69021474b4c4c.jpeg"
  ],
  "مطاعم بلدي والأسماك||عدن": [
    "https://khoroga.com/ar/places/%D9%85%D8%B7%D8%A7%D8%B9%D9%85/%D8%A8%D9%84%D8%AF%D9%8A-%D8%B9%D8%AF%D9%86/uploads/small1464280488.jpg",
    "https://sndiansite.com/media/229656/62451/2db76fc4-b7a2-48ff-8e6c-446f9171d978/%D8%AD%D8%A7%D8%B4%D9%8A%20%D9%85%D9%86%D9%8A%D9%88.png?version=2026-11-29T10%3A10%3A36.548Z"
  ],
  "مطاعم دريم سيتي||تعز": [
    "https://sookmarket.app/attachments/ad/193/2023/6/F3B2C815-0E81-4F95-A157-0095B893A228/L8731D0F9EC69FFE47025BFDD5D91D8023EF60B8A.webp",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJKTHeVyVnHBYREzb6CdUVrCI/0.jpg"
  ],
  "مطعم الشميري||تعز": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJ1dGp3NtuHBYRtbzVjMCEY9Q/0.jpg",
    "https://play-lh.googleusercontent.com/TW3uheQE4R_sCg06CAhWfXlBh-8w1ARp1jNXZMOBHGCoMyNmxSdZFoAnA5T1nrpprQlY68J_jzsRcHlos2P-1A=w526-h296-rw"
  ],
  "مطعم مدينتي||تعز": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJKXdqCwBpHBYRiKFoRXRPUgk/0.jpg",
    "https://www.almontasaf.net/uploads/news/6a18125bc8cd4.webp"
  ],
  "مطاعم ومطابخ الكورنيش||حضرموت": [
    "https://app-admin.kram-tawseel.shop/storage/app/public/restaurant/cover/2026-10-18-6ad49fc26ac55.webp",
    "https://i.ytimg.com/vi/65aQ_nHFing/oardefault.jpg?sqp=-oaymwEYCJUDENAFSFqQAgHyq4qpAwcIARUAAIhC&rs=AOn4CLDLy6LTfUOqCybI-DUkVRxvIhWYHg"
  ],
  "مطعم العمودي||حضرموت": [
    "https://app-admin.kram-tawseel.shop/storage/app/public/restaurant/cover/2026-10-18-6ad4d3515a76b.webp",
    "https://app-admin.kram-tawseel.shop/storage/app/public/restaurant/cover/2026-10-18-6ad4ae3a97f25.webp"
  ],
  "مطاعم المذاق اليمني||مأرب": [
    "https://i.ytimg.com/vi/sr8v0peZkpk/maxresdefault.jpg",
    "https://i.ytimg.com/vi/VvAvdPsbgD0/maxresdefault.jpg"
  ],
  "مطاعم الشيباني سبأ||مأرب": [
    "https://altnmiapress.info/photos/092025/68cb42e972f4d.jpeg",
    "https://i.ytimg.com/vi/jXTSxC3muQM/maxresdefault.jpg"
  ],
  "سلسلة مطاعم شبوة||سقطرى": [
    "https://hayrout.com/wp-content/uploads/2021/03/7220098a-7791-461b-b6c0-84196d2dc09a-2.jpg",
    "https://www.adngad.net/uploadfiles/insideimgs/1612382750.jpg"
  ],
  "مطعم الحصن||ذمار": [
    "https://www.fortrestye.com/uploads/main_sections_menu/1.png",
    "https://fortrestye.com/uploads/logo2.svg"
  ],
  "حديقة الثورة||أمانة العاصمة": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcT5ELmOC_oD49aqrmd5Nx7pr9keiNJWRM0ciRs8k_p4g6_pQyqdOo3suENgGb0oOBxq0Yx76aTXakzJjqk",
    "https://alislah-ye.net/userimages/2017/12/1513519164blobid0.jpg"
  ],
  "حديقة الحيوان بصنعاء||أمانة العاصمة": [
    "http://arabic.news.cn/2021-07/31/1310096191_16276274046451n.jpg",
    "https://static.srpcdigital.com/styles/1037xauto/public/2020/02/07/wire-24430964-1581065771-380_634x435_1.jpg.webp"
  ],
  "حديقة الوحدة||أمانة العاصمة": [
    "https://www.almotamar.net/photo/25-03-29-2109796236.jpg",
    "https://i.ytimg.com/vi/QzzeJVtPE_g/mqdefault.jpg"
  ],
  "حديقة برلين||أمانة العاصمة": [
    "https://althawrah.ye/wp-content/uploads/2024/07/%D8%A3%D8%AD%D8%B3%D9%86-%D9%81%D8%B1%D9%8A%D9%82-%D9%8A%D9%81%D8%AA%D8%AA%D8%AD-%D9%85%D8%B3%D8%A7%D8%AD%D8%A9-%D8%AC%D8%AF%D9%8A%D8%AF%D8%A9-%D9%84%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D8%A9-%D8%A7%D9%84%D9%85%D8%B3%D8%AA%D8%AF%D8%A7%D9%85%D8%A9-%D9%85%D9%86-%D8%A3%D8%AC%D9%84-%D8%A7%D9%84%D8%B5%D8%AD%D8%A9-%D9%88%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9.jpg",
    "https://i.ytimg.com/vi/fNmMMzqlpkY/maxresdefault.jpg"
  ],
  "حديقة 26 سبتمبر||أمانة العاصمة": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcR5eZVxkdE81JvfyPRsS4cOLy42R8lRqCD7u4odv-DtaSNVFfDtzlPRqM2AYvZ3P-drsX7vHZCYEQAeW1o",
    "https://upload.wikimedia.org/wikipedia/commons/5/5d/Yem6.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة صنعاء الترفيهية (سيتي بارك)||أمانة العاصمة": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJBY3FIZ3ZAxYRD3gpabVMozg/2.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJozMO_A7bAxYRT5kVytoLxJc/0.jpg"
  ],
  "فن سيتي صنعاء||أمانة العاصمة": [
    "https://alasimahonline.com/upimages/news/Alasimahonline2022-05-05-05-10-47-851610.jpg",
    "https://i.ytimg.com/vi/fe6XIDY3fWI/oar2.jpg"
  ],
  "المدينة المائية الترفيهية — شملان||أمانة العاصمة": [
    "https://i.ytimg.com/vi/eJDnbX5HKDA/mqdefault.jpg",
    "https://i.ytimg.com/vi/pA1VWttzFrc/mqdefault.jpg"
  ],
  "مدينة الملاهي صيرة (فن سيتي)||عدن": [
    "http://photos.wikimapia.org/p/00/01/02/13/89_big.jpg",
    "https://i.ytimg.com/vi/L5kS_GreuOg/mqdefault.jpg"
  ],
  "حديقة الكمسري للألعاب||عدن": [
    "https://alittihadnet.net/user_images/news/11-07-18-602298248.jpg",
    "https://i.ytimg.com/vi/mcFfCEY6OoM/maxresdefault.jpg"
  ],
  "منتجع خليج الفيل||عدن": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcROVXGa7yKQ4HUchg6X_z4UF-HwTll6xOioR_wX0kNp2_5BjwkCvqak6oix6nsuetMw5XsSUVOhnR187kA",
    "https://upload.wikimedia.org/wikipedia/commons/a/a6/Y%C3%A9men-209.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حديقة دريم لاند||تعز": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQidpo0HygFfFmXMWxuVx9_xm_PKSMhssFKufJdZk2NLLBcBp9ojhH4qsXPbDkJBaWrXUwh5xC8CeMHRs8",
    "https://taizdlp.com/uploads/divisions/17675412639066.jpg"
  ],
  "متنزه السكون||تعز": [
    "https://cdn.prod.website-files.com/67e4711942c68e6541630d42/680bd2e53b01369ab4692a71_DSC_0027%20copy.webp",
    "https://i.ytimg.com/vi/jazbA6JLl7s/mqdefault.jpg"
  ],
  "نادي تعز السياحي||تعز": [
    "https://almasdaronline.com/uploads/site_images/%D9%85%D8%B3%D8%A8%D8%AD-%D9%81%D9%8A-%D8%AA%D8%B9%D8%B2.jpg",
    "https://i.ytimg.com/vi/R4DlEECk7bY/maxresdefault.jpg"
  ],
  "حديقة السلام لاند||إب": [
    "https://i.ytimg.com/vi/rdjTlN3pXbQ/maxresdefault.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4ec/a62/6664eca62fb6a980543925.jpg"
  ],
  "حديقة حديدة لاند||الحديدة": [
    "https://althawrah.ye/wp-content/uploads/2022/04/%D8%A7%D9%84%D8%A5%D8%B7%D9%84%D8%A7%D8%B9-%D8%B9%D9%84%D9%89-%D8%AC%D8%A7%D9%87%D8%B2%D9%8A%D8%A9-%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9-%D9%84%D8%A7%D9%86%D8%AF-%D8%A8%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9-%D9%84%D8%A5%D8%B3%D8%AA%D9%82%D8%A8%D8%A7%D9%84-%D8%A7%D9%84%D8%B2%D9%88%D8%A7%D8%B1-%D9%81%D9%8A-%D8%A7%D9%84%D8%B9%D9%8A%D8%AF.jpg",
    "https://althawrah.ye/wp-content/uploads/2022/12/%D9%85%D9%86%D8%AA%D8%AC%D8%B9-%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9-%D9%84%D8%A7%D9%86%D8%AF-%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A-%D8%A7%D9%84%D8%AA%D8%B1%D9%81%D9%8A%D9%87%D9%8A.jpg"
  ],
  "ملاهي بن هلابي||حضرموت": [
    "https://alsrhalshamikh.com/wp-content/uploads/2026/01/495377007_122103250688865010_8279484336436454888_n.jpg",
    "https://i.ytimg.com/vi/dxd_YxW6f3s/maxresdefault.jpg"
  ],
  "حديقة سيئون العامة||حضرموت": [
    "https://sabanew.net/upload/thumbs/177946810831282962.jpeg",
    "https://www.seiyun.net/PublicParkAssets/publicsouqpark.jpg"
  ],
  "حديقة ومنتزه ساحة الشهداء||أبين": [
    "https://www.babnews.net/UploadFiles/2026/Mar/22/17375a71-b5b4-4cce-91bb-7ded6249aefa.jpg",
    "https://cdn.aicaden.net/UploadCache/libfiles/3/0/800x450o/916.webp"
  ],
  "حديقة لحج الكبرى||لحج": [
    "https://crater-sky.com/photos/052026/6a156075836e2.jpeg",
    "https://www.aden-tm.net/UploadFiles/2019/Oct/25/401825a1-fa1c-4fb3-9e62-1d06fa87e280.jpg"
  ],
  "حديقة جرين لاند||شبوة": [
    "https://aathaar.dewanalkhalij.com/storage//avatars/73696.jpg",
    "https://almawqeapost.net/upimages/news/Almawqea2021-03-06-06-14-37-314124.jpeg"
  ],
  "حديقة الواحة||شبوة": [
    "https://aden24.net/wp-content/uploads/2022/06/06007fb4-77ec-4e17-8708-79a15bd57e97.jpg",
    "https://sabanew.net/upload/thumbs/161503925514846446.jpg"
  ],
  "منتزه شبوة الحضارة||شبوة": [
    "https://www.2dec.net/uploads/news/06-17-22-3569056.jpg",
    "https://i.ytimg.com/vi/PJ1UY1tOV8A/maxresdefault.jpg"
  ],
  "فندق سبأ (Sheba Hotel)||أمانة العاصمة": [
    "https://ak-d.tripcdn.com/images/0224f12000872l3c8A40C_R_960_660_R5_D.webp",
    "https://shebahotel.com/assets/images/frontend/blog/thumb_692e1c390208f1764629561.png"
  ],
  "فندق العربية السعيدة (Arabia Felix Hotel)||أمانة العاصمة": [
    "http://arabiafelix.free.fr/images/felixhotel.jpg",
    "https://sanaanews.net/photo/09-01-11-44688538.jpg"
  ],
  "فندق لمار (Lamar Hotel)||أمانة العاصمة": [
    "https://cdn.alweb.com/thumbs/travel/article/fit710x532/%D8%AA%D8%B9%D8%B1%D9%81-%D8%B9%D9%84%D9%89-%D8%A3%D9%81%D8%B6%D9%84-%D9%81%D9%86%D8%A7%D8%AF%D9%82-%D9%81%D9%8A-%D8%A7%D9%84%D9%8A%D9%85%D9%86.jpg",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcRsmJ85YkpFptiCHypTrlhbBhxJUMXDZ5h4-KTIb2XTuBgXT5lNj-U4jLfj7qv_E4Ib8pGdDNvUEmVPCYs"
  ],
  "فندق برج السلام (Burj al Salam)||أمانة العاصمة": [
    "http://daleelcom.net/imgs/guides/t0NLnPwvjpg11.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-d0b56636557d8c10f9328a124da994d1d4c41209273b5ffe9044a699002ae080.webp"
  ],
  "فندق ميركيور صنعاء السعيد (Mercure Sanaa Al Saeed)||أمانة العاصمة": [
    "http://photos.wikimapia.org/p/00/00/68/19/83_big.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-f2564f0012c6c08a7dac4da38aada02e805bb284d5f6e4959310d05d03cd43bb.webp"
  ],
  "فندق ميركيور عدن (Mercure Aden)||عدن": [
    "https://ak-d.tripcdn.com/images/0220f12000abtq30hAB79_R_960_660_R5_D.jpg",
    "https://yemenfuture.net/upimgs/news/YF2023-11-22-11-42-00-479261.jpg"
  ],
  "فندق ولوتس ريزورت (Lotus Hotel & Resort)||عدن": [
    "https://i.ytimg.com/vi/7nuF-VAXmHg/maxresdefault.jpg",
    "https://lahejuniversity.net/wp-content/uploads/2026/12/IMG-20261203-WA0022-1200x480.jpg"
  ],
  "فندق كورال عدن (Coral Hotel Aden)||عدن": [
    "https://www.coral-aden.com/assets/img/logob.jpg",
    "https://hotels.yemenkey.com/wp-content/uploads/2015/04/6997e786-3b97-4d97-8768-2683f52e6705.jpg"
  ],
  "فندق ماريوت عدن (Marriott Aden Hotel)||عدن": [
    "https://zen.wego.com/hotelz/s/107744334/1289019124.jpeg",
    "https://s-light.tiket.photos/t/01E25EBZS3W0FY9GTG6C42E1SE/t_htl-mobile/hotel/2025/05/02/b489949a-b678-4f9b-88f0-ab5a5f4c8bc6-1746175085666-eee18ed729a49802df9dc138b96069bc.jpg"
  ],
  "فندق السعيد تعز (Al Saeed Hotel Taiz)||تعز": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQIYUlUvJufSa9EEMpxV3psnTsrInKwDOXk5HRjT2eksJdUeL8rdxtNTRClMzmqekI4YwrdoOYZrzFHmy4",
    "https://ak-d.tripcdn.com/images/fd/hotelintl/g2/M08/87/0A/CghzgFU9BbGAOirrAAGHYbBJWAQ636_R_960_660_R5_D.webp"
  ],
  "فندق حضرموت (Hadhramout Hotel)||حضرموت": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQ2VV3voSsmg398qy4vOjHp8zsSK1bGr6Dq84VZL433XiNmRUNm4vk1LW-U6VukG81ZlYt_XnVUU5N-jt4",
    "https://yemennic.com/img_gover/hadramot/tour_hadramot.jpg"
  ],
  "فندق رمادا المكلا (Ramada Al-Mukalla)||حضرموت": [
    "https://ik.imgkit.net/3vlqs5axxjf/external/http://images.ntmllc.com/v4/hotel/U30/U30063/U30063_EXT_Z1DCCD.JPG?tr=w-1200%2Cfo-auto",
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Ramada_Al_Mukalla.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق رويال سيئون (Royal Seiyun Hotel)||حضرموت": [
    "https://www.seiyun.net/HotelAssets/royalhoteloutside_wm.jpg",
    "https://q-xx.bstatic.com/xdata/images/hotel/max1024x768/755676994.jpg?k=efb6492bd392196bbce600260004d8cd4d213deeb1de8987b61c2375ea7a85bd&o="
  ],
  "فندق تاج سقطرى (Taj Socotra Hotel)||سقطرى": [
    "https://socotradvisor.com/wp-content/uploads/2022/06/c717b5cb-171f-4962-b187-d293d05eaf21.jpg",
    "https://nbts.it/wp-content/uploads/2020/10/nbts-viaggi-yemen-socotra-hotel-taj-socotra.jpg"
  ],
  "فندق سمر لاند (Summer Land Hotel)||سقطرى": [
    "https://socotra.info/assets/galleries/659/summer2.jpg",
    "https://socotra.info/assets/galleries/659/summer13.jpg"
  ],
  "فندق إب جاردن (Ibb Garden Hotel)||إب": [
    "https://i.ytimg.com/vi/ZIDrsQrfCNU/hqdefault.jpg",
    "https://i.ytimg.com/vi/cZ-Yxc6Sjxc/hq720.jpg?sqp=-oaymwExCK4FEIIDSFryq4qpAyMIARUAAIhCGAHwAQH4Af4JgALQBYoCDAgAEAEYTiBlKD8wDw==&rs=AOn4CLCUPDSKWc5JHfnveKvTCfW8Yl0dIQ"
  ],
  "محمية عتمة||ذمار": [
    "https://althawrah.ye/wp-content/uploads/2022/12/400532000342_8270352905721674642.jpg",
    "https://i.ytimg.com/vi/3a-Z_fIqKPc/mqdefault.jpg"
  ],
  "محمية شرمة||حضرموت": [
    "https://holmakhdar.org/wp-content/uploads/2013/06/%D8%B3%D8%A7%D8%AD%D9%84-%D9%85%D8%AD%D9%85%D9%8A%D8%A9-%D8%B4%D8%B1%D9%85%D8%A9-%D8%AD%D8%AB%D9%85%D9%88%D9%86-%D8%A8%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA-%D8%AD%D9%82%D9%88%D9%82-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-%D8%AD%D9%84%D9%85-%D8%A3%D8%AE%D8%B6%D8%B1-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D8%AD%D8%B3%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%81%D8%B1%D9%8A.jpg",
    "https://yementourism.net/index.php/files/topics/cff5e939-060b-4f19-aec4-56818e49bc98.PNG"
  ],
  "محمية برع||الحديدة": [
    "https://www.researchgate.net/profile/Mansoor-Aljahdhami/publication/277011088/figure/fig6/AS:294632916307976@1447257369677/Buraa-in-the-western-mountains-of-Yemen-Photo-A-K-Nasher.png",
    "https://upload.wikimedia.org/wikipedia/commons/6/67/%D9%85%D8%AD%D9%85%D9%8A%D8%A9_%D8%A8%D8%B1%D8%B9_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "الأراضي الرطبة بعدن||عدن": [
    "http://www.xinhuanet.com/english/2019-12/09/138617986_15759352668361n.jpg",
    "https://holmakhdar.org//wp-content/uploads/2013/03/%D9%85%D8%AD%D9%85%D9%8A%D8%A9-%D8%A7%D9%84%D8%AD%D8%B3%D9%88%D8%A9-%D8%B9%D8%AF%D9%86-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D9%85%D8%B1%D8%A7%D8%AF-%D8%B9%D8%A8%D8%AF%D9%87.jpg"
  ],
  "جبل شرف||ريمة": [
    "https://newlinesmag.com/wp-content/uploads/YemenVillage.jpg",
    "https://raimhpost.com/wp-content/uploads/2025/12/FB_IMG_1737881429209.jpg"
  ],
  "وادي بلبل||ريمة": [
    "https://www.acted.org/wp-content/uploads/2018/02/15bph-acted-yemen.jpeg",
    "https://www.yemen-window.com/Uploadartpic/2024/May/aa581ed9-85f4-4499-93cb-60c73106ae29.jpg"
  ],
  "شلال القلط||المحويت": [
    "https://humansoftaiz.com/wp-content/uploads/2020/09/FB_IMG_1593079815679.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Mahweet%2C_Yemen_%2814616572461%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي جردان||شبوة": [
    "https://www.independentarabia.com/sites/default/files/thumbnails/image/2021/08/16/410136-1928810449.JPG",
    "https://i.ytimg.com/vi/8Zy9auXNgao/maxresdefault.jpg"
  ],
  "وادي سهام||الحديدة": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQToJnhnSboS7qT4V5RpGP77e-WwycjpZjNAFF3ShLj86sEc69fUJusGIdT9Jv5nSo3gxyDTM8Cp2tnmUg",
    "https://www.researchgate.net/profile/Wan-Ruslan-Ismail/publication/339642528/figure/fig1/AS:864841610838027@1583205716177/Location-of-the-study-area-the-Wadi-Siham-Basin.jpg"
  ],
  "وادي زبيد||الحديدة": [
    "https://thewaterchannel.tv/wp-content/uploads/2021/03/wadisabid.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/be/From_the_Imam%27s_guesthouse_%288682268943%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "غابات نخيل الخوخة||الحديدة": [
    "https://www.aljazeera.com/wp-content/uploads/2026/09/IMG_2279-1788311061.jpg?resize=1800%2C1800",
    "https://reefyemen.net/wp-content/uploads/2024/12/E05cdFbXsAYVoqS.jpg"
  ],
  "جزيرة عبد الكوري||سقطرى": [
    "https://upload.wikimedia.org/wikipedia/commons/3/3a/Abd-al-Kuri_ISS.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.birdquest-tours.com/wp-content/uploads/2022/10/Abd-al-Kuri-sunset-Socotra-Inger-Vandyke.jpg"
  ],
  "جزيرة سمحة||سقطرى": [
    "https://upload.wikimedia.org/wikipedia/commons/3/3e/Samhah_ISS006.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/92BLGY432bA/maxresdefault.jpg"
  ],
  "جزيرة درسة||سقطرى": [
    "https://socotra.info/assets/galleries/701/img_1596.jpg",
    "https://www.alsahil.net/uploads/news/02-23-23-5532650.jpg"
  ],
  "جزيرة ميّون (بريم)||تعز": [
    "https://www.aljazeera.com/wp-content/uploads/2026/09/INTERACTIVE-Yemen-Mayun-Island-Perim-Bab-al-Mandeb-Map-Houthi-Red-Sea-Gulf-Aden-1789189324.png?quality=80",
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Perim_and_Shaikh_Said_Peninsula.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جزيرة حنيش الكبرى||الحديدة": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f4/ISS006-E-45506_-_View_of_Yemen_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.aljazeera.net/wp-content/uploads/2015/12/280c3e46-7ed0-41a6-82a3-2323b1cdf67f.jpeg?resize=686%2C457&quality=80"
  ],
  "جزيرة جبل زقر||الحديدة": [
    "https://upload.wikimedia.org/wikipedia/commons/b/bf/Zuqar.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://modo3.com/thumbs/fit630x300/147503/1481540480/%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9_%D8%B2%D9%82%D8%B1.jpg"
  ],
  "جزر الزبير||الحديدة": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8d/Zubair_ali_2012007.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://yemendiscover.com/wp-content/uploads/2023/10/%D8%A7%D9%84%D8%AC%D8%B2%D8%B1-%D8%A7%D9%84%D8%B2%D8%A8%D9%8A%D8%B1-1.png.webp"
  ],
  "شواطئ الخوخة||الحديدة": [
    "https://jordantimes.com/jordantimes/uploads/images/2026/08/04/760340.webp",
    "https://almasdaronline.com/uploads/site_images/IMG_0337-20130202-071129.JPG"
  ],
  "شاطئ اللحية||الحديدة": [
    "https://alamree.net/hodeidah/h11/1985-12778.jpg",
    "http://alamree.net/hodeidah/loheya/Lo-4-(13)1.jpg"
  ],
  "شاطئ الجاح||الحديدة": [
    "https://www.tihamahnews.com/wp-content/uploads/2017/12/IMG_20171227_220239_736.jpg",
    "https://almasdaronline.com/uploads/site_images/46789-20170307-184341.jpg"
  ],
  "شاطئ شرمة||حضرموت": [
    "https://had-fisheries.info/App_Images/Large/11ne5.jpg",
    "https://holmakhdar.org/wp-content/uploads/2013/06/%D8%B3%D8%A7%D8%AD%D9%84-%D9%85%D8%AD%D9%85%D9%8A%D8%A9-%D8%B4%D8%B1%D9%85%D8%A9-%D8%AD%D8%AB%D9%85%D9%88%D9%86-%D8%A8%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA-%D8%AD%D9%82%D9%88%D9%82-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-%D8%AD%D9%84%D9%85-%D8%A3%D8%AE%D8%B6%D8%B1-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D8%AD%D8%B3%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%81%D8%B1%D9%8A.jpg"
  ],
  "شاطئ الغدير||عدن": [
    "https://www.alayyam.info/uploads/content/2011/8F5DR03D-W18ZWT-246D/%D8%BA%D8%B1%D9%82.jpg",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D8%A8%D8%B1%D9%8A%D9%82%D8%A9/%D8%B3%D8%A7%D8%AD%D9%84%20%D9%83%D8%B2%D8%AF%20%D8%A7%D9%84%D9%86%D9%85%D8%B1.jpg"
  ],
  "شاطئ رأس شعب (السلاحف)||سقطرى": [
    "https://media.istockphoto.com/id/972089280/photo/socotra-ras-shuab-beach-yemen.jpg?s=170667a&w=0&k=20&c=G5kZPc0zAZ7y45mx3gG9f7PbpBXO6LMIKC-1MXFqjbM=",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%B3%D9%82%D8%B7%D8%B1%D9%89/%D8%B3%D9%82%D8%B7%D8%B1%D9%89.jpg"
  ],
  "جامع البكيرية||أمانة العاصمة": [
    "https://www.islamicarchitecturalheritage.com/wp-content/uploads/2020/07/al-bakiriya-mosque.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/b0/Jemen1988-153_hg.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حمّامات صنعاء القديمة||أمانة العاصمة": [
    "https://almasdaronline.com/uploads/site_images/_24644_13-20140607-191557.jpg",
    "https://manasati30.com/wp-content/uploads/2019/01/1-%D8%B5%D9%88%D8%B1-%D8%B9%D8%A7%D9%85%D8%A9-%D9%84%D9%84%D8%AD%D9%85%D8%A7%D9%85-%D9%88%D8%AA%D8%B8%D9%87%D8%B1-%D9%81%D9%8A%D9%87-%D8%A7%D9%84%D9%82%D8%A8%D8%A7%D8%A8-1.jpg"
  ],
  "حمّام المتوكل||أمانة العاصمة": [
    "https://reefyemen.net/wp-content/uploads/2026/08/2026-08-23-01-43-06_449386.jpg",
    "https://althawrah.ye/wp-content/uploads/2022/08/%D8%AA%D8%B1%D8%A7%D8%AB1.jpg"
  ],
  "المتحف الحربي — صنعاء||أمانة العاصمة": [
    "https://upload.wikimedia.org/wikipedia/commons/6/68/Sana%27_military_museum_14.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://goam.gov.ye/assets/mustor/3/12-ARMUS.JPG"
  ],
  "سوق الجنبية||أمانة العاصمة": [
    "https://a4.pbase.com/u48/bmcmorrow/upload/40669954.yemen1114.JPG",
    "https://static.srpcdigital.com/styles/1037xauto/public/2013/12/29/8_27.jpg.webp"
  ],
  "منارة عدن||عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8d/Crater_lighthouse.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ebayimg.com/images/g/HBcAAOSw~H5inmMb/s-l1200.jpg"
  ],
  "جامع الجند||تعز": [
    "https://upload.wikimedia.org/wikipedia/commons/c/c9/Jennad_Mosque_%2813382607764%29_%282%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://althawrah.ye/wp-content/uploads/2021/04/%D8%AC%D8%A7%D9%85%D8%B9-%D8%A7%D9%84%D8%AC%D9%86%D8%AF-1.jpg"
  ],
  "المتحف الوطني — تعز||تعز": [
    "https://wmf.imgix.net/images/ba_yem_taizz_east_and_north_facades_post_cons_2019.jpg",
    "https://www.aljazeera.net/wp-content/uploads/2026/04/5678ghf-1777558691.jpg?resize=730%2C410&quality=80"
  ],
  "مسجد ومقام الشيخ أحمد بن علوان||تعز": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8c/200612_Yemen-229_%28354283492%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/3hOhvVMVwc4/maxresdefault.jpg"
  ],
  "البوابة الكبرى وسور تعز||تعز": [
    "https://api.aldarbalahmar.com/public/images/nfBPHlP7eO1576600731.webp",
    "https://sabatv.net/wp-content/uploads/2026/05/%D8%A7%D9%84%D8%A8%D8%A7%D8%A8-%D8%A7%D9%84%D9%83%D8%A8%D9%8A%D8%B1-%D9%81%D9%8A-%D8%AA%D8%B9%D8%B2-%D8%A7%D9%84%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9.webp"
  ],
  "حديقة الشيخ زايد||تعز": [
    "https://www.albayan.ae/assets/archives/images/2018/05/24/3273181.jpg",
    "https://cdn.al-ain.com/images/2018/7/16/133-152005-sheikh-zayed-park-taiz-surrounded-militiat-anks_700x400.png"
  ],
  "وادي الذباب||تعز": [
    "https://reefyemen.net/wp-content/uploads/2024/11/p-1.jpg",
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcTXK_Gy3PEunqydfijzcFhq7rw3l_R5aXLG0xP6Ev_MXQAA-g-7wnNFB1Mfl5G2XsvxrXYKj_XALz53oPI"
  ],
  "مدينة الحجرة||المحويت": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8e/Al_Mahwit%2C_Haraz_Mountains%2C_Yemen_%284325414996%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/2/22/Yemen_landscape_05.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة الطويلة||المحويت": [
    "https://upload.wikimedia.org/wikipedia/commons/5/50/Al-Tawila.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://masa-press.net/wp-content/uploads/2023/03/1680222777766-1.jpg"
  ],
  "مدينة حبابة||عمران": [
    "https://yemenfuture.net/upimgs/images/YF2021-06-24-1349.jpg",
    "https://www.photohound.co/images/1008920l.jpg"
  ],
  "ينابيع الحويمي الحارة||لحج": [
    "https://www.yementourism.net/index.php/files/topics/d7231b88-187a-431e-8984-a402b1c1f8be.jpeg",
    "https://www.alayyam.info/uploads/content/1406/5TSZ811S-1YJHJT/HamamHomy.jpg"
  ],
  "سوق بيت الفقيه الأسبوعي||الحديدة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/7e/Bayt_al-Faqih_market.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/YjOXnPMBzW4/maxresdefault.jpg"
  ],
  "مدينة الحجرين||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e2/Al-Hajarayn_%282285801181%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/1/1f/Shibam_Wadi_Hadhramaut_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل سمارة||إب": [
    "https://www.ypagency.net/wp-content/uploads/2019/02/%D8%A5%D8%A8..-%D8%AA%D8%AF%D8%B4%D9%8A%D9%86-%D8%A7%D9%84%D9%85%D8%B1%D8%AD%D9%84%D8%A9-%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89-%D9%85%D9%86-%D8%AA%D9%88%D8%B3%D8%B9%D8%A9-%D9%86%D9%82%D9%8A%D9%84-%D8%B3%D9%85%D8%A7%D8%B1%D8%A9-%D8%A8%D8%A3%D9%83%D8%AB%D8%B1-%D9%85%D9%86-77-%D9%85%D9%84%D9%8A%D9%88%D9%86-%D8%B1%D9%8A%D8%A7%D9%84.jpg",
    "https://www.ypagency.net/wp-content/uploads/2022/10/%D8%AA%D8%AD%D8%B0%D9%8A%D8%B1-%D8%AC%D8%AF%D9%8A%D8%AF-%D9%84%D9%84%D9%85%D9%88%D8%A7%D8%B7%D9%86%D9%8A%D9%86-%D9%81%D9%8A-%D8%A7%D9%84%D8%B7%D8%B1%D9%82-%D9%88%D8%A7%D9%84%D9%85%D9%86%D8%B9%D8%B7%D9%81%D8%A7%D8%AA-%D8%A7%D9%84%D8%AC%D8%A8%D9%84%D9%8A%D8%A9-%D9%86%D9%82%D9%8A%D9%84-%D8%B3%D9%85%D8%A7%D8%B1%D8%A9-1-3.jpg"
  ],
  "مدرجات إب الخضراء||إب": [
    "https://media.cnn.com/api/v1/images/stellar/prod/193917.jpg?c=original",
    "https://www.yementourism.com/images/aathenewpic/ExploreYemen/EchoNaturaltourism/ibb/DSC02174.JPG"
  ],
  "مزارع البن في بني مطر||صنعاء": [
    "https://cseyp.com/wp-content/uploads/2024/11/%D8%A7%D8%B7%D9%81%D8%A7%D9%84-%D9%85%D8%B2%D8%A7%D8%B1%D8%B9%D9%8A-%D8%A7%D9%84%D8%A8%D9%86.jpg",
    "https://cseyp.com/wp-content/uploads/2024/11/%D8%A7%D9%84%D8%A8%D9%86-%D8%A7%D9%84%D9%85%D8%B7%D8%B1%D9%8A.jpg"
  ],
  "جبل يافع||لحج": [
    "https://yemenfuture.net/upimgs/images/YF2025-11-08-900.jpg",
    "https://alpheratzmag.com/wp-content/uploads/yemen-1.jpg"
  ],
  "شاطئ أرحب||سقطرى": [
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcShDeipNB7JRrXRoqZPVSzaXbkd8ewS2XW77szxbriZGbporJy7hDJee6B_74hSBZ21MPAxHatTZFRfGyI",
    "https://yemenfuture.net/upimgs/images/YF2024-03-16-2267.jpg"
  ],
  "حارة القاسمي (جبل حراز)||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/0/0c/Manakha_01.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.thecandytrail.com/wp-content/uploads/2020/02/haraz-mountain-villages-yemen.jpg"
  ],
  "وادي بنا||إب": [
    "https://upload.wikimedia.org/wikipedia/commons/1/18/%D8%B5%D9%88%D8%B1%D8%A9_%D8%B4%D9%84%D8%A7%D9%84_%D9%88%D8%A7%D8%AF%D9%8A_%D8%A8%D9%86%D8%A7.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/a/aa/Wadi_Bana_Waterfall_-_%D8%B4%D9%84%D8%A7%D9%84_%D9%88%D8%A7%D8%AF%D9%8A_%D8%A8%D9%86%D8%A7_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة ذمار القديمة||ذمار": [
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Art1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.researchgate.net/profile/Ahmed-Yafaa/publication/389916054/figure/fig2/AS:11431281317414692@1742391973195/Architecture-of-the-Old-Dhamar-City-Al-Shamiri-2009-fig-1.jpg"
  ],
  "فندق تاج سبأ||أمانة العاصمة": [
    "https://ak-d.tripcdn.com/images/0224f12000872l3c8A40C_R_960_660_R5_D.webp",
    "https://ik.imgkit.net/3vlqs5axxjf/external/http://images.ntmllc.com/v4/hotel/409/409537/409537_EXT_Z74B53.jpg?tr=w-1200%2Cfo-auto"
  ],
  "فندق عدن (Aden Hotel)||عدن": [
    "https://content.skyscnr.com/available/1976523200/1976523200_WxH.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/2f/Gold_Mohur_Hotel.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق القصر (تعز)||تعز": [
    "http://daleelcom.net/imgs/guides/7UD042O1jpg1.jpg",
    "https://cf.bstatic.com/xdata/images/hotel/max1024x768/714646880.jpg?k=3b2e7e43917d563cbecd86c2f9b8c6c7b57428dc59995ed110d9decdbffa2969&o="
  ],
  "مطعم ومقهى البوابة اليمنية||أمانة العاصمة": [
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQDWtXK1NqMFI8S3q0IxENup_n7LGcfLivYcD5-NbRCz2Z-127ZVBn9VMwkUMJnooMSzjYn0hHy7liYlVE",
    "https://besteaterys.com/wp-content/uploads/2021/04/2-88.png"
  ],
  "خور المكلا||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e6/Mukalla.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Khor_al-Mukalla.jpg/1280px-Khor_al-Mukalla.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "شاطئ خلف||حضرموت": [
    "https://www.alsahil.net/uploads/news/07-08-22-8491162.jpg",
    "https://rebbon.net/wp-content/uploads/2019/07/%D8%AE%D9%81%D8%B1.jpg"
  ],
  "قلعة رداع||البيضاء": [
    "https://archiqoo.com/images/gallery/rada_castle.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/e/ee/City_of_Rada%27a%2C_Yemen%2C_1909.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي رماع||ذمار": [
    "https://yemenpedia.com/uploads/articles/img_69ee26e55550d.jpg",
    "https://www.yemenipress.net/wp-content/uploads/2023/06/%D8%AA%D9%81%D9%82%D8%AF-%D9%85%D8%B4%D8%B1%D9%88%D8%B9-%D9%82%D9%86%D8%A7%D8%A9-%D9%85%D8%A7%D8%A6%D9%8A%D8%A9-%D8%A8%D9%88%D8%A7%D8%AF%D9%8A-%D8%B1%D9%85%D8%A7%D8%B9-%D9%88%D9%85%D8%AF%D8%B1%D8%B3%D8%A9-%D8%A8%D9%86%D9%8A-%D8%B3%D9%88%D8%A7%D8%AF%D9%87-%D9%88%D8%B5%D8%A7%D8%A8-%D8%A7%D9%84%D8%B3%D8%A7%D9%81%D9%84-%D8%A8%D8%B0%D9%85%D8%A7%D8%B16-1024x576.jpg"
  ],
  "مدينة كوكبان التاريخية||المحويت": [
    "https://upload.wikimedia.org/wikipedia/commons/c/c0/Kawkaban.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/b/b8/Kawkaban_View%2C_Yemen_%2811449578805%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات المشنة||إب": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bbf1c7_%D8%B4%D9%84%D8%A7%D9%84%20%D8%A7%D9%84%D9%85%D8%B4%D9%86%D8%A9-%D8%AE%D9%8A%D9%88%D8%B7.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4ec/a62/6664eca62fb6a980543925.jpg"
  ],
  "قصر السلطان الكثيري||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.aljazeera.com/wp-content/uploads/2020/10/000_8T866M.jpg?resize=770%2C513&quality=80"
  ],
  "مسجد المحضار||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6d/Minaret_Al_Muhdhar_Mosque_Tarim_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/c/c3/13_Tarim_%2813%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "محمية الحسوة الطبيعية||عدن": [
    "https://assets-news.asharq.com/images/articles/864x648/4-3/8a6fa0c1-6d44-4a0f-acb7-cd33eceb36db.webp",
    "https://www.yemenmonitor.com/wp-content/uploads/2025/08/%D8%B9%D8%AF%D9%86-%D8%B3%D9%8A%D9%88%D9%84.jpg"
  ],
  "قرية الحطيب (حراز)||صنعاء": [
    "https://arabicpost.net/wp-content/uploads/2019/10/e3798e79af865ad62919af86d1f327f5.jpg",
    "https://vid.alarabiya.net/images/2017/09/23/db6867c2-6574-43b2-8495-c985c3421c29/db6867c2-6574-43b2-8495-c985c3421c29.jpg?width=555"
  ],
  "حصن ثلاء||عمران": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Thula_Village%2C_Yemen_%2812740003103%29.jpg/1280px-Thula_Village%2C_Yemen_%2812740003103%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://archnet-3-prod-iiif-cloud-c0fe51f0b9ac.herokuapp.com/public/resources/ad754f55-7482-46f3-9365-f24ea9df13bd/iiif"
  ],
  "مدينة الشاهل التاريخية||حجة": [
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcR1kAo9r72qEAPaFGyC-_uHeSpe3CuQX1-kXZhL9vyZwMskmmKnxVwe5p0xhCB__tEJPj6dtbmW9QXyQuU"
  ],
  "شاطئ الخوخة||الحديدة": [
    "https://www.newsyemen.net/user_images/news/1f3e057da8a96e5b73c57801b487d464.webp",
    "https://jordantimes.com/jordantimes/uploads/images/2026/08/04/760340.webp"
  ],
  "جزيرة زقر وأرخبيل حنيش||الحديدة": [
    "https://www.aljazeera.net/wp-content/uploads/2015/12/280c3e46-7ed0-41a6-82a3-2323b1cdf67f.jpeg?resize=686%2C457&quality=80",
    "https://upload.wikimedia.org/wikipedia/commons/f/f4/ISS006-E-45506_-_View_of_Yemen_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ ديحمري البحري||سقطرى": [
    "https://ghuyum.net/wp-content/uploads/2026/08/IMG-20260815-WA0006-780x470.jpg",
    "https://2socotra.com/wp-content/uploads/2025/06/colorful-stones-dihamri-marine-protected-area-socotra-island.webp"
  ],
  "شاطئ شوعب||سقطرى": [
    "https://holmakhdar.org/wp-content/uploads/2013/12/e1e1ad60f07c4aa3ccbcb2973e9d7007.jpg",
    "https://socotra.eu/images/d7-3-shoab.webp"
  ],
  "وادي زبيد الزراعي||الحديدة": [
    "https://upload.wikimedia.org/wikipedia/commons/b/be/From_the_Imam%27s_guesthouse_%288682268943%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://whc.unesco.org/uploads/thumbs/site_0611_0024-500-500-20150720152509.webp"
  ],
  "فندق شيراتون صنعاء||أمانة العاصمة": [
    "https://almasdaronline.com/uploads/site_images/sheraton-20121230-115709.jpg",
    "https://attaches.1001tur.ru/hotels/gallery/20249/11.jpeg"
  ],
  "فندق جولد مور||عدن": [
    "https://cdn2.hotelhunter.com/174/17352/Gold_Mohur_Hotel_&_Resort-Aden-Yemen03_large.webp",
    "https://cdn.hotelsmotor.com/174/17352/Gold_Mohur_Hotel_&_Resort-Aden-Yemen01_large.webp"
  ],
  "فندق كراون||عدن": [
    "http://daleelcom.net/imgs/guides/131888786_1291800614552148_8116408511744723467_n.jpg",
    "https://pix10.agoda.net/hotelImages/62141044/0/f377c95344f02993c4f8bf760d749b15.jpeg?va=1&ce=0&s=1024x768"
  ],
  "فندق رمادا حدة||أمانة العاصمة": [
    "https://i.ytimg.com/vi/jhoMu2dQTdE/maxresdefault.jpg",
    "https://www.alaraby.co.uk/sites/default/files/media/images/29CA0D98-AD73-497D-97BA-9949C58B9443.jpg"
  ],
  "فندق حوف السياحي||المهرة": [
    "https://www.4may.net/UploadFiles/2024/Jul/08/33ea6111-fe08-45e5-94b9-8f357cd7220e.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/Hawf-Mahrah-Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مطعم الشيباني الملكي||أمانة العاصمة": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJo1rq11HZAxYRlPy77Ge4D3o/0.jpg",
    "https://sh-royal.group/wp-content/uploads/2026/04/%D8%B4%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D9%85%D8%B7%D8%B9%D9%85-%D8%B9%D8%B1%D8%B6.png"
  ],
  "مطعم الحمراء||أمانة العاصمة": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcTc4WLW5InOxEjxAD-Kryg-DxWRCZRmOPed-TlPKHllWMDPW4iSXV8maucQ1Kb21KDhsBVF5WE_MTzrfqg",
    "https://static-prod.dineplan.com/restaurant/restaurants/images/4517/alhamra-restaurant-1737035502.jpg?d=1737042702"
  ],
  "مطعم ريماس||عدن": [
    "https://ainaden.com/public/storage/images-post/zoHMXB5X5ZDx3Z4qvQggH3mK1QqsPgOXVKHEL5aV.jpg",
    "https://www.yemen-yba.com/wp-content/uploads/2019/08/%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D8%B1%D9%8A%D9%85%D8%A7%D8%B3.jpg"
  ],
  "مطعم الشبوط للمأكولات البحرية||عدن": [
    "https://d1w7312wesee68.cloudfront.net/mp-H5RsU5UGqohdpcu8svNhsux8W80KSDbgm8Il_las/ext:webp/quality:85/c:5842:4056:ce:0:0/plain/s3://toast-sites-resources-prod/restaurantImages/04746fbf-893b-4e57-bae1-461a3f536b3f/DSCF5068.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/9b/Cyprinus_carpio.jpeg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مطعم بن علوي||حضرموت": [
    "https://www.alayyam.info/uploads/content/2412/A20H8IQA-I5U6SF-9637/%D9%85%D8%B7%D8%A7%D8%A8%D8%AE00.webp",
    "https://talabat.dhmedia.io/image/talabat/MenuItems/20201001_Talabat_UAE_637375890710074589.jpg"
  ],
  "مطعم الدار||تعز": [
    "https://viewoman.com/storage/items/covers/al-dar-al-yemeni-restaurant-for-arabic-banquets-2024-06-18-6671b0b56dcca.jpg",
    "https://i.ytimg.com/vi/PQmuTxVpBWA/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLA06yPocz_-9A_GTtHUfydT81iI3A"
  ],
  "حديقة فينيسيا (ملاهي)||أمانة العاصمة": [
    "https://skylifeholidays.com/wp-content/uploads/2024/07/%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%AD%D8%A9-%D9%81%D9%8A-%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.webp",
    "https://www.almotamar.net/photo/25-03-29-2109796236.jpg"
  ],
  "حديقة هابي لاند (أرض السعيدة)||أمانة العاصمة": [
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-c9da33a07a0da1f70b50863717d69a9c059215c2fb00e6c717b3673751699ab0.webp",
    "https://happylands.ae/wp-content/uploads/2025/09/12-2-1024x714.jpg"
  ],
  "حديقة فن سيتي (Fun City)||عدن": [
    "https://www.kupi.com/kland-storage/images/1200x630/50x50//attractions/ye/aden/fun-city-park/60d07084-02d6-48af-b685-760ab3940770.webp",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQcJli5-er43V3B5DV0LsgAwLkMIEPCU6NkZPZk1dX3GypGWV2jMh4SuBskf_hcIjtwQlFsZNeTDka-HFw"
  ],
  "حديقة التعاون||تعز": [
    "https://www.alaraby.co.uk/sites/default/files/2024-06/122.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJMXH16-BnHBYRTd5gib--oPM/0.jpg",
    "https://akhbaralyom.net/userimages/2000/2100/2597/29.JPG",
    "https://www.alaraby.co.uk/sites/default/files/2024-06/121.jpg"
  ],
  "منتزه الملكة أروى||إب": [
    "http://laamedia.com/Upload/news/pic2018/laamedia.net.111000000bvn66699o76665001111.jpg",
    "https://i.ytimg.com/vi/T77dbU64Beo/maxresdefault.jpg",
    "https://www.albayan.ae/assets/archives/images/2022/05/28/4444930.JPG"
  ],
  "المدرسة العامرية||البيضاء": [
    "https://upload.wikimedia.org/wikipedia/ar/6/61/Amiriya_school.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://archnet-3-prod-iiif-cloud-c0fe51f0b9ac.herokuapp.com/public/resources/5d090b68-f0f7-4c56-a2f0-ef7e10599e92/iiif"
  ],
  "مدينة قنا التاريخية وبئر علي||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/8/87/Bir_Ali-Shabwah.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://debriefer.net/imgs/2021/01/1610297627blobid0.jpg"
  ],
  "وادي حجر||حضرموت": [
    "https://media.hadramout.center/2024/01/7b54acec-WhatsApp-Image-2017-10-21-at-4-56-28-PM.jpeg",
    "https://api.belqees.net/media/Socaity/2025-08-16/poster/73f1c40eca87498bae6ba9fd18af5d25.webp"
  ],
  "متحف التراث الشعبي||أمانة العاصمة": [
    "https://goam.gov.ye/assets/mustor/2/0-Moroth.jpg",
    "https://whc.unesco.org/uploads/thumbs/site_0385_0018-1200-630-20151105162902-q70.webp"
  ],
  "شاطئ رأس عمران||عدن": [
    "https://www.4may.net/UploadFiles/2021/Feb/27/0293f77a-8d07-4d71-927d-bcd802234ca8.jpg",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcRPb7OtqujSIRizrDIT1NaNDU1U18Ijih_mOLHSj00ZyUH-MIe6iHCV_rJLOpRmuRjrroLPsC5n9oZ5UzU"
  ],
  "شلالات وادي الدور (العدين)||إب": [
    "https://www.adngad.net/uploadfiles/2012/06/1338733009-780x470.jpg",
    "https://yemenfreedom.net/uploads/news/16911622806604916.jpg"
  ],
  "حصن حب التاريخي||إب": [
    "https://www.yamanyoon.com/wp-content/uploads/2024/04/FB_IMG_17142415320429986.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4ec/a62/6664eca62fb6a980543925.jpg"
  ],
  "وادي عنة (العدين)||إب": [
    "https://media.alalam.ir/news/image/855x495//2017/02/18/alalam_636230259394506056_25f_4x3.jpg",
    "https://reefyemen.net/wp-content/uploads/2024/07/%D8%B9%D9%86%D9%86%D9%87.jpg"
  ],
  "جبل التعكر||إب": [
    "https://reefyemen.net/wp-content/uploads/2025/08/2025-08-22-23-38-29_1600458.jpg",
    "https://i.ytimg.com/vi/foh9fXwflco/maxresdefault.jpg"
  ],
  "مدينة الحوطة (عاصمة لحج) وبساتينها||لحج": [
    "https://upload.wikimedia.org/wikipedia/commons/1/18/Al-Hawtah_Lahj.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://reefyemen.net/wp-content/uploads/2024/10/2024-10-23-01-39-58_1575323.jpg"
  ],
  "قصر السلطان العبدلي||لحج": [
    "https://reefyemen.net/wp-content/uploads/2024/10/2024-10-23-01-10-19_1575299.jpg",
    "https://perimjournal.com/wp-content/uploads/2026/01/%D9%82%D8%B5%D8%B1-%D8%A7%D9%84%D8%B9%D8%A8%D8%AF%D9%84%D9%8A-1024x859.webp"
  ],
  "وادي تبن||لحج": [
    "https://www.yementourism.net/files/topics/e8b1adf5-5f80-4586-a20c-7c1e77e22322.png",
    "https://www.26sepnews.net/wp-content/uploads/2024/01/bah-1-e1705166090505.jpg"
  ],
  "محمية جبل يافع ومرتفعاتها||لحج": [
    "https://yemenfuture.net/upimgs/images/YF2025-11-08-900.jpg",
    "https://alpheratzmag.com/wp-content/uploads/yemen-1.jpg"
  ],
  "وادي حسان||أبين": [
    "https://www.alayyam.info/uploads/content/2001/8266EA7Q-AEKE6V-1BC8/wfjj7v8e.jpg",
    "https://delta-press.com/wp-content/uploads/2026/02/IMG-20260212-WA0468-1080x675.jpg",
    "https://aden24.net/wp-content/uploads/2023/02/6383d24de86f0.jpeg"
  ],
  "مدينة حبان التاريخية||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/5/55/%D8%A7%D9%84%D9%85%D8%B5%D9%86%D8%B9%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/Habban_Shabwa_27th_December_1993.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "بحيرة شوران البركانية (بئر علي)||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/76/%D8%A8%D8%AD%D9%8A%D8%B1%D8%A9_%D8%B4%D9%88%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://atlasislamica.com/wp-content/uploads/1440px-BirAli_Crater-FILEminimizer.jpg"
  ],
  "جزيرة سِقّة (بئر علي)||شبوة": [
    "https://www.alayyam.info/uploads/content/2606/ANG64SI1-8SE77U-59FB/%D8%A8%D9%8A%D8%B103.webp",
    "https://yemenfuture.net/upimgs/images/YF2025-09-08-2958.jpg"
  ],
  "قصر الباغ||شبوة": [
    "https://yemenfuture.net/upimgs/images/YF2024-02-25-9828.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/02/img_20250213_1228176760908210455662485.jpg"
  ],
  "الهجرين (المدينة الطينية)||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e2/Al-Hajarayn_%282285801181%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.independentarabia.com/sites/default/files/styles/1368x911/public/article/mainimage/2023/11/14/879281-1492360333.jpg"
  ],
  "قرية الخريبة||حضرموت": [
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748388077499-1024x683.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/01/hadramout-11-13141614738026795300-1024x752.jpg"
  ],
  "قصر بقشان (قصر الحجر)||حضرموت": [
    "https://hadhramaut.org/wp-content/uploads/2025/04/fb_img_17446686005982501813134142267871.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/02/fb_img_17386059623658838291115444842841.jpg"
  ],
  "شاطئ الشحر||حضرموت": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcSVc4QYOiwYcxeqmiuJhaJqnpfdP1VrM32yaZRA_sSVlTTFM-ahAqpP56sXNVzQGUmW7susjb1F3nsYVv0",
    "https://hadhramaut.org/wp-content/uploads/2025/02/img-20250205-wa00012248820422701046737.jpg"
  ],
  "الحامي (العيون الكبريتية الساخنة)||حضرموت": [
    "https://media.hadramout.center/2024/04/79126b65-1-23.jpg",
    "https://hayrout.com/wp-content/uploads/2021/07/60e86cb8856ab35c22d2eee1_%D8%A7%D9%84%D8%AD%D8%A7%D9%85%D9%8A-2-780x470.jpg"
  ],
  "محمية شرمة وجثمون (لتعشيش السلاحف)||حضرموت": [
    "https://holmakhdar.org/wp-content/uploads/2013/06/%D8%B3%D8%A7%D8%AD%D9%84-%D9%85%D8%AD%D9%85%D9%8A%D8%A9-%D8%B4%D8%B1%D9%85%D8%A9-%D8%AD%D8%AB%D9%85%D9%88%D9%86-%D8%A8%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA-%D8%AD%D9%82%D9%88%D9%82-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-%D8%AD%D9%84%D9%85-%D8%A3%D8%AE%D8%B6%D8%B1-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D8%AD%D8%B3%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%81%D8%B1%D9%8A.jpg",
    "https://www.internationalparks.org/img/1920/2174/474c2f41e393268c.webp"
  ],
  "رأس فرتك||المهرة": [
    "https://almahrahgov.com/media/media/IMG-20230131-WA0004.jpg",
    "http://almahrahgov.com/media/IMG-20230131-WA0005.jpg",
    "https://abyanmedia.com/wp-content/uploads/2025/08/Screenshot_%D9%A2%D9%A0%D9%A2%D9%A5-%D9%A0%D9%A8-%D9%A2%D9%A9-%D9%A2%D9%A2-%D9%A1%D9%A4-%D9%A2%D9%A0-%D9%A6%D9%A5%D9%A2_com.google.android.googlequicksearchbox-edit-780x470.jpg"
  ],
  "جبل مسور||عمران": [
    "https://yemendiscover.com/wp-content/uploads/2023/11/%D9%85%D8%B3%D9%88%D8%B1-1.jpg",
    "https://www.althawranews.net/wp-content/uploads/2015/09/14-01-18-1678227525.jpg"
  ],
  "حمام السخنة الطبيعي||الحديدة": [
    "https://pacccam.com/wp-content/uploads/2021/11/5e5706c628039-390x220.jpg",
    "https://i.ytimg.com/vi/TjWhx6IbmIM/hqdefault.jpg"
  ],
  "ميناء الصليف التاريخي||الحديدة": [
    "https://www.mot-ye.net/UploadFiles/2022/Oct/12/91e90cec-2457-4bc9-baf5-badd461176ee.jpg",
    "https://vid.alarabiya.net/images/2021/03/25/4c9efc23-bbf4-491c-993a-14537bca7fc2/4c9efc23-bbf4-491c-993a-14537bca7fc2_16x9_600x338.JPG"
  ],
  "قلعة الكورنيش (الحديدة)||الحديدة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/77/%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://mappingmena.org/sites/default/files/styles/vanity_mirror/public/2020-10/the-ancient-corniche-al-hudaydah-castle-picture-of-the-corniche-castle-entrance-in-al-hudaydah.jpg?h=7c2037a3&itok=Zj8tOZfv",
    "https://www.sada-alsahel.net/UploadFiles/2023/Aug/10/d8706068-1c6d-4dcc-bd53-73b91a98696b.jpg"
  ],
  "جبل كسمة||ريمة": [
    "https://yemenfuture.net/upimgs/images/YF2024-09-26-8474.jpg",
    "https://althawrah.ye/wp-content/uploads/2017/01/11-3.jpg"
  ],
  "شلالات بني سعد||المحويت": [
    "https://reefyemen.net/wp-content/uploads/2024/07/2024-07-27-23-37-01_1572008.jpg",
    "https://i.ytimg.com/vi/63Z8Zd5Ebjw/hqdefault.jpg"
  ],
  "معبد صرواح||مأرب": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6e/Jemen_Sirwah_04.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yemenmonitor.com/wp-content/uploads/2025/04/m-1-730x438-1.jpg",
    "https://i.ytimg.com/vi/ckGj6btQlrE/hqdefault.jpg"
  ],
  "معبد برأن (عرش بلقيس)||مأرب": [
    "https://upload.wikimedia.org/wikipedia/commons/4/47/Baran_Temple.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/1/11/Barran_Temple_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة تمنع الأثرية (وادي بيحان)||شبوة": [
    "https://www.alsahil.net/uploads/news/68f63ef5a38ea.jpg",
    "https://projectmasam.com/eng/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-20-at-12.59.41.jpeg"
  ],
  "سد وادي بناء (أبين)||أبين": [
    "https://yemenfreedom.net/uploads/news/17232092668840447.jpg",
    "https://aden24.net/wp-content/uploads/2026/08/6a7d7667bd7d5-780x470.jpeg"
  ],
  "فندق أروى (صنعاء)||أمانة العاصمة": [
    "https://www.bookin4me.com/uploads/0000/11/2026/04/13/1-1.webp",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQjQKne8sMF97ALCxUin3w_TRwB1VIBrmvg8ouAdjrU5tm3YQSVAiEV12BAfwe4HsYJ7np5RO5lVE6gpoI"
  ],
  "فندق لؤلؤة عدن||عدن": [
    "http://daleelcom.net/imgs/guides/IMG-20210907-WA0010.jpg",
    "http://daleelcom.net/imgs/guides/IMG-20210907-WA0005.jpg"
  ],
  "فندق رامادا المكلا||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Ramada_Al_Mukalla.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://ik.imgkit.net/3vlqs5axxjf/external/http://images.ntmllc.com/v4/hotel/U30/U30063/U30063_EXT_Z1DCCD.JPG?tr=w-1200%2Cfo-auto"
  ],
  "منتجع حيد الجزيل (وادي دوعن)||حضرموت": [
    "https://i.ytimg.com/vi/DRuwmVqNoxE/mqdefault.jpg",
    "https://www.yemeneconomist.com/wp-content/uploads/ballda.jpg"
  ],
  "فندق مأرب السياحي||مأرب": [
    "http://marib-gov.com/userimages/2020/02/1580754618blobid0.jpg",
    "https://almarina.co/wp-content/uploads/2025/08/%D9%81%D9%86%D8%AF%D9%82-%D8%A7%D9%84%D9%85%D8%A7%D8%B1%D9%8A%D9%86%D8%A7-%D9%85%D8%A7%D8%B1%D8%A8-4.jpg",
    "https://ak-d.tripcdn.com/images/1x24512000p00scej9EBA_W_1125_2436_R5_Q50.webp"
  ],
  "مطعم ومقهى شواطئ عدن||عدن": [
    "https://daleelcom.net/imgs/guides/ea9de893-fa38-44fa-8fbb-8a560475fded.png",
    "https://play-lh.googleusercontent.com/sIzfw6HhmRudd3jV4mH3oUveC4iiNenU0nO2Ra7SJMTzb1S2j-WjoiutbXUaS60qCntwcd99YbSUmeW-0btdTPk",
    "https://play-lh.googleusercontent.com/VwwmT8F5myjzuva0_p_lg-JeomrQ6MlrYpLF4MTb90Z8OHIrIrI4X4_eIC_CCLHwR1DqB36HUneMxVMEboA00Q=w526-h296-rw"
  ],
  "حديقة حدة الترفيهية||أمانة العاصمة": [
    "https://www.almotamar.net/photo/25-03-29-2109796236.jpg",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcSRYdEw2K0hwVpXvGZWEyq-gEsBWVr7wXyk8GchOFHlnshS_H7tdrhmrvACQH6lgn-Xqj4G76c8hySAiFs",
    "https://alyemenalethadi.com/wp-content/uploads/2025/10/unnamed.webp"
  ],
  "حديقة اليرموك||أمانة العاصمة": [
    "https://aathaar.dewanalkhalij.com/storage//avatars/29154.jpg",
    "https://www.saba.ye/storage/larage/59a56c6b8d04a721930ab4167eba6038.jpg"
  ],
  "حديقة جرين سيتي (Green City)||إب": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2024/02/IMG-20240207-WA0015.jpg?fit=1080%2C505&ssl=1",
    "https://www.2dec.net/uploads/news/65c38b6568d61.jpg"
  ],
  "مدينة شهارة وجسرها التاريخي||عمران": [
    "https://upload.wikimedia.org/wikipedia/commons/3/31/Shaharah_bridge.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/Shehara_02.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي عمد||حضرموت": [
    "https://hadramout.news/wp-content/uploads/2025/09/IMG-20250907-WA0006.jpg",
    "https://reefyemen.net/wp-content/uploads/2025/10/2025-10-17-06-20-15_1606026.jpg"
  ],
  "قرية حيد الجزيل المعلقة||حضرموت": [
    "https://yementourism.net/files/topics/a736d2a6-a25d-4fa2-ac28-d11e1553dc5d.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/b2/Haid_al-Jazil.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل حفاش||المحويت": [
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D9%82%D8%B1%D9%8A%D8%A9_%D8%A5%D9%86%D8%B4%D8%A7%D9%85.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc04ff_%D8%A7%D9%84%D9%85%D8%AD%D9%88%D9%8A%D8%AA-%20%D9%85%D8%AD%D9%85%D8%AF%20%D8%A7%D9%84%D8%B5%D9%84%D9%88%D9%8A-%20%D8%AE%D9%8A%D9%88%D8%B7.jpg"
  ],
  "جبل ملحان||المحويت": [
    "https://yemenfuture.net/upimgs/news/YF2022-08-10-12-31-02-546949.jpg",
    "https://althawrah.ye/wp-content/uploads/2022/12/photo_2022-11-30_17-22-16.jpg"
  ],
  "قلعة ردمان التاريخية||البيضاء": [
    "https://upload.wikimedia.org/wikipedia/commons/9/96/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://static.srpcdigital.com/styles/1037xauto/public/2020/05/26/e5ty67kmw5y7kw57ykw67k67k6e7k67k.jpg.webp"
  ],
  "وادي مور||حجة": [
    "https://modo3.com/thumbs/fit630x300/68212/1447337718/%D8%A3%D9%8A%D9%86_%D9%8A%D9%82%D8%B9_%D9%88%D8%A7%D8%AF%D9%8A_%D9%85%D9%88%D8%B1.jpg",
    "https://yemenpedia.com/uploads/articles/img_69e3ad364f6fb.jpg"
  ],
  "ميناء ميدي التاريخي وجزره||حجة": [
    "https://www.aljazeera.net/wp-content/uploads/2014/11/98a90387-29a6-4353-8934-8c6c404bb216.jpeg?resize=686%2C457&quality=80",
    "http://www.xinhuanet.com/english/2020-04/01/138938739_15857487171791n.jpg"
  ],
  "جزيرة بكلان||حجة": [
    "https://www.dhamarnews.com/wp-content/uploads/2015/11/%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9-%D8%A8%D9%83%D9%84%D8%A7%D9%86.jpg",
    "https://cdn.hunaden.com/user_images/news/09-10-18-100041811.jpg"
  ],
  "محمية جبل العرف||تعز": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2026/06/%D9%83%D9%87%D9%88%D9%81-%D8%A7%D9%84%D8%B9%D8%B1%D9%81-%D9%81%D9%8A-%D8%A7%D9%84%D8%B1%D9%8A%D9%81-%D8%A7%D9%84%D8%BA%D8%B1%D8%A8%D9%8A-%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%AA%D8%B9%D8%B2.jpg?fit=1600%2C959&ssl=1",
    "https://alamalika.net/site/wp-content/uploads/2019/01/VideoCapture_%D9%A2%D9%A0%D9%A1%D9%A9%D9%A0%D9%A1%D9%A2%D9%A7-%D9%A1%D9%A9%D9%A0%D9%A8%D9%A5%D9%A0.jpg"
  ],
  "قلعة الضالع (حصن القلعة)||الضالع": [
    "https://www.alayyam.info/uploads/content/1709/75B4ORIO-CY8WU6/75B4ORIH-WS5JQF.jpg",
    "https://himyar.net/uploads/images/202308/image_750x_64d6690d00400.jpg"
  ],
  "مدينة دمت القديمة||الضالع": [
    "https://static.srpcdigital.com/styles/1037xauto/public/2015/11/13/1447432878952603800.jpg.webp",
    "https://cdn.al-ain.com/images/2026/6/22/205-203002-damt-hot-springs-yemen-volcanic-health-site_700x400.jpg"
  ],
  "جبل حرير||الضالع": [
    "https://www.alayyam.info/uploads/content/1501/61ZB4J0Y-2CF5UT/alfkha3.jpg",
    "https://newlinesmag.com/wp-content/uploads/YemenVillage.jpg"
  ],
  "وادي بناء (منطقة دمت)||الضالع": [
    "https://www.alayyam.info/uploads/content/2607/AOY902A8-Q5Z4JF-9FC0/213994.webp",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcTkNnKOaPRxglwZSBxvqWYuZ-dLvH8dCxoQ9KQqlMjd9Zgk5R8r7cRO4kvyUmbWKWhPt86kI0yyzey8tSs"
  ],
  "قلعة قعطبة||الضالع": [
    "https://alamree.net/dhala/Fort-Kataba-1.jpg",
    "https://raialyemen.com/user_images/news/13-05-19-206389169.jpg"
  ],
  "مدينة الجبين||ريمة": [
    "https://yemenfuture.net/upimgs/images/YF2021-12-27-5896.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Village_in_Raymah_governorate.jpg/1280px-Village_in_Raymah_governorate.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "وادي علوجة||ريمة": [
    "https://binaa-ye.org/wp-content/uploads/2024/06/%D8%B7%D8%B1%D9%8A%D9%82-%D8%AD%D9%85%D9%8A%D8%B1-%D8%B9%D9%84%D9%88%D8%AC%D8%A9-%D9%81%D9%8A-%D8%B1%D9%8A%D9%85%D8%A9.jpg",
    "https://arabnews.us/wp-content/uploads/2021/06/yamannnnharoun.jpg"
  ],
  "جبل المصنعة||ريمة": [
    "https://www.alsahil.net/uploads/news/01-30-21-4695338.jpg",
    "https://raimhpost.com/wp-content/uploads/2026/04/FB_IMG_1775350734585.jpg"
  ],
  "وادي كلابة||ريمة": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc09bb_%D8%A4%D9%85%D9%8A%D9%86%D8%A9%20-%20%D8%AE%D9%8A%D9%88%D8%B7.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/50/Village_in_Raymah_governorate.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة السلفية||ريمة": [
    "https://yemenfuture.net/upimgs/images/YF2023-11-22-319.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/8/86/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B1%D9%8A%D9%85%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل بلاد الطعام||ريمة": [
    "https://cdn.prod.website-files.com/680e3db2ba5a3deea9f1f0a6/680e3db2ba5a3deea9f1f776_%D8%A8%D9%84%D8%A7%D8%AF-%D8%A7%D9%84%D8%B7%D8%B9%D8%A7%D9%85.jpg",
    "https://www.acted.org/wp-content/uploads/2019/02/bilad-attaam-success-stories-5-870x489.jpg"
  ],
  "مدينة خربت سعود (كتل)||الجوف": [
    "https://althawrah.ye/wp-content/uploads/2020/03/2-18.jpg",
    "http://admin.hameedalahmer.net/images/Data/7ba52ba4-6487-43c1-9b8a-75e5e6e080b7.jpg"
  ],
  "مدينة الحزم||الجوف": [
    "https://almethaqnews.com/user_images/news/02-03-20-622999877.jpg",
    "http://media.alalam.ir/uploads/855x495/2020/03/05/158339693075795600.jpg"
  ],
  "وادي مذاب||الجوف": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f7/%D9%88%D8%A7%D8%AF%D9%8A_%D9%85%D8%B0%D8%A7%D8%A8_%D8%A7%D9%84%D8%AC%D9%88%D9%81.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://althawrah.ye/wp-content/uploads/2020/07/1-22.jpg"
  ],
  "مدينة الخب والشعف||الجوف": [
    "https://almasdaronline.com/uploads/site_images/%D8%A7%D9%84%D9%85%D9%82%D8%A7%D9%88%D9%85%D8%A9%20%D8%A7%D9%84%D8%AC%D9%88%D9%81%2012-20160410-163633.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-03-24-7580.jpg"
  ],
  "وادي خب||الجوف": [
    "https://upload.wikimedia.org/wikipedia/ar/a/a7/%D9%85%D9%86_%D8%AE%D8%A8_4.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcS-JVSaQbKVBPhrndcUClp7LfynMcNhaeTi0KEoOthMWXyECIGGPYOgo-rD9I3NB8mEq0DGy0Y7Gh-OKWo"
  ],
  "حصن الوعل||الجوف": [
    "https://reefyemen.net/wp-content/uploads/2024/08/2024-08-27-21-18-32_1573072.jpg",
    "https://mappingmena.org/sites/default/files/styles/widescreen_television/public/2020-10/ancient-city-of-baraqish-al-jawf-view-of-the-city-of-baraqish.jpg?itok=gvAQyutm"
  ],
  "مدينة المتون||الجوف": [
    "https://althawrah.ye/wp-content/uploads/2018/06/%D8%A7%D9%84%D9%85%D8%AA%D9%88%D9%86.jpg",
    "https://yemeneco.org/wp-content/uploads/2025/07/576868-scaled.jpg"
  ],
  "جبل لوذ||الجوف": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6c/%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D9%84%D9%88%D8%B0_%D8%A7%D9%84%D9%85%D9%82%D8%AF%D8%B3.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://daughterofthewind.org/wp-content/uploads/2024/07/image-3.png"
  ],
  "مدينة مكيراس وهضبتها||البيضاء": [
    "https://upload.wikimedia.org/wikipedia/commons/c/cc/Mukayras%2C_Al_Bayda%2CYemen-_1966_%288019544366%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.aljazeera.net/wp-content/uploads/2005/01/1_512959_1_34.jpeg?quality=80"
  ],
  "قلعة المقرانة التاريخية||البيضاء": [
    "https://upload.wikimedia.org/wikipedia/commons/9/96/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://archiqoo.com/images/gallery/rada_castle.jpg"
  ],
  "جبل ثمر||البيضاء": [
    "https://www.alayyam.info/uploads/content/2401/9OVH28B6-4C8SRL-201C/8rnh2z5h.webp",
    "https://alamree.net/images/9628609.jpg"
  ],
  "جبل كسب (البيضاء)||البيضاء": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg/1280px-Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://upload.wikimedia.org/wikipedia/commons/1/1d/%D9%85%D8%A7%D9%88%D8%B1_%D8%A7%D9%84%D8%B9%D8%B1%D8%B4_%D8%B1%D8%AF%D8%A7%D8%B9_1.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة البيضاء القديمة (حصن البيضاء)||البيضاء": [
    "https://sanaacenter.org/wp-content/uploads/2020/06/amiriya-madras.jpg",
    "https://humanaccess.org/images/2021/05/08/Al-Bayda%20Governorate.jpg"
  ],
  "وادي ثاه||البيضاء": [
    "https://almasdaronline.com/uploads/site_images/70_5-20140522-023948.JPG",
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن المقرانة الأثري (جبل الظهر)||البيضاء": [
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://vid.alarabiya.net/images/2018/03/17/d04d3e9f-7a1d-485d-8d92-bcb8f699a208/d04d3e9f-7a1d-485d-8d92-bcb8f699a208_16x9_1200x676.jpg?width=555"
  ],
  "مدينة السوادية||البيضاء": [
    "https://althawrah.ye/wp-content/uploads/2023/09/%D8%A3%D8%A8%D9%86%D8%A7%D8%A1-%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1-%D9%8A%D8%AD%D8%AA%D8%B4%D8%AF%D9%88%D9%86-%D9%81%D9%8A-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9-%D8%A7%D9%84%D8%B3%D9%88%D8%A7%D8%AF%D9%8A%D8%A9-%D8%A5%D8%AD%D9%8A%D8%A7%D8%A1%D9%8B-%D9%84%D8%B0%D9%83%D8%B1%D9%89-%D8%A7%D9%84%D9%85%D9%88%D9%84%D8%AF-%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A-%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D9%81.jpg",
    "https://reefyemen.net/wp-content/uploads/2025/07/img_3_1751729832642.jpg"
  ],
  "وادي ملاح||البيضاء": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg/1280px-%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة الزاهر||البيضاء": [
    "https://maribnews.net/wp-content/uploads/2021/07/IMG_20210705_181551_336.jpg",
    "https://suhail.net/userimages/01/007/0002623031782756.png"
  ],
  "مدينة الغيضة وكورنيشها||المهرة": [
    "https://almahriah.net/imgs//ups/news/Almahriah2022-04-14-12-20-42-565446.jpg/w=1200,format=webp",
    "https://sanaacenter.org/wp-content/uploads/2021/12/Al-Ghaydah-City-al-Ghaydah-District-Al-Mahra.jpg"
  ],
  "شاطئ سيحوت||المهرة": [
    "https://althawrah.ye/wp-content/uploads/2015/09/2015-03-04-39503.jpg",
    "https://media.istockphoto.com/id/2236942823/photo/winding-road-along-the-coast-approching-wadi-shaqawut-al-fatki-al-ghaydah-district-al-mahrah.jpg?s=612x612&w=0&k=20&c=RO9BMZZmTQd0ugdcQrChp-MDuBr4bQypJwBV2AhPeKg="
  ],
  "مدينة قشن التاريخية||المهرة": [
    "https://almahriah.net/imgs//ups/news/Almahriah2023-01-02-02-59-27-913767.jpg/w=1200,format=webp",
    "https://sanaacenter.org/wp-content/uploads/2021/03/188-Oct-3-2020-Photo-showing-a-village-in-the-Dahdah-Ebri-area-in-the-Hawf-reserve-in-Al-Mahra-governorate.-Photo-by-Gehad-al-Nahari-scaled.jpeg"
  ],
  "فندق المهرة السياحي||المهرة": [
    "https://almahriah.net/imgs//ups/news/Almahriah2021-07-04-10-00-34-205040.jpg/w=1200,format=webp,quality=80,fit=cover",
    "https://almahriah.net/imgs//ups/news/Almahriah2021-07-04-10-00-34-205040.jpg/w=1200,format=webp"
  ],
  "شاطئ الدمثة||المهرة": [
    "https://storage.albiladpress.com/articles/921235c0-c37c-48dd-8854-51f75a6e0385.webp",
    "https://sanaacenter.org/wp-content/uploads/2020/12/polarr_image-7.jpg"
  ],
  "مدينة حصوين الساحلية||المهرة": [
    "https://yemenfuture.net/upimgs/images/YF2024-04-15-2515.jpg",
    "https://www.26sepnews.net/wp-content/uploads/2019/01/%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%A7%D9%84%D9%85%D9%87%D8%B1%D8%A9.jpg"
  ],
  "جبل شحن||المهرة": [
    "https://www.aljazeera.net/wp-content/uploads/2025/12/shutterstock_2029184627-1767098546.jpg?w=770&resize=770%2C513&quality=80",
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/Hawf-Mahrah-Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ دمقوت||المهرة": [
    "https://sherwinalmahra.com/wp-content/uploads/2024/02/187498876_4244024122308433_2847991231614047969_n.jpg",
    "https://sanaacenter.org/wp-content/uploads/2020/12/polarr_image-7.jpg"
  ],
  "مدينة الغيضة (محمية شحن الطبيعية)||المهرة": [
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D9%85%D9%87%D8%B1%D8%A9/%D9%85%D8%AD%D9%85%D9%8A%D8%A9%20%D8%AD%D9%88%D9%81%20%D8%A7%D9%84%D9%85%D9%87%D8%B1%D8%A9.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/Hawf-Mahrah-Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ الفيدمي||المهرة": [
    "https://storage.albiladpress.com/articles/921235c0-c37c-48dd-8854-51f75a6e0385.webp",
    "https://www.alayyam.info/uploads/content/2306/9FSA6QDS-0600PU-928F/thdkhuxl%20copy.webp"
  ],
  "مطعم كوكبان السياحي||المحويت": [
    "https://yemenfuture.net/upimgs/images/YF2025-12-12-9754.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Mahweet%2C_Yemen_%2814616572461%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة الرجم||المحويت": [
    "https://yemenfuture.net/upimgs/images/YF2024-07-22-3772.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-02-01-1787.jpg"
  ],
  "جبل تيس||المحويت": [
    "https://marebpress.net/userimages/Image/yemencity/IIIII.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Mahweet%2C_Yemen_%2814616572461%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات بني عواض||المحويت": [
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEim_vonNJFVaPQriMerE-LcOWa_5z5JoGKd26_p0ndZOa8JL6cC6HV7MOx2z_G4dKkiMRd5JG8r6WGNVwPlHQtcBk7oLO-HUavPZ0T8IXOWfyEiBdwGkpMlquusVtwQUAK_QvqB1ldrLDI/s1600/3+%D8%B4%D9%84%D8%A7%D9%84+%D8%A7%D9%84%D8%A7%D9%87%D8%AC%D8%B1.jpg",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcSUrLtGU7V76SzCwfGCKQObVuTjRL_XA1HI3adoL442tSngKksM-aBlX6LN_Xg7MVlZCqFEh4Nya2UuUDM"
  ],
  "وادي الأهجر||المحويت": [
    "https://www.alndaa.net/uploads/topics/2024/06/alndaa-2024-06-03_23-07-46_057490.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-09-18-4191.jpg"
  ],
  "جبل الخبت||المحويت": [
    "https://reefyemen.net/wp-content/uploads/2024/07/2024-07-27-23-34-14_1572007.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Mahweet%2C_Yemen_%2814616572461%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن جبل نمار||المحويت": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc13af_6558f1bd2136e28f29522539_%D8%A7%D9%84%D9%85%D8%AD%D9%88%D9%8A%D8%AA1.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-09-18-4191.jpg"
  ],
  "شلالات وادي سارع||المحويت": [
    "https://upload.wikimedia.org/wikipedia/commons/2/22/Yemen_landscape_05.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcSUrLtGU7V76SzCwfGCKQObVuTjRL_XA1HI3adoL442tSngKksM-aBlX6LN_Xg7MVlZCqFEh4Nya2UuUDM"
  ],
  "مدينة ضحيان التاريخية||صعدة": [
    "https://www.aljazeera.net/wp-content/uploads/2007/06/5afa8a03-8e63-45b9-af12-1a440619cf72.jpeg?resize=390%2C260&quality=80",
    "https://www.hrw.org/sites/default/files/styles/embed_xxl/public/multimedia_images_2019/201901wr_yemen_human_rights.jpg?itok=h6cOSNtt"
  ],
  "جبل رازح||صعدة": [
    "https://upload.wikimedia.org/wikipedia/commons/3/34/Razah_Kholan.png?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/3/34/Razah_Kholan.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي نشور||صعدة": [
    "https://yemenwatch.net/uploaded/esimages/thumb/lvl220150511115751.jpg",
    "https://defenseliney.com/userfiles/images/%D9%82%D8%A7%D8%B9%D8%AF%D8%A9%20%D8%B9%D8%B3%D9%83%D8%B1%D9%8A%D8%A9%20%D9%86%D8%B4%D9%88%D8%B12.jpg"
  ],
  "جامع الإمام الهادي||صعدة": [
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Mosque_in_Sa%27dah.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Mosque_in_Sa%27dah.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة باقم||صعدة": [
    "https://www.2dec.net/uploads/news/09-06-18-9823926.jpg",
    "https://vid.alarabiya.net/images/2018/02/23/76ec3538-d4f5-46de-a739-2bb87e763132/76ec3538-d4f5-46de-a739-2bb87e763132_16x9_1200x676.jpg"
  ],
  "جبل مران||صعدة": [
    "https://vid.alarabiya.net/images/2015/05/08/adae3606-1071-4504-9a5f-5599550249f6/adae3606-1071-4504-9a5f-5599550249f6.jpg?crop=4:3&width=1200",
    "https://www.hrw.org/sites/default/files/styles/opengraph/public/multimedia_images_2015/yemen0615_reportcover_0.jpg?itok=5asU3hth"
  ],
  "وادي آل أبو جبارة||صعدة": [
    "https://www.yamanyoon.com/wp-content/uploads/2015/10/13/%D8%A7%D9%84-%D8%A3%D8%A8%D9%88-%D8%AC%D8%A8%D8%A7%D8%B1%D8%A9.jpg",
    "https://mandabpress.com/user_images/news/21-04-19-697071915.jpg"
  ],
  "مدينة كتاف||صعدة": [
    "https://vid.alarabiya.net/images/2025/03/25/fa53d420-1d1a-46f2-b2ea-35dc3b0e95da/fa53d420-1d1a-46f2-b2ea-35dc3b0e95da_16x9_600x338.jpeg",
    "https://static.srpcdigital.com/styles/1037xauto/public/2018/07/26/saada.jpg.webp"
  ],
  "جبل ساقين||صعدة": [
    "http://almethaqnews.com/user_images/news/22-04-20-411172896.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Sa%27dah_02.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي علاف||صعدة": [
    "https://yemenfuture.net/upimgs/images/YF2024-02-27-5439.jpg",
    "https://cdn.britannica.com/11/145011-050-67B5AB48/Sadah-Yemen.jpg"
  ],
  "حصن القشلة||صعدة": [
    "http://arabic.news.cn/2020-03/29/138928881_15855305930241n.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/Qishlah_2.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة مجز||صعدة": [
    "http://yemensky.com/user_images/news/13-01-21-942720022.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/9b/Sa%27dah_01.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي البقع||صعدة": [
    "https://almawqeapost.net/upimages/news/Almawqea2016-10-12-01-00-39-430288.jpg",
    "https://suhail.net/userimages/01/010/a1t_14_01_2017_04_34_31.jpg"
  ],
  "وادي عبيدة||مأرب": [
    "https://south24.net/news/images/news/moreimages/1726160111.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Jemen1988-022_hg.jpg/1280px-Jemen1988-022_hg.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "جبل هيلان||مأرب": [
    "https://www.yemenipress.net/wp-content/uploads/2020/01/%D8%AC%D8%A8%D9%84-%D9%87%D9%8A%D9%84%D8%A7%D9%86-%D8%A7%D9%84%D8%A5%D8%B3%D8%AA%D8%B1%D8%A7%D8%AA%D9%8A%D8%AC%D9%8A.jpg",
    "https://jiss.org.il/wp-content/uploads/2021/04/wsi-imageoptim-marib.jpg"
  ],
  "وادي الجوبة||مأرب": [
    "https://upload.wikimedia.org/wikipedia/commons/5/57/Al_Jurbah%2C_Yemen_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.maribpress.net/wp-content/uploads/2023/03/IMG_20230330_231717_982-780x405.jpg"
  ],
  "مدينة حريب التاريخية||مأرب": [
    "https://www.alayyam.info/uploads/content/2202/8WHUGWFB-J3JSDY-7EAC/12.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/d/d3/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%85%D8%A3%D8%B1%D8%A8.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل البلق الأوسط||مأرب": [
    "https://alkhanadeq.com/static/media/pics/425x280/6727aef0edd404c122d1d643e765e3051685945622.jpg",
    "https://alahednews.news/static/images/lvl220211208024229216.jpg"
  ],
  "مدينة صرواح (السد التاريخي القديم)||مأرب": [
    "https://www.saadahnews.com/wp-content/uploads/2017/11/%D9%85%D8%A3%D8%B1%D8%A8.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/54/Temple_of_Barran_in_Marib.jpg?utm_source=fr.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي رغوان||مأرب": [
    "https://www.yemenmonitor.com/wp-content/uploads/2026/06/file_00000000ed607243979bcb2ea2d66bcd.png",
    "https://sanaacenter.org/wp-content/uploads/2023/09/Marib-Governorate-Zones-of-Control-August-2023.png"
  ],
  "مدينة ريدة التاريخية||عمران": [
    "https://www.yemenipress.net/wp-content/uploads/2022/04/%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9-%D8%B1%D9%8A%D8%AF%D8%A9-%D8%B9%D9%85%D8%B1%D8%A7%D9%86.gif",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/4/4d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "وادي الجنات||عمران": [
    "https://yemenfuture.net/upimgs/images/YF2023-10-12-8803.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4f3/53c/6664f353c1d40755405226.jpg"
  ],
  "مدينة حوث التاريخية||عمران": [
    "https://upload.wikimedia.org/wikipedia/commons/5/5b/Amran_%28Gobernaci%C3%B3n%29_1987_15.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.criticalthreats.org/wp-content/uploads/2016/06/Yemen_Amran_20140709_main.jpg"
  ],
  "جبل ضين||عمران": [
    "https://almasdaronline.com/uploads/site_images/Aldeen%20-%20Amran-20140607-073113.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Amran_02.jpg/1280px-Amran_02.jpg?utm_source=sco.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "مدينة خمر التاريخية||عمران": [
    "https://upload.wikimedia.org/wikipedia/commons/3/31/%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%AE%D9%85%D8%B1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://yemenfuture.net/upimgs/news/YF2025-05-10-06-20-22-735961.jpg"
  ],
  "وادي خيوان||عمران": [
    "https://yemenat.net/wp-content/uploads/2016/02/%D9%88%D8%A7%D8%AF%D9%8A-%D8%AE%D9%8A%D9%88%D8%A7%D9%86.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/45/Amran.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل السودة||عمران": [
    "https://www.saba.ye/storage/larage/04HfigTlhlJqYMt3WAJCqiSuFBhyhgqF.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/4/4d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة عيال سريح||عمران": [
    "https://tdaween.com/wp-content/uploads/2024/12/%D9%82%D8%A8%D9%8A%D9%84%D8%A9-%D9%87%D9%85%D8%AF%D8%A7%D9%86-%D8%A7%D9%84%D9%8A%D9%85%D9%86%D9%8A%D8%A9-780x470.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/4/4d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن ظليمة||عمران": [
    "https://yemenfuture.net/upimgs/images/YF2023-10-13-6671.jpg",
    "https://www.saba.ye/storage/larage/15819524265e4aadaa682dd.gif"
  ],
  "مدينة المدان التاريخية||عمران": [
    "https://upload.wikimedia.org/wikipedia/commons/4/45/Amran.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/4/4d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "جبل الأهنوم||عمران": [
    "https://althawrah.ye/wp-content/uploads/2026/07/IMG_20260709_203942_729.jpg",
    "https://www.saba.ye/storage/larage/wqJjhKXkM2XaoHfa3YK2xZa_gs7_HLaN.jpg"
  ],
  "وادي شهارة||عمران": [
    "https://yemenfuture.net/upimgs/images/YF2025-03-14-4877.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/3/31/Shaharah_bridge.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل ثرة (عقبة ثرة)||أبين": [
    "https://www.yemenmonitor.com/wp-content/uploads/2025/06/%D8%B9%D9%82%D8%A8%D8%A9-%D8%AB%D8%B1%D8%A9.jpg",
    "https://abyanportal.org/media/landmarks/images/%D8%AC%D8%A8%D9%84_%D8%AB%D8%B1%D8%A9_6afb490e3fb96eddfb0fc0f2_image_0-cd2edcdb.webp"
  ],
  "مدينة لودر التاريخية||أبين": [
    "https://www.tehamapress.net/wp-content/uploads/2025/02/730854_2025-02-18-tehamapress.webp",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/9/9d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%A3%D8%A8%D9%8A%D9%86.jpg/500px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%A3%D8%A8%D9%8A%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "مدينة زنجبار||أبين": [
    "https://upload.wikimedia.org/wikipedia/commons/b/b6/Zinjibar%2C_2011.png?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/b/b6/Zinjibar%2C_2011.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي ضيقة||أبين": [
    "https://ainaden.com/public/storage/images-post/jZ5hvmfKcAzGZTm6EMN1LDxFbq6aZ7WLVfi0HR4E.jpg",
    "https://abyanportal.org/media/landmarks/images/%D8%AC%D8%A8%D9%84_%D8%AB%D8%B1%D8%A9_6afb490e3fb96eddfb0fc0f2_image_0-cd2edcdb.webp"
  ],
  "جبل كلد||أبين": [
    "https://manbaraden.com/photos/092025/68cd4000ca579.jpeg",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcR-weu2dAtynGlGhP5Rcvoe5Bwomyg0AhKl7lHn_H7xGUNCnIjX6rDlNC3lQeE6pSdBv4P0OnMFFfx0AYo"
  ],
  "مدينة جعار||أبين": [
    "https://sabanew.net/upload/thumbs/143888061134562715.jpg",
    "https://almasdaronline.com/uploads/site_images/zunjubar-abyan-yemen-20121014-202258.jpg"
  ],
  "شاطئ أحور||أبين": [
    "https://www.alayyam.info/uploads/content/1902/7PJYWL3P-LFWKAD/435345222.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%B3%D8%A7%D8%AD%D9%84_%D8%A7%D8%A8%D9%8A%D9%86_%D8%AB%D8%BA%D8%B1_%D8%A7%D9%84%D9%8A%D9%85%D9%86_%D8%A7%D9%84%D8%A8%D8%A7%D8%B3%D9%85_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات وادي خنفر||أبين": [
    "https://abyanportal.org/media/districts/images/%D8%AE%D9%86%D9%81%D8%B1_6a7734093c0caada115d85e4_image_0-4f5ea0af.webp",
    "https://www.alayyam.info/uploads/content/2508/ABUR6G4J-IZXCQ9-FC82/%D8%A7%D8%B6%D8%B1%D8%A7%D8%B1%20%D8%A7%D8%A8%D9%8A%D9%86000110.webp"
  ],
  "حصن باتيس التاريخي||أبين": [
    "https://www.aljazeera.net/wp-content/uploads/2012/11/17d09af7-1e87-4160-a443-5b7c33c9818c.jpeg?resize=686%2C457&quality=80",
    "https://www.alayyam.info/uploads/content/2110/8RNPUURJ-6FZRKQ-BD3D/%D8%B3%D9%8A%D9%88%D9%843.jpg"
  ],
  "مدينة مودية||أبين": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2026/08/%D9%85%D9%88%D8%AF%D9%8A%D8%A9-.jpg?fit=1001%2C561&ssl=1",
    "https://upload.wikimedia.org/wikipedia/commons/e/e1/%D9%85%D9%88%D8%AF%D9%8A%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة المحفد||أبين": [
    "https://www.alayyam.info/uploads/content/1710/763SM8ME-49WPZ2/763SM8M1-KXYUUF.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/San%27a03_flickr.jpg/500px-San%27a03_flickr.jpg.webp"
  ],
  "حصن بن عطاف||أبين": [
    "https://www.ypagency.net/wp-content/uploads/2018/12/%D8%AD%D8%B5%D9%86-%D8%B9%D8%B7%D9%8A%D8%A9-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9-%D8%AE%D9%86%D9%81%D8%B1-%D8%A3%D8%A8%D9%8A%D9%86-%D8%AA%D8%B9%D8%B0%D9%8A%D8%A8-%D9%88%D8%AD%D8%B4%D9%8A-%D9%84%D9%80-2-%D9%85%D9%88%D8%A7%D8%B7%D9%86%D9%8A%D9%86.jpg",
    "https://www.aden-city.net/UploadFiles/2024/Jun/20/0aac509b-2127-41d7-9ac0-804c1dab4e7a.jpg"
  ],
  "شاطئ أبين (منطقة الكود)||أبين": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/AbyanBeach.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%B3%D8%A7%D8%AD%D9%84_%D8%A7%D8%A8%D9%8A%D9%86_%D8%AB%D8%BA%D8%B1_%D8%A7%D9%84%D9%8A%D9%85%D9%86_%D8%A7%D9%84%D8%A8%D8%A7%D8%B3%D9%85_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ العارة||لحج": [
    "https://reefyemen.net/wp-content/uploads/2024/11/2024-11-01-21-49-48_1576101.jpg",
    "https://www.yemenmonitor.com/wp-content/uploads/2025/11/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%84%D8%AD%D8%AC.jpg"
  ],
  "شاطئ رأس العارة||لحج": [
    "https://www.alayyam.info/uploads/content/1901/7NOV8P2A-XW10V5/IMG_8477.gif",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%84%D8%AD%D8%AC.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل خرز||لحج": [
    "https://assets.misbar.com/styles/large_870x490/public/images/2026-11/alghlaf-lhj_0.jpg.webp?itok=oExFPaAp",
    "https://yemenat.net/wp-content/uploads/2026/11/540.jpg"
  ],
  "خور عميرة||لحج": [
    "https://www.aljazeera.net/wp-content/uploads/2026/11/1-1795600493.png?resize=1920%2C1203",
    "https://www.newsyemen.net/user_images/news/7fcb0456dd20b1bede20eaf492f74939.webp"
  ],
  "جبل المفلحي||لحج": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6f/Yafa.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%84%D8%AD%D8%AC.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل اليزيدي||لحج": [
    "https://www.alayyam.info/uploads/content/1708/7399W9C4-9GNCWW/7399ZI94-S95A9S.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/6/6f/Yafa.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي يهر||لحج": [
    "https://www.alayyam.info/uploads/content/0806/3EEPZ400-PU484B/Lahag.jpg",
    "https://yemenfuture.net/upimgs/images/YF2022-08-17-6710.jpg"
  ],
  "جبل العر (يافع)||لحج": [
    "https://cdn.hunaden.com/user_images/news/17-02-15-389224234.jpg",
    "https://alamree.net/images/jeball.jpg"
  ],
  "مدينة طور الباحة||لحج": [
    "https://www.aljazeera.net/wp-content/uploads/2026/11/8486sa4da-1794297117.jpg?resize=1544%2C1029&quality=65",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%84%D8%AD%D8%AC.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة حرض التاريخية||حجة": [
    "https://yemenfuture.net/upimgs/images/YF2024-06-19-219.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل وشحة||حجة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/77/Qala%CA%BFat_Alqahirah_Hajjah_%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9_%D8%AD%D8%AC%D8%A9_%2829729723%29.jpeg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/c/ce/Hajjah_01.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي لاعة||حجة": [
    "https://althawrah.ye/wp-content/uploads/2022/05/%D9%88%D8%A7%D8%AF%D9%8A.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/c/ce/Hajjah_01.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل شمر||حجة": [
    "https://suhail.net/userimages/almahwait1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة المحابشة||حجة": [
    "https://reefyemen.net/wp-content/uploads/2024/03/2024-03-28-21-32-10_1568889.jpg",
    "https://reefyemen.net/wp-content/uploads/2024/03/1.jpg"
  ],
  "وادي حيران||حجة": [
    "https://alwahdawi.net/userimages/2018/10/1538816336blobid1.jpg",
    "https://sabanew.net/upload/thumbs/153873017890327314.jpg"
  ],
  "وادي مور الأعلى||حجة": [
    "https://yemenpedia.com/uploads/articles/img_69e3ad364f6fb.jpg",
    "https://thewaterchannel.tv/wp-content/uploads/2021/03/wadisabid.jpg"
  ],
  "مدينة عبس||حجة": [
    "https://www.alsahil.net/uploads/news/10-17-22-6641398.jpg",
    "https://yemen.un.org/sites/default/files/styles/hero_header_2xl_1x/public/2025-08/Abs%20District%2C%20Yemen-%20A%20daily%20fight%20for%20survival%20for%20women%20and%20girls%20as%20food%20pipelines%20dry%20up%20and%20funding%20cuts%20deepen1.png?itok=-PtshmSH"
  ],
  "جبل كشر||حجة": [
    "https://alislah-ye.net/userimages/2019/03/1552379324blobid0.jpg",
    "https://althawrah.ye/wp-content/uploads/2019/03/%D8%AD%D8%AC%D9%87.jpg"
  ],
  "مدينة ميدي (القلعة العثمانية)||حجة": [
    "https://www.alayyam.info/uploads/content/2609/AREX8Q3Y-RNEL7K-60B7/%D8%AD%D8%AC%D8%A9.png",
    "https://humanaccess.org/images/2021/05/08/Hajjah%20Governorate.jpg"
  ],
  "جبل بني العوام||حجة": [
    "https://yemenfuture.net/upimgs/images/YF2025-02-12-5352.jpg",
    "https://www.saba.ye/storage/larage/dKuvissF8Xhrg0h1E4QPYbLjHl2v8o4z.jpg"
  ],
  "مدينة نجرة||حجة": [
    "https://upload.wikimedia.org/wikipedia/commons/c/ce/Hajjah_01.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي شرس||حجة": [
    "https://yemenfuture.net/upimgs/images/YF2023-10-04-6921.jpg",
    "https://atlasislamica.com/wp-content/uploads/229497892_86696fbcf3_o-FILEminimizer-768x1024-1.jpg"
  ],
  "مدينة قفل شمر||حجة": [
    "https://www.saba.ye/storage/larage/ed3ee6025a1e9261df55f014d4b6622c.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "جبل مبين||حجة": [
    "https://suhail.net/userimages/almahwait1.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-08-29-3507.jpg"
  ],
  "شاطئ حبل||حجة": [
    "https://reefyemen.net/wp-content/uploads/2026/09/2026-09-13-00-29-26_259366-683x1024.jpg",
    "https://english.news.cn/20230204/5dfde26755bf4362a3406ce3ca077cb4/202302045dfde26755bf4362a3406ce3ca077cb4_02255868-1f0c-4d1a-8509-9aab306e41fe.jpg"
  ],
  "مدينة كعيدنة||حجة": [
    "https://ygusswp.org/assets/uploads/media-uploader/large-whatsapp-image-2023-12-30-at-95840-pm-231704007520.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "محمية روش البحرية||سقطرى": [
    "https://travel2unlimited.com/wp-content/uploads/2020/03/91030253_10158399425673701_598473829789990912_n_10158399425663701.jpg",
    "https://www.socotra.cz/doc/videa_img/koupani2-8.jpg"
  ],
  "مغارة فوري||سقطرى": [
    "https://holmakhdar.org/wp-content/uploads/2013/05/Photo-credit-@adventuresoflilnicki-1024x1024.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/e/ed/Hoq_Cave%2C_Socotra_Island_%2850934614243%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي معنفه||سقطرى": [
    "https://yementourism.net/files/topics/cb06ee33-86e5-472d-9157-2a4f6488d65a.jpg",
    "https://yementourism.net/files/%D8%B1%D8%AD%D9%84%D8%A7%D8%AA%20%D9%88%D9%85%D8%BA%D8%A7%D9%85%D8%B1%D8%A7%D8%AA/1773462903090.jpg"
  ],
  "وادي ديكسم (الأخاديد الصخرية)||سقطرى": [
    "https://alpheratzmag.com/wp-content/uploads/GettyImages-1419301923-1024x683.jpg",
    "https://justwanderlustblog.com/wp-content/uploads/2025/09/socotra-tourism-wadi-kalesan-swimming-pool.jpg"
  ],
  "شاطئ حوم هيل (بركة السباحة الطبيعية)||سقطرى": [
    "https://almawqeapost.net/upimages/adds/23-05-2023-20161.jpg",
    "https://2socotra.com/wp-content/uploads/2025/06/homhil-plateau-park-swim-socotra.webp"
  ],
  "كثبان زاهق الرملية (نوجد)||سقطرى": [
    "https://msari.net/_next/image?url=https%3A%2F%2Ffirebasestorage.googleapis.com%2Fv0%2Fb%2Fmsariapp-v2.firebasestorage.app%2Fo%2Fwebsite%252Fblog%252Fsocotra-travel-tips%252Fcbe1295a-fbfd-4753-9fd3-e1cbf5bc8a36.jpg%3Falt%3Dmedia%26token%3D566be576-3b65-4c38-8fb7-6e9ac6dc9ec2&w=3840&q=75",
    "https://www.travelingsocotra.com/wp-content/uploads/2024/07/Socotra-island.jpg"
  ],
  "كهف دجوب||سقطرى": [
    "https://www.yementourism.net/files/topics/c55a1719-c1e4-42ed-9d5b-b02c40b28e31.jpg",
    "https://www.travelingsocotra.com/wp-content/uploads/2024/04/Digub-cave-Socotra.jpg"
  ],
  "محمية سكار البحرية||سقطرى": [
    "https://www.aljazeera.net/wp-content/uploads/2026/02/Socotra5-1770040540.jpg?resize=1920%2C1080",
    "https://sabanew.net/upload/thumbs/148537352996846659.jpg"
  ],
  "قلعة نقم||صنعاء": [
    "https://hudhud.org/wp-content/uploads/2025/04/%D9%82%D9%84%D8%B9%D8%A9-%D8%A7%D9%84%D9%82%D8%B4%D9%84%D8%A9.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/3/32/%D8%AC%D8%A8%D9%84_%D9%86%D9%82%D9%85_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات بني حشيش||صنعاء": [
    "https://althawrah.ye/wp-content/uploads/2023/05/232444590_145289537664449_2634203950284834038_n.jpg",
    "https://www.yemenipress.net/wp-content/uploads/2020/08/%D8%B9%D9%88%D8%AF%D8%A9-%D8%B9%D9%8A%D9%88%D9%86-%D9%88%D9%8A%D9%86%D8%A7%D8%A8%D9%8A%D8%B9-%D9%88%D8%B4%D9%84%D8%A7%D9%84%D8%A7%D8%AA-%D8%A5%D9%84%D9%89-%D8%B3%D8%A7%D8%A8%D9%82-%D8%B9%D9%87%D8%AF%D9%87%D8%A7-%D9%81%D9%8A-%D8%A8%D9%86%D9%8A-%D8%AD%D8%B4%D9%8A%D8%B4-%D8%A8%D8%B5%D9%86%D8%B9%D8%A7%D8%A14.jpg"
  ],
  "حصن عفاش (سنحان)||صنعاء": [
    "https://almasdaronline.com/uploads/site_images/b52-20130131-121940.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Bait_Baws_-_Sana%27a_%2816296502099%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي ضهر (قرية القابل)||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Wadi_Dahr_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.traveladventures.org/countries/yemen/images/wadi-dhahr01.jpg"
  ],
  "جبل كنن||صنعاء": [
    "https://almethaqnews.com/user_images/news/14-06-23-961470640.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/d0/%D9%82%D8%B1%D9%8A%D8%A9_%D9%86%D8%B9%D8%B6_%D9%85%D8%B9_%D8%AC%D8%A8%D9%84_%D9%83%D9%86%D9%86_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن الصمع||صنعاء": [
    "https://althawrah.ye/wp-content/uploads/2016/03/%D8%BA%D8%A7%D8%B1%D8%A7%D8%AA41-1.jpg",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/0/08/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "مدينة شبام الغراس||صنعاء": [
    "https://althawrah.ye/wp-content/uploads/2024/03/photo_2024-03-14_00-52-17.jpg",
    "https://www.alsahil.net/uploads/news/6b0ae63c0867d.webp"
  ],
  "وادي السر||صنعاء": [
    "https://holmakhdar.org//wp-content/uploads/2018/10/%D8%AD%D9%82%D9%88%D9%84-%D8%A7%D9%84%D8%A7%D8%B9%D9%86%D8%A7%D8%A8-%D9%81%D9%8A-%D9%88%D8%A7%D8%AF%D9%8A-%D8%A7%D9%84%D8%B3%D8%B1-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D9%87-%D8%A8%D9%86%D9%8A-%D8%AD%D8%B4%D9%8A%D8%B4-2016-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D8%B9%D9%84%D9%8A-%D9%85%D8%AD%D8%B1%D8%B2.jpg",
    "https://www.alsahil.net/uploads/news/6b0ae63c0867d.webp"
  ],
  "مدينة الروضة (صنعاء) ومسجدها التاريخي||صنعاء": [
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhjJBn3wQEDMr8HBSh1KZe17hzlSNpICRcyT4mSywI173QZPtOVBCWzRedyg7B2WoD-xuYizIkr8_IvS2VtTsHA2GEg873hGJyLl-IOq7PMIUj904u4XBE2EBAsW8b5TpQolt5hjdwNoPo/s1600/1592851615953355-0.png",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQFOV2BBZQ6WLRoDB-SS8HcyOmyO9a7uArjoMBlo-8ZDXiLE5tVO8-8bq90lJlpoe9PmV_sKcvfDRZA6P4"
  ],
  "جبل عيبان||صنعاء": [
    "https://mandabpress.com/user_images/news/03-09-18-57740694.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/3/32/%D8%AC%D8%A8%D9%84_%D9%86%D9%82%D9%85_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن بيت بوس||صنعاء": [
    "https://www.althawranews.net/wp-content/uploads/2015/09/14-01-29-438531596.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Bait_Baws_-_Sana%27a_%2816296502099%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة معين (قرية حاز التاريخية)||صنعاء": [
    "https://www.alndaa.net/uploads/topics/2024/05/alndaa-2024-05-21_18-38-21_061127-scaled.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Wadi_Dahr_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة خولان الطيال||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D8%B7%D9%8A%D8%A7%D9%84.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/0/08/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "جبل اللوز||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/c/ce/%D8%A7%D9%84%D8%B4%D8%B1%D8%A7%D9%88%D9%8A-%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D9%84%D9%88%D8%B2_%D8%AE%D9%88%D9%84%D8%A7%D9%86_-_%D8%A8%D9%86%D9%8A_%D8%B9%D9%85%D8%B1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D8%B7%D9%8A%D8%A7%D9%84.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "سد كمران||صنعاء": [
    "https://almasdaronline.com/uploads/site_images/10-05-04-21730074-20130407-204101.jpg",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcSVEU6vAip8PXbwTEWnM2id15mlyZ8PFHdb_KOo7Fd_o95K4jazIFuDuk_JdCC1OqR05KWAWbo5iXwxgB4"
  ],
  "مدينة مناخة (مركز جبل حراز)||صنعاء": [
    "https://yemenfuture.net/upimgs/images/YF2024-04-21-539.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Manakhah%2C_Haraz_Mountains%2C_Yemen_%284325549968%29.jpg/1280px-Manakhah%2C_Haraz_Mountains%2C_Yemen_%284325549968%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "قرية الهجرة (حراز)||صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/7/7b/Hajarah%2C_Haraz_Mountains%2C_Yemen_%284324651179%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.thecandytrail.com/wp-content/uploads/2020/02/haraz-mountain-villages-yemen.jpg"
  ],
  "حصن كاهل (حراز)||صنعاء": [
    "https://yemenfuture.net/upimgs/images/YF2023-10-25-4082.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-10-25-8626.jpg"
  ],
  "وادي الحيمة الخارجية||صنعاء": [
    "https://www.yamanyoon.com/wp-content/uploads/2021/11/1636814560618fcee0b9c22-1024x768.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-05-05-7734.jpg"
  ],
  "شلالات وادي الحيمة||صنعاء": [
    "https://yemenfuture.net/upimgs/images/YF2022-09-04-7793.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-05-05-7734.jpg"
  ],
  "جبل صعفان||صنعاء": [
    "https://reefyemen.net/wp-content/uploads/2025/08/2025-08-23-03-42-59_1600468.jpg",
    "https://www.thecandytrail.com/wp-content/uploads/2020/02/haraz-mountain-villages-yemen.jpg"
  ],
  "شلالات وادي ظمي||ذمار": [
    "https://yemenfreedom.net/uploads/news/1691750963868371.jpg",
    "https://yemenfuture.net/upimgs/images/YF2022-09-04-7793.jpg"
  ],
  "جبل اللسي (الينابيع الحارة)||ذمار": [
    "https://almawqeapost.net/upimages/news/Almawqea2025-06-20-07-15-22-367290.jpg",
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc180f_66b26380049b22dcd8372f94_%25D8%25A8%25D8%25A7%25D8%25B1%25D9%2588%25D8%25AF%2520%25D8%25AD%25D8%25B5%25D9%2586%2520%25D8%25A7%25D9%2584%25D9%2584%25D8%25B3%25D9%258A%2520%25D8%25A8%25D8%25B0%25D9%2585%25D8%25A7%25D8%25B11.jpeg"
  ],
  "مدينة هران الأثرية||ذمار": [
    "https://ibbpost.net/attachments/ada36152221451944.jpg",
    "https://archiqoo.com/images/gallery/dhamar_al_qarn_fort.jpg"
  ],
  "حمام اللسي البخاري||ذمار": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc180f_66b26380049b22dcd8372f94_%25D8%25A8%25D8%25A7%25D8%25B1%25D9%2588%25D8%25AF%2520%25D8%25AD%25D8%25B5%25D9%2586%2520%25D8%25A7%25D9%2584%25D9%2584%25D8%25B3%25D9%258A%2520%25D8%25A8%25D8%25B0%25D9%2585%25D8%25A7%25D8%25B11.jpeg",
    "https://almawqeapost.net/upimages/news/Almawqea2025-06-20-07-15-22-367290.jpg"
  ],
  "مدينة عنس التاريخية||ذمار": [
    "https://saba.ye/storage/medium/kKk8Ew0qs4KhbkkdUOEXee8atK8q1N7G.jpg",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcQ2_eyX0eZoN9KmL96WXFeDXI5Vg4QxatNqL8z_2pUOMNb-fY66_z-J_z2yz_v-AjBOwFSYCDswQMpr0AA"
  ],
  "وادي الحار (آنس)||ذمار": [
    "https://www.dhamarnews.com/wp-content/uploads/2016/03/1-16.jpg",
    "https://www.alsomoud.com/wp-content/uploads/2019/01/%D8%AE%D8%B1%D9%8A%D8%B7%D8%A9-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A7%D8%AA-%D8%B0%D9%85%D8%A7%D8%B1.jpg"
  ],
  "فندق الكريستال (ذمار)||ذمار": [
    "https://www.dhamarnews.com/wp-content/uploads/2021/06/photo_2021-06-07_20-42-33.jpg",
    "https://www.hotel-l-s.com/images/resource/video-img.jpg"
  ],
  "حديقة الثورة (ذمار)||ذمار": [
    "https://althawrah.ye/wp-content/uploads/2021/05/%D8%A7%D9%81%D8%AA%D8%AA%D8%A7%D8%AD-%D8%AB%D9%84%D8%A7%D8%AB-%D8%AD%D8%AF%D8%A7%D8%A6%D9%82-%D8%B9%D8%A7%D9%85%D8%A9-%D8%A8%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B0%D9%85%D8%A7%D8%B1.jpg",
    "https://yemeneco.org/wp-content/uploads/2024/04/YEMEN-scaled.gif"
  ],
  "سد وادي الديوان||ذمار": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2026/09/1781113115778.jpg?fit=1080%2C608&ssl=1",
    "https://upload.wikimedia.org/wikipedia/commons/8/85/%D8%B3%D8%AF_%D8%A3%D8%B6%D8%B1%D8%B9%D9%87.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل إسبيل||ذمار": [
    "https://yemenat.net/wp-content/uploads/2015/12/%D8%B1%D8%AF%D8%A7%D8%B9.jpg",
    "https://www.khbr.me/system/uploads/news/10-18-14-3340790jpeg"
  ],
  "جبل ضوران آنس||ذمار": [
    "https://www.dhamarnews.com/wp-content/uploads/2018/10/photo_%D9%A2%D9%A0%D9%A1%D9%A8-%D9%A1%D9%A0-%D9%A0%D9%A4_%D9%A1%D9%A8-%D9%A4%D9%A7-%D9%A5%D9%A7.jpg",
    "https://www.saba.ye/storage/larage/010dd9fa70a98a86484463c7247a2b4b.jpg"
  ],
  "حصن قاع الحقل||ذمار": [
    "https://archiqoo.com/images/gallery/dhamar_al_qarn_fort.jpg",
    "https://www.dhamarnews.com/wp-content/uploads/2016/03/9.jpg"
  ],
  "مدينة معبر التاريخية||ذمار": [
    "https://www.ypagency.net/wp-content/uploads/2019/11/%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B0%D9%85%D8%A7%D8%B1-%D8%B5%D9%88%D8%B1%D8%A9-%D8%AE%D8%A7%D8%B5%D8%A9-%D9%88%D9%83%D8%A7%D9%84%D8%A9-%D8%A7%D9%84%D8%B5%D8%AD%D8%A7%D9%81%D8%A9-%D8%A7%D9%84%D9%8A%D9%85%D9%86%D9%8A%D8%A9.jpg",
    "https://www.ypagency.net/wp-content/uploads/2019/09/%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B0%D9%85%D8%A7%D8%B1-%D8%B5%D9%88%D8%B1%D8%A9-%D8%AE%D8%A7%D8%B5%D8%A9-%D9%88%D9%83%D8%A7%D9%84%D8%A9-%D8%A7%D9%84%D8%B5%D8%AD%D8%A7%D9%81%D8%A9-%D8%A7%D9%84%D9%8A%D9%85%D9%86%D9%8A%D8%A9-750x430.jpg"
  ],
  "مطعم التاج الذهبي||ذمار": [
    "https://www.ansarollah.com.ye/uploads/topics/wp-content/uploads/2020/12/photo_%D9%A2%D9%A0%D9%A2%D9%A0-%D9%A1%D9%A2-%D9%A1%D9%A3_%D9%A1%D9%A9-%D9%A3%D9%A4-%D9%A0%D9%A0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Art1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل وصاب العالي||ذمار": [
    "https://yemenfuture.net/upimgs/images/YF2024-09-01-9582.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiYciog8zC4qY8sEO8s0-IlOCC71vngMMHAyotIr1WHrHohhqoulJu_HTKJ_GbeZJgQA6n4_oglWbnKPxki2A9kjJPX4m5xABfDmkk6XXavbcMCstksGEP73dB2CjmIRKLH-CF95G5INU4/s1600/%25D9%2585%25D8%25AF%25D9%258A%25D8%25B1%25D9%258A%25D8%25A9+%25D9%2588%25D8%25B5%25D8%25A7%25D8%25A8+%25D8%25A7%25D9%2584%25D8%25B9%25D8%25A7%25D9%2584%25D9%258A.jpg"
  ],
  "وادي زبيد الأعلى (وصاب السافل)||ذمار": [
    "https://www.maribpress.net/wp-content/uploads/2020/09/%D8%AA%D8%B4%D9%83%D9%8A%D9%84-%D9%84%D8%AC%D9%86%D8%A9-%D9%85%D8%AC%D8%AA%D9%85%D8%B9%D9%8A%D8%A9-%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D8%A9-%D9%88%D8%A7%D8%AF%D9%8A-%D8%B2%D8%A8%D9%8A%D8%AF-%D9%88%D8%B1%D9%88%D8%A7%D9%81%D8%AF%D9%87-%D9%81%D9%8A-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9-%D9%88%D8%B5%D8%A7%D8%A8-%D8%A7%D9%84%D8%B3%D8%A7%D9%81%D9%84-%D8%A8%D8%B0%D9%85%D8%A7%D8%B11-750x430.jpg",
    "https://althawrah.ye/wp-content/uploads/2025/11/IMG_20251109_182608_703.jpg"
  ],
  "مدينة الحداء التاريخية||ذمار": [
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiBicc2S7n_Rkg7mbQMt3WbUgFu_7D_2ZS5YL0-x5Iw5viU5Pyjnkh4sGwd_26DzJ6CPCaM7tdppIY6zYa3HdTV-bcAhWt8HOd6UatA16rLV23Y6H6CqGdQlJ1Vhrw5gvlC8PHAcDbqt4k/s1600/%25D9%2585%25D9%2580%25D9%2580%25D9%2580%25D9%2580%25D8%25AF%25D9%258A%25D8%25B1%25D9%258A%25D8%25A9+%25D8%25A7%25D9%2584%25D8%25AD%25D8%25AF%25D8%25A7%25D8%25A1.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/9/9d/%D8%AD%D9%8A%D8%AF_%D8%A7%D9%84%D9%83%D9%85%D9%8A%D9%85.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل الدار||ذمار": [
    "https://www.dhamarnews.com/wp-content/uploads/2026/11/photo_3_2026-11-19_21-49-09.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/4c/Location_of_Dhamar.svg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة جهران (قاع جهران)||ذمار": [
    "https://www.almasirahnews.com/wp-content/uploads/2019/12/%D9%82%D8%A7%D8%B9-%D8%AC%D9%87%D8%B1%D8%A7%D9%86.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhknU0gETJ_0oN88BhR3sWndGmQSKTVjHiMRjUkqQNGtD7O8DG4-xvxe7VlBgvL5ioTf0vxXauk4g5fRGZty7o965i76kKRfSjgeWRZZzExxDGwus0Mu-bZZ0KMjeGEpq7xG1t0yA3i5gU/s1600/%25D9%2585%25D9%2580%25D9%2580%25D9%2580%25D9%2580%25D8%25AF%25D9%258A%25D8%25B1%25D9%258A%25D8%25A9+%25D8%25AC%25D9%2587%25D8%25B1%25D8%25A7%25D9%2586.jpg"
  ],
  "فندق السعادة (ذمار)||ذمار": [
    "https://www.dhamarnews.com/wp-content/uploads/2021/06/photo_2021-06-07_20-42-33.jpg",
    "https://www.hotel-l-s.com/images/resource/video-img.jpg"
  ],
  "مدينة المنار (حمامات آنس)||ذمار": [
    "https://www.dhamarnews.com/wp-content/uploads/2018/10/photo_%D9%A2%D9%A0%D9%A1%D9%A8-%D9%A1%D9%A0-%D9%A0%D9%A4_%D9%A1%D9%A8-%D9%A4%D9%A7-%D9%A5%D9%A7.jpg",
    "https://www.motabaat.com/wp-content/uploads/2015/07/%D8%B0%D9%85%D8%A7%D8%B1-%D8%AD%D9%85%D8%A7%D9%85-%D8%B9%D9%84%D9%8A.jpg"
  ],
  "حصن الغراب (بئر علي)||شبوة": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc03a5_%D8%AD%D8%B5%D9%86%20%D8%BA%D8%B1%D8%A7%D8%A8%201.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/8/87/Bir_Ali-Shabwah.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي يشبم||شبوة": [
    "https://www.independentarabia.com/sites/default/files/styles/1368x911/public/article/mainimage/2023/05/11/756371-1582966800.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/Habban_Shabwa_27th_December_1993.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة نصاب التاريخية||شبوة": [
    "https://shabwa-gov.com/wp-content/uploads/2021/02/background-image.jpg",
    "https://shabwa-gov.com/wp-content/uploads/2023/02/10-scaled.jpg"
  ],
  "شاطئ بالحاف||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/0/08/BirAli_Crater.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://suhail.net/userimages/2020/09/1601398130blobid0.jpg"
  ],
  "مدينة عزان التاريخية||شبوة": [
    "https://reefyemen.net/wp-content/uploads/2023/12/2024-01-25-11-11-28_1566578.jpg",
    "https://shabwahalyoum.com/photos/062023/6494629426121.jpeg"
  ],
  "وادي ميفعة||شبوة": [
    "https://shabwa-gov.com/wp-content/uploads/2021/02/background-image.jpg",
    "https://gadm.org/img/480/gadm/YEM/shabwah/mayfaa/YEM_shabwah_mayfaa_adm1_divs.png"
  ],
  "وادي ضراء||شبوة": [
    "https://www.alayyam.info/uploads/content/1410/5YVSO6I7-GNL7EG/dara.jpg",
    "https://reefyemen.net/wp-content/uploads/2025/01/2025-01-30-22-51-25_1581183.jpg"
  ],
  "مدينة الروضة التاريخية||شبوة": [
    "https://shabwa-gov.com/wp-content/uploads/2021/02/background-image.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-10-29-1948.jpg"
  ],
  "جبل الكور||شبوة": [
    "https://yeniyemen.net/UploadControl/UploadImages_News/picture/2025/05/A5T_23_05_2025_07_39_49.webp",
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/%D8%B1%D8%A8%D8%A7%D8%B7_%D8%A7%D9%84%D8%B4%D9%82%D8%A7%D8%B9_.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي ترج||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/%D8%B1%D8%A8%D8%A7%D8%B7_%D8%A7%D9%84%D8%B4%D9%82%D8%A7%D8%B9_.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://reefyemen.net/wp-content/uploads/2025/01/2-1.jpg"
  ],
  "مدينة الصعيد التاريخية||شبوة": [
    "https://sanaacenter.org/wp-content/uploads/2020/11/137-Shabwa-overview-Photo-by-Ammar-al-Aulaqi-1-1-1200x630.jpg",
    "https://shabwa-gov.com/wp-content/uploads/2023/02/1-6-scaled.jpg"
  ],
  "حصن نقوب||شبوة": [
    "https://reefyemen.net/wp-content/uploads/2025/01/shh.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/1a/Approching-Beihan_1967_TG.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة رضوم الساحلية||شبوة": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2025/01/01JJ6Y7QX4C5A750AGQ2QZ9QC0.jpg?fit=600%2C350&ssl=1",
    "https://i.ytimg.com/vi/iWPTQl0LLO0/maxresdefault.jpg"
  ],
  "جزيرة حلائية (بئر علي)||شبوة": [
    "https://ziadahmed1.wordpress.com/wp-content/uploads/2013/12/32634_680184341996904_2081919955_n-1.jpg",
    "https://www.alayyam.info/uploads/content/2606/ANG64SI1-8SE77U-59FB/%D8%A8%D9%8A%D8%B103.webp"
  ],
  "وادي مرخة||شبوة": [
    "https://shabwa-gov.com/wp-content/uploads/2023/02/13-10-1024x577.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/%D8%B1%D8%A8%D8%A7%D8%B7_%D8%A7%D9%84%D8%B4%D9%82%D8%A7%D8%B9_.jpg/1280px-%D8%B1%D8%A8%D8%A7%D8%B7_%D8%A7%D9%84%D8%B4%D9%82%D8%A7%D8%B9_.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "مدينة عتق (المتحف الوطني)||شبوة": [
    "https://sabanew.net/upload/thumbs/148008083623873322.jpg",
    "http://www.sabanew.net/upload/thumbs/f87632020839e6e8bdf2aff3145fce3e.png"
  ],
  "وادي بلحاف الساحلي||شبوة": [
    "https://upload.wikimedia.org/wikipedia/commons/0/08/BirAli_Crater.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://suhail.net/userimages/2020/09/1601398130blobid0.jpg"
  ],
  "مدينة ميفع التاريخية||شبوة": [
    "https://shabwa-gov.com/wp-content/uploads/2021/02/background-image.jpg",
    "https://shabwahalyoum.com/photos/102020/5f8bb842876c3.jpeg"
  ],
  "مدينة الحديدة القديمة (حارة اليمن)||الحديدة": [
    "https://www.aljazeera.net/wp-content/uploads/2025/07/GettyImages-813102956-1752038190.jpg?resize=1920%2C1440",
    "https://althawrah.ye/wp-content/uploads/2025/11/IMG_20251124_182850_364.jpg"
  ],
  "جزيرة الطير||الحديدة": [
    "https://www.alayyam.info/uploads/content/0710/34EN0G00-1RRS5Z/VOLCANO2.jpg",
    "https://www.alayyam.info/uploads/content/0710/34EN0G00-1RRS5Z/VOLCANO1.jpg"
  ],
  "شاطئ الطائف (الدريهمي)||الحديدة": [
    "https://www.dhamarnews.com/wp-content/uploads/2015/10/%D8%A7%D9%84%D8%B5%D9%8A%D8%A7%D8%AF%D9%8A%D9%86.jpg",
    "https://www.alsahil.net/uploads/files/%D8%B71.jpg"
  ],
  "مدينة حيس التاريخية (صناعة الفخار)||الحديدة": [
    "https://www.sada-alsahel.net/UploadFiles/2023/May/08/c919b9a4-6e35-4059-ab18-d624f1b5ea70.jpg",
    "https://www.2dec.net/uploads/news/06-24-21-3378687.jpg"
  ],
  "مدينة بيت الفقيه التاريخية||الحديدة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/7e/Bayt_al-Faqih_market.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://alamree.net/hodeidah/hod-7.jpg"
  ],
  "جبل راس||الحديدة": [
    "https://images.cdn-files-a.com/uploads/1998883/2000_5c8a68ef21ca6.jpg",
    "https://www.tihamahnews.com/wp-content/uploads/2025/12/IMG_20251213_170732_997.jpg"
  ],
  "شاطئ الكدن||الحديدة": [
    "https://alraseefpress.net/images/2024/02/20/img-20240220-wa0006.jpg",
    "http://media.alalam.ir/uploads/855x495/2019/01/07/154688311546629400.jpg"
  ],
  "شاطئ رأس عيسى||الحديدة": [
    "https://www.aljazeera.net/wp-content/uploads/2026/12/1896449.jpeg-1796215746.webp?resize=1465%2C977&quality=65",
    "https://www.aljazeera.net/wp-content/uploads/2024/02/cln-1707470671.jpg?resize=1920%2C1080&quality=80"
  ],
  "فندق الساحل الذهبي (الحديدة)||الحديدة": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJ1yCcZAA5BRYRlKnRpQXAxZ4/0.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJAxVvV5Q7BRYRYozEGNfgG20/1.jpg"
  ],
  "وادي السردود||الحديدة": [
    "https://yemenfuture.net/upimgs/images/YF2021-06-27-7204.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Al_Hudaydah_Market%2C_Yemen_%2811042765095%29.jpg/330px-Al_Hudaydah_Market%2C_Yemen_%2811042765095%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "مدينة باجل التاريخية||الحديدة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Bajel_1928.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.alayyam.info/uploads/content/0612/2T0JMYO0-6VJT46/kalaha.jpg"
  ],
  "جزيرة الفشت||الحديدة": [
    "https://yemendiscover.com/wp-content/uploads/2023/10/%D8%A7%D9%84%D8%AC%D8%B2%D8%B1-%D8%A7%D9%84%D9%81%D8%B4%D8%AA-1.png.webp",
    "https://yemendiscover.com/wp-content/uploads/2023/10/%D8%A7%D9%84%D8%AC%D8%B2%D8%B1-%D8%A7%D9%84%D8%BA%D8%B6%D8%B1%D9%8A%D9%86-1.png.webp"
  ],
  "مدينة المنصورية||الحديدة": [
    "https://www.yemenipress.net/wp-content/uploads/2021/11/%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9-%D8%A7%D9%84%D8%AC%D8%B9%D9%81%D8%B1%D9%8A.jpg",
    "https://www.tihamahnews.com/wp-content/uploads/2026/06/IMG_20260629_193014_953.jpg"
  ],
  "شاطئ الدريهمي||الحديدة": [
    "https://hodnews.com/wp-content/uploads/2019/05/22-2.jpg",
    "https://alamalika.net/site/wp-content/uploads/2019/11/IMG-20191026-WA0128-2.jpg"
  ],
  "مطعم ومقهى شواطئ الحديدة||الحديدة": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJI6btrW47BRYRwBLbiA5Q8R8/0.jpg",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcRcHg290-BCZES5gCUoOJpXuJhM502y7iT9sXxKAMk2AjhwCHyuPNVQwrL9-hUMpuAxqKjbO1a4UqIqyfE"
  ],
  "مدينة الزيدية||الحديدة": [
    "https://althawrah.ye/wp-content/uploads/2015/09/12-09-02-837814704.jpg",
    "https://akhbaralyom.net/userimages/2000/2100/3100/3104/t88.jpg"
  ],
  "شاطئ القطيع||الحديدة": [
    "https://hodnews.com/wp-content/uploads/2020/02/22.jpg",
    "https://www.aljazeera.net/wp-content/uploads/2019/01/5fe45761-08e1-4abf-b82e-ad96186e06dc.jpeg?resize=570%2C380&quality=80"
  ],
  "مدينة القناوص||الحديدة": [
    "https://www.yemenipress.net/wp-content/uploads/2019/10/photo_%D9%A2%D9%A0%D9%A1%D9%A9-%D9%A1%D9%A0-%D9%A0%D9%A2_%D9%A1%D9%A7-%D9%A3%D9%A1-%D9%A0%D9%A5.jpg",
    "https://www.saba.ye/storage/medium/fhSq50HgdvqiEDOsuSjsV3KYafUaSPpp.jpg"
  ],
  "مطعم خيرات البحر||الحديدة": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJozMO_A7bAxYRT5kVytoLxJc/0.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJI6btrW47BRYRwBLbiA5Q8R8/0.jpg"
  ],
  "حديقة الثورة (الحديدة)||الحديدة": [
    "https://althawrah.ye/wp-content/uploads/2023/07/555.jpg",
    "https://althawrah.ye/wp-content/uploads/2021/09/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D8%A7%D9%84%D8%B4%D8%B9%D8%A8.jpg"
  ],
  "حصن الدملؤة||تعز": [
    "https://upload.wikimedia.org/wikipedia/commons/0/07/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D8%B5%D9%88%D8%B1%D8%A9_%D8%A7%D9%88_%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%AF%D9%85%D9%84%D8%A4%D8%A9_%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%D9%8A%D8%A9_%D9%81%D9%8A_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D8%B5%D9%84%D9%88_%D8%AA%D8%B9%D8%B2.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://reefyemen.net/wp-content/uploads/2024/02/2024-02-11-19-15-17_1568018.jpg"
  ],
  "وادي الضباب||تعز": [
    "https://reefyemen.net/wp-content/uploads/2024/11/p-1.jpg",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQshZWNWPWyNQLXgChx9sJk7Eh6sLxgDC8Hwa5vXxDKSYgu4Dr1a1cD6yhb4l8GlPpV-A9rmVE1oZRdBh0"
  ],
  "شلالات بني شيبة||تعز": [
    "https://yemenfreedom.net/uploads/news/16912242339539031.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-07-04-4202.jpg"
  ],
  "المدرسة الأشرفية||تعز": [
    "https://althawrah.ye/wp-content/uploads/2018/09/%D8%A7%D9%84%D9%85%D8%AF%D8%B1%D8%B3%D9%87.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-05-28-9022.jpg"
  ],
  "المدرسة المظفرية||تعز": [
    "https://upload.wikimedia.org/wikipedia/commons/c/c7/The_Mussaffar_Mosque_in_Taiz.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://althawrah.ye/wp-content/uploads/2022/04/%D8%AC%D8%A7%D9%85%D8%B9.jpg"
  ],
  "فندق السعيد (تعز)||تعز": [
    "https://ak-d.tripcdn.com/images/fd/hotelintl/g2/M08/87/0A/CghzgFU9BbGAOirrAAGHYbBJWAQ636_R_960_660_R5_D.webp",
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcRNakQuChy8mT7yjU4qZpDfw02qkEPbg-LOWY2PjjAdEUhhu3VTWNZxMoCEU60Mxo-f3xU0urUZHWtIgXQ"
  ],
  "مطعم العندليب||تعز": [
    "https://www.alaraby.co.uk/sites/default/files/2024-05/TT2.jpg",
    "https://api.belqees.net/media/Socaity/2022-09-23/poster/Socaity-%D8%AF%D8%A7%D8%B1%D9%83-%D8%A7%D9%88%D9%84-%D9%85%D9%82%D9%87%D9%89-%D8%AE%D8%A7%D8%B5-%D8%A8%D8%A7%D9%84%D9%86%D8%B3%D8%A7%D8%A1-%D9%81%D9%8A-%D8%AA%D8%B9%D8%B2.webp"
  ],
  "وادي رسيان||تعز": [
    "https://reefyemen.net/wp-content/uploads/2024/07/2024-07-30-15-36-48_1572142.jpg",
    "https://reefyemen.net/wp-content/uploads/2024/06/00.jpg"
  ],
  "جبل حبشي||تعز": [
    "https://yemenfuture.net/upimgs/images/YF2024-08-08-3320.jpg",
    "https://almethaqnews.com/user_images/news/04-09-26-732860313.jpg"
  ],
  "حصن المنصورة (الحجرية)||تعز": [
    "https://reefyemen.net/wp-content/uploads/2024/02/2024-02-11-19-15-17_1568018.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D8%B5%D9%88%D8%B1%D8%A9_%D8%A7%D9%88_%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%AF%D9%85%D9%84%D8%A4%D8%A9_%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%D9%8A%D8%A9_%D9%81%D9%8A_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D8%B5%D9%84%D9%88_%D8%AA%D8%B9%D8%B2.jpg/500px-%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D8%B5%D9%88%D8%B1%D8%A9_%D8%A7%D9%88_%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%AF%D9%85%D9%84%D8%A4%D8%A9_%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%D9%8A%D8%A9_%D9%81%D9%8A_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D8%B5%D9%84%D9%88_%D8%AA%D8%B9%D8%B2.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "مدينة التربة (الحجرية)||تعز": [
    "https://suhail.net/userimages/2026/09/1790710445blobid0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/6/60/%D9%85%D9%86%D8%B7%D9%82%D8%A9_%D8%A7%D9%84%D8%AD%D8%AC%D8%B1%D9%8A%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات وادي البركاني||تعز": [
    "https://almawqeapost.net/upimages/adds/13-03-2022-51951.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-02-18-3316.jpg"
  ],
  "جبل سامع||تعز": [
    "https://www.alsahil.net/uploads/news/03-14-21-5232545.jpg",
    "https://marebpress.com/userimages/Image/tours/601388522_9ba3d6c608.jpg"
  ],
  "مطعم البيت اليمني||تعز": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJE7MEKnRvHBYRcSs-oWmNJDY/0.jpg",
    "https://www.alaraby.co.uk/sites/default/files/2024-05/TT2.jpg"
  ],
  "فندق برج السعيد (تعز)||تعز": [
    "https://ak-d.tripcdn.com/images/fd/hotelintl/g2/M08/87/0A/CghzgFU9BbGAOirrAAGHYbBJWAQ636_R_960_660_R5_D.webp",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJBfL7o8luHBYRLqQM73qP21c/0.jpg"
  ],
  "مطعم القلعة||تعز": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcTkGen4BISrNKZXiO4XN36SmQb0yRlQ-VC_gFVPNBtnVXL6VJLFTS1rNmya0H_tcdeTaxIe0sWoWK6xwQY",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJE7MEKnRvHBYRcSs-oWmNJDY/0.jpg"
  ],
  "حديقة الثورة (تعز)||تعز": [
    "https://althawrah.ye/wp-content/uploads/2026/03/VJj-AEAovkVoNp4FFtU8c3Q_BHVjAWuw.jpg",
    "https://www.alaraby.co.uk/sites/default/files/2024-06/122.jpg"
  ],
  "حصن يفاعة||تعز": [
    "https://www.alaraby.co.uk/sites/default/files/2024-08/9_3.jpg",
    "https://www.alayyam.info/uploads/content/2408/9WW16LXA-C5HOJA-EEDE/%D9%82%D9%84%D8%B9%D8%A922.webp"
  ],
  "حصن شرف||تعز": [
    "https://reefyemen.net/wp-content/uploads/2026/07/2026-07-26-19-49-22_095362.jpg",
    "https://reefyemen.net/wp-content/uploads/2026/07/2026-07-26-19-30-03_094203.jpg"
  ],
  "مدينة حيفان||تعز": [
    "https://yemenfuture.net/upimgs/images/YF2021-07-25-6953.jpg",
    "https://saba.ye/storage/medium/vezfckHXFsrW0smZNC63IJ3W3rZexMmr.jpg"
  ],
  "وادي الوازعية||تعز": [
    "https://yemenfuture.net/upimgs/images/YF2022-08-25-2947.jpeg",
    "https://www.skynewsarabia.com/images/v1/2026/10/05/1896318/800/450/1-1896318.jpeg"
  ],
  "فندق قصر تعز||تعز": [
    "https://alharf28.com/UploadControl/UploadImages_News/picture/2023/02/A2T_04_02_2023_08_42_54.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJBfL7o8luHBYRLqQM73qP21c/0.jpg"
  ],
  "مدينة ماوية||تعز": [
    "https://upload.wikimedia.org/wikipedia/commons/8/88/%D9%88%D8%A7%D8%AF%D9%8A_%D9%87%D9%85%D9%8A%D8%B1%D9%8A%D9%85-%D9%85%D8%A7%D9%88%D9%8A%D8%A9_%D8%AA%D8%B9%D8%B2_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yemenipress.net/wp-content/uploads/2025/04/%D9%82%D8%A8%D8%A7%D8%A6%D9%84-%D9%85%D8%A7%D9%88%D9%8A%D8%A9.png"
  ],
  "فندق التاج (تعز)||تعز": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJTZrFqtpuHBYR0pNYQ1VRgNw/0.jpg",
    "https://www.alshihabtec.com/wp-content/uploads/2025/06/CDM-4.jpeg"
  ],
  "شلالات جبل العود||إب": [
    "https://www.yementourism.net/files/topics/89265167-a34b-406b-88e9-d688e72ee1ec.jpg",
    "https://yementourism.net/files/topics/841b2467-18d0-4577-bd8f-24ca36f03ec8.jpg"
  ],
  "مدينة يريم التاريخية||إب": [
    "https://www.yemenipress.net/wp-content/uploads/19389879_1435297819884210_2099644524_n.jpg",
    "https://yemenfuture.net/upimgs/images/YF2025-06-16-637.jpg"
  ],
  "سد وادي السحول||إب": [
    "https://www.yemenmonitor.com/wp-content/uploads/2023/06/%D8%A7%D9%84%D8%B3%D8%AF2-720x470.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/55a/aa5/66655aaa506f0363224356.jpg"
  ],
  "جبل ربي||إب": [
    "https://www.albayan.ae/assets/archives/images/2022/05/28/4444932.JPG",
    "https://i.ytimg.com/vi/XUfzG4vcnPM/maxresdefault.jpg",
    "http://laamedia.com/Upload/news/pic2018/laamedia.net.111000000bvn66699o76665001111.jpg"
  ],
  "مدينة القاعدة||إب": [
    "https://almasdaronline.com/uploads/site_images/alqaeda-city-in-Ibb-in-Yemen-20121220-205952.jpg",
    "https://almasdaronline.com/uploads/site_images/%D8%A5%D8%A8..-%D8%B4%D8%A7%D8%B1%D8%B9-%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%A7%D9%84%D9%82%D8%A7%D8%B9%D8%AF%D8%A9-%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%B3%D9%8A-%D9%85%D8%B3%D8%AA%D9%86%D9%82%D8%B9-%D8%B7%D9%8A%D9%86%D9%8A-%D9%83%D8%A8%D9%8A%D8%B1-%D8%A8%D9%81%D8%B9%D9%84-%D9%85%D9%8A%D8%A7%D9%87-%D8%A7%D9%84%D8%A3%D9%85%D8%B7%D8%A7%D8%B1-%D9%88%D8%B7%D9%81%D8%AD-%D8%A7%D9%84%D9%85%D8%AC%D8%A7%D8%B1%D9%8A.jpg"
  ],
  "مدينة ذو جبلة قصر الملكة أروى||إب": [
    "https://upload.wikimedia.org/wikipedia/commons/d/d7/Queen_Arwa_al-_Sulaihi_Palace_1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/b/bc/Jibla02_flickr.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "الجامع الكبير بجبلة||إب": [
    "https://upload.wikimedia.org/wikipedia/commons/6/61/Queen_Arwa_Mosque_-_Jibla.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "http://ibbpost.net/attachments/49427dc7233344428.jpg"
  ],
  "وادي ميتم||إب": [
    "https://holmakhdar.org/wp-content/uploads/2013/08/%D9%81%D9%8A-%D9%85%D9%81%D8%B1%D9%82-%D9%85%D9%8A%D8%AA%D9%85-%D8%A5%D8%A8-%D8%B1%D9%8A-%D8%A7%D9%84%D8%AE%D8%B6%D8%A7%D8%B1-%D9%85%D9%86-%D9%85%D9%8A%D8%A7%D9%87-%D8%A7%D9%84%D8%B5%D8%B1%D9%81-%D8%A7%D9%84%D8%B5%D8%AD%D9%8A-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-%D8%B3%D9%88%D8%B4%D9%84-%D9%85%D9%8A%D8%AF%D9%8A%D8%A7.jpg",
    "https://holmakhdar.org/wp-content/uploads/2013/08/%D9%85%D9%8A%D8%A7%D9%87-%D8%A7%D9%84%D8%B5%D8%B1%D9%81-%D8%A7%D9%84%D8%B5%D8%AD%D9%8A-%D9%81%D9%8A-%D9%85%D9%81%D8%B1%D9%82-%D9%85%D9%8A%D8%AA%D9%85-%D8%A5%D8%A8-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D9%85.%D8%A7%D9%84%D8%B1%D8%B9%D9%88%D9%8A.jpg"
  ],
  "شلالات وادي الدر||إب": [
    "https://reefyemen.net/wp-content/uploads/2026/01/2026-01-05-21-05-52_1612006.jpg",
    "https://ye-voice.com/user_images/news/05-08-23-900967177.jpg"
  ],
  "جبل المنار||إب": [
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcSurVWKa_WtqIKXDjxsvAJWRlf7YPptDkPf8svIB0sJpfaAsE2f3EiVkI0NqSjUgqv5ZVn4A_zYhut9iAU",
    "https://media.istockphoto.com/id/1340274903/photo/a-wonderful-view-from-the-top-of-jabal-al-manar-al-shaar-district-ibb-governorate-yemen.jpg?s=170667a&w=0&k=20&c=CgJcZD7qbelRgDP2LHNLXc5zhwrEdCnAc3BtUlBoOb8="
  ],
  "حديقة الثورة إب||إب": [
    "https://althawrah.ye/wp-content/uploads/2023/07/555.jpg",
    "https://althawrah.ye/wp-content/uploads/2022/12/%D8%A5%D8%A8-6.jpg"
  ],
  "شلالات وادي ذي السفال||إب": [
    "https://www.alsahil.net/uploads/news/12-17-22-618915.jpg",
    "https://i.ytimg.com/vi/uo5j6dYnzS0/maxresdefault.jpg"
  ],
  "جبل حراثة||إب": [
    "https://i.ytimg.com/vi/rfERbwIKIi8/maxresdefault.jpg",
    "https://i.ytimg.com/vi/QJhqHYELPlQ/maxresdefault.jpg"
  ],
  "شلالات وادي النخلة||إب": [
    "https://www.aljazeeramubasher.net/wp-content/uploads/2023/08/%D9%88%D8%A7%D8%AF%D9%8A-%D8%A7%D9%84%D9%86%D8%AE%D9%84%D8%A9-1692886175.png?resize=1200%2C630",
    "https://yemen.iom.int/sites/g/files/tmzbdl1176/files/styles/max_1300x1300/public/stories/2026-05/photo-2b_0.jpg?itok=UEWAX3fJ"
  ],
  "مدينة السدة التاريخية||إب": [
    "https://yemenfreedom.net/uploads/news/1723209266905881.jpg",
    "https://yemenfreedom.net/uploads/news/17232092668840447.jpg"
  ],
  "حصن عمار||إب": [
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjlXK0bQ6ytRZB8EvvB7aolt26vFOa-EU5-1oehO5bHo1rlgMzBMyQrSwXGZwFJZ-KswARE3FA-3VGxW9JNwHQ8adHRL3jS2qYX7cMW3HpEziZ3QXat99jB-sRfK2nfdCRfXzpd0vnqMk4/s1600/%D8%A7%D9%84%D8%BA%D9%8A%D9%84%D9%8A.jpg",
    "https://i.ytimg.com/vi/NhPDoqAi4s4/maxresdefault.jpg"
  ],
  "شلالات بني حبيش||إب": [
    "https://upload.wikimedia.org/wikipedia/commons/3/3e/%D9%82%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D9%81%D8%B1%D8%A7%D8%B9%D9%8A_-_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%AD%D8%A8%D9%8A%D8%B4_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/uPnfxMuJ-2s/maxresdefault.jpg"
  ],
  "مدينة الرضمة||إب": [
    "https://www.saba.ye/storage/medium/9321ec293ec4f14aac85a8ebc2dc580f.jpg",
    "https://m2.marebpress.net/userimages/ms2010/gold/000__75334.jpg"
  ],
  "حصن منخلة||إب": [
    "https://www.alayyam.info/uploads/content/0707/31L6QYO0-JSS4QL/Abb1.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/IbbGovernorate.jpg/500px-IbbGovernorate.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "وادي السحول المزارع الخضراء||إب": [
    "http://ibbpost.net/attachments/e1fe46a3232401971.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/55a/aa5/66655aaa506f0363224356.jpg"
  ],
  "حديقة الصالح||إب": [
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4ec/a62/6664eca62fb6a980543925.jpg",
    "https://static.srpcdigital.com/styles/1200x600/public/2024-02/530702.jpeg.webp"
  ],
  "شلالات وادي ظبا||إب": [
    "https://www.ibb-news.com/wp-content/uploads/2022/06/FB_IMG_1656003132185.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/f/f0/Al_Mashannah.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن عزان بعدان||إب": [
    "https://belqees.net/_next/image?url=https%3A%2F%2Fapi.belqees.net%2Fmedia%2FSocaity%2F2025-05-09%2Fposter%2FSocaity-2025-05-09_173744.054841.webp&w=3840&q=75",
    "https://i.ytimg.com/vi/ufDqB9rK3tk/sddefault.jpg"
  ],
  "جبل خضراء||إب": [
    "https://almahriah.net/imgs//ups/news/Almahriah2023-08-25-06-10-56-979784.jpg/w=1200,format=webp",
    "https://holmakhdar.org//wp-content/uploads/2012/12/makaleh-hamza-almahaleh.jpg"
  ],
  "وادي الحرث||إب": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e1/Al-Harth_-_Islah_in_Ba%27dan_District_in_Ibb.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/_ZX40OEVm28/maxresdefault.jpg"
  ],
  "شلالات وادي بناء السدة||إب": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/%D8%B4%D9%84%D8%A7%D9%84_%D9%88%D8%A7%D8%AF%D9%8A_%D8%A8%D9%86%D8%A7.jpg/3840px-%D8%B4%D9%84%D8%A7%D9%84_%D9%88%D8%A7%D8%AF%D9%8A_%D8%A8%D9%86%D8%A7.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A5%D8%A8/%D8%B4%D9%84%D8%A7%D9%84%20%D9%88%D8%A7%D8%AF%D9%8A%20%D8%A8%D9%86%D8%A7%D8%A1-%20%D8%A7%D9%84%D8%B3%D8%AF%D8%A9.jpg"
  ],
  "مدينة حبيش حصن حبيش||إب": [
    "https://upload.wikimedia.org/wikipedia/commons/3/3e/%D9%82%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D9%81%D8%B1%D8%A7%D8%B9%D9%8A_-_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%AD%D8%A8%D9%8A%D8%B4_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/2iHPeDJS4Uc/maxresdefault.jpg"
  ],
  "ساعة بيغ بن عدن التواهي||عدن": [
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D9%87%D9%8A/%D8%B3%D8%A7%D8%B9%D8%A9%20%D8%A8%D9%8A%D8%BA%20%D8%A8%D9%86%20%D8%B9%D8%AF%D9%86.jpg",
    "https://vid.alarabiya.net/images/2017/02/27/252405e2-8edc-4ac1-83ba-f7b20578a342/252405e2-8edc-4ac1-83ba-f7b20578a342_16x9_1200x676.jpg"
  ],
  "كنيسة القديس يوسف التاريخية||عدن": [
    "https://cms.abouna.org/sites/default/files/styles/1110_400/public/2020-02/0087.png?itok=HivEz2z3",
    "https://www.middleeasteye.net/sites/default/files/styles/crop_16_9/public/main-images/Aden_Church_AFP.jpg.jpg?itok=hHLoLK7v"
  ],
  "معبد الزرادشتيين معبد الفرس||عدن": [
    "http://zoroastrians.net/wp-content/uploads/2012/08/29052011252.jpg",
    "http://arabicpress.net/archives/photo/New_arabicpress-511670.jpg"
  ],
  "مطعم الحمراء للمأكولات البحرية||عدن": [
    "https://www.salmashhad.com/wp-content/uploads/2018/07/%D8%A7%D9%84%D8%AD%D9%85%D8%B1%D8%A7%D8%A1-%D8%B9%D8%AF%D9%86.jpg",
    "https://alyoum8.net/photos/5c1befc3364fb.jpeg"
  ],
  "مطعم التواهي السياحي||عدن": [
    "https://www.alayyam.info/uploads/content/2402/9PWPMBWQ-382FVG-27E4/b8qug3ap.webp",
    "https://i.ytimg.com/vi/utsGMMknA8Y/maxresdefault.jpg"
  ],
  "حديقة 22 مايو||عدن": [
    "https://www.aden-tm.net/UploadFiles/2026/May/22/204a4c4a-e77f-4ade-bd4e-797067a1125b.jpeg",
    "https://almawqeapost.net/upimages/news/Almawqea2025-02-27-10-30-30-213695.jpg"
  ],
  "خليج الفيل جولد مور||عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/a/a6/Y%C3%A9men-209.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://pembrokeshire-pictures.co.uk/raf/pics/landscape_0006_edited.jpg"
  ],
  "ساحل أبين الكورنيش الجديد||عدن": [
    "https://www.aden-tm.net/UploadFiles/2023/Nov/24/93d73e45-a79f-4b11-919f-12c99bde2dea.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/AbyanBeach.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ البريقة||عدن": [
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D8%A8%D8%B1%D9%8A%D9%82%D8%A9/%D8%B3%D8%A7%D8%AD%D9%84%20%D9%83%D8%B2%D8%AF%20%D8%A7%D9%84%D9%86%D9%85%D8%B1.jpg",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%B9%D8%AF%D9%86/%D9%85%D9%86%D8%AA%D8%AC%D8%B9%20%D8%A7%D9%84%D8%BA%D8%AF%D9%8A%D8%B12.jpg"
  ],
  "فندق البحر الأحمر||عدن": [
    "https://www.alndaa.net/uploads/topics/images/2024/12/site_20241207202042_69c0495d_large_full.jpg",
    "https://www.alndaa.net/uploads/topics/2024/04/alnedaa-2024-04-03_03-06-31_356941.jpg"
  ],
  "مطعم ومقهى شمسان||عدن": [
    "https://shmsanpost.com/wp-content/uploads/2026/08/IMG_20260822_234948_183.jpg",
    "https://d1w7312wesee68.cloudfront.net/-aJu6TfXujRVjQXMUP6MDqh_zAdC_SZT_gYqUuZYTqA/ext:webp/quality:85/c:4000:1847:ce:0:0/plain/s3://toast-sites-resources-prod/restaurantImages/04746fbf-893b-4e57-bae1-461a3f536b3f/aden_1.jpg"
  ],
  "حديقة الوحدة||عدن": [
    "https://almawqeapost.net/upimages/news/Almawqea2025-02-27-10-30-30-213695.jpg",
    "https://yementourism.net/files/%D8%B9%D8%AF%D9%86/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9%20%D8%A7%D9%84%D9%85%D9%84%D9%83%D8%A9%20%D9%81%D9%8A%D9%83%D8%AA%D9%88%D8%B1%D9%8A%D8%A7.jpg"
  ],
  "فندق برج عدن||عدن": [
    "https://manbaraden.com/photos/112023/655cb5a63f713.jpeg",
    "https://www.aden24.net/wp-content/uploads/2023/11/FB_IMG_1700590050860.jpg"
  ],
  "مطعم الدار البيضاء||عدن": [
    "https://daleelcom.net/imgs/guides/2022-03-071.jpg",
    "https://altnmiapress.info/photos/012023/63d57f3de51b1.jpeg"
  ],
  "منتزه رأس شمسان||عدن": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQz5oa1jBAO8G7s4cnTuPeN9XlTLgSpfmDtvREgkY6s6Zm2lQnheoKuRf3nYmsAWk5NSq373gcgaIze1Fs",
    "https://upload.wikimedia.org/wikipedia/commons/1/1e/Khormaksar_from_Shamsan_1960_RJ.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق الواحة||عدن": [
    "https://cf.bstatic.com/xdata/images/hotel/max500/678274337.jpg?k=36f555e3385dc13a832af0d9f8fedd43425f14bc0abe851eb9c4a7095b0ca671&o=&hp=1",
    "https://daleelcom.net/imgs/guides/%D8%B02.jpg"
  ],
  "جزيرة ميون بريم||عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Perim_and_Shaikh_Said_Peninsula.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://cdn.britannica.com/95/292695-050-84B2D4F9/Detailed-map-Bab-el-Mandeb-Strait-Yemen-Djibouti-Eritrea.jpg"
  ],
  "فندق القصر الملكي||عدن": [
    "https://empintl.com/wp-content/uploads/2025/09/IMG_9584-scaled-1.jpg",
    "https://swissinn.net/swissinn.net/old/OLD-26-6-2019/alqasr/cover.jpg"
  ],
  "مطعم شواطئ البريقة||عدن": [
    "https://daleelcom.net/imgs/guides/ea9de893-fa38-44fa-8fbb-8a560475fded.png",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D8%A8%D8%B1%D9%8A%D9%82%D8%A9/%D8%B3%D8%A7%D8%AD%D9%84%20%D9%83%D8%B2%D8%AF%20%D8%A7%D9%84%D9%86%D9%85%D8%B1.jpg"
  ],
  "فندق الخليج||عدن": [
    "https://daleelcom.net/imgs/guides/%D8%B5_%D9%8821.jpg",
    "http://daleelcom.net/imgs/guides/IMG-20211106-WA0046.jpg"
  ],
  "مطعم شواطئ أبين||عدن": [
    "https://alyoum8.net/photos/5957c2930c300.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/AbyanBeach.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "خليج التواهي الرصيف السياحي||عدن": [
    "https://moi-gov-ye.org/files/moi-gov/01KH4ER0VW4DK61QE31BSRQC8H.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5d/%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D9%87%D9%8A_%D9%85%D9%8A%D9%86%D8%A7%D8%A1_%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%AD_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل حديد||عدن": [
    "https://www.alayyam.info/uploads/content/0802/3AA46IO0-V4MC4M/gabal.jpg",
    "http://aden-univ.net/uploads/NEWS-2015/FEB/09/8.jpg"
  ],
  "مطعم ومقهى شاطئ الغدير||عدن": [
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%B9%D8%AF%D9%86/%D9%85%D9%86%D8%AA%D8%AC%D8%B9%20%D8%A7%D9%84%D8%BA%D8%AF%D9%8A%D8%B12.jpg",
    "https://www.alayyam.info/uploads/content/2011/8F5DR03D-W18ZWT-246D/%D8%BA%D8%B1%D9%82.jpg"
  ],
  "حديقة 14 أكتوبر||عدن": [
    "https://adennews.net/wp-content/uploads/2024/11/adennews02-11-2024-778972.jpg",
    "https://almahranews.com/wp-content/uploads/2024/11/IMG_%D9%A2%D9%A0%D9%A2%D9%A4%D9%A1%D9%A1%D9%A0%D9%A2_%D9%A1%D9%A9%D9%A0%D9%A6%D9%A3%D9%A6.jpg"
  ],
  "شاطئ الديس الشرقية||حضرموت": [
    "https://hadhramaut.org/wp-content/uploads/2025/02/20250213_1342344272162232867278000-1024x576.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/04/fb_img_17446681806027495681556819429875.jpg"
  ],
  "شاطئ قصيعر||حضرموت": [
    "https://www.almethaq.net/photo/10-04-12-537538210.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/2/21/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق قصر السلطان||حضرموت": [
    "https://www.seiyun.net/TourismPlacesAssets/Palace.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق قصر شبام||حضرموت": [
    "https://hawtapalacehotel.com/wp-content/uploads/2021/05/IMG-20210213-WA0010_3-1024x630.jpg",
    "https://hawtapalacehotel.com/wp-content/uploads/2021/01/building_9.jpg"
  ],
  "مطعم الباخرة المكلا||حضرموت": [
    "https://hadhramaut.org/wp-content/uploads/2025/01/fb_img_17383322306668914871200507276167.jpg",
    "https://www.sampress.net/photo/14-09-20-484862533.jpg"
  ],
  "حديقة الطفل المكلا||حضرموت": [
    "https://shabwahalyoum.com/photos/122022/638b5628b06ad.jpeg",
    "https://www.adngad.net/uploadfiles/2017/04/1492858423-780x470.jpg"
  ],
  "وادي رخية||حضرموت": [
    "https://www.yemeneconomist.com/wp-content/uploads/rakhia.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/04/fb_img_17446689631816392245642140944933.jpg"
  ],
  "مدينة القطن التاريخية||حضرموت": [
    "https://www.yemeneconomist.com/wp-content/uploads/alqatin2.jpg",
    "https://sabanew.net/upload/thumbs/175103758829925712.jpeg"
  ],
  "حصن العر||حضرموت": [
    "https://www.alayyam.info/uploads/content/0809/3IJBRPC0-C82RLS/Hdrmut.jpg",
    "https://www.alayyam.info/uploads/content/0809/3IJBRPC0-C82RLS/Hdrmut1.jpg"
  ],
  "شاطئ بروم المكلا||حضرموت": [
    "https://holmakhdar.org//wp-content/uploads/2020/07/%D8%B3%D8%A7%D8%AD%D9%84-%D8%A8%D8%B1%D9%88%D9%85-%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D9%87%D8%A7%D8%AC%D8%B1-%D8%A8%D9%86-%D9%81%D8%B6%D9%8A%D9%84.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748367782800-1024x793.jpg"
  ],
  "فندق هوليداي إن المكلا||حضرموت": [
    "https://www.hadhramaut.info/App_Images/Large/teast.gif",
    "https://cdn.worldota.net/t/640x400/content/c6/6f/c66f7e9aaf366fce4ecbdb0fbba8fe05edafc2cb.JPEG"
  ],
  "مطعم شواطئ المكلا||حضرموت": [
    "https://msari.net/_next/image?url=https%3A%2F%2Ffirebasestorage.googleapis.com%2Fv0%2Fb%2Fmsariapp-v2.firebasestorage.app%2Fo%2Fwebsite%252Fblog%252Fmukalla-beach-resorts-2026%252F61ec97bf-212c-4611-86bb-2f22aff11283.jpg%3Falt%3Dmedia%26token%3Dabba076c-1b1f-4d50-b8b1-6270983d1061&w=3840&q=75",
    "https://ak-d.tripcdn.com/images/fd/tg/g2/M02/CB/B6/Cghzf1W7UTOADMZAAABDmCQMEM4810_R_600_400.jpg_.webp?proc=namelogo/d_5"
  ],
  "وادي المسيلة||حضرموت": [
    "https://yementourism.net/files/topics/470c45a3-d9f2-446b-8caa-b5d883633a14.jpg",
    "https://yemendiscover.com/wp-content/uploads/2023/06/hero-book-cover2-1-1-1.png.webp"
  ],
  "مدينة عينات التاريخية||حضرموت": [
    "https://reefyemen.net/wp-content/uploads/2025/08/2025-08-30-01-21-25_1601381.jpg",
    "https://media.hadramout.center/2024/08/f5518a75-1-12.jpg"
  ],
  "قصر الرناد التاريخي تريم||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8b/Al-Ranad_pre-1967.png?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.althawranews.net/wp-content/uploads/2015/09/15-02-11-1174552745.jpg"
  ],
  "شاطئ الريان المكلا||حضرموت": [
    "https://static.srpcdigital.com/styles/1037xauto/public/2026-02/1398859_0.jpeg.webp",
    "http://yemeni-communities.com/wp-content/uploads/%D8%A7%D9%84%D9%83%D9%84%D8%A7-....15.jpg"
  ],
  "حصن بن عياش||حضرموت": [
    "https://hadhramaut.org/wp-content/uploads/2025/02/10005953527063733505756660183-1024x768.jpg",
    "https://web-cdnprod.aa.com.tr/uploads/Contents/2026/06/18/thumbs_b_c_9cb7f8e79b4632e86a6fbc9703b533b4.jpg"
  ],
  "مدينة غيل باوزير العيون المائية||حضرموت": [
    "https://alhadarmianews.com/storage/uploads/districts/2026/10/052722bf-e1f4-4898-b238-43987613b26b.jpg",
    "https://alroya.om/thumb/830x506/uploads/images/2023/12/ikK0X.jpeg"
  ],
  "هضبة حضرموت الجول||حضرموت": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Shibam_Wadi_Hadhramaut_Yemen.jpg/1280px-Shibam_Wadi_Hadhramaut_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://hadhramaut.org/wp-content/uploads/2025/04/wp-image6641304722224618651.jpg"
  ],
  "فندق الخليج المكلا||حضرموت": [
    "https://www.adngad.net/uploadfiles/2021/04/1619042686-780x470.jpg",
    "https://ik.imgkit.net/3vlqs5axxjf/external/http://images.ntmllc.com/v4/hotel/U30/U30063/U30063_EXT_Z1DCCD.JPG?tr=w-1200%2Cfo-auto"
  ],
  "فندق اللؤلؤة المكلا||حضرموت": [
    "https://msari.net/_next/image?url=%2Fimages%2Fdestinations%2Fquaiti_palace.jpg&w=3840&q=75",
    "https://cdn.worldota.net/t/640x400/content/c6/6f/c66f7e9aaf366fce4ecbdb0fbba8fe05edafc2cb.JPEG"
  ],
  "فندق النخيل سيئون||حضرموت": [
    "https://www.khbr.me/system/uploads/news/12-31-22-3546239.jpg",
    "https://www.seiyun.net/HotelAssets/royalhoteloutside_wm.jpg"
  ],
  "منتزه خور المكلا الترفيهي||حضرموت": [
    "https://sabatv.net/wp-content/uploads/2025/10/%D8%AE%D9%88%D8%B1-%D8%A7%D9%84%D9%85%D9%83%D9%84%D8%A7-%D8%A7%D9%84%D9%85%D8%B1%D8%AD%D9%84%D8%A9-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A%D8%A9.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/e/e6/Mukalla.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة حجر الصيعر||حضرموت": [
    "https://www.hdrvoice.com/wp-content/uploads/2021/02/IMG-20210225-WA0048-1.jpg",
    "https://stcaden.com/photos/082026/6a7dcaf11aeaa9.28285412.jpeg"
  ],
  "وادي سر||حضرموت": [
    "https://suhail.net/userimages/2022/10/1667155242blobid0.jpg",
    "https://www.hdrvoice.com/wp-content/uploads/2021/01/PicsArt_01-02-01.27.34.jpg"
  ],
  "حصن السوم||حضرموت": [
    "https://alhadarmianews.com/storage/uploads/landmarks/2026/10/13eb273d-be16-4d15-b90d-adb9303ac5c7.webp",
    "https://sabanew.net/upload/thumbs/158868827534802109.jpg"
  ],
  "مدينة بور التاريخية||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/7/7c/Masjed-Aljama%60e.jpg?utm_source=arz.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://hadhramaut.org/wp-content/uploads/2025/03/fb_img_17432865639201039964107468845135.jpg"
  ],
  "وادي بن علي||حضرموت": [
    "https://sanaacenter.org/wp-content/uploads/2023/02/20230126_171448-scaled.jpg",
    "https://photos.almashhadalaraby.com/610a881f5f4c9.jpeg?tag=550x0"
  ],
  "فندق النجوم المكلا||حضرموت": [
    "https://i.ytimg.com/vi/9HqHR0rcm_s/hq2.jpg?sqp=-oaymwEYCOgCEOgCSFryq4qpAwoIARUAAIhC0AEB&rs=AOn4CLAii8aK1tGKDIyLV58yI8yG_8WeSA",
    "https://daleelcom.net/imgs/guides/%D8%B5_%D9%8821.jpg"
  ],
  "مطعم الديوان الحضرمي||حضرموت": [
    "https://aldiwan-restaurant.com/image/%D8%B1%D8%A6%D9%8A%D8%B3%D9%8A%D9%87%201.jpeg",
    "https://aldiwan-restaurant.com/image/foodImage.jpg"
  ],
  "منتزه فوه السياحي المكلا||حضرموت": [
    "https://www.alayyam.info/uploads/content/1909/7X4VWSD6-1YHE6F-31BA/IMG-20190901-WA0024.jpg",
    "https://www.alayyam.info/uploads/content/2203/8XHJ92T2-RL5M6V-4B5F/mmjrw81r.JPG"
  ],
  "فندق الشاطئ المكلا||حضرموت": [
    "https://altnmiapress.info/photos/072025/688040c41f63b.jpeg",
    "https://i.ytimg.com/vi/eoWX1wv3FoE/hqdefault.jpg"
  ],
  "حديقة الثورة المكلا||حضرموت": [
    "https://www.adenobserver.com/wp-content/uploads/2022/09/aljifri191-%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D9%88%D9%85%D9%86%D8%AA%D8%AC%D8%B9-%D8%A7%D9%84%D8%A7%D9%85%D8%A7%D8%B2%D9%88%D9%86-%D8%A7%D9%83%D9%88%D8%A7%D8%A8%D8%A7%D8%B1%D9%83-%D8%A7%D9%84%D9%85%D8%A7%D8%A6%D9%8A%D9%874--780x470.jpg",
    "https://i.ytimg.com/vi/jUoRpEwcR18/maxresdefault.jpg"
  ],
  "مدينة قيدون التاريخية دوعن||حضرموت": [
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748345042109.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/05/fb_img_17466418216345212930947481027565.jpg"
  ],
  "قرية صيف التاريخية دوعن||حضرموت": [
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748346866737-1024x671.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748346868406.jpg"
  ],
  "شاطئ العيص الشحر||حضرموت": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQ0OW7qNuXK-eA2T0gFb_AvHaJdkWadzbmYwCyThbPGYLLtpHSKxJvm6zb_mLUVs_YVftLmuaq-j21XLSA",
    "https://hadhramaut.org/wp-content/uploads/2025/01/shehar-1947-54337815224460323924.jpg"
  ],
  "فندق الواحة سيئون||حضرموت": [
    "https://hawtapalacehotel.com/wp-content/uploads/2021/05/IMG-20210213-WA0010_3-1024x630.jpg",
    "https://www.seiyun.net/HotelAssets/royalhoteloutside_wm.jpg"
  ],
  "مدينة المكلا القديمة حي البلاد||حضرموت": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e6/Mukalla.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://hadhramaut.org/wp-content/uploads/2025/01/hadeamout-1931-14510424950824846915-1024x750.jpg"
  ],
  "شاطئ الديس المكلا||حضرموت": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcThgk5M1hmlibbfglDpl623eWcJHiH-KKzdcF4qTlihenBpplTMdyrNefygLXuogbZfM8ZvVqQx7rr5i40",
    "https://hadhramaut.org/wp-content/uploads/2025/01/fb_img_17368291433842729348408382169467-1024x768.jpg"
  ],
  "مطعم المأكولات الحضرمية سيئون||حضرموت": [
    "https://www.seiyun.net/ResturantAssets/_t/ataiebresturant.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiS5RDvxgJ9UfJkFig28Ovi5FvhD_9-Mhp86_OvkDFYuw83HpwdnnSGpUQ4B2Ic0BCbmabYU37vKpShskHU9LX_ibEmi5BztyXx1iiU2-Gjd6OWbFaVVKVZnvI6Xtu8CS66WsmW0iMwHvXdg3_VUFvBvLJ4wR_xmUxQo35vrka-pqYoiZnF4Wg-W5tjKvo/s1440/1714426001431.jpg"
  ],
  "حديقة الحيوان صنعاء||أمانة العاصمة": [
    "http://arabic.news.cn/2021-07/31/1310096191_16276274046451n.jpg",
    "https://static.srpcdigital.com/styles/1037xauto/public/2020/02/07/wire-24430964-1581065771-380_634x435_1.jpg.webp"
  ],
  "سمسرة النحاس||أمانة العاصمة": [
    "https://cdn.prod.website-files.com/67e4711942c68e6541630d42/68865f5a186bbdce6c8843a4_%D8%B3%D9%85%D8%B3%D8%B1%D8%A9%20%D8%A7%D9%84%D9%86%D8%AD%D8%A7%D8%B3.jpg",
    "https://images.cdn-files-a.com/uploads/2371235/800_5d33fbc2cc25b.jpg"
  ],
  "متحف الموروث الشعبي||أمانة العاصمة": [
    "https://goam.gov.ye/assets/mustor/2/0-Moroth.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/b5/Sana%27a_Museum.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق رويال||أمانة العاصمة": [
    "http://daleelcom.net/imgs/guides/IgvBoENVjpg.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZPVheWTa5PYiIBTC8-zgjh-aqp5vEwcztBeYk5zFjo8RHxg&s=10"
  ],
  "مطعم الديوان الملكي||أمانة العاصمة": [
    "https://royal-restaurant.net/uploads/about_6a3fc5f756aa3.webp",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-e94c6a607a7ce8d771feccd8efd04fad2886b0d908d66e7160ba757b36c59508.webp"
  ],
  "مطعم ومقهى تراث||أمانة العاصمة": [
    "https://akbarnewsblosite.wordpress.com/wp-content/uploads/2022/09/img-20220914-wa0004.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-25949e9e7bfbc382c0b319c8ead521ee6d7b0793b4cdc28fab94cd5b9dd03e82.webp"
  ],
  "حديقة الصالح حديقة الشعب||أمانة العاصمة": [
    "https://althawrah.ye/wp-content/uploads/2022/03/400406800964_7005088641576233514.jpg",
    "https://www.ultrasawt.com/sites/default/files/styles/news_large/public/45119532.jpg.webp?itok=LOLPgxtP"
  ],
  "منتزه دريم لاند||أمانة العاصمة": [
    "https://www.ypagency.net/wp-content/uploads/2021/01/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D9%81%D9%86-%D8%B3%D9%8A%D8%AA%D9%8A.jpg",
    "https://www.yamanyoon.com/wp-content/uploads/2022/06/%D8%A7%D9%84%D8%B3%D8%A8%D8%B9%D9%8A%D9%86.jpg"
  ],
  "فندق إيلاف||أمانة العاصمة": [
    "https://i.ytimg.com/vi/el0wnvVjyko/maxresdefault.jpg",
    "http://daleelcom.net/imgs/guides/j69tCaMUjpg.jpg"
  ],
  "فندق شهران||أمانة العاصمة": [
    "https://shahranhotel.com/img/home/shahran-hotel.webp",
    "https://shahranhotel.com/img/home/shahran.webp"
  ],
  "مطعم الروضة السياحي||أمانة العاصمة": [
    "https://www.travelzad.com/photo/files/332365.jpg",
    "https://alshaibanigolden.com/storage/uploads/media_67ba658fd1dde.webp"
  ],
  "مطعم البستان||أمانة العاصمة": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJw9TSsGnbAxYR1dpTrOezkoo/0.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/irhal-city-cover-sanaa-20261121-banner.webp"
  ],
  "مطعم قصر الغمدان||أمانة العاصمة": [
    "https://i.ytimg.com/vi/4ssuoPXDW-8/hqdefault.jpg",
    "https://besteaterys.com/wp-content/uploads/2021/01/IMG_%D9%A2%D9%A0%D9%A2%D9%A1%D9%A0%D9%A1%D9%A2%D9%A7_%D9%A2%D9%A0%D9%A2%D9%A9%D9%A5%D9%A3.jpg"
  ],
  "حديقة الروضة||أمانة العاصمة": [
    "https://i.ytimg.com/vi/wRnHuld1_7o/maxresdefault.jpg",
    "https://archiqoo.com/images/thumbnails/old_city_of_hadda.jpg"
  ],
  "منتزه وادي ظهر السياحي||أمانة العاصمة": [
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Wadi_Dahr_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yementourism.com/images/aathenewpic/ExploreYemen/HistoricalTourism/wadidhahr/WadiDhahr.JPG"
  ],
  "فندق بلقيس||أمانة العاصمة": [
    "https://shebahotel.com/assets/images/frontend/facility/690e6e316249e1762553393.png",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-dc5ed9fc12be7047bea60a31be6e50c2783eadfc8ffa090ff1b0218fa4786d33.webp"
  ],
  "فندق شمر||أمانة العاصمة": [
    "http://daleelcom.net/imgs/guides/Vjx8r9Oajpg.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-9578a39b72f0ba3dfa526c1c3fca81aefa50d8a9fe5305f53e8b8f00aee98b19.webp"
  ],
  "فندق جولدن توليب||أمانة العاصمة": [
    "https://alqasm-ye.com/qssm/wp-content/uploads/2026/09/IMG-20240829-WA0011.jpg",
    "https://i.ytimg.com/vi/RfCkJ4xRyl0/hqdefault.jpg?sqp=-oaymwEmCOADEOgC8quKqQMa8AEB-AHOBoAC4AOKAgwIABABGH8gKCgbMA8=&rs=AOn4CLBJlOsJg9hx8BS2FUgAFNuusOn4Mw"
  ],
  "مطعم الشرق الأوسط||أمانة العاصمة": [
    "https://sh-royal.group/wp-content/uploads/2026/04/%D8%B4%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D9%85%D8%B7%D8%B9%D9%85-%D8%B9%D8%B1%D8%B6.png",
    "https://alshaibanigolden.com/storage/uploads/media_67ba658fd1dde.webp"
  ],
  "حديقة النصر||أمانة العاصمة": [
    "https://www.almotamar.net/photo/25-03-29-2109796236.jpg",
    "https://www.saba.ye/storage/medium/VJj-AEAovkVoNp4FFtU8c3Q_BHVjAWuw.jpg"
  ],
  "فندق فينيسيا||أمانة العاصمة": [
    "https://i.ytimg.com/vi/TpxRzDxv5cY/maxresdefault.jpg",
    "https://pix10.agoda.net/hotelImages/91354232/0/70533296cb3b6928e15c46295e49b7a3.jpg?ce=3&s=702x392"
  ],
  "مطعم حلب||أمانة العاصمة": [
    "http://daleelcom.net/imgs/guides/p10.jpg",
    "https://www.ypagency.net/wp-content/uploads/2023/12/%D8%A7%D9%84%D8%B1%D9%88%D9%8A%D8%B4%D8%A7%D9%86-1024x576.jpg"
  ],
  "مطعم القصر اليمني||أمانة العاصمة": [
    "https://royal-restaurant.net/uploads/about_6a3fc5f756aa3.webp",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-e94c6a607a7ce8d771feccd8efd04fad2886b0d908d66e7160ba757b36c59508.webp"
  ],
  "حديقة الوفاء||أمانة العاصمة": [
    "https://www.yemenmonitor.com/wp-content/uploads/2020/08/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D8%A7%D9%84%D8%B3%D8%A8%D8%B9%D9%8A%D9%86-780x470-1.jpg",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcRdkBVMRBT76dY-K8ms4HpSkDBBDIIpCcSqQRlaBRTpt-A_oRpRR3pNMvZBvOadH2OKcosWJJvfIK2Tv2M"
  ],
  "قرية حدة القديمة||أمانة العاصمة": [
    "https://althawrah.ye/wp-content/uploads/2016/03/6-3.jpg",
    "https://althawrah.ye/wp-content/uploads/2023/05/%D8%B5%D8%B5%D8%B5.jpg"
  ],
  "فندق السفير||أمانة العاصمة": [
    "http://daleelcom.net/imgs/guides/TmBARIZYjpg1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/M%C3%B6venpick_Hotels_-_Sana%27a_-_HDR_%2815118499305%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مطعم الدار اليمنية||أمانة العاصمة": [
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-25949e9e7bfbc382c0b319c8ead521ee6d7b0793b4cdc28fab94cd5b9dd03e82.webp",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/irhal-city-cover-sanaa-20261121-banner.webp"
  ],
  "فندق السعيد||أمانة العاصمة": [
    "https://althawry.net/wp-content/uploads/2026/11/29a88109-8dd0-45ff-b23e-ae9fcbbb58d6-696x1501.jpg",
    "https://www.almashhad.news/UploadFiles/2026/Nov/21/c62cad28-254f-49e7-80fd-8c7f3459b3f7.jpg"
  ],
  "فندق النجوم||أمانة العاصمة": [
    "https://narcissussanaa.net/assets/img/lobby_lounge-m.webp",
    "https://blog.otlaat.com/wp-content/uploads/2025/11/linus-mimietz-p3UWyaujtQo-unsplash-scaled.jpg"
  ],
  "منتزه دار الحجر السياحي||أمانة العاصمة": [
    "https://www.yamanyoon.com/wp-content/uploads/2025/12/%D8%B5%D9%88%D8%B1-%D9%82%D8%B5%D8%B1-%D8%AF%D8%A7%D8%B1-%D8%AD%D8%AC%D8%B1-%D8%B4%D9%85%D8%A7%D9%84-%D8%B5%D9%86%D8%B9%D8%A7%D8%A14.jpeg",
    "https://reefyemen.net/wp-content/uploads/2025/07/Dar-Al-Hajar-Sanaa-Yemen.jpg"
  ]
};
  const RAW_BY_NAME = {
  "صنعاء القديمة": [
    "https://upload.wikimedia.org/wikipedia/commons/6/63/%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/8/8d/%D8%B5%D9%86%D8%B9%D8%A7%D8%A1_%D8%A7%D9%84%D9%82%D8%AF%D9%8A%D9%85%D8%A9.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/San%27a03_flickr.jpg"
  ],
  "سوق الملح": [
    "https://meemmagazine.net/sites/default/files/2020-08/%D8%B3%D9%88%D9%82%20%D8%A7%D9%84%D9%85%D9%84%D8%AD%20%D8%A3%D9%82%D8%AF%D9%85%20%D8%A3%D8%B3%D9%88%D8%A7%D9%82%20%D8%B5%D9%86%D8%B9%D8%A7%D8%A1%20s.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/d0/Souk_Al_Milh%2C_Sana%2C_Yemen_%284325073196%29.jpg"
  ],
  "شلال بني مطر": [
    "https://upload.wikimedia.org/wikipedia/commons/1/10/Bani_Matar_Waterfall_06.JPG",
    "https://yemenfreedom.net/uploads/news/16650453537015262.jpeg"
  ],
  "دار الحجر": [
    "https://upload.wikimedia.org/wikipedia/commons/1/1c/Dar_al_hajar.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0a/Dar_al_hajar_edit.jpg"
  ],
  "مدينة شبام": [
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/%D8%B4%D8%A8%D8%A7%D9%85_%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA.jpg",
    "https://media.gettyimages.com/id/880575596/photo/city-of-shibam-at-night.jpg?s=612x612&w=gi&k=20&c=fejy2ZkeO_r9Oa4fithnwbHf9qqHc1cPnDEBaNP8QHU="
  ],
  "وادي دوعن": [
    "https://upload.wikimedia.org/wikipedia/commons/a/a9/Wadi_Dawan.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748388077499-1024x683.jpg"
  ],
  "كورنيش المكلا": [
    "https://www.hadhramaut.info/App_Images/Large/1-(3).GIF",
    "https://c8.alamy.com/comp/3DYXE1X/tourists-walking-on-the-corniche-at-mukalla-in-yemen-3DYXE1X.jpg"
  ],
  "بحيرة ديطوح": [
    "https://socotra360.com/wp-content/uploads/2026/11/Detwah-Lagoon-sunrise-Socotra-photo-by-Andrew-Svk-Unsplash-1.jpg",
    "https://socotraonline.com/wp-content/uploads/2021/09/logo-Pic-01-13-1024x682.jpg"
  ],
  "هضبة ديكسم": [
    "https://upload.wikimedia.org/wikipedia/commons/7/74/Dixam_plateau_%286407168437%29.jpg",
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcRdTCOxuLKJg6bYthsiH7KYuFz_n5SurKFcedLcevbt-Foke8N-XW2yd3vZWvUzCcm7NvSYaO4XztRJRa4"
  ],
  "شاطئ جولدمور": [
    "https://upload.wikimedia.org/wikipedia/commons/c/c4/%D8%AC%D9%88%D9%84%D8%AF_%D9%85%D9%88%D8%B1_-_panoramio_%281%29.jpg",
    "https://photos.almashhadalaraby.com/5a74a41a3b9bd.jpeg?tag=550x0"
  ],
  "صهاريج الطويلة": [
    "https://upload.wikimedia.org/wikipedia/commons/4/47/Cisterns_of_Tawila.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/8/81/Aden_1930-1940.jpg"
  ],
  "عرش بلقيس": [
    "https://marib-gov.com/userimages/2018/01/1515073012blobid0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/47/Baran_Temple.jpg"
  ],
  "جبل صبر": [
    "https://upload.wikimedia.org/wikipedia/commons/f/fd/Jabal_saber_%2815963903633%29.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/12/26_na_Sabir_%289%29.jpg"
  ],
  "مدينة جبلة": [
    "https://upload.wikimedia.org/wikipedia/commons/b/bc/Jibla02_flickr.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Queen_Arwa_al-Sulayhi_Masjid.jpg"
  ],
  "باب اليمن": [
    "https://upload.wikimedia.org/wikipedia/commons/2/26/Bab_Al_Yemen_Sanaa_Yemen.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/2e/Bab_al_Yemen.jpg"
  ],
  "الجامع الكبير بصنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e7/Old_City%2C_Sana%27a%2C_Yemen_%2815335600470%29.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/a/a7/Big.jame3.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Mosque%2C_Old_Sana%C3%A1%2C_Yemen.jpg/960px-Mosque%2C_Old_Sana%C3%A1%2C_Yemen.jpg"
  ],
  "المتحف الوطني — صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/4/44/National_Museum_of_Yemen.jpg",
    "https://www.middleeasteye.net/sites/default/files/styles/max_2600x2600/public/1-yemen-muse.jpg.jpg?itok=NEZrqRc-"
  ],
  "جبل نقم": [
    "https://upload.wikimedia.org/wikipedia/commons/3/32/%D8%AC%D8%A8%D9%84_%D9%86%D9%82%D9%85_-_panoramio.jpg",
    "https://cdn.britannica.com/17/9517-004-186A0572.jpg"
  ],
  "حديقة السبعين": [
    "https://www.ultrasawt.com/sites/default/files/styles/news_large/public/45119532.jpg.webp?itok=LOLPgxtP",
    "http://www.xinhuanet.com/english/2020-04/07/138955184_15862654750411n.jpg"
  ],
  "فندق تاج طلحة": [
    "http://daleelcom.net/imgs/guides/ZmPFvarwjpg1.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-fdd3010d57fdd80f549a8f1c526cfea118bd93118100328ca7394fe030b11e9c.webp"
  ],
  "فندق موفنبيك صنعاء": [
    "https://ak-d.tripcdn.com/images/0221g120008jm80jy038A_R_960_660_R5_D.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-b288a525d469500f59ee13c878f0a5f61518a41a97c45446aa85f0ef4f86aee8.webp"
  ],
  "وادي ظهر": [
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Wadi_Dahr_-_panoramio.jpg",
    "https://www.traveladventures.org/countries/yemen/images/wadi-dhahr01.jpg"
  ],
  "جبل النبي شعيب": [
    "https://upload.wikimedia.org/wikipedia/commons/1/17/Haraz_200612_Yemen-117_%28353667919%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://yemenpedia.com/uploads/articles/img_69e3adbda2757.jpg"
  ],
  "جبال حراز (مناخة)": [
    "https://yemenfuture.net/upimgs/images/YF2024-04-21-539.jpg",
    "https://www.thecandytrail.com/wp-content/uploads/2020/02/haraz-mountain-villages-yemen.jpg"
  ],
  "جبل شمسان": [
    "https://alamree.net/aden_p115/1960s-aden-7.jpg",
    "https://pembrokeshire-pictures.co.uk/raf/pics/jebel_shamsan.jpg"
  ],
  "قلعة صيرة": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6a/Sirah_Island.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://iwh.icesco.org/wp-content/uploads/2024/11/Sira-Fortress-1-1024x576.jpg"
  ],
  "مسجد العيدروس": [
    "https://upload.wikimedia.org/wikipedia/commons/6/60/Aidarous_Mosque.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/4/42/Mosqu%C3%A9e%2C_Maghreb_%285532229002%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "متحف عدن الوطني": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f8/National_Museum_Aden.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/National_museum_of_Yemen_aden.jpg/1280px-National_museum_of_Yemen_aden.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "سوق كريتر": [
    "https://www.alayyam.info/uploads/content/0902/3NZ33EO0-WV2IJ7/Baldih.jpg",
    "https://i.ebayimg.com/images/g/pogAAOSw4qhjX7zY/s-l400.jpg"
  ],
  "فندق موفنبيك عدن": [
    "https://ainaden.com/public/storage/images-post/lW8W6qkD7kTkMSufFPF4z4CQxJyBWn4GcnXbkt3i.jpg",
    "https://www.alndaa.net/uploads/topics/2024/02/alnedaa-2024-02-08_18-05-52_365798.jpg"
  ],
  "قلعة القاهرة": [
    "https://www.alayyam.info/uploads/content/2408/9WW16LXA-C5HOJA-EEDE/%D9%82%D9%84%D8%B9%D8%A922.webp",
    "https://upload.wikimedia.org/wikipedia/commons/f/fe/Taiz_%2815095300476%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مسجد ومدرسة الأشرفية": [
    "https://www.alaraby.co.uk/sites/default/files/2024-07/146.jpg",
    "https://www.islamicarchitecturalheritage.com/wp-content/uploads/2020/07/al-ashrafiyya-mosque-and-madrasa.jpg"
  ],
  "ميناء المخا التاريخي": [
    "https://suhail.net/userimages/2025/12/1765307782blobid0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/97/Mocha_Red_Sea_-_panoramio.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ المخا": [
    "https://yemenfuture.net/upimgs/images/YF2024-01-19-1503.jpg",
    "https://dailycoffeenews.com/wp-content/uploads/2026/08/Mokha02.jpg"
  ],
  "مدينة زبيد التاريخية": [
    "https://whc.unesco.org/uploads/thumbs/site_0611_0024-500-500-20150720152509.webp",
    "https://upload.wikimedia.org/wikipedia/commons/b/be/From_the_Imam%27s_guesthouse_%288682268943%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "كورنيش الحديدة": [
    "https://althawrah.ye/wp-content/uploads/2025/11/IMG_20251124_182850_364.jpg",
    "https://mappingmena.org/sites/default/files/styles/vanity_mirror/public/2020-10/the-ancient-corniche-al-hudaydah-castle-picture-of-the-corniche-castle-entrance-in-al-hudaydah.jpg?h=7c2037a3&itok=Zj8tOZfv"
  ],
  "جزيرة كمران": [
    "https://cdn.alweb.com/thumbs/arabcountriesguide/article/fit710x532/%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9-%D9%83%D9%85%D8%B1%D8%A7%D9%86-%D8%A7%D9%84%D9%8A%D9%85%D9%86%D9%8A%D8%A9.jpg",
    "https://yemendiscover.com/wp-content/uploads/2023/10/%D8%A7%D9%84%D8%AC%D8%A7%D9%85%D8%B9-%D8%A7%D9%84%D9%83%D8%A8%D9%8A%D8%B1-%D9%83%D9%85%D8%B1%D8%A7%D9%86-1.png.webp"
  ],
  "قصر سيئون": [
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://archiqoo.com/images/gallery/seiyun_palace.jpg"
  ],
  "مدينة تريم": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6d/Minaret_Al_Muhdhar_Mosque_Tarim_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/1/12/13_Tarim_%2810%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "قلعة الغويزي": [
    "https://upload.wikimedia.org/wikipedia/commons/4/4a/Al-Gwayzi_Fort.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/4/44/1%D8%AD%D8%B5%D9%86_%D8%A7%D9%84%D8%BA%D9%88%D9%8A%D8%B2%D9%8A.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "قصر السلطان القعيطي (متحف المكلا)": [
    "https://upload.wikimedia.org/wikipedia/commons/9/9d/Sultan_al-Quaiti_Palace.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.independentarabia.com/sites/default/files/thumbnails/image/2022/04/05/519501-519772214.JPG"
  ],
  "مدينة إب القديمة": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc0ef2_%D8%A5%D8%A8%20%D8%A7%D9%84%D9%82%D8%AF%D9%8A%D9%852%D8%A9.jpg",
    "https://images.squarespace-cdn.com/content/v1/6374f134db927256bf1a29a8/1676478931955-66N59MKHUE2XX7KSBFVB/Ibb%2BYemen.png/"
  ],
  "جبل بعدان": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f0/Al_Mashannah.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Al-Mashnah_Waterfal_-_Ibb.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "ظفار — عاصمة حمير": [
    "https://upload.wikimedia.org/wikipedia/ar/8/83/Yarim.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://journals.openedition.org/cy/docannexe/image/1446/img-8-small580.jpg"
  ],
  "ينابيع حمام علي الحارة": [
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Hammam_Ali_-_%D8%AD%D9%85%D8%A7%D9%85_%D8%B9%D9%84%D9%8A_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original",
    "https://arab-j.net/uploads/images/202312/image_870x_658e76916d279.webp"
  ],
  "متحف ذمار": [
    "https://mappingmena.org/sites/default/files/styles/vanity_mirror/public/2021-06/05-24-15-7671928_0.jpg?itok=3BXfE4Kd",
    "https://goam.gov.ye/assets/mustor/16/0-dhamar_museum.jpg"
  ],
  "جبال ريمة": [
    "https://www.alsahil.net/uploads/news/01-30-21-4695338.jpg",
    "https://www.almokha.com/cdn/shop/products/Raymah-Governorate-terraces_1500x.jpg?v=1652892589"
  ],
  "شبام كوكبان": [
    "https://upload.wikimedia.org/wikipedia/commons/b/b8/Kawkaban_View%2C_Yemen_%2811449578805%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/c/c0/Kawkaban.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبال كحلان عفار": [
    "https://althawrah.ye/wp-content/uploads/2021/05/%D8%AD%D8%B5%D9%86.jpg",
    "https://saba.ye/storage/larage/0b6abbe1fe878800af198c18efb6e498.jpg"
  ],
  "شاطئ ميدي": [
    "http://www.xinhuanet.com/english/2020-04/01/138938739_15857487171791n.jpg",
    "https://www.alaraby.com/sites/default/files/styles/d08_standard/public/2023-03/midi%20yemen.jpg?h=08e31194&itok=nRRv4asF"
  ],
  "مدينة صعدة القديمة": [
    "https://archiqoo.com/images/gallery/historic_city_of_saada.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Sa%27dah_02.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "سوق الطلح": [
    "https://saadahpress.net/photo/08-11-22-859179149.jpg",
    "https://image.over-blog.com/Ntlv2daPU8MzLiqmHBcPxD2rJU8=/filters:no_upscale()/image%2F0551695%2F20231209%2Fob_3673ba_6-souk-al-thal-epicerie-yemen-d.jpg"
  ],
  "جامع الهادي": [
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Mosque_in_Sa%27dah.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yamanyoon.com/wp-content/uploads/2017/06/%D8%A7%D9%84%D9%87%D8%A7%D8%AF%D9%8A.jpg"
  ],
  "مدينة ثلا": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Thula_Village%2C_Yemen_%2812740003103%29.jpg/1280px-Thula_Village%2C_Yemen_%2812740003103%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://upload.wikimedia.org/wikipedia/commons/5/5e/Thula_city.JPG?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة عمران القديمة": [
    "https://upload.wikimedia.org/wikipedia/commons/9/97/Amran_02.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/4/45/Amran.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة براقش الأثرية": [
    "https://upload.wikimedia.org/wikipedia/commons/d/de/Barakisk_flickr01.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://whitelevy.fas.harvard.edu/sites/g/files/omnuum3196/files/styles/hwp_1_1__720x720_scale/public/whitelevy/files/view_of_the_temples.jpg?itok=kt7R0hZz"
  ],
  "مدينة معين (قرناو)": [
    "https://upload.wikimedia.org/wikipedia/commons/9/93/%D9%82%D8%B1%D9%86%D8%A7%D9%88.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.alsahil.net/uploads/news/01-28-21-9318240.jpg"
  ],
  "سد مأرب": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Jemen1988-022_hg.jpg/1280px-Jemen1988-022_hg.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://holmakhdar.org/wp-content/uploads/2020/02/%D8%A8%D9%82%D8%A7%D9%8A%D8%A7-%D8%B3%D9%88%D8%B1-%D8%B3%D8%AF-%D9%85%D8%A3%D8%B1%D8%A8-%D8%A7%D9%84%D9%82%D8%AF%D9%8A%D9%85.jpg"
  ],
  "معبد أوام (محرم بلقيس)": [
    "https://yementourism.net/files/topics/6c23f641-0649-487c-b9ae-c4e12e49e602.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/f/ff/Awwam_Temple.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة مأرب القديمة": [
    "https://yemenfuture.net/upimgs/images/YF2021-12-17-6284.jpg",
    "https://marib-gov.com/userimages/2018/01/1515073012blobid0.jpg"
  ],
  "رملة السبعتين": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6a/Yemeni_Desert.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://yemenfuture.net/upimgs/images/YF2024-06-15-5019.jpg"
  ],
  "شبوة القديمة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/71/Y%C3%A9men-104.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/8/83/%D8%B4%D8%A8%D9%88%D8%A9_%D8%A7%D9%84%D9%82%D8%AF%D9%8A%D9%85%D8%A9.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ بير علي": [
    "https://upload.wikimedia.org/wikipedia/commons/8/87/Bir_Ali-Shabwah.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://almahriah.net/imgs//ups/news/Almahriah2022-01-25-08-14-16-790984.jpg/w=1200,format=webp,quality=80,fit=cover"
  ],
  "ميناء قنا القديم": [
    "https://nabataea.net/media/01explore/Photos/cane2.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh2jF04wjsu3gY-wlYJFeDOjUTq5pKy82tvAwuWJAQOi4vTIFIr48-q7EYX8pnasTOCYnwfijICus6ClqtRQ97ul6wsJz4dWCF6YoasNE0AilaCcwb-TNDXUzK0KM_byvMQafuPYd0xDdE/s1600/FB_IMG_1589140307575.jpg"
  ],
  "شاطئ بلحاف": [
    "https://upload.wikimedia.org/wikipedia/commons/0/08/BirAli_Crater.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://medomed.org/wp-content/uploads/2017/06/durum-Yemen-e1508925742502.jpg"
  ],
  "شاطئ شقرة": [
    "https://www.alayyam.info/uploads/content/1807/7GZ4QRHF-XU113P/%D8%B4%D8%A7%D8%B7%D8%A6-%D8%B4%D9%82%D8%B1%D8%A91.jpg",
    "https://global.unitednations.entermediadb.net/assets/mediadb/services/module/asset/downloads/preset/Libraries/Production%20Library/11-09-2024_Boats_Yemennn.jpg/image1170x530cropped.jpg"
  ],
  "دلتا أبين": [
    "https://reefyemen.net/wp-content/uploads/2026/02/2026-02-15-19-29-48_1613103.jpg",
    "https://yemenpedia.com/uploads/articles/img_69cbd1705a5f2.jpg"
  ],
  "حدائق الحسيني": [
    "https://south24.org/news/images/news/moreimages/1763225088.jpg",
    "https://www.26sepnews.net/wp-content/uploads/2024/01/bah-1-e1705166090505.jpg"
  ],
  "قصر السلطان — الحوطة": [
    "https://www.alayyam.info/uploads/content/1812/7MW7109J-PNT1R9/%D9%85%D9%86%D8%B8%D8%B1-%D8%B9%D8%A7%D9%85-%D9%84%D9%84%D9%82%D8%B5%D8%B1-%D8%AF%D8%A7%D8%B1-%D8%A7%D9%84%D8%AD%D8%AC%D8%B1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/18/Al-Hawtah_Lahj.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبال ردفان": [
    "http://www.lahjnews.net/photo/17-01-04-1576003189.jpg",
    "https://careyemen.org/wp-content/uploads/2024/04/The-mountainous-roads-of-Lahj-Governorate.jpg"
  ],
  "جبال جحاف": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6a/%D8%AC%D8%A8%D8%A7%D9%84_%D8%A7%D9%84%D9%8A%D9%85%D9%86_%D9%82%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D8%B4%D8%B9%D8%A8%D8%AA%D9%8A%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yementourism.net/index.php/files/topics/ca99e534-dfc7-438e-a8c6-e13c3fae67b2.jpg"
  ],
  "ينابيع حمام دمت": [
    "https://cdn.al-ain.com/images/2026/6/22/205-203002-damt-hot-springs-yemen-volcanic-health-site_700x400.jpg",
    "https://ydn.news/wp-content/uploads/2023/07/%D8%AD%D8%B1%D8%B6%D8%A9-%D8%AF%D9%85%D8%AA-%D8%A8%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%A7%D9%84%D8%B6%D8%A7%D9%84%D8%B9.png"
  ],
  "المدرسة العامرية — رداع": [
    "https://upload.wikimedia.org/wikipedia/ar/6/61/Amiriya_school.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://archiqoo.com/images/gallery/the_madrasa_amiriya_of_rada.jpg"
  ],
  "شاطئ نشطون": [
    "https://storage.albiladpress.com/articles/921235c0-c37c-48dd-8854-51f75a6e0385.webp",
    "https://almahriah.net/imgs//news/main-imgs/2026/05/%D8%B3%D9%88%D8%A7%D8%AD%D9%84-%D9%86%D8%B4%D8%B7%D9%88%D9%86-%D9%81%D9%8A-%D8%A7%D9%84%D9%85%D9%87%D8%B1%D8%A9-%D8%A8%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%85%D8%A7%D9%84-%D9%88%D8%A7%D9%84%D8%A5%D9%87%D9%85%D8%A7%D9%84-%D8%AA%D9%82%D8%B1%D9%8A%D8%B1.jpg/w=1200,format=webp,quality=80,fit=cover"
  ],
  "محمية حوف": [
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/Hawf-Mahrah-Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yementourism.net/files/topics/f70c6dde-6be4-4aef-bc24-7ea6d860374c.jpg"
  ],
  "كورنيش الغيضة": [
    "https://almahriah.net/imgs//ups/news/Almahriah2022-04-14-12-20-42-565446.jpg/w=1200,format=webp,quality=80,fit=cover",
    "https://www.takeyourbackpack.com/CONTENT/countries/Yemen/photos/1180/yemen%20-%20ramzi-alshaikh-NNLt7IFjLlM-unsplash.jpg.webp"
  ],
  "جزيرة سقطرى": [
    "https://upload.wikimedia.org/wikipedia/commons/8/83/Socotra_dragon_tree.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i0.wp.com/www.bonjoursunset.com/wp-content/uploads/2024/11/Socotra-Firhmin-Forest-2.webp?fit=1000%2C1250&ssl=1"
  ],
  "شاطئ أرهر": [
    "https://yementourism.net/files/%D8%B4%D8%A7%D8%B7%D9%89%20%D9%82%D9%84%D9%86%D8%B3%D9%8A%D8%A9.jpg",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcT2JJRiZWuJLR8KnkaZquP_Lx2PaK2mv6IIqQS1fuQCn146fm0V02iUm90J9t0cXdezyQIWLDIipDuQ1TE"
  ],
  "كهف هوق": [
    "https://holmakhdar.org/wp-content/uploads/2019/07/%D8%AF%D8%A7%D8%AE%D9%84-%D9%83%D9%87%D9%81-%D8%AD%D9%88%D9%82-%D9%81%D9%8A-%D8%B3%D9%82%D8%B7%D8%B1%D9%89-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-Social-Media.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/e/ed/Hoq_Cave%2C_Socotra_Island_%2850934614243%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "محمية حومهل": [
    "https://www.alsahil.net/uploads/news/07-06-22-4140364.jpg",
    "https://2socotra.com/wp-content/uploads/2025/06/homhil-plateau-park-swim-socotra.webp"
  ],
  "مطاعم الشيباني": [
    "https://www.gpsmycity.com/img/gd_attr/45966.jpg",
    "https://alshaibanigolden.com/storage/uploads/media_67ba658fd1dde.webp"
  ],
  "مطعم الكندي للكباب": [
    "https://www.khbr.me/system/uploads/news/68750d1292107.jpg",
    "https://www.2dec.net/uploads/news/68752140db1f4.jpg"
  ],
  "المطعم الملكي": [
    "https://royal-restaurant.net/uploads/about_6a3fc5f756aa3.webp",
    "https://i.ytimg.com/vi/jOl7sbPUL1I/maxresdefault.jpg"
  ],
  "مطعم الخطيب": [
    "https://d2kihw5e8drjh5.cloudfront.net/eyJidWNrZXQiOiJ1dGEtaW1hZ2VzIiwia2V5IjoicGxhY2VfaW1nL240M3RpS0wyUmZtRUtSbXBpT2NIaFEiLCJlZGl0cyI6eyJyZXNpemUiOnsid2lkdGgiOjY0MCwiaGVpZ2h0Ijo2NDAsImZpdCI6Imluc2lkZSJ9LCJyb3RhdGUiOm51bGwsInRvRm9ybWF0IjogIndlYnAifX0=",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJIfclnX_bAxYRDO-b0EpXkmw/0.jpg"
  ],
  "مطاعم المراسيم": [
    "https://altnmiapress.info/photos/012023/63d57f3de51b1.jpeg",
    "https://i.ytimg.com/vi/XAv9PH0LZLA/maxresdefault.jpg"
  ],
  "مطاعم شواطئ عدن السياحية": [
    "https://daleelcom.net/imgs/guides/ea9de893-fa38-44fa-8fbb-8a560475fded.png",
    "https://play-lh.googleusercontent.com/sIzfw6HhmRudd3jV4mH3oUveC4iiNenU0nO2Ra7SJMTzb1S2j-WjoiutbXUaS60qCntwcd99YbSUmeW-0btdTPk"
  ],
  "مطعم كوثر للمأكولات البحرية": [
    "https://i.ytimg.com/vi/8v8GL23pibk/maxresdefault.jpg",
    "https://shabwahalyoum.com/photos/102025/69021474b4c4c.jpeg"
  ],
  "مطاعم بلدي والأسماك": [
    "https://khoroga.com/ar/places/%D9%85%D8%B7%D8%A7%D8%B9%D9%85/%D8%A8%D9%84%D8%AF%D9%8A-%D8%B9%D8%AF%D9%86/uploads/small1464280488.jpg",
    "https://sndiansite.com/media/229656/62451/2db76fc4-b7a2-48ff-8e6c-446f9171d978/%D8%AD%D8%A7%D8%B4%D9%8A%20%D9%85%D9%86%D9%8A%D9%88.png?version=2026-11-29T10%3A10%3A36.548Z"
  ],
  "مطاعم دريم سيتي": [
    "https://sookmarket.app/attachments/ad/193/2023/6/F3B2C815-0E81-4F95-A157-0095B893A228/L8731D0F9EC69FFE47025BFDD5D91D8023EF60B8A.webp",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJKTHeVyVnHBYREzb6CdUVrCI/0.jpg"
  ],
  "مطعم الشميري": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJ1dGp3NtuHBYRtbzVjMCEY9Q/0.jpg",
    "https://play-lh.googleusercontent.com/TW3uheQE4R_sCg06CAhWfXlBh-8w1ARp1jNXZMOBHGCoMyNmxSdZFoAnA5T1nrpprQlY68J_jzsRcHlos2P-1A=w526-h296-rw"
  ],
  "مطعم مدينتي": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJKXdqCwBpHBYRiKFoRXRPUgk/0.jpg",
    "https://www.almontasaf.net/uploads/news/6a18125bc8cd4.webp"
  ],
  "مطاعم ومطابخ الكورنيش": [
    "https://app-admin.kram-tawseel.shop/storage/app/public/restaurant/cover/2026-10-18-6ad49fc26ac55.webp",
    "https://i.ytimg.com/vi/65aQ_nHFing/oardefault.jpg?sqp=-oaymwEYCJUDENAFSFqQAgHyq4qpAwcIARUAAIhC&rs=AOn4CLDLy6LTfUOqCybI-DUkVRxvIhWYHg"
  ],
  "مطعم العمودي": [
    "https://app-admin.kram-tawseel.shop/storage/app/public/restaurant/cover/2026-10-18-6ad4d3515a76b.webp",
    "https://app-admin.kram-tawseel.shop/storage/app/public/restaurant/cover/2026-10-18-6ad4ae3a97f25.webp"
  ],
  "مطاعم المذاق اليمني": [
    "https://i.ytimg.com/vi/sr8v0peZkpk/maxresdefault.jpg",
    "https://i.ytimg.com/vi/VvAvdPsbgD0/maxresdefault.jpg"
  ],
  "مطاعم الشيباني سبأ": [
    "https://altnmiapress.info/photos/092025/68cb42e972f4d.jpeg",
    "https://i.ytimg.com/vi/jXTSxC3muQM/maxresdefault.jpg"
  ],
  "سلسلة مطاعم شبوة": [
    "https://hayrout.com/wp-content/uploads/2021/03/7220098a-7791-461b-b6c0-84196d2dc09a-2.jpg",
    "https://www.adngad.net/uploadfiles/insideimgs/1612382750.jpg"
  ],
  "مطعم الحصن": [
    "https://www.fortrestye.com/uploads/main_sections_menu/1.png",
    "https://fortrestye.com/uploads/logo2.svg"
  ],
  "حديقة الثورة": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcT5ELmOC_oD49aqrmd5Nx7pr9keiNJWRM0ciRs8k_p4g6_pQyqdOo3suENgGb0oOBxq0Yx76aTXakzJjqk",
    "https://alislah-ye.net/userimages/2017/12/1513519164blobid0.jpg"
  ],
  "حديقة الحيوان بصنعاء": [
    "http://arabic.news.cn/2021-07/31/1310096191_16276274046451n.jpg",
    "https://static.srpcdigital.com/styles/1037xauto/public/2020/02/07/wire-24430964-1581065771-380_634x435_1.jpg.webp"
  ],
  "حديقة برلين": [
    "https://althawrah.ye/wp-content/uploads/2024/07/%D8%A3%D8%AD%D8%B3%D9%86-%D9%81%D8%B1%D9%8A%D9%82-%D9%8A%D9%81%D8%AA%D8%AA%D8%AD-%D9%85%D8%B3%D8%A7%D8%AD%D8%A9-%D8%AC%D8%AF%D9%8A%D8%AF%D8%A9-%D9%84%D9%84%D8%B1%D9%8A%D8%A7%D8%B6%D8%A9-%D8%A7%D9%84%D9%85%D8%B3%D8%AA%D8%AF%D8%A7%D9%85%D8%A9-%D9%85%D9%86-%D8%A3%D8%AC%D9%84-%D8%A7%D9%84%D8%B5%D8%AD%D8%A9-%D9%88%D8%A7%D9%84%D8%AD%D9%8A%D8%A7%D8%A9.jpg",
    "https://i.ytimg.com/vi/fNmMMzqlpkY/maxresdefault.jpg"
  ],
  "حديقة 26 سبتمبر": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcR5eZVxkdE81JvfyPRsS4cOLy42R8lRqCD7u4odv-DtaSNVFfDtzlPRqM2AYvZ3P-drsX7vHZCYEQAeW1o",
    "https://upload.wikimedia.org/wikipedia/commons/5/5d/Yem6.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة صنعاء الترفيهية (سيتي بارك)": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJBY3FIZ3ZAxYRD3gpabVMozg/2.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJozMO_A7bAxYRT5kVytoLxJc/0.jpg"
  ],
  "فن سيتي صنعاء": [
    "https://alasimahonline.com/upimages/news/Alasimahonline2022-05-05-05-10-47-851610.jpg",
    "https://i.ytimg.com/vi/fe6XIDY3fWI/oar2.jpg"
  ],
  "المدينة المائية الترفيهية — شملان": [
    "https://i.ytimg.com/vi/eJDnbX5HKDA/mqdefault.jpg",
    "https://i.ytimg.com/vi/pA1VWttzFrc/mqdefault.jpg"
  ],
  "مدينة الملاهي صيرة (فن سيتي)": [
    "http://photos.wikimapia.org/p/00/01/02/13/89_big.jpg",
    "https://i.ytimg.com/vi/L5kS_GreuOg/mqdefault.jpg"
  ],
  "حديقة الكمسري للألعاب": [
    "https://alittihadnet.net/user_images/news/11-07-18-602298248.jpg",
    "https://i.ytimg.com/vi/mcFfCEY6OoM/maxresdefault.jpg"
  ],
  "منتجع خليج الفيل": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcROVXGa7yKQ4HUchg6X_z4UF-HwTll6xOioR_wX0kNp2_5BjwkCvqak6oix6nsuetMw5XsSUVOhnR187kA",
    "https://upload.wikimedia.org/wikipedia/commons/a/a6/Y%C3%A9men-209.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حديقة دريم لاند": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQidpo0HygFfFmXMWxuVx9_xm_PKSMhssFKufJdZk2NLLBcBp9ojhH4qsXPbDkJBaWrXUwh5xC8CeMHRs8",
    "https://taizdlp.com/uploads/divisions/17675412639066.jpg"
  ],
  "متنزه السكون": [
    "https://cdn.prod.website-files.com/67e4711942c68e6541630d42/680bd2e53b01369ab4692a71_DSC_0027%20copy.webp",
    "https://i.ytimg.com/vi/jazbA6JLl7s/mqdefault.jpg"
  ],
  "نادي تعز السياحي": [
    "https://almasdaronline.com/uploads/site_images/%D9%85%D8%B3%D8%A8%D8%AD-%D9%81%D9%8A-%D8%AA%D8%B9%D8%B2.jpg",
    "https://i.ytimg.com/vi/R4DlEECk7bY/maxresdefault.jpg"
  ],
  "حديقة السلام لاند": [
    "https://i.ytimg.com/vi/rdjTlN3pXbQ/maxresdefault.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4ec/a62/6664eca62fb6a980543925.jpg"
  ],
  "حديقة حديدة لاند": [
    "https://althawrah.ye/wp-content/uploads/2022/04/%D8%A7%D9%84%D8%A5%D8%B7%D9%84%D8%A7%D8%B9-%D8%B9%D9%84%D9%89-%D8%AC%D8%A7%D9%87%D8%B2%D9%8A%D8%A9-%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9-%D9%84%D8%A7%D9%86%D8%AF-%D8%A8%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9-%D9%84%D8%A5%D8%B3%D8%AA%D9%82%D8%A8%D8%A7%D9%84-%D8%A7%D9%84%D8%B2%D9%88%D8%A7%D8%B1-%D9%81%D9%8A-%D8%A7%D9%84%D8%B9%D9%8A%D8%AF.jpg",
    "https://althawrah.ye/wp-content/uploads/2022/12/%D9%85%D9%86%D8%AA%D8%AC%D8%B9-%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9-%D9%84%D8%A7%D9%86%D8%AF-%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A-%D8%A7%D9%84%D8%AA%D8%B1%D9%81%D9%8A%D9%87%D9%8A.jpg"
  ],
  "ملاهي بن هلابي": [
    "https://alsrhalshamikh.com/wp-content/uploads/2026/01/495377007_122103250688865010_8279484336436454888_n.jpg",
    "https://i.ytimg.com/vi/dxd_YxW6f3s/maxresdefault.jpg"
  ],
  "حديقة سيئون العامة": [
    "https://sabanew.net/upload/thumbs/177946810831282962.jpeg",
    "https://www.seiyun.net/PublicParkAssets/publicsouqpark.jpg"
  ],
  "حديقة ومنتزه ساحة الشهداء": [
    "https://www.babnews.net/UploadFiles/2026/Mar/22/17375a71-b5b4-4cce-91bb-7ded6249aefa.jpg",
    "https://cdn.aicaden.net/UploadCache/libfiles/3/0/800x450o/916.webp"
  ],
  "حديقة لحج الكبرى": [
    "https://crater-sky.com/photos/052026/6a156075836e2.jpeg",
    "https://www.aden-tm.net/UploadFiles/2019/Oct/25/401825a1-fa1c-4fb3-9e62-1d06fa87e280.jpg"
  ],
  "حديقة جرين لاند": [
    "https://aathaar.dewanalkhalij.com/storage//avatars/73696.jpg",
    "https://almawqeapost.net/upimages/news/Almawqea2021-03-06-06-14-37-314124.jpeg"
  ],
  "حديقة الواحة": [
    "https://aden24.net/wp-content/uploads/2022/06/06007fb4-77ec-4e17-8708-79a15bd57e97.jpg",
    "https://sabanew.net/upload/thumbs/161503925514846446.jpg"
  ],
  "منتزه شبوة الحضارة": [
    "https://www.2dec.net/uploads/news/06-17-22-3569056.jpg",
    "https://i.ytimg.com/vi/PJ1UY1tOV8A/maxresdefault.jpg"
  ],
  "فندق سبأ (Sheba Hotel)": [
    "https://ak-d.tripcdn.com/images/0224f12000872l3c8A40C_R_960_660_R5_D.webp",
    "https://shebahotel.com/assets/images/frontend/blog/thumb_692e1c390208f1764629561.png"
  ],
  "فندق العربية السعيدة (Arabia Felix Hotel)": [
    "http://arabiafelix.free.fr/images/felixhotel.jpg",
    "https://sanaanews.net/photo/09-01-11-44688538.jpg"
  ],
  "فندق لمار (Lamar Hotel)": [
    "https://cdn.alweb.com/thumbs/travel/article/fit710x532/%D8%AA%D8%B9%D8%B1%D9%81-%D8%B9%D9%84%D9%89-%D8%A3%D9%81%D8%B6%D9%84-%D9%81%D9%86%D8%A7%D8%AF%D9%82-%D9%81%D9%8A-%D8%A7%D9%84%D9%8A%D9%85%D9%86.jpg",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcRsmJ85YkpFptiCHypTrlhbBhxJUMXDZ5h4-KTIb2XTuBgXT5lNj-U4jLfj7qv_E4Ib8pGdDNvUEmVPCYs"
  ],
  "فندق برج السلام (Burj al Salam)": [
    "http://daleelcom.net/imgs/guides/t0NLnPwvjpg11.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-d0b56636557d8c10f9328a124da994d1d4c41209273b5ffe9044a699002ae080.webp"
  ],
  "فندق ميركيور صنعاء السعيد (Mercure Sanaa Al Saeed)": [
    "http://photos.wikimapia.org/p/00/00/68/19/83_big.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-f2564f0012c6c08a7dac4da38aada02e805bb284d5f6e4959310d05d03cd43bb.webp"
  ],
  "فندق ميركيور عدن (Mercure Aden)": [
    "https://ak-d.tripcdn.com/images/0220f12000abtq30hAB79_R_960_660_R5_D.jpg",
    "https://yemenfuture.net/upimgs/news/YF2023-11-22-11-42-00-479261.jpg"
  ],
  "فندق ولوتس ريزورت (Lotus Hotel & Resort)": [
    "https://i.ytimg.com/vi/7nuF-VAXmHg/maxresdefault.jpg",
    "https://lahejuniversity.net/wp-content/uploads/2026/12/IMG-20261203-WA0022-1200x480.jpg"
  ],
  "فندق كورال عدن (Coral Hotel Aden)": [
    "https://www.coral-aden.com/assets/img/logob.jpg",
    "https://hotels.yemenkey.com/wp-content/uploads/2015/04/6997e786-3b97-4d97-8768-2683f52e6705.jpg"
  ],
  "فندق ماريوت عدن (Marriott Aden Hotel)": [
    "https://zen.wego.com/hotelz/s/107744334/1289019124.jpeg",
    "https://s-light.tiket.photos/t/01E25EBZS3W0FY9GTG6C42E1SE/t_htl-mobile/hotel/2025/05/02/b489949a-b678-4f9b-88f0-ab5a5f4c8bc6-1746175085666-eee18ed729a49802df9dc138b96069bc.jpg"
  ],
  "فندق السعيد تعز (Al Saeed Hotel Taiz)": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQIYUlUvJufSa9EEMpxV3psnTsrInKwDOXk5HRjT2eksJdUeL8rdxtNTRClMzmqekI4YwrdoOYZrzFHmy4",
    "https://ak-d.tripcdn.com/images/fd/hotelintl/g2/M08/87/0A/CghzgFU9BbGAOirrAAGHYbBJWAQ636_R_960_660_R5_D.webp"
  ],
  "فندق حضرموت (Hadhramout Hotel)": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQ2VV3voSsmg398qy4vOjHp8zsSK1bGr6Dq84VZL433XiNmRUNm4vk1LW-U6VukG81ZlYt_XnVUU5N-jt4",
    "https://yemennic.com/img_gover/hadramot/tour_hadramot.jpg"
  ],
  "فندق رمادا المكلا (Ramada Al-Mukalla)": [
    "https://ik.imgkit.net/3vlqs5axxjf/external/http://images.ntmllc.com/v4/hotel/U30/U30063/U30063_EXT_Z1DCCD.JPG?tr=w-1200%2Cfo-auto",
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Ramada_Al_Mukalla.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق رويال سيئون (Royal Seiyun Hotel)": [
    "https://www.seiyun.net/HotelAssets/royalhoteloutside_wm.jpg",
    "https://q-xx.bstatic.com/xdata/images/hotel/max1024x768/755676994.jpg?k=efb6492bd392196bbce600260004d8cd4d213deeb1de8987b61c2375ea7a85bd&o="
  ],
  "فندق تاج سقطرى (Taj Socotra Hotel)": [
    "https://socotradvisor.com/wp-content/uploads/2022/06/c717b5cb-171f-4962-b187-d293d05eaf21.jpg",
    "https://nbts.it/wp-content/uploads/2020/10/nbts-viaggi-yemen-socotra-hotel-taj-socotra.jpg"
  ],
  "فندق سمر لاند (Summer Land Hotel)": [
    "https://socotra.info/assets/galleries/659/summer2.jpg",
    "https://socotra.info/assets/galleries/659/summer13.jpg"
  ],
  "فندق إب جاردن (Ibb Garden Hotel)": [
    "https://i.ytimg.com/vi/ZIDrsQrfCNU/hqdefault.jpg",
    "https://i.ytimg.com/vi/cZ-Yxc6Sjxc/hq720.jpg?sqp=-oaymwExCK4FEIIDSFryq4qpAyMIARUAAIhCGAHwAQH4Af4JgALQBYoCDAgAEAEYTiBlKD8wDw==&rs=AOn4CLCUPDSKWc5JHfnveKvTCfW8Yl0dIQ"
  ],
  "محمية عتمة": [
    "https://althawrah.ye/wp-content/uploads/2022/12/400532000342_8270352905721674642.jpg",
    "https://i.ytimg.com/vi/3a-Z_fIqKPc/mqdefault.jpg"
  ],
  "محمية شرمة": [
    "https://holmakhdar.org/wp-content/uploads/2013/06/%D8%B3%D8%A7%D8%AD%D9%84-%D9%85%D8%AD%D9%85%D9%8A%D8%A9-%D8%B4%D8%B1%D9%85%D8%A9-%D8%AD%D8%AB%D9%85%D9%88%D9%86-%D8%A8%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA-%D8%AD%D9%82%D9%88%D9%82-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-%D8%AD%D9%84%D9%85-%D8%A3%D8%AE%D8%B6%D8%B1-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D8%AD%D8%B3%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%81%D8%B1%D9%8A.jpg",
    "https://yementourism.net/index.php/files/topics/cff5e939-060b-4f19-aec4-56818e49bc98.PNG"
  ],
  "محمية برع": [
    "https://www.researchgate.net/profile/Mansoor-Aljahdhami/publication/277011088/figure/fig6/AS:294632916307976@1447257369677/Buraa-in-the-western-mountains-of-Yemen-Photo-A-K-Nasher.png",
    "https://upload.wikimedia.org/wikipedia/commons/6/67/%D9%85%D8%AD%D9%85%D9%8A%D8%A9_%D8%A8%D8%B1%D8%B9_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "الأراضي الرطبة بعدن": [
    "http://www.xinhuanet.com/english/2019-12/09/138617986_15759352668361n.jpg",
    "https://holmakhdar.org//wp-content/uploads/2013/03/%D9%85%D8%AD%D9%85%D9%8A%D8%A9-%D8%A7%D9%84%D8%AD%D8%B3%D9%88%D8%A9-%D8%B9%D8%AF%D9%86-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D9%85%D8%B1%D8%A7%D8%AF-%D8%B9%D8%A8%D8%AF%D9%87.jpg"
  ],
  "جبل شرف": [
    "https://newlinesmag.com/wp-content/uploads/YemenVillage.jpg",
    "https://raimhpost.com/wp-content/uploads/2025/12/FB_IMG_1737881429209.jpg"
  ],
  "وادي بلبل": [
    "https://www.acted.org/wp-content/uploads/2018/02/15bph-acted-yemen.jpeg",
    "https://www.yemen-window.com/Uploadartpic/2024/May/aa581ed9-85f4-4499-93cb-60c73106ae29.jpg"
  ],
  "شلال القلط": [
    "https://humansoftaiz.com/wp-content/uploads/2020/09/FB_IMG_1593079815679.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Mahweet%2C_Yemen_%2814616572461%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي جردان": [
    "https://www.independentarabia.com/sites/default/files/thumbnails/image/2021/08/16/410136-1928810449.JPG",
    "https://i.ytimg.com/vi/8Zy9auXNgao/maxresdefault.jpg"
  ],
  "وادي سهام": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQToJnhnSboS7qT4V5RpGP77e-WwycjpZjNAFF3ShLj86sEc69fUJusGIdT9Jv5nSo3gxyDTM8Cp2tnmUg",
    "https://www.researchgate.net/profile/Wan-Ruslan-Ismail/publication/339642528/figure/fig1/AS:864841610838027@1583205716177/Location-of-the-study-area-the-Wadi-Siham-Basin.jpg"
  ],
  "وادي زبيد": [
    "https://thewaterchannel.tv/wp-content/uploads/2021/03/wadisabid.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/be/From_the_Imam%27s_guesthouse_%288682268943%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "غابات نخيل الخوخة": [
    "https://www.aljazeera.com/wp-content/uploads/2026/09/IMG_2279-1788311061.jpg?resize=1800%2C1800",
    "https://reefyemen.net/wp-content/uploads/2024/12/E05cdFbXsAYVoqS.jpg"
  ],
  "جزيرة عبد الكوري": [
    "https://upload.wikimedia.org/wikipedia/commons/3/3a/Abd-al-Kuri_ISS.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.birdquest-tours.com/wp-content/uploads/2022/10/Abd-al-Kuri-sunset-Socotra-Inger-Vandyke.jpg"
  ],
  "جزيرة سمحة": [
    "https://upload.wikimedia.org/wikipedia/commons/3/3e/Samhah_ISS006.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/92BLGY432bA/maxresdefault.jpg"
  ],
  "جزيرة درسة": [
    "https://socotra.info/assets/galleries/701/img_1596.jpg",
    "https://www.alsahil.net/uploads/news/02-23-23-5532650.jpg"
  ],
  "جزيرة ميّون (بريم)": [
    "https://www.aljazeera.com/wp-content/uploads/2026/09/INTERACTIVE-Yemen-Mayun-Island-Perim-Bab-al-Mandeb-Map-Houthi-Red-Sea-Gulf-Aden-1789189324.png?quality=80",
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Perim_and_Shaikh_Said_Peninsula.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جزيرة حنيش الكبرى": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f4/ISS006-E-45506_-_View_of_Yemen_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.aljazeera.net/wp-content/uploads/2015/12/280c3e46-7ed0-41a6-82a3-2323b1cdf67f.jpeg?resize=686%2C457&quality=80"
  ],
  "جزيرة جبل زقر": [
    "https://upload.wikimedia.org/wikipedia/commons/b/bf/Zuqar.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://modo3.com/thumbs/fit630x300/147503/1481540480/%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9_%D8%B2%D9%82%D8%B1.jpg"
  ],
  "جزر الزبير": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8d/Zubair_ali_2012007.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://yemendiscover.com/wp-content/uploads/2023/10/%D8%A7%D9%84%D8%AC%D8%B2%D8%B1-%D8%A7%D9%84%D8%B2%D8%A8%D9%8A%D8%B1-1.png.webp"
  ],
  "شواطئ الخوخة": [
    "https://jordantimes.com/jordantimes/uploads/images/2026/08/04/760340.webp",
    "https://almasdaronline.com/uploads/site_images/IMG_0337-20130202-071129.JPG"
  ],
  "شاطئ اللحية": [
    "https://alamree.net/hodeidah/h11/1985-12778.jpg",
    "http://alamree.net/hodeidah/loheya/Lo-4-(13)1.jpg"
  ],
  "شاطئ الجاح": [
    "https://www.tihamahnews.com/wp-content/uploads/2017/12/IMG_20171227_220239_736.jpg",
    "https://almasdaronline.com/uploads/site_images/46789-20170307-184341.jpg"
  ],
  "شاطئ شرمة": [
    "https://had-fisheries.info/App_Images/Large/11ne5.jpg",
    "https://holmakhdar.org/wp-content/uploads/2013/06/%D8%B3%D8%A7%D8%AD%D9%84-%D9%85%D8%AD%D9%85%D9%8A%D8%A9-%D8%B4%D8%B1%D9%85%D8%A9-%D8%AD%D8%AB%D9%85%D9%88%D9%86-%D8%A8%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA-%D8%AD%D9%82%D9%88%D9%82-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-%D8%AD%D9%84%D9%85-%D8%A3%D8%AE%D8%B6%D8%B1-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D8%AD%D8%B3%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%81%D8%B1%D9%8A.jpg"
  ],
  "شاطئ الغدير": [
    "https://www.alayyam.info/uploads/content/2011/8F5DR03D-W18ZWT-246D/%D8%BA%D8%B1%D9%82.jpg",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D8%A8%D8%B1%D9%8A%D9%82%D8%A9/%D8%B3%D8%A7%D8%AD%D9%84%20%D9%83%D8%B2%D8%AF%20%D8%A7%D9%84%D9%86%D9%85%D8%B1.jpg"
  ],
  "شاطئ رأس شعب (السلاحف)": [
    "https://media.istockphoto.com/id/972089280/photo/socotra-ras-shuab-beach-yemen.jpg?s=170667a&w=0&k=20&c=G5kZPc0zAZ7y45mx3gG9f7PbpBXO6LMIKC-1MXFqjbM=",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%B3%D9%82%D8%B7%D8%B1%D9%89/%D8%B3%D9%82%D8%B7%D8%B1%D9%89.jpg"
  ],
  "جامع البكيرية": [
    "https://www.islamicarchitecturalheritage.com/wp-content/uploads/2020/07/al-bakiriya-mosque.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/b0/Jemen1988-153_hg.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حمّامات صنعاء القديمة": [
    "https://almasdaronline.com/uploads/site_images/_24644_13-20140607-191557.jpg",
    "https://manasati30.com/wp-content/uploads/2019/01/1-%D8%B5%D9%88%D8%B1-%D8%B9%D8%A7%D9%85%D8%A9-%D9%84%D9%84%D8%AD%D9%85%D8%A7%D9%85-%D9%88%D8%AA%D8%B8%D9%87%D8%B1-%D9%81%D9%8A%D9%87-%D8%A7%D9%84%D9%82%D8%A8%D8%A7%D8%A8-1.jpg"
  ],
  "حمّام المتوكل": [
    "https://reefyemen.net/wp-content/uploads/2026/08/2026-08-23-01-43-06_449386.jpg",
    "https://althawrah.ye/wp-content/uploads/2022/08/%D8%AA%D8%B1%D8%A7%D8%AB1.jpg"
  ],
  "المتحف الحربي — صنعاء": [
    "https://upload.wikimedia.org/wikipedia/commons/6/68/Sana%27_military_museum_14.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://goam.gov.ye/assets/mustor/3/12-ARMUS.JPG"
  ],
  "سوق الجنبية": [
    "https://a4.pbase.com/u48/bmcmorrow/upload/40669954.yemen1114.JPG",
    "https://static.srpcdigital.com/styles/1037xauto/public/2013/12/29/8_27.jpg.webp"
  ],
  "منارة عدن": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8d/Crater_lighthouse.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ebayimg.com/images/g/HBcAAOSw~H5inmMb/s-l1200.jpg"
  ],
  "جامع الجند": [
    "https://upload.wikimedia.org/wikipedia/commons/c/c9/Jennad_Mosque_%2813382607764%29_%282%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://althawrah.ye/wp-content/uploads/2021/04/%D8%AC%D8%A7%D9%85%D8%B9-%D8%A7%D9%84%D8%AC%D9%86%D8%AF-1.jpg"
  ],
  "المتحف الوطني — تعز": [
    "https://wmf.imgix.net/images/ba_yem_taizz_east_and_north_facades_post_cons_2019.jpg",
    "https://www.aljazeera.net/wp-content/uploads/2026/04/5678ghf-1777558691.jpg?resize=730%2C410&quality=80"
  ],
  "مسجد ومقام الشيخ أحمد بن علوان": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8c/200612_Yemen-229_%28354283492%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/3hOhvVMVwc4/maxresdefault.jpg"
  ],
  "البوابة الكبرى وسور تعز": [
    "https://api.aldarbalahmar.com/public/images/nfBPHlP7eO1576600731.webp",
    "https://sabatv.net/wp-content/uploads/2026/05/%D8%A7%D9%84%D8%A8%D8%A7%D8%A8-%D8%A7%D9%84%D9%83%D8%A8%D9%8A%D8%B1-%D9%81%D9%8A-%D8%AA%D8%B9%D8%B2-%D8%A7%D9%84%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9.webp"
  ],
  "حديقة الشيخ زايد": [
    "https://www.albayan.ae/assets/archives/images/2018/05/24/3273181.jpg",
    "https://cdn.al-ain.com/images/2018/7/16/133-152005-sheikh-zayed-park-taiz-surrounded-militiat-anks_700x400.png"
  ],
  "وادي الذباب": [
    "https://reefyemen.net/wp-content/uploads/2024/11/p-1.jpg",
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcTXK_Gy3PEunqydfijzcFhq7rw3l_R5aXLG0xP6Ev_MXQAA-g-7wnNFB1Mfl5G2XsvxrXYKj_XALz53oPI"
  ],
  "مدينة الحجرة": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8e/Al_Mahwit%2C_Haraz_Mountains%2C_Yemen_%284325414996%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/2/22/Yemen_landscape_05.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة الطويلة": [
    "https://upload.wikimedia.org/wikipedia/commons/5/50/Al-Tawila.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://masa-press.net/wp-content/uploads/2023/03/1680222777766-1.jpg"
  ],
  "مدينة حبابة": [
    "https://yemenfuture.net/upimgs/images/YF2021-06-24-1349.jpg",
    "https://www.photohound.co/images/1008920l.jpg"
  ],
  "ينابيع الحويمي الحارة": [
    "https://www.yementourism.net/index.php/files/topics/d7231b88-187a-431e-8984-a402b1c1f8be.jpeg",
    "https://www.alayyam.info/uploads/content/1406/5TSZ811S-1YJHJT/HamamHomy.jpg"
  ],
  "سوق بيت الفقيه الأسبوعي": [
    "https://upload.wikimedia.org/wikipedia/commons/7/7e/Bayt_al-Faqih_market.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/YjOXnPMBzW4/maxresdefault.jpg"
  ],
  "مدينة الحجرين": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e2/Al-Hajarayn_%282285801181%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/1/1f/Shibam_Wadi_Hadhramaut_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل سمارة": [
    "https://www.ypagency.net/wp-content/uploads/2019/02/%D8%A5%D8%A8..-%D8%AA%D8%AF%D8%B4%D9%8A%D9%86-%D8%A7%D9%84%D9%85%D8%B1%D8%AD%D9%84%D8%A9-%D8%A7%D9%84%D8%A3%D9%88%D9%84%D9%89-%D9%85%D9%86-%D8%AA%D9%88%D8%B3%D8%B9%D8%A9-%D9%86%D9%82%D9%8A%D9%84-%D8%B3%D9%85%D8%A7%D8%B1%D8%A9-%D8%A8%D8%A3%D9%83%D8%AB%D8%B1-%D9%85%D9%86-77-%D9%85%D9%84%D9%8A%D9%88%D9%86-%D8%B1%D9%8A%D8%A7%D9%84.jpg",
    "https://www.ypagency.net/wp-content/uploads/2022/10/%D8%AA%D8%AD%D8%B0%D9%8A%D8%B1-%D8%AC%D8%AF%D9%8A%D8%AF-%D9%84%D9%84%D9%85%D9%88%D8%A7%D8%B7%D9%86%D9%8A%D9%86-%D9%81%D9%8A-%D8%A7%D9%84%D8%B7%D8%B1%D9%82-%D9%88%D8%A7%D9%84%D9%85%D9%86%D8%B9%D8%B7%D9%81%D8%A7%D8%AA-%D8%A7%D9%84%D8%AC%D8%A8%D9%84%D9%8A%D8%A9-%D9%86%D9%82%D9%8A%D9%84-%D8%B3%D9%85%D8%A7%D8%B1%D8%A9-1-3.jpg"
  ],
  "مدرجات إب الخضراء": [
    "https://media.cnn.com/api/v1/images/stellar/prod/193917.jpg?c=original",
    "https://www.yementourism.com/images/aathenewpic/ExploreYemen/EchoNaturaltourism/ibb/DSC02174.JPG"
  ],
  "مزارع البن في بني مطر": [
    "https://cseyp.com/wp-content/uploads/2024/11/%D8%A7%D8%B7%D9%81%D8%A7%D9%84-%D9%85%D8%B2%D8%A7%D8%B1%D8%B9%D9%8A-%D8%A7%D9%84%D8%A8%D9%86.jpg",
    "https://cseyp.com/wp-content/uploads/2024/11/%D8%A7%D9%84%D8%A8%D9%86-%D8%A7%D9%84%D9%85%D8%B7%D8%B1%D9%8A.jpg"
  ],
  "جبل يافع": [
    "https://yemenfuture.net/upimgs/images/YF2025-11-08-900.jpg",
    "https://alpheratzmag.com/wp-content/uploads/yemen-1.jpg"
  ],
  "شاطئ أرحب": [
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcShDeipNB7JRrXRoqZPVSzaXbkd8ewS2XW77szxbriZGbporJy7hDJee6B_74hSBZ21MPAxHatTZFRfGyI",
    "https://yemenfuture.net/upimgs/images/YF2024-03-16-2267.jpg"
  ],
  "حارة القاسمي (جبل حراز)": [
    "https://upload.wikimedia.org/wikipedia/commons/0/0c/Manakha_01.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.thecandytrail.com/wp-content/uploads/2020/02/haraz-mountain-villages-yemen.jpg"
  ],
  "وادي بنا": [
    "https://upload.wikimedia.org/wikipedia/commons/1/18/%D8%B5%D9%88%D8%B1%D8%A9_%D8%B4%D9%84%D8%A7%D9%84_%D9%88%D8%A7%D8%AF%D9%8A_%D8%A8%D9%86%D8%A7.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/a/aa/Wadi_Bana_Waterfall_-_%D8%B4%D9%84%D8%A7%D9%84_%D9%88%D8%A7%D8%AF%D9%8A_%D8%A8%D9%86%D8%A7_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة ذمار القديمة": [
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Art1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.researchgate.net/profile/Ahmed-Yafaa/publication/389916054/figure/fig2/AS:11431281317414692@1742391973195/Architecture-of-the-Old-Dhamar-City-Al-Shamiri-2009-fig-1.jpg"
  ],
  "فندق تاج سبأ": [
    "https://ak-d.tripcdn.com/images/0224f12000872l3c8A40C_R_960_660_R5_D.webp",
    "https://ik.imgkit.net/3vlqs5axxjf/external/http://images.ntmllc.com/v4/hotel/409/409537/409537_EXT_Z74B53.jpg?tr=w-1200%2Cfo-auto"
  ],
  "فندق عدن (Aden Hotel)": [
    "https://content.skyscnr.com/available/1976523200/1976523200_WxH.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/2f/Gold_Mohur_Hotel.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق القصر (تعز)": [
    "http://daleelcom.net/imgs/guides/7UD042O1jpg1.jpg",
    "https://cf.bstatic.com/xdata/images/hotel/max1024x768/714646880.jpg?k=3b2e7e43917d563cbecd86c2f9b8c6c7b57428dc59995ed110d9decdbffa2969&o="
  ],
  "مطعم ومقهى البوابة اليمنية": [
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQDWtXK1NqMFI8S3q0IxENup_n7LGcfLivYcD5-NbRCz2Z-127ZVBn9VMwkUMJnooMSzjYn0hHy7liYlVE",
    "https://besteaterys.com/wp-content/uploads/2021/04/2-88.png"
  ],
  "خور المكلا": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e6/Mukalla.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Khor_al-Mukalla.jpg/1280px-Khor_al-Mukalla.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "شاطئ خلف": [
    "https://www.alsahil.net/uploads/news/07-08-22-8491162.jpg",
    "https://rebbon.net/wp-content/uploads/2019/07/%D8%AE%D9%81%D8%B1.jpg"
  ],
  "قلعة رداع": [
    "https://archiqoo.com/images/gallery/rada_castle.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/e/ee/City_of_Rada%27a%2C_Yemen%2C_1909.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي رماع": [
    "https://yemenpedia.com/uploads/articles/img_69ee26e55550d.jpg",
    "https://www.yemenipress.net/wp-content/uploads/2023/06/%D8%AA%D9%81%D9%82%D8%AF-%D9%85%D8%B4%D8%B1%D9%88%D8%B9-%D9%82%D9%86%D8%A7%D8%A9-%D9%85%D8%A7%D8%A6%D9%8A%D8%A9-%D8%A8%D9%88%D8%A7%D8%AF%D9%8A-%D8%B1%D9%85%D8%A7%D8%B9-%D9%88%D9%85%D8%AF%D8%B1%D8%B3%D8%A9-%D8%A8%D9%86%D9%8A-%D8%B3%D9%88%D8%A7%D8%AF%D9%87-%D9%88%D8%B5%D8%A7%D8%A8-%D8%A7%D9%84%D8%B3%D8%A7%D9%81%D9%84-%D8%A8%D8%B0%D9%85%D8%A7%D8%B16-1024x576.jpg"
  ],
  "مدينة كوكبان التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/c/c0/Kawkaban.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/b/b8/Kawkaban_View%2C_Yemen_%2811449578805%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات المشنة": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bbf1c7_%D8%B4%D9%84%D8%A7%D9%84%20%D8%A7%D9%84%D9%85%D8%B4%D9%86%D8%A9-%D8%AE%D9%8A%D9%88%D8%B7.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4ec/a62/6664eca62fb6a980543925.jpg"
  ],
  "قصر السلطان الكثيري": [
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.aljazeera.com/wp-content/uploads/2020/10/000_8T866M.jpg?resize=770%2C513&quality=80"
  ],
  "مسجد المحضار": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6d/Minaret_Al_Muhdhar_Mosque_Tarim_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/c/c3/13_Tarim_%2813%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "محمية الحسوة الطبيعية": [
    "https://assets-news.asharq.com/images/articles/864x648/4-3/8a6fa0c1-6d44-4a0f-acb7-cd33eceb36db.webp",
    "https://www.yemenmonitor.com/wp-content/uploads/2025/08/%D8%B9%D8%AF%D9%86-%D8%B3%D9%8A%D9%88%D9%84.jpg"
  ],
  "قرية الحطيب (حراز)": [
    "https://arabicpost.net/wp-content/uploads/2019/10/e3798e79af865ad62919af86d1f327f5.jpg",
    "https://vid.alarabiya.net/images/2017/09/23/db6867c2-6574-43b2-8495-c985c3421c29/db6867c2-6574-43b2-8495-c985c3421c29.jpg?width=555"
  ],
  "حصن ثلاء": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Thula_Village%2C_Yemen_%2812740003103%29.jpg/1280px-Thula_Village%2C_Yemen_%2812740003103%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://archnet-3-prod-iiif-cloud-c0fe51f0b9ac.herokuapp.com/public/resources/ad754f55-7482-46f3-9365-f24ea9df13bd/iiif"
  ],
  "مدينة الشاهل التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcR1kAo9r72qEAPaFGyC-_uHeSpe3CuQX1-kXZhL9vyZwMskmmKnxVwe5p0xhCB__tEJPj6dtbmW9QXyQuU"
  ],
  "شاطئ الخوخة": [
    "https://www.newsyemen.net/user_images/news/1f3e057da8a96e5b73c57801b487d464.webp",
    "https://jordantimes.com/jordantimes/uploads/images/2026/08/04/760340.webp"
  ],
  "جزيرة زقر وأرخبيل حنيش": [
    "https://www.aljazeera.net/wp-content/uploads/2015/12/280c3e46-7ed0-41a6-82a3-2323b1cdf67f.jpeg?resize=686%2C457&quality=80",
    "https://upload.wikimedia.org/wikipedia/commons/f/f4/ISS006-E-45506_-_View_of_Yemen_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ ديحمري البحري": [
    "https://ghuyum.net/wp-content/uploads/2026/08/IMG-20260815-WA0006-780x470.jpg",
    "https://2socotra.com/wp-content/uploads/2025/06/colorful-stones-dihamri-marine-protected-area-socotra-island.webp"
  ],
  "شاطئ شوعب": [
    "https://holmakhdar.org/wp-content/uploads/2013/12/e1e1ad60f07c4aa3ccbcb2973e9d7007.jpg",
    "https://socotra.eu/images/d7-3-shoab.webp"
  ],
  "وادي زبيد الزراعي": [
    "https://upload.wikimedia.org/wikipedia/commons/b/be/From_the_Imam%27s_guesthouse_%288682268943%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://whc.unesco.org/uploads/thumbs/site_0611_0024-500-500-20150720152509.webp"
  ],
  "فندق شيراتون صنعاء": [
    "https://almasdaronline.com/uploads/site_images/sheraton-20121230-115709.jpg",
    "https://attaches.1001tur.ru/hotels/gallery/20249/11.jpeg"
  ],
  "فندق جولد مور": [
    "https://cdn2.hotelhunter.com/174/17352/Gold_Mohur_Hotel_&_Resort-Aden-Yemen03_large.webp",
    "https://cdn.hotelsmotor.com/174/17352/Gold_Mohur_Hotel_&_Resort-Aden-Yemen01_large.webp"
  ],
  "فندق كراون": [
    "http://daleelcom.net/imgs/guides/131888786_1291800614552148_8116408511744723467_n.jpg",
    "https://pix10.agoda.net/hotelImages/62141044/0/f377c95344f02993c4f8bf760d749b15.jpeg?va=1&ce=0&s=1024x768"
  ],
  "فندق رمادا حدة": [
    "https://i.ytimg.com/vi/jhoMu2dQTdE/maxresdefault.jpg",
    "https://www.alaraby.co.uk/sites/default/files/media/images/29CA0D98-AD73-497D-97BA-9949C58B9443.jpg"
  ],
  "فندق حوف السياحي": [
    "https://www.4may.net/UploadFiles/2024/Jul/08/33ea6111-fe08-45e5-94b9-8f357cd7220e.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/Hawf-Mahrah-Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مطعم الشيباني الملكي": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJo1rq11HZAxYRlPy77Ge4D3o/0.jpg",
    "https://sh-royal.group/wp-content/uploads/2026/04/%D8%B4%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D9%85%D8%B7%D8%B9%D9%85-%D8%B9%D8%B1%D8%B6.png"
  ],
  "مطعم الحمراء": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcTc4WLW5InOxEjxAD-Kryg-DxWRCZRmOPed-TlPKHllWMDPW4iSXV8maucQ1Kb21KDhsBVF5WE_MTzrfqg",
    "https://static-prod.dineplan.com/restaurant/restaurants/images/4517/alhamra-restaurant-1737035502.jpg?d=1737042702"
  ],
  "مطعم ريماس": [
    "https://ainaden.com/public/storage/images-post/zoHMXB5X5ZDx3Z4qvQggH3mK1QqsPgOXVKHEL5aV.jpg",
    "https://www.yemen-yba.com/wp-content/uploads/2019/08/%D9%85%D8%B7%D8%A7%D8%B9%D9%85-%D8%B1%D9%8A%D9%85%D8%A7%D8%B3.jpg"
  ],
  "مطعم الشبوط للمأكولات البحرية": [
    "https://d1w7312wesee68.cloudfront.net/mp-H5RsU5UGqohdpcu8svNhsux8W80KSDbgm8Il_las/ext:webp/quality:85/c:5842:4056:ce:0:0/plain/s3://toast-sites-resources-prod/restaurantImages/04746fbf-893b-4e57-bae1-461a3f536b3f/DSCF5068.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/9b/Cyprinus_carpio.jpeg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مطعم بن علوي": [
    "https://www.alayyam.info/uploads/content/2412/A20H8IQA-I5U6SF-9637/%D9%85%D8%B7%D8%A7%D8%A8%D8%AE00.webp",
    "https://talabat.dhmedia.io/image/talabat/MenuItems/20201001_Talabat_UAE_637375890710074589.jpg"
  ],
  "مطعم الدار": [
    "https://viewoman.com/storage/items/covers/al-dar-al-yemeni-restaurant-for-arabic-banquets-2024-06-18-6671b0b56dcca.jpg",
    "https://i.ytimg.com/vi/PQmuTxVpBWA/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLA06yPocz_-9A_GTtHUfydT81iI3A"
  ],
  "حديقة فينيسيا (ملاهي)": [
    "https://skylifeholidays.com/wp-content/uploads/2024/07/%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%AD%D8%A9-%D9%81%D9%8A-%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.webp",
    "https://www.almotamar.net/photo/25-03-29-2109796236.jpg"
  ],
  "حديقة هابي لاند (أرض السعيدة)": [
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-c9da33a07a0da1f70b50863717d69a9c059215c2fb00e6c717b3673751699ab0.webp",
    "https://happylands.ae/wp-content/uploads/2025/09/12-2-1024x714.jpg"
  ],
  "حديقة فن سيتي (Fun City)": [
    "https://www.kupi.com/kland-storage/images/1200x630/50x50//attractions/ye/aden/fun-city-park/60d07084-02d6-48af-b685-760ab3940770.webp",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQcJli5-er43V3B5DV0LsgAwLkMIEPCU6NkZPZk1dX3GypGWV2jMh4SuBskf_hcIjtwQlFsZNeTDka-HFw"
  ],
  "حديقة التعاون": [
    "https://www.alaraby.co.uk/sites/default/files/2024-06/122.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJMXH16-BnHBYRTd5gib--oPM/0.jpg",
    "https://akhbaralyom.net/userimages/2000/2100/2597/29.JPG",
    "https://www.alaraby.co.uk/sites/default/files/2024-06/121.jpg"
  ],
  "منتزه الملكة أروى": [
    "http://laamedia.com/Upload/news/pic2018/laamedia.net.111000000bvn66699o76665001111.jpg",
    "https://i.ytimg.com/vi/T77dbU64Beo/maxresdefault.jpg",
    "https://www.albayan.ae/assets/archives/images/2022/05/28/4444930.JPG"
  ],
  "المدرسة العامرية": [
    "https://upload.wikimedia.org/wikipedia/ar/6/61/Amiriya_school.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://archnet-3-prod-iiif-cloud-c0fe51f0b9ac.herokuapp.com/public/resources/5d090b68-f0f7-4c56-a2f0-ef7e10599e92/iiif"
  ],
  "مدينة قنا التاريخية وبئر علي": [
    "https://upload.wikimedia.org/wikipedia/commons/8/87/Bir_Ali-Shabwah.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://debriefer.net/imgs/2021/01/1610297627blobid0.jpg"
  ],
  "وادي حجر": [
    "https://media.hadramout.center/2024/01/7b54acec-WhatsApp-Image-2017-10-21-at-4-56-28-PM.jpeg",
    "https://api.belqees.net/media/Socaity/2025-08-16/poster/73f1c40eca87498bae6ba9fd18af5d25.webp"
  ],
  "متحف التراث الشعبي": [
    "https://goam.gov.ye/assets/mustor/2/0-Moroth.jpg",
    "https://whc.unesco.org/uploads/thumbs/site_0385_0018-1200-630-20151105162902-q70.webp"
  ],
  "شاطئ رأس عمران": [
    "https://www.4may.net/UploadFiles/2021/Feb/27/0293f77a-8d07-4d71-927d-bcd802234ca8.jpg",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcRPb7OtqujSIRizrDIT1NaNDU1U18Ijih_mOLHSj00ZyUH-MIe6iHCV_rJLOpRmuRjrroLPsC5n9oZ5UzU"
  ],
  "شلالات وادي الدور (العدين)": [
    "https://www.adngad.net/uploadfiles/2012/06/1338733009-780x470.jpg",
    "https://yemenfreedom.net/uploads/news/16911622806604916.jpg"
  ],
  "حصن حب التاريخي": [
    "https://www.yamanyoon.com/wp-content/uploads/2024/04/FB_IMG_17142415320429986.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4ec/a62/6664eca62fb6a980543925.jpg"
  ],
  "وادي عنة (العدين)": [
    "https://media.alalam.ir/news/image/855x495//2017/02/18/alalam_636230259394506056_25f_4x3.jpg",
    "https://reefyemen.net/wp-content/uploads/2024/07/%D8%B9%D9%86%D9%86%D9%87.jpg"
  ],
  "جبل التعكر": [
    "https://reefyemen.net/wp-content/uploads/2025/08/2025-08-22-23-38-29_1600458.jpg",
    "https://i.ytimg.com/vi/foh9fXwflco/maxresdefault.jpg"
  ],
  "مدينة الحوطة (عاصمة لحج) وبساتينها": [
    "https://upload.wikimedia.org/wikipedia/commons/1/18/Al-Hawtah_Lahj.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://reefyemen.net/wp-content/uploads/2024/10/2024-10-23-01-39-58_1575323.jpg"
  ],
  "قصر السلطان العبدلي": [
    "https://reefyemen.net/wp-content/uploads/2024/10/2024-10-23-01-10-19_1575299.jpg",
    "https://perimjournal.com/wp-content/uploads/2026/01/%D9%82%D8%B5%D8%B1-%D8%A7%D9%84%D8%B9%D8%A8%D8%AF%D9%84%D9%8A-1024x859.webp"
  ],
  "وادي تبن": [
    "https://www.yementourism.net/files/topics/e8b1adf5-5f80-4586-a20c-7c1e77e22322.png",
    "https://www.26sepnews.net/wp-content/uploads/2024/01/bah-1-e1705166090505.jpg"
  ],
  "محمية جبل يافع ومرتفعاتها": [
    "https://yemenfuture.net/upimgs/images/YF2025-11-08-900.jpg",
    "https://alpheratzmag.com/wp-content/uploads/yemen-1.jpg"
  ],
  "وادي حسان": [
    "https://www.alayyam.info/uploads/content/2001/8266EA7Q-AEKE6V-1BC8/wfjj7v8e.jpg",
    "https://delta-press.com/wp-content/uploads/2026/02/IMG-20260212-WA0468-1080x675.jpg",
    "https://aden24.net/wp-content/uploads/2023/02/6383d24de86f0.jpeg"
  ],
  "مدينة حبان التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/5/55/%D8%A7%D9%84%D9%85%D8%B5%D9%86%D8%B9%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/Habban_Shabwa_27th_December_1993.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "بحيرة شوران البركانية (بئر علي)": [
    "https://upload.wikimedia.org/wikipedia/commons/7/76/%D8%A8%D8%AD%D9%8A%D8%B1%D8%A9_%D8%B4%D9%88%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://atlasislamica.com/wp-content/uploads/1440px-BirAli_Crater-FILEminimizer.jpg"
  ],
  "جزيرة سِقّة (بئر علي)": [
    "https://www.alayyam.info/uploads/content/2606/ANG64SI1-8SE77U-59FB/%D8%A8%D9%8A%D8%B103.webp",
    "https://yemenfuture.net/upimgs/images/YF2025-09-08-2958.jpg"
  ],
  "قصر الباغ": [
    "https://yemenfuture.net/upimgs/images/YF2024-02-25-9828.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/02/img_20250213_1228176760908210455662485.jpg"
  ],
  "الهجرين (المدينة الطينية)": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e2/Al-Hajarayn_%282285801181%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.independentarabia.com/sites/default/files/styles/1368x911/public/article/mainimage/2023/11/14/879281-1492360333.jpg"
  ],
  "قرية الخريبة": [
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748388077499-1024x683.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/01/hadramout-11-13141614738026795300-1024x752.jpg"
  ],
  "قصر بقشان (قصر الحجر)": [
    "https://hadhramaut.org/wp-content/uploads/2025/04/fb_img_17446686005982501813134142267871.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/02/fb_img_17386059623658838291115444842841.jpg"
  ],
  "شاطئ الشحر": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcSVc4QYOiwYcxeqmiuJhaJqnpfdP1VrM32yaZRA_sSVlTTFM-ahAqpP56sXNVzQGUmW7susjb1F3nsYVv0",
    "https://hadhramaut.org/wp-content/uploads/2025/02/img-20250205-wa00012248820422701046737.jpg"
  ],
  "الحامي (العيون الكبريتية الساخنة)": [
    "https://media.hadramout.center/2024/04/79126b65-1-23.jpg",
    "https://hayrout.com/wp-content/uploads/2021/07/60e86cb8856ab35c22d2eee1_%D8%A7%D9%84%D8%AD%D8%A7%D9%85%D9%8A-2-780x470.jpg"
  ],
  "محمية شرمة وجثمون (لتعشيش السلاحف)": [
    "https://holmakhdar.org/wp-content/uploads/2013/06/%D8%B3%D8%A7%D8%AD%D9%84-%D9%85%D8%AD%D9%85%D9%8A%D8%A9-%D8%B4%D8%B1%D9%85%D8%A9-%D8%AD%D8%AB%D9%85%D9%88%D9%86-%D8%A8%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA-%D8%AD%D9%82%D9%88%D9%82-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-%D8%AD%D9%84%D9%85-%D8%A3%D8%AE%D8%B6%D8%B1-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D8%AD%D8%B3%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%81%D8%B1%D9%8A.jpg",
    "https://www.internationalparks.org/img/1920/2174/474c2f41e393268c.webp"
  ],
  "رأس فرتك": [
    "https://almahrahgov.com/media/media/IMG-20230131-WA0004.jpg",
    "http://almahrahgov.com/media/IMG-20230131-WA0005.jpg",
    "https://abyanmedia.com/wp-content/uploads/2025/08/Screenshot_%D9%A2%D9%A0%D9%A2%D9%A5-%D9%A0%D9%A8-%D9%A2%D9%A9-%D9%A2%D9%A2-%D9%A1%D9%A4-%D9%A2%D9%A0-%D9%A6%D9%A5%D9%A2_com.google.android.googlequicksearchbox-edit-780x470.jpg"
  ],
  "جبل مسور": [
    "https://yemendiscover.com/wp-content/uploads/2023/11/%D9%85%D8%B3%D9%88%D8%B1-1.jpg",
    "https://www.althawranews.net/wp-content/uploads/2015/09/14-01-18-1678227525.jpg"
  ],
  "حمام السخنة الطبيعي": [
    "https://pacccam.com/wp-content/uploads/2021/11/5e5706c628039-390x220.jpg",
    "https://i.ytimg.com/vi/TjWhx6IbmIM/hqdefault.jpg"
  ],
  "ميناء الصليف التاريخي": [
    "https://www.mot-ye.net/UploadFiles/2022/Oct/12/91e90cec-2457-4bc9-baf5-badd461176ee.jpg",
    "https://vid.alarabiya.net/images/2021/03/25/4c9efc23-bbf4-491c-993a-14537bca7fc2/4c9efc23-bbf4-491c-993a-14537bca7fc2_16x9_600x338.JPG"
  ],
  "قلعة الكورنيش (الحديدة)": [
    "https://upload.wikimedia.org/wikipedia/commons/7/77/%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://mappingmena.org/sites/default/files/styles/vanity_mirror/public/2020-10/the-ancient-corniche-al-hudaydah-castle-picture-of-the-corniche-castle-entrance-in-al-hudaydah.jpg?h=7c2037a3&itok=Zj8tOZfv",
    "https://www.sada-alsahel.net/UploadFiles/2023/Aug/10/d8706068-1c6d-4dcc-bd53-73b91a98696b.jpg"
  ],
  "جبل كسمة": [
    "https://yemenfuture.net/upimgs/images/YF2024-09-26-8474.jpg",
    "https://althawrah.ye/wp-content/uploads/2017/01/11-3.jpg"
  ],
  "شلالات بني سعد": [
    "https://reefyemen.net/wp-content/uploads/2024/07/2024-07-27-23-37-01_1572008.jpg",
    "https://i.ytimg.com/vi/63Z8Zd5Ebjw/hqdefault.jpg"
  ],
  "معبد صرواح": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6e/Jemen_Sirwah_04.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yemenmonitor.com/wp-content/uploads/2025/04/m-1-730x438-1.jpg",
    "https://i.ytimg.com/vi/ckGj6btQlrE/hqdefault.jpg"
  ],
  "معبد برأن (عرش بلقيس)": [
    "https://upload.wikimedia.org/wikipedia/commons/4/47/Baran_Temple.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/1/11/Barran_Temple_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة تمنع الأثرية (وادي بيحان)": [
    "https://www.alsahil.net/uploads/news/68f63ef5a38ea.jpg",
    "https://projectmasam.com/eng/wp-content/uploads/2025/10/WhatsApp-Image-2025-10-20-at-12.59.41.jpeg"
  ],
  "سد وادي بناء (أبين)": [
    "https://yemenfreedom.net/uploads/news/17232092668840447.jpg",
    "https://aden24.net/wp-content/uploads/2026/08/6a7d7667bd7d5-780x470.jpeg"
  ],
  "فندق أروى (صنعاء)": [
    "https://www.bookin4me.com/uploads/0000/11/2026/04/13/1-1.webp",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQjQKne8sMF97ALCxUin3w_TRwB1VIBrmvg8ouAdjrU5tm3YQSVAiEV12BAfwe4HsYJ7np5RO5lVE6gpoI"
  ],
  "فندق لؤلؤة عدن": [
    "http://daleelcom.net/imgs/guides/IMG-20210907-WA0010.jpg",
    "http://daleelcom.net/imgs/guides/IMG-20210907-WA0005.jpg"
  ],
  "فندق رامادا المكلا": [
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Ramada_Al_Mukalla.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://ik.imgkit.net/3vlqs5axxjf/external/http://images.ntmllc.com/v4/hotel/U30/U30063/U30063_EXT_Z1DCCD.JPG?tr=w-1200%2Cfo-auto"
  ],
  "منتجع حيد الجزيل (وادي دوعن)": [
    "https://i.ytimg.com/vi/DRuwmVqNoxE/mqdefault.jpg",
    "https://www.yemeneconomist.com/wp-content/uploads/ballda.jpg"
  ],
  "فندق مأرب السياحي": [
    "http://marib-gov.com/userimages/2020/02/1580754618blobid0.jpg",
    "https://almarina.co/wp-content/uploads/2025/08/%D9%81%D9%86%D8%AF%D9%82-%D8%A7%D9%84%D9%85%D8%A7%D8%B1%D9%8A%D9%86%D8%A7-%D9%85%D8%A7%D8%B1%D8%A8-4.jpg",
    "https://ak-d.tripcdn.com/images/1x24512000p00scej9EBA_W_1125_2436_R5_Q50.webp"
  ],
  "مطعم ومقهى شواطئ عدن": [
    "https://daleelcom.net/imgs/guides/ea9de893-fa38-44fa-8fbb-8a560475fded.png",
    "https://play-lh.googleusercontent.com/sIzfw6HhmRudd3jV4mH3oUveC4iiNenU0nO2Ra7SJMTzb1S2j-WjoiutbXUaS60qCntwcd99YbSUmeW-0btdTPk",
    "https://play-lh.googleusercontent.com/VwwmT8F5myjzuva0_p_lg-JeomrQ6MlrYpLF4MTb90Z8OHIrIrI4X4_eIC_CCLHwR1DqB36HUneMxVMEboA00Q=w526-h296-rw"
  ],
  "حديقة حدة الترفيهية": [
    "https://www.almotamar.net/photo/25-03-29-2109796236.jpg",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcSRYdEw2K0hwVpXvGZWEyq-gEsBWVr7wXyk8GchOFHlnshS_H7tdrhmrvACQH6lgn-Xqj4G76c8hySAiFs",
    "https://alyemenalethadi.com/wp-content/uploads/2025/10/unnamed.webp"
  ],
  "حديقة اليرموك": [
    "https://aathaar.dewanalkhalij.com/storage//avatars/29154.jpg",
    "https://www.saba.ye/storage/larage/59a56c6b8d04a721930ab4167eba6038.jpg"
  ],
  "حديقة جرين سيتي (Green City)": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2024/02/IMG-20240207-WA0015.jpg?fit=1080%2C505&ssl=1",
    "https://www.2dec.net/uploads/news/65c38b6568d61.jpg"
  ],
  "مدينة شهارة وجسرها التاريخي": [
    "https://upload.wikimedia.org/wikipedia/commons/3/31/Shaharah_bridge.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/Shehara_02.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي عمد": [
    "https://hadramout.news/wp-content/uploads/2025/09/IMG-20250907-WA0006.jpg",
    "https://reefyemen.net/wp-content/uploads/2025/10/2025-10-17-06-20-15_1606026.jpg"
  ],
  "قرية حيد الجزيل المعلقة": [
    "https://yementourism.net/files/topics/a736d2a6-a25d-4fa2-ac28-d11e1553dc5d.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/b2/Haid_al-Jazil.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل حفاش": [
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D9%82%D8%B1%D9%8A%D8%A9_%D8%A5%D9%86%D8%B4%D8%A7%D9%85.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc04ff_%D8%A7%D9%84%D9%85%D8%AD%D9%88%D9%8A%D8%AA-%20%D9%85%D8%AD%D9%85%D8%AF%20%D8%A7%D9%84%D8%B5%D9%84%D9%88%D9%8A-%20%D8%AE%D9%8A%D9%88%D8%B7.jpg"
  ],
  "جبل ملحان": [
    "https://yemenfuture.net/upimgs/news/YF2022-08-10-12-31-02-546949.jpg",
    "https://althawrah.ye/wp-content/uploads/2022/12/photo_2022-11-30_17-22-16.jpg"
  ],
  "قلعة ردمان التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/9/96/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://static.srpcdigital.com/styles/1037xauto/public/2020/05/26/e5ty67kmw5y7kw57ykw67k67k6e7k67k.jpg.webp"
  ],
  "وادي مور": [
    "https://modo3.com/thumbs/fit630x300/68212/1447337718/%D8%A3%D9%8A%D9%86_%D9%8A%D9%82%D8%B9_%D9%88%D8%A7%D8%AF%D9%8A_%D9%85%D9%88%D8%B1.jpg",
    "https://yemenpedia.com/uploads/articles/img_69e3ad364f6fb.jpg"
  ],
  "ميناء ميدي التاريخي وجزره": [
    "https://www.aljazeera.net/wp-content/uploads/2014/11/98a90387-29a6-4353-8934-8c6c404bb216.jpeg?resize=686%2C457&quality=80",
    "http://www.xinhuanet.com/english/2020-04/01/138938739_15857487171791n.jpg"
  ],
  "جزيرة بكلان": [
    "https://www.dhamarnews.com/wp-content/uploads/2015/11/%D8%AC%D8%B2%D9%8A%D8%B1%D8%A9-%D8%A8%D9%83%D9%84%D8%A7%D9%86.jpg",
    "https://cdn.hunaden.com/user_images/news/09-10-18-100041811.jpg"
  ],
  "محمية جبل العرف": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2026/06/%D9%83%D9%87%D9%88%D9%81-%D8%A7%D9%84%D8%B9%D8%B1%D9%81-%D9%81%D9%8A-%D8%A7%D9%84%D8%B1%D9%8A%D9%81-%D8%A7%D9%84%D8%BA%D8%B1%D8%A8%D9%8A-%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%AA%D8%B9%D8%B2.jpg?fit=1600%2C959&ssl=1",
    "https://alamalika.net/site/wp-content/uploads/2019/01/VideoCapture_%D9%A2%D9%A0%D9%A1%D9%A9%D9%A0%D9%A1%D9%A2%D9%A7-%D9%A1%D9%A9%D9%A0%D9%A8%D9%A5%D9%A0.jpg"
  ],
  "قلعة الضالع (حصن القلعة)": [
    "https://www.alayyam.info/uploads/content/1709/75B4ORIO-CY8WU6/75B4ORIH-WS5JQF.jpg",
    "https://himyar.net/uploads/images/202308/image_750x_64d6690d00400.jpg"
  ],
  "مدينة دمت القديمة": [
    "https://static.srpcdigital.com/styles/1037xauto/public/2015/11/13/1447432878952603800.jpg.webp",
    "https://cdn.al-ain.com/images/2026/6/22/205-203002-damt-hot-springs-yemen-volcanic-health-site_700x400.jpg"
  ],
  "جبل حرير": [
    "https://www.alayyam.info/uploads/content/1501/61ZB4J0Y-2CF5UT/alfkha3.jpg",
    "https://newlinesmag.com/wp-content/uploads/YemenVillage.jpg"
  ],
  "وادي بناء (منطقة دمت)": [
    "https://www.alayyam.info/uploads/content/2607/AOY902A8-Q5Z4JF-9FC0/213994.webp",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcTkNnKOaPRxglwZSBxvqWYuZ-dLvH8dCxoQ9KQqlMjd9Zgk5R8r7cRO4kvyUmbWKWhPt86kI0yyzey8tSs"
  ],
  "قلعة قعطبة": [
    "https://alamree.net/dhala/Fort-Kataba-1.jpg",
    "https://raialyemen.com/user_images/news/13-05-19-206389169.jpg"
  ],
  "مدينة الجبين": [
    "https://yemenfuture.net/upimgs/images/YF2021-12-27-5896.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Village_in_Raymah_governorate.jpg/1280px-Village_in_Raymah_governorate.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "وادي علوجة": [
    "https://binaa-ye.org/wp-content/uploads/2024/06/%D8%B7%D8%B1%D9%8A%D9%82-%D8%AD%D9%85%D9%8A%D8%B1-%D8%B9%D9%84%D9%88%D8%AC%D8%A9-%D9%81%D9%8A-%D8%B1%D9%8A%D9%85%D8%A9.jpg",
    "https://arabnews.us/wp-content/uploads/2021/06/yamannnnharoun.jpg"
  ],
  "جبل المصنعة": [
    "https://www.alsahil.net/uploads/news/01-30-21-4695338.jpg",
    "https://raimhpost.com/wp-content/uploads/2026/04/FB_IMG_1775350734585.jpg"
  ],
  "وادي كلابة": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc09bb_%D8%A4%D9%85%D9%8A%D9%86%D8%A9%20-%20%D8%AE%D9%8A%D9%88%D8%B7.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/50/Village_in_Raymah_governorate.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة السلفية": [
    "https://yemenfuture.net/upimgs/images/YF2023-11-22-319.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/8/86/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B1%D9%8A%D9%85%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل بلاد الطعام": [
    "https://cdn.prod.website-files.com/680e3db2ba5a3deea9f1f0a6/680e3db2ba5a3deea9f1f776_%D8%A8%D9%84%D8%A7%D8%AF-%D8%A7%D9%84%D8%B7%D8%B9%D8%A7%D9%85.jpg",
    "https://www.acted.org/wp-content/uploads/2019/02/bilad-attaam-success-stories-5-870x489.jpg"
  ],
  "مدينة خربت سعود (كتل)": [
    "https://althawrah.ye/wp-content/uploads/2020/03/2-18.jpg",
    "http://admin.hameedalahmer.net/images/Data/7ba52ba4-6487-43c1-9b8a-75e5e6e080b7.jpg"
  ],
  "مدينة الحزم": [
    "https://almethaqnews.com/user_images/news/02-03-20-622999877.jpg",
    "http://media.alalam.ir/uploads/855x495/2020/03/05/158339693075795600.jpg"
  ],
  "وادي مذاب": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f7/%D9%88%D8%A7%D8%AF%D9%8A_%D9%85%D8%B0%D8%A7%D8%A8_%D8%A7%D9%84%D8%AC%D9%88%D9%81.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://althawrah.ye/wp-content/uploads/2020/07/1-22.jpg"
  ],
  "مدينة الخب والشعف": [
    "https://almasdaronline.com/uploads/site_images/%D8%A7%D9%84%D9%85%D9%82%D8%A7%D9%88%D9%85%D8%A9%20%D8%A7%D9%84%D8%AC%D9%88%D9%81%2012-20160410-163633.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-03-24-7580.jpg"
  ],
  "وادي خب": [
    "https://upload.wikimedia.org/wikipedia/ar/a/a7/%D9%85%D9%86_%D8%AE%D8%A8_4.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcS-JVSaQbKVBPhrndcUClp7LfynMcNhaeTi0KEoOthMWXyECIGGPYOgo-rD9I3NB8mEq0DGy0Y7Gh-OKWo"
  ],
  "حصن الوعل": [
    "https://reefyemen.net/wp-content/uploads/2024/08/2024-08-27-21-18-32_1573072.jpg",
    "https://mappingmena.org/sites/default/files/styles/widescreen_television/public/2020-10/ancient-city-of-baraqish-al-jawf-view-of-the-city-of-baraqish.jpg?itok=gvAQyutm"
  ],
  "مدينة المتون": [
    "https://althawrah.ye/wp-content/uploads/2018/06/%D8%A7%D9%84%D9%85%D8%AA%D9%88%D9%86.jpg",
    "https://yemeneco.org/wp-content/uploads/2025/07/576868-scaled.jpg"
  ],
  "جبل لوذ": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6c/%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D9%84%D9%88%D8%B0_%D8%A7%D9%84%D9%85%D9%82%D8%AF%D8%B3.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://daughterofthewind.org/wp-content/uploads/2024/07/image-3.png"
  ],
  "مدينة مكيراس وهضبتها": [
    "https://upload.wikimedia.org/wikipedia/commons/c/cc/Mukayras%2C_Al_Bayda%2CYemen-_1966_%288019544366%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.aljazeera.net/wp-content/uploads/2005/01/1_512959_1_34.jpeg?quality=80"
  ],
  "قلعة المقرانة التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/9/96/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://archiqoo.com/images/gallery/rada_castle.jpg"
  ],
  "جبل ثمر": [
    "https://www.alayyam.info/uploads/content/2401/9OVH28B6-4C8SRL-201C/8rnh2z5h.webp",
    "https://alamree.net/images/9628609.jpg"
  ],
  "جبل كسب (البيضاء)": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg/1280px-Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://upload.wikimedia.org/wikipedia/commons/1/1d/%D9%85%D8%A7%D9%88%D8%B1_%D8%A7%D9%84%D8%B9%D8%B1%D8%B4_%D8%B1%D8%AF%D8%A7%D8%B9_1.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة البيضاء القديمة (حصن البيضاء)": [
    "https://sanaacenter.org/wp-content/uploads/2020/06/amiriya-madras.jpg",
    "https://humanaccess.org/images/2021/05/08/Al-Bayda%20Governorate.jpg"
  ],
  "وادي ثاه": [
    "https://almasdaronline.com/uploads/site_images/70_5-20140522-023948.JPG",
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن المقرانة الأثري (جبل الظهر)": [
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://vid.alarabiya.net/images/2018/03/17/d04d3e9f-7a1d-485d-8d92-bcb8f699a208/d04d3e9f-7a1d-485d-8d92-bcb8f699a208_16x9_1200x676.jpg?width=555"
  ],
  "مدينة السوادية": [
    "https://althawrah.ye/wp-content/uploads/2023/09/%D8%A3%D8%A8%D9%86%D8%A7%D8%A1-%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1-%D9%8A%D8%AD%D8%AA%D8%B4%D8%AF%D9%88%D9%86-%D9%81%D9%8A-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9-%D8%A7%D9%84%D8%B3%D9%88%D8%A7%D8%AF%D9%8A%D8%A9-%D8%A5%D8%AD%D9%8A%D8%A7%D8%A1%D9%8B-%D9%84%D8%B0%D9%83%D8%B1%D9%89-%D8%A7%D9%84%D9%85%D9%88%D9%84%D8%AF-%D8%A7%D9%84%D9%86%D8%A8%D9%88%D9%8A-%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D9%81.jpg",
    "https://reefyemen.net/wp-content/uploads/2025/07/img_3_1751729832642.jpg"
  ],
  "وادي ملاح": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg/1280px-%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Alkhadra%2CAl_A%27rsh_District%2CRada%27%2CAl_Bayda%27_Governorate%2CYemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة الزاهر": [
    "https://maribnews.net/wp-content/uploads/2021/07/IMG_20210705_181551_336.jpg",
    "https://suhail.net/userimages/01/007/0002623031782756.png"
  ],
  "مدينة الغيضة وكورنيشها": [
    "https://almahriah.net/imgs//ups/news/Almahriah2022-04-14-12-20-42-565446.jpg/w=1200,format=webp",
    "https://sanaacenter.org/wp-content/uploads/2021/12/Al-Ghaydah-City-al-Ghaydah-District-Al-Mahra.jpg"
  ],
  "شاطئ سيحوت": [
    "https://althawrah.ye/wp-content/uploads/2015/09/2015-03-04-39503.jpg",
    "https://media.istockphoto.com/id/2236942823/photo/winding-road-along-the-coast-approching-wadi-shaqawut-al-fatki-al-ghaydah-district-al-mahrah.jpg?s=612x612&w=0&k=20&c=RO9BMZZmTQd0ugdcQrChp-MDuBr4bQypJwBV2AhPeKg="
  ],
  "مدينة قشن التاريخية": [
    "https://almahriah.net/imgs//ups/news/Almahriah2023-01-02-02-59-27-913767.jpg/w=1200,format=webp",
    "https://sanaacenter.org/wp-content/uploads/2021/03/188-Oct-3-2020-Photo-showing-a-village-in-the-Dahdah-Ebri-area-in-the-Hawf-reserve-in-Al-Mahra-governorate.-Photo-by-Gehad-al-Nahari-scaled.jpeg"
  ],
  "فندق المهرة السياحي": [
    "https://almahriah.net/imgs//ups/news/Almahriah2021-07-04-10-00-34-205040.jpg/w=1200,format=webp,quality=80,fit=cover",
    "https://almahriah.net/imgs//ups/news/Almahriah2021-07-04-10-00-34-205040.jpg/w=1200,format=webp"
  ],
  "شاطئ الدمثة": [
    "https://storage.albiladpress.com/articles/921235c0-c37c-48dd-8854-51f75a6e0385.webp",
    "https://sanaacenter.org/wp-content/uploads/2020/12/polarr_image-7.jpg"
  ],
  "مدينة حصوين الساحلية": [
    "https://yemenfuture.net/upimgs/images/YF2024-04-15-2515.jpg",
    "https://www.26sepnews.net/wp-content/uploads/2019/01/%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%A7%D9%84%D9%85%D9%87%D8%B1%D8%A9.jpg"
  ],
  "جبل شحن": [
    "https://www.aljazeera.net/wp-content/uploads/2025/12/shutterstock_2029184627-1767098546.jpg?w=770&resize=770%2C513&quality=80",
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/Hawf-Mahrah-Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ دمقوت": [
    "https://sherwinalmahra.com/wp-content/uploads/2024/02/187498876_4244024122308433_2847991231614047969_n.jpg",
    "https://sanaacenter.org/wp-content/uploads/2020/12/polarr_image-7.jpg"
  ],
  "مدينة الغيضة (محمية شحن الطبيعية)": [
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D9%85%D9%87%D8%B1%D8%A9/%D9%85%D8%AD%D9%85%D9%8A%D8%A9%20%D8%AD%D9%88%D9%81%20%D8%A7%D9%84%D9%85%D9%87%D8%B1%D8%A9.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/Hawf-Mahrah-Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ الفيدمي": [
    "https://storage.albiladpress.com/articles/921235c0-c37c-48dd-8854-51f75a6e0385.webp",
    "https://www.alayyam.info/uploads/content/2306/9FSA6QDS-0600PU-928F/thdkhuxl%20copy.webp"
  ],
  "مطعم كوكبان السياحي": [
    "https://yemenfuture.net/upimgs/images/YF2025-12-12-9754.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Mahweet%2C_Yemen_%2814616572461%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة الرجم": [
    "https://yemenfuture.net/upimgs/images/YF2024-07-22-3772.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-02-01-1787.jpg"
  ],
  "جبل تيس": [
    "https://marebpress.net/userimages/Image/yemencity/IIIII.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Mahweet%2C_Yemen_%2814616572461%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات بني عواض": [
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEim_vonNJFVaPQriMerE-LcOWa_5z5JoGKd26_p0ndZOa8JL6cC6HV7MOx2z_G4dKkiMRd5JG8r6WGNVwPlHQtcBk7oLO-HUavPZ0T8IXOWfyEiBdwGkpMlquusVtwQUAK_QvqB1ldrLDI/s1600/3+%D8%B4%D9%84%D8%A7%D9%84+%D8%A7%D9%84%D8%A7%D9%87%D8%AC%D8%B1.jpg",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcSUrLtGU7V76SzCwfGCKQObVuTjRL_XA1HI3adoL442tSngKksM-aBlX6LN_Xg7MVlZCqFEh4Nya2UuUDM"
  ],
  "وادي الأهجر": [
    "https://www.alndaa.net/uploads/topics/2024/06/alndaa-2024-06-03_23-07-46_057490.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-09-18-4191.jpg"
  ],
  "جبل الخبت": [
    "https://reefyemen.net/wp-content/uploads/2024/07/2024-07-27-23-34-14_1572007.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Mahweet%2C_Yemen_%2814616572461%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن جبل نمار": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc13af_6558f1bd2136e28f29522539_%D8%A7%D9%84%D9%85%D8%AD%D9%88%D9%8A%D8%AA1.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-09-18-4191.jpg"
  ],
  "شلالات وادي سارع": [
    "https://upload.wikimedia.org/wikipedia/commons/2/22/Yemen_landscape_05.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcSUrLtGU7V76SzCwfGCKQObVuTjRL_XA1HI3adoL442tSngKksM-aBlX6LN_Xg7MVlZCqFEh4Nya2UuUDM"
  ],
  "مدينة ضحيان التاريخية": [
    "https://www.aljazeera.net/wp-content/uploads/2007/06/5afa8a03-8e63-45b9-af12-1a440619cf72.jpeg?resize=390%2C260&quality=80",
    "https://www.hrw.org/sites/default/files/styles/embed_xxl/public/multimedia_images_2019/201901wr_yemen_human_rights.jpg?itok=h6cOSNtt"
  ],
  "جبل رازح": [
    "https://upload.wikimedia.org/wikipedia/commons/3/34/Razah_Kholan.png?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/3/34/Razah_Kholan.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي نشور": [
    "https://yemenwatch.net/uploaded/esimages/thumb/lvl220150511115751.jpg",
    "https://defenseliney.com/userfiles/images/%D9%82%D8%A7%D8%B9%D8%AF%D8%A9%20%D8%B9%D8%B3%D9%83%D8%B1%D9%8A%D8%A9%20%D9%86%D8%B4%D9%88%D8%B12.jpg"
  ],
  "جامع الإمام الهادي": [
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Mosque_in_Sa%27dah.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Mosque_in_Sa%27dah.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة باقم": [
    "https://www.2dec.net/uploads/news/09-06-18-9823926.jpg",
    "https://vid.alarabiya.net/images/2018/02/23/76ec3538-d4f5-46de-a739-2bb87e763132/76ec3538-d4f5-46de-a739-2bb87e763132_16x9_1200x676.jpg"
  ],
  "جبل مران": [
    "https://vid.alarabiya.net/images/2015/05/08/adae3606-1071-4504-9a5f-5599550249f6/adae3606-1071-4504-9a5f-5599550249f6.jpg?crop=4:3&width=1200",
    "https://www.hrw.org/sites/default/files/styles/opengraph/public/multimedia_images_2015/yemen0615_reportcover_0.jpg?itok=5asU3hth"
  ],
  "وادي آل أبو جبارة": [
    "https://www.yamanyoon.com/wp-content/uploads/2015/10/13/%D8%A7%D9%84-%D8%A3%D8%A8%D9%88-%D8%AC%D8%A8%D8%A7%D8%B1%D8%A9.jpg",
    "https://mandabpress.com/user_images/news/21-04-19-697071915.jpg"
  ],
  "مدينة كتاف": [
    "https://vid.alarabiya.net/images/2025/03/25/fa53d420-1d1a-46f2-b2ea-35dc3b0e95da/fa53d420-1d1a-46f2-b2ea-35dc3b0e95da_16x9_600x338.jpeg",
    "https://static.srpcdigital.com/styles/1037xauto/public/2018/07/26/saada.jpg.webp"
  ],
  "جبل ساقين": [
    "http://almethaqnews.com/user_images/news/22-04-20-411172896.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Sa%27dah_02.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي علاف": [
    "https://yemenfuture.net/upimgs/images/YF2024-02-27-5439.jpg",
    "https://cdn.britannica.com/11/145011-050-67B5AB48/Sadah-Yemen.jpg"
  ],
  "حصن القشلة": [
    "http://arabic.news.cn/2020-03/29/138928881_15855305930241n.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/Qishlah_2.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة مجز": [
    "http://yemensky.com/user_images/news/13-01-21-942720022.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/9b/Sa%27dah_01.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي البقع": [
    "https://almawqeapost.net/upimages/news/Almawqea2016-10-12-01-00-39-430288.jpg",
    "https://suhail.net/userimages/01/010/a1t_14_01_2017_04_34_31.jpg"
  ],
  "وادي عبيدة": [
    "https://south24.net/news/images/news/moreimages/1726160111.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Jemen1988-022_hg.jpg/1280px-Jemen1988-022_hg.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "جبل هيلان": [
    "https://www.yemenipress.net/wp-content/uploads/2020/01/%D8%AC%D8%A8%D9%84-%D9%87%D9%8A%D9%84%D8%A7%D9%86-%D8%A7%D9%84%D8%A5%D8%B3%D8%AA%D8%B1%D8%A7%D8%AA%D9%8A%D8%AC%D9%8A.jpg",
    "https://jiss.org.il/wp-content/uploads/2021/04/wsi-imageoptim-marib.jpg"
  ],
  "وادي الجوبة": [
    "https://upload.wikimedia.org/wikipedia/commons/5/57/Al_Jurbah%2C_Yemen_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.maribpress.net/wp-content/uploads/2023/03/IMG_20230330_231717_982-780x405.jpg"
  ],
  "مدينة حريب التاريخية": [
    "https://www.alayyam.info/uploads/content/2202/8WHUGWFB-J3JSDY-7EAC/12.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/d/d3/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%85%D8%A3%D8%B1%D8%A8.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل البلق الأوسط": [
    "https://alkhanadeq.com/static/media/pics/425x280/6727aef0edd404c122d1d643e765e3051685945622.jpg",
    "https://alahednews.news/static/images/lvl220211208024229216.jpg"
  ],
  "مدينة صرواح (السد التاريخي القديم)": [
    "https://www.saadahnews.com/wp-content/uploads/2017/11/%D9%85%D8%A3%D8%B1%D8%A8.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/54/Temple_of_Barran_in_Marib.jpg?utm_source=fr.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي رغوان": [
    "https://www.yemenmonitor.com/wp-content/uploads/2026/06/file_00000000ed607243979bcb2ea2d66bcd.png",
    "https://sanaacenter.org/wp-content/uploads/2023/09/Marib-Governorate-Zones-of-Control-August-2023.png"
  ],
  "مدينة ريدة التاريخية": [
    "https://www.yemenipress.net/wp-content/uploads/2022/04/%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9-%D8%B1%D9%8A%D8%AF%D8%A9-%D8%B9%D9%85%D8%B1%D8%A7%D9%86.gif",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/4/4d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "وادي الجنات": [
    "https://yemenfuture.net/upimgs/images/YF2023-10-12-8803.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4f3/53c/6664f353c1d40755405226.jpg"
  ],
  "مدينة حوث التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/5/5b/Amran_%28Gobernaci%C3%B3n%29_1987_15.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.criticalthreats.org/wp-content/uploads/2016/06/Yemen_Amran_20140709_main.jpg"
  ],
  "جبل ضين": [
    "https://almasdaronline.com/uploads/site_images/Aldeen%20-%20Amran-20140607-073113.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Amran_02.jpg/1280px-Amran_02.jpg?utm_source=sco.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "مدينة خمر التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/3/31/%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%AE%D9%85%D8%B1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://yemenfuture.net/upimgs/news/YF2025-05-10-06-20-22-735961.jpg"
  ],
  "وادي خيوان": [
    "https://yemenat.net/wp-content/uploads/2016/02/%D9%88%D8%A7%D8%AF%D9%8A-%D8%AE%D9%8A%D9%88%D8%A7%D9%86.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/45/Amran.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل السودة": [
    "https://www.saba.ye/storage/larage/04HfigTlhlJqYMt3WAJCqiSuFBhyhgqF.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/4/4d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة عيال سريح": [
    "https://tdaween.com/wp-content/uploads/2024/12/%D9%82%D8%A8%D9%8A%D9%84%D8%A9-%D9%87%D9%85%D8%AF%D8%A7%D9%86-%D8%A7%D9%84%D9%8A%D9%85%D9%86%D9%8A%D8%A9-780x470.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/4/4d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن ظليمة": [
    "https://yemenfuture.net/upimgs/images/YF2023-10-13-6671.jpg",
    "https://www.saba.ye/storage/larage/15819524265e4aadaa682dd.gif"
  ],
  "مدينة المدان التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/4/45/Amran.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/4/4d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B9%D9%85%D8%B1%D8%A7%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "جبل الأهنوم": [
    "https://althawrah.ye/wp-content/uploads/2026/07/IMG_20260709_203942_729.jpg",
    "https://www.saba.ye/storage/larage/wqJjhKXkM2XaoHfa3YK2xZa_gs7_HLaN.jpg"
  ],
  "وادي شهارة": [
    "https://yemenfuture.net/upimgs/images/YF2025-03-14-4877.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/3/31/Shaharah_bridge.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل ثرة (عقبة ثرة)": [
    "https://www.yemenmonitor.com/wp-content/uploads/2025/06/%D8%B9%D9%82%D8%A8%D8%A9-%D8%AB%D8%B1%D8%A9.jpg",
    "https://abyanportal.org/media/landmarks/images/%D8%AC%D8%A8%D9%84_%D8%AB%D8%B1%D8%A9_6afb490e3fb96eddfb0fc0f2_image_0-cd2edcdb.webp"
  ],
  "مدينة لودر التاريخية": [
    "https://www.tehamapress.net/wp-content/uploads/2025/02/730854_2025-02-18-tehamapress.webp",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/9/9d/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%A3%D8%A8%D9%8A%D9%86.jpg/500px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%A3%D8%A8%D9%8A%D9%86.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "مدينة زنجبار": [
    "https://upload.wikimedia.org/wikipedia/commons/b/b6/Zinjibar%2C_2011.png?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/b/b6/Zinjibar%2C_2011.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي ضيقة": [
    "https://ainaden.com/public/storage/images-post/jZ5hvmfKcAzGZTm6EMN1LDxFbq6aZ7WLVfi0HR4E.jpg",
    "https://abyanportal.org/media/landmarks/images/%D8%AC%D8%A8%D9%84_%D8%AB%D8%B1%D8%A9_6afb490e3fb96eddfb0fc0f2_image_0-cd2edcdb.webp"
  ],
  "جبل كلد": [
    "https://manbaraden.com/photos/092025/68cd4000ca579.jpeg",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcR-weu2dAtynGlGhP5Rcvoe5Bwomyg0AhKl7lHn_H7xGUNCnIjX6rDlNC3lQeE6pSdBv4P0OnMFFfx0AYo"
  ],
  "مدينة جعار": [
    "https://sabanew.net/upload/thumbs/143888061134562715.jpg",
    "https://almasdaronline.com/uploads/site_images/zunjubar-abyan-yemen-20121014-202258.jpg"
  ],
  "شاطئ أحور": [
    "https://www.alayyam.info/uploads/content/1902/7PJYWL3P-LFWKAD/435345222.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%B3%D8%A7%D8%AD%D9%84_%D8%A7%D8%A8%D9%8A%D9%86_%D8%AB%D8%BA%D8%B1_%D8%A7%D9%84%D9%8A%D9%85%D9%86_%D8%A7%D9%84%D8%A8%D8%A7%D8%B3%D9%85_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات وادي خنفر": [
    "https://abyanportal.org/media/districts/images/%D8%AE%D9%86%D9%81%D8%B1_6a7734093c0caada115d85e4_image_0-4f5ea0af.webp",
    "https://www.alayyam.info/uploads/content/2508/ABUR6G4J-IZXCQ9-FC82/%D8%A7%D8%B6%D8%B1%D8%A7%D8%B1%20%D8%A7%D8%A8%D9%8A%D9%86000110.webp"
  ],
  "حصن باتيس التاريخي": [
    "https://www.aljazeera.net/wp-content/uploads/2012/11/17d09af7-1e87-4160-a443-5b7c33c9818c.jpeg?resize=686%2C457&quality=80",
    "https://www.alayyam.info/uploads/content/2110/8RNPUURJ-6FZRKQ-BD3D/%D8%B3%D9%8A%D9%88%D9%843.jpg"
  ],
  "مدينة مودية": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2026/08/%D9%85%D9%88%D8%AF%D9%8A%D8%A9-.jpg?fit=1001%2C561&ssl=1",
    "https://upload.wikimedia.org/wikipedia/commons/e/e1/%D9%85%D9%88%D8%AF%D9%8A%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة المحفد": [
    "https://www.alayyam.info/uploads/content/1710/763SM8ME-49WPZ2/763SM8M1-KXYUUF.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/San%27a03_flickr.jpg/500px-San%27a03_flickr.jpg.webp"
  ],
  "حصن بن عطاف": [
    "https://www.ypagency.net/wp-content/uploads/2018/12/%D8%AD%D8%B5%D9%86-%D8%B9%D8%B7%D9%8A%D8%A9-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9-%D8%AE%D9%86%D9%81%D8%B1-%D8%A3%D8%A8%D9%8A%D9%86-%D8%AA%D8%B9%D8%B0%D9%8A%D8%A8-%D9%88%D8%AD%D8%B4%D9%8A-%D9%84%D9%80-2-%D9%85%D9%88%D8%A7%D8%B7%D9%86%D9%8A%D9%86.jpg",
    "https://www.aden-city.net/UploadFiles/2024/Jun/20/0aac509b-2127-41d7-9ac0-804c1dab4e7a.jpg"
  ],
  "شاطئ أبين (منطقة الكود)": [
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/AbyanBeach.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%B3%D8%A7%D8%AD%D9%84_%D8%A7%D8%A8%D9%8A%D9%86_%D8%AB%D8%BA%D8%B1_%D8%A7%D9%84%D9%8A%D9%85%D9%86_%D8%A7%D9%84%D8%A8%D8%A7%D8%B3%D9%85_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ العارة": [
    "https://reefyemen.net/wp-content/uploads/2024/11/2024-11-01-21-49-48_1576101.jpg",
    "https://www.yemenmonitor.com/wp-content/uploads/2025/11/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%84%D8%AD%D8%AC.jpg"
  ],
  "شاطئ رأس العارة": [
    "https://www.alayyam.info/uploads/content/1901/7NOV8P2A-XW10V5/IMG_8477.gif",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%84%D8%AD%D8%AC.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل خرز": [
    "https://assets.misbar.com/styles/large_870x490/public/images/2026-11/alghlaf-lhj_0.jpg.webp?itok=oExFPaAp",
    "https://yemenat.net/wp-content/uploads/2026/11/540.jpg"
  ],
  "خور عميرة": [
    "https://www.aljazeera.net/wp-content/uploads/2026/11/1-1795600493.png?resize=1920%2C1203",
    "https://www.newsyemen.net/user_images/news/7fcb0456dd20b1bede20eaf492f74939.webp"
  ],
  "جبل المفلحي": [
    "https://upload.wikimedia.org/wikipedia/commons/6/6f/Yafa.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%84%D8%AD%D8%AC.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل اليزيدي": [
    "https://www.alayyam.info/uploads/content/1708/7399W9C4-9GNCWW/7399ZI94-S95A9S.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/6/6f/Yafa.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي يهر": [
    "https://www.alayyam.info/uploads/content/0806/3EEPZ400-PU484B/Lahag.jpg",
    "https://yemenfuture.net/upimgs/images/YF2022-08-17-6710.jpg"
  ],
  "جبل العر (يافع)": [
    "https://cdn.hunaden.com/user_images/news/17-02-15-389224234.jpg",
    "https://alamree.net/images/jeball.jpg"
  ],
  "مدينة طور الباحة": [
    "https://www.aljazeera.net/wp-content/uploads/2026/11/8486sa4da-1794297117.jpg?resize=1544%2C1029&quality=65",
    "https://upload.wikimedia.org/wikipedia/commons/9/99/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D9%84%D8%AD%D8%AC.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة حرض التاريخية": [
    "https://yemenfuture.net/upimgs/images/YF2024-06-19-219.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل وشحة": [
    "https://upload.wikimedia.org/wikipedia/commons/7/77/Qala%CA%BFat_Alqahirah_Hajjah_%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D9%82%D8%A7%D9%87%D8%B1%D8%A9_%D8%AD%D8%AC%D8%A9_%2829729723%29.jpeg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/c/ce/Hajjah_01.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي لاعة": [
    "https://althawrah.ye/wp-content/uploads/2022/05/%D9%88%D8%A7%D8%AF%D9%8A.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/c/ce/Hajjah_01.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل شمر": [
    "https://suhail.net/userimages/almahwait1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة المحابشة": [
    "https://reefyemen.net/wp-content/uploads/2024/03/2024-03-28-21-32-10_1568889.jpg",
    "https://reefyemen.net/wp-content/uploads/2024/03/1.jpg"
  ],
  "وادي حيران": [
    "https://alwahdawi.net/userimages/2018/10/1538816336blobid1.jpg",
    "https://sabanew.net/upload/thumbs/153873017890327314.jpg"
  ],
  "وادي مور الأعلى": [
    "https://yemenpedia.com/uploads/articles/img_69e3ad364f6fb.jpg",
    "https://thewaterchannel.tv/wp-content/uploads/2021/03/wadisabid.jpg"
  ],
  "مدينة عبس": [
    "https://www.alsahil.net/uploads/news/10-17-22-6641398.jpg",
    "https://yemen.un.org/sites/default/files/styles/hero_header_2xl_1x/public/2025-08/Abs%20District%2C%20Yemen-%20A%20daily%20fight%20for%20survival%20for%20women%20and%20girls%20as%20food%20pipelines%20dry%20up%20and%20funding%20cuts%20deepen1.png?itok=-PtshmSH"
  ],
  "جبل كشر": [
    "https://alislah-ye.net/userimages/2019/03/1552379324blobid0.jpg",
    "https://althawrah.ye/wp-content/uploads/2019/03/%D8%AD%D8%AC%D9%87.jpg"
  ],
  "مدينة ميدي (القلعة العثمانية)": [
    "https://www.alayyam.info/uploads/content/2609/AREX8Q3Y-RNEL7K-60B7/%D8%AD%D8%AC%D8%A9.png",
    "https://humanaccess.org/images/2021/05/08/Hajjah%20Governorate.jpg"
  ],
  "جبل بني العوام": [
    "https://yemenfuture.net/upimgs/images/YF2025-02-12-5352.jpg",
    "https://www.saba.ye/storage/larage/dKuvissF8Xhrg0h1E4QPYbLjHl2v8o4z.jpg"
  ],
  "مدينة نجرة": [
    "https://upload.wikimedia.org/wikipedia/commons/c/ce/Hajjah_01.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي شرس": [
    "https://yemenfuture.net/upimgs/images/YF2023-10-04-6921.jpg",
    "https://atlasislamica.com/wp-content/uploads/229497892_86696fbcf3_o-FILEminimizer-768x1024-1.jpg"
  ],
  "مدينة قفل شمر": [
    "https://www.saba.ye/storage/larage/ed3ee6025a1e9261df55f014d4b6622c.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "جبل مبين": [
    "https://suhail.net/userimages/almahwait1.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-08-29-3507.jpg"
  ],
  "شاطئ حبل": [
    "https://reefyemen.net/wp-content/uploads/2026/09/2026-09-13-00-29-26_259366-683x1024.jpg",
    "https://english.news.cn/20230204/5dfde26755bf4362a3406ce3ca077cb4/202302045dfde26755bf4362a3406ce3ca077cb4_02255868-1f0c-4d1a-8509-9aab306e41fe.jpg"
  ],
  "مدينة كعيدنة": [
    "https://ygusswp.org/assets/uploads/media-uploader/large-whatsapp-image-2023-12-30-at-95840-pm-231704007520.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/9/91/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%AC%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "محمية روش البحرية": [
    "https://travel2unlimited.com/wp-content/uploads/2020/03/91030253_10158399425673701_598473829789990912_n_10158399425663701.jpg",
    "https://www.socotra.cz/doc/videa_img/koupani2-8.jpg"
  ],
  "مغارة فوري": [
    "https://holmakhdar.org/wp-content/uploads/2013/05/Photo-credit-@adventuresoflilnicki-1024x1024.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/e/ed/Hoq_Cave%2C_Socotra_Island_%2850934614243%29.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي معنفه": [
    "https://yementourism.net/files/topics/cb06ee33-86e5-472d-9157-2a4f6488d65a.jpg",
    "https://yementourism.net/files/%D8%B1%D8%AD%D9%84%D8%A7%D8%AA%20%D9%88%D9%85%D8%BA%D8%A7%D9%85%D8%B1%D8%A7%D8%AA/1773462903090.jpg"
  ],
  "وادي ديكسم (الأخاديد الصخرية)": [
    "https://alpheratzmag.com/wp-content/uploads/GettyImages-1419301923-1024x683.jpg",
    "https://justwanderlustblog.com/wp-content/uploads/2025/09/socotra-tourism-wadi-kalesan-swimming-pool.jpg"
  ],
  "شاطئ حوم هيل (بركة السباحة الطبيعية)": [
    "https://almawqeapost.net/upimages/adds/23-05-2023-20161.jpg",
    "https://2socotra.com/wp-content/uploads/2025/06/homhil-plateau-park-swim-socotra.webp"
  ],
  "كثبان زاهق الرملية (نوجد)": [
    "https://msari.net/_next/image?url=https%3A%2F%2Ffirebasestorage.googleapis.com%2Fv0%2Fb%2Fmsariapp-v2.firebasestorage.app%2Fo%2Fwebsite%252Fblog%252Fsocotra-travel-tips%252Fcbe1295a-fbfd-4753-9fd3-e1cbf5bc8a36.jpg%3Falt%3Dmedia%26token%3D566be576-3b65-4c38-8fb7-6e9ac6dc9ec2&w=3840&q=75",
    "https://www.travelingsocotra.com/wp-content/uploads/2024/07/Socotra-island.jpg"
  ],
  "كهف دجوب": [
    "https://www.yementourism.net/files/topics/c55a1719-c1e4-42ed-9d5b-b02c40b28e31.jpg",
    "https://www.travelingsocotra.com/wp-content/uploads/2024/04/Digub-cave-Socotra.jpg"
  ],
  "محمية سكار البحرية": [
    "https://www.aljazeera.net/wp-content/uploads/2026/02/Socotra5-1770040540.jpg?resize=1920%2C1080",
    "https://sabanew.net/upload/thumbs/148537352996846659.jpg"
  ],
  "قلعة نقم": [
    "https://hudhud.org/wp-content/uploads/2025/04/%D9%82%D9%84%D8%B9%D8%A9-%D8%A7%D9%84%D9%82%D8%B4%D9%84%D8%A9.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/3/32/%D8%AC%D8%A8%D9%84_%D9%86%D9%82%D9%85_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات بني حشيش": [
    "https://althawrah.ye/wp-content/uploads/2023/05/232444590_145289537664449_2634203950284834038_n.jpg",
    "https://www.yemenipress.net/wp-content/uploads/2020/08/%D8%B9%D9%88%D8%AF%D8%A9-%D8%B9%D9%8A%D9%88%D9%86-%D9%88%D9%8A%D9%86%D8%A7%D8%A8%D9%8A%D8%B9-%D9%88%D8%B4%D9%84%D8%A7%D9%84%D8%A7%D8%AA-%D8%A5%D9%84%D9%89-%D8%B3%D8%A7%D8%A8%D9%82-%D8%B9%D9%87%D8%AF%D9%87%D8%A7-%D9%81%D9%8A-%D8%A8%D9%86%D9%8A-%D8%AD%D8%B4%D9%8A%D8%B4-%D8%A8%D8%B5%D9%86%D8%B9%D8%A7%D8%A14.jpg"
  ],
  "حصن عفاش (سنحان)": [
    "https://almasdaronline.com/uploads/site_images/b52-20130131-121940.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Bait_Baws_-_Sana%27a_%2816296502099%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي ضهر (قرية القابل)": [
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Wadi_Dahr_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.traveladventures.org/countries/yemen/images/wadi-dhahr01.jpg"
  ],
  "جبل كنن": [
    "https://almethaqnews.com/user_images/news/14-06-23-961470640.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/d0/%D9%82%D8%B1%D9%8A%D8%A9_%D9%86%D8%B9%D8%B6_%D9%85%D8%B9_%D8%AC%D8%A8%D9%84_%D9%83%D9%86%D9%86_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن الصمع": [
    "https://althawrah.ye/wp-content/uploads/2016/03/%D8%BA%D8%A7%D8%B1%D8%A7%D8%AA41-1.jpg",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/0/08/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "مدينة شبام الغراس": [
    "https://althawrah.ye/wp-content/uploads/2024/03/photo_2024-03-14_00-52-17.jpg",
    "https://www.alsahil.net/uploads/news/6b0ae63c0867d.webp"
  ],
  "وادي السر": [
    "https://holmakhdar.org//wp-content/uploads/2018/10/%D8%AD%D9%82%D9%88%D9%84-%D8%A7%D9%84%D8%A7%D8%B9%D9%86%D8%A7%D8%A8-%D9%81%D9%8A-%D9%88%D8%A7%D8%AF%D9%8A-%D8%A7%D9%84%D8%B3%D8%B1-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D9%87-%D8%A8%D9%86%D9%8A-%D8%AD%D8%B4%D9%8A%D8%B4-2016-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D8%B9%D9%84%D9%8A-%D9%85%D8%AD%D8%B1%D8%B2.jpg",
    "https://www.alsahil.net/uploads/news/6b0ae63c0867d.webp"
  ],
  "مدينة الروضة (صنعاء) ومسجدها التاريخي": [
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhjJBn3wQEDMr8HBSh1KZe17hzlSNpICRcyT4mSywI173QZPtOVBCWzRedyg7B2WoD-xuYizIkr8_IvS2VtTsHA2GEg873hGJyLl-IOq7PMIUj904u4XBE2EBAsW8b5TpQolt5hjdwNoPo/s1600/1592851615953355-0.png",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcQFOV2BBZQ6WLRoDB-SS8HcyOmyO9a7uArjoMBlo-8ZDXiLE5tVO8-8bq90lJlpoe9PmV_sKcvfDRZA6P4"
  ],
  "جبل عيبان": [
    "https://mandabpress.com/user_images/news/03-09-18-57740694.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/3/32/%D8%AC%D8%A8%D9%84_%D9%86%D9%82%D9%85_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن بيت بوس": [
    "https://www.althawranews.net/wp-content/uploads/2015/09/14-01-29-438531596.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Bait_Baws_-_Sana%27a_%2816296502099%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة معين (قرية حاز التاريخية)": [
    "https://www.alndaa.net/uploads/topics/2024/05/alndaa-2024-05-21_18-38-21_061127-scaled.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Wadi_Dahr_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة خولان الطيال": [
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D8%B7%D9%8A%D8%A7%D9%84.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://thumb.wikimedia.org/wikipedia/ar/thumb/0/08/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg/330px-%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%B5%D9%86%D8%B9%D8%A7%D8%A1.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "جبل اللوز": [
    "https://upload.wikimedia.org/wikipedia/commons/c/ce/%D8%A7%D9%84%D8%B4%D8%B1%D8%A7%D9%88%D9%8A-%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D9%84%D9%88%D8%B2_%D8%AE%D9%88%D9%84%D8%A7%D9%86_-_%D8%A8%D9%86%D9%8A_%D8%B9%D9%85%D8%B1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/%D8%AC%D8%A8%D9%84_%D8%A7%D9%84%D8%B7%D9%8A%D8%A7%D9%84.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "سد كمران": [
    "https://almasdaronline.com/uploads/site_images/10-05-04-21730074-20130407-204101.jpg",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcSVEU6vAip8PXbwTEWnM2id15mlyZ8PFHdb_KOo7Fd_o95K4jazIFuDuk_JdCC1OqR05KWAWbo5iXwxgB4"
  ],
  "مدينة مناخة (مركز جبل حراز)": [
    "https://yemenfuture.net/upimgs/images/YF2024-04-21-539.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Manakhah%2C_Haraz_Mountains%2C_Yemen_%284325549968%29.jpg/1280px-Manakhah%2C_Haraz_Mountains%2C_Yemen_%284325549968%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "قرية الهجرة (حراز)": [
    "https://upload.wikimedia.org/wikipedia/commons/7/7b/Hajarah%2C_Haraz_Mountains%2C_Yemen_%284324651179%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.thecandytrail.com/wp-content/uploads/2020/02/haraz-mountain-villages-yemen.jpg"
  ],
  "حصن كاهل (حراز)": [
    "https://yemenfuture.net/upimgs/images/YF2023-10-25-4082.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-10-25-8626.jpg"
  ],
  "وادي الحيمة الخارجية": [
    "https://www.yamanyoon.com/wp-content/uploads/2021/11/1636814560618fcee0b9c22-1024x768.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-05-05-7734.jpg"
  ],
  "شلالات وادي الحيمة": [
    "https://yemenfuture.net/upimgs/images/YF2022-09-04-7793.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-05-05-7734.jpg"
  ],
  "جبل صعفان": [
    "https://reefyemen.net/wp-content/uploads/2025/08/2025-08-23-03-42-59_1600468.jpg",
    "https://www.thecandytrail.com/wp-content/uploads/2020/02/haraz-mountain-villages-yemen.jpg"
  ],
  "شلالات وادي ظمي": [
    "https://yemenfreedom.net/uploads/news/1691750963868371.jpg",
    "https://yemenfuture.net/upimgs/images/YF2022-09-04-7793.jpg"
  ],
  "جبل اللسي (الينابيع الحارة)": [
    "https://almawqeapost.net/upimages/news/Almawqea2025-06-20-07-15-22-367290.jpg",
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc180f_66b26380049b22dcd8372f94_%25D8%25A8%25D8%25A7%25D8%25B1%25D9%2588%25D8%25AF%2520%25D8%25AD%25D8%25B5%25D9%2586%2520%25D8%25A7%25D9%2584%25D9%2584%25D8%25B3%25D9%258A%2520%25D8%25A8%25D8%25B0%25D9%2585%25D8%25A7%25D8%25B11.jpeg"
  ],
  "مدينة هران الأثرية": [
    "https://ibbpost.net/attachments/ada36152221451944.jpg",
    "https://archiqoo.com/images/gallery/dhamar_al_qarn_fort.jpg"
  ],
  "حمام اللسي البخاري": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc180f_66b26380049b22dcd8372f94_%25D8%25A8%25D8%25A7%25D8%25B1%25D9%2588%25D8%25AF%2520%25D8%25AD%25D8%25B5%25D9%2586%2520%25D8%25A7%25D9%2584%25D9%2584%25D8%25B3%25D9%258A%2520%25D8%25A8%25D8%25B0%25D9%2585%25D8%25A7%25D8%25B11.jpeg",
    "https://almawqeapost.net/upimages/news/Almawqea2025-06-20-07-15-22-367290.jpg"
  ],
  "مدينة عنس التاريخية": [
    "https://saba.ye/storage/medium/kKk8Ew0qs4KhbkkdUOEXee8atK8q1N7G.jpg",
    "https://encrypted-tbn1.gstatic.com/licensed-image?q=tbn:ANd9GcQ2_eyX0eZoN9KmL96WXFeDXI5Vg4QxatNqL8z_2pUOMNb-fY66_z-J_z2yz_v-AjBOwFSYCDswQMpr0AA"
  ],
  "وادي الحار (آنس)": [
    "https://www.dhamarnews.com/wp-content/uploads/2016/03/1-16.jpg",
    "https://www.alsomoud.com/wp-content/uploads/2019/01/%D8%AE%D8%B1%D9%8A%D8%B7%D8%A9-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A7%D8%AA-%D8%B0%D9%85%D8%A7%D8%B1.jpg"
  ],
  "فندق الكريستال (ذمار)": [
    "https://www.dhamarnews.com/wp-content/uploads/2021/06/photo_2021-06-07_20-42-33.jpg",
    "https://www.hotel-l-s.com/images/resource/video-img.jpg"
  ],
  "حديقة الثورة (ذمار)": [
    "https://althawrah.ye/wp-content/uploads/2021/05/%D8%A7%D9%81%D8%AA%D8%AA%D8%A7%D8%AD-%D8%AB%D9%84%D8%A7%D8%AB-%D8%AD%D8%AF%D8%A7%D8%A6%D9%82-%D8%B9%D8%A7%D9%85%D8%A9-%D8%A8%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B0%D9%85%D8%A7%D8%B1.jpg",
    "https://yemeneco.org/wp-content/uploads/2024/04/YEMEN-scaled.gif"
  ],
  "سد وادي الديوان": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2026/09/1781113115778.jpg?fit=1080%2C608&ssl=1",
    "https://upload.wikimedia.org/wikipedia/commons/8/85/%D8%B3%D8%AF_%D8%A3%D8%B6%D8%B1%D8%B9%D9%87.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل إسبيل": [
    "https://yemenat.net/wp-content/uploads/2015/12/%D8%B1%D8%AF%D8%A7%D8%B9.jpg",
    "https://www.khbr.me/system/uploads/news/10-18-14-3340790jpeg"
  ],
  "جبل ضوران آنس": [
    "https://www.dhamarnews.com/wp-content/uploads/2018/10/photo_%D9%A2%D9%A0%D9%A1%D9%A8-%D9%A1%D9%A0-%D9%A0%D9%A4_%D9%A1%D9%A8-%D9%A4%D9%A7-%D9%A5%D9%A7.jpg",
    "https://www.saba.ye/storage/larage/010dd9fa70a98a86484463c7247a2b4b.jpg"
  ],
  "حصن قاع الحقل": [
    "https://archiqoo.com/images/gallery/dhamar_al_qarn_fort.jpg",
    "https://www.dhamarnews.com/wp-content/uploads/2016/03/9.jpg"
  ],
  "مدينة معبر التاريخية": [
    "https://www.ypagency.net/wp-content/uploads/2019/11/%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B0%D9%85%D8%A7%D8%B1-%D8%B5%D9%88%D8%B1%D8%A9-%D8%AE%D8%A7%D8%B5%D8%A9-%D9%88%D9%83%D8%A7%D9%84%D8%A9-%D8%A7%D9%84%D8%B5%D8%AD%D8%A7%D9%81%D8%A9-%D8%A7%D9%84%D9%8A%D9%85%D9%86%D9%8A%D8%A9.jpg",
    "https://www.ypagency.net/wp-content/uploads/2019/09/%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B0%D9%85%D8%A7%D8%B1-%D8%B5%D9%88%D8%B1%D8%A9-%D8%AE%D8%A7%D8%B5%D8%A9-%D9%88%D9%83%D8%A7%D9%84%D8%A9-%D8%A7%D9%84%D8%B5%D8%AD%D8%A7%D9%81%D8%A9-%D8%A7%D9%84%D9%8A%D9%85%D9%86%D9%8A%D8%A9-750x430.jpg"
  ],
  "مطعم التاج الذهبي": [
    "https://www.ansarollah.com.ye/uploads/topics/wp-content/uploads/2020/12/photo_%D9%A2%D9%A0%D9%A2%D9%A0-%D9%A1%D9%A2-%D9%A1%D9%A3_%D9%A1%D9%A9-%D9%A3%D9%A4-%D9%A0%D9%A0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/0b/Art1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل وصاب العالي": [
    "https://yemenfuture.net/upimgs/images/YF2024-09-01-9582.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiYciog8zC4qY8sEO8s0-IlOCC71vngMMHAyotIr1WHrHohhqoulJu_HTKJ_GbeZJgQA6n4_oglWbnKPxki2A9kjJPX4m5xABfDmkk6XXavbcMCstksGEP73dB2CjmIRKLH-CF95G5INU4/s1600/%25D9%2585%25D8%25AF%25D9%258A%25D8%25B1%25D9%258A%25D8%25A9+%25D9%2588%25D8%25B5%25D8%25A7%25D8%25A8+%25D8%25A7%25D9%2584%25D8%25B9%25D8%25A7%25D9%2584%25D9%258A.jpg"
  ],
  "وادي زبيد الأعلى (وصاب السافل)": [
    "https://www.maribpress.net/wp-content/uploads/2020/09/%D8%AA%D8%B4%D9%83%D9%8A%D9%84-%D9%84%D8%AC%D9%86%D8%A9-%D9%85%D8%AC%D8%AA%D9%85%D8%B9%D9%8A%D8%A9-%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D8%A9-%D9%88%D8%A7%D8%AF%D9%8A-%D8%B2%D8%A8%D9%8A%D8%AF-%D9%88%D8%B1%D9%88%D8%A7%D9%81%D8%AF%D9%87-%D9%81%D9%8A-%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9-%D9%88%D8%B5%D8%A7%D8%A8-%D8%A7%D9%84%D8%B3%D8%A7%D9%81%D9%84-%D8%A8%D8%B0%D9%85%D8%A7%D8%B11-750x430.jpg",
    "https://althawrah.ye/wp-content/uploads/2025/11/IMG_20251109_182608_703.jpg"
  ],
  "مدينة الحداء التاريخية": [
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiBicc2S7n_Rkg7mbQMt3WbUgFu_7D_2ZS5YL0-x5Iw5viU5Pyjnkh4sGwd_26DzJ6CPCaM7tdppIY6zYa3HdTV-bcAhWt8HOd6UatA16rLV23Y6H6CqGdQlJ1Vhrw5gvlC8PHAcDbqt4k/s1600/%25D9%2585%25D9%2580%25D9%2580%25D9%2580%25D9%2580%25D8%25AF%25D9%258A%25D8%25B1%25D9%258A%25D8%25A9+%25D8%25A7%25D9%2584%25D8%25AD%25D8%25AF%25D8%25A7%25D8%25A1.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/9/9d/%D8%AD%D9%8A%D8%AF_%D8%A7%D9%84%D9%83%D9%85%D9%8A%D9%85.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل الدار": [
    "https://www.dhamarnews.com/wp-content/uploads/2026/11/photo_3_2026-11-19_21-49-09.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/4c/Location_of_Dhamar.svg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة جهران (قاع جهران)": [
    "https://www.almasirahnews.com/wp-content/uploads/2019/12/%D9%82%D8%A7%D8%B9-%D8%AC%D9%87%D8%B1%D8%A7%D9%86.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhknU0gETJ_0oN88BhR3sWndGmQSKTVjHiMRjUkqQNGtD7O8DG4-xvxe7VlBgvL5ioTf0vxXauk4g5fRGZty7o965i76kKRfSjgeWRZZzExxDGwus0Mu-bZZ0KMjeGEpq7xG1t0yA3i5gU/s1600/%25D9%2585%25D9%2580%25D9%2580%25D9%2580%25D9%2580%25D8%25AF%25D9%258A%25D8%25B1%25D9%258A%25D8%25A9+%25D8%25AC%25D9%2587%25D8%25B1%25D8%25A7%25D9%2586.jpg"
  ],
  "فندق السعادة (ذمار)": [
    "https://www.dhamarnews.com/wp-content/uploads/2021/06/photo_2021-06-07_20-42-33.jpg",
    "https://www.hotel-l-s.com/images/resource/video-img.jpg"
  ],
  "مدينة المنار (حمامات آنس)": [
    "https://www.dhamarnews.com/wp-content/uploads/2018/10/photo_%D9%A2%D9%A0%D9%A1%D9%A8-%D9%A1%D9%A0-%D9%A0%D9%A4_%D9%A1%D9%A8-%D9%A4%D9%A7-%D9%A5%D9%A7.jpg",
    "https://www.motabaat.com/wp-content/uploads/2015/07/%D8%B0%D9%85%D8%A7%D8%B1-%D8%AD%D9%85%D8%A7%D9%85-%D8%B9%D9%84%D9%8A.jpg"
  ],
  "حصن الغراب (بئر علي)": [
    "https://cdn.prod.website-files.com/685025c572fb453154bbe7e0/685025c572fb453154bc03a5_%D8%AD%D8%B5%D9%86%20%D8%BA%D8%B1%D8%A7%D8%A8%201.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/8/87/Bir_Ali-Shabwah.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي يشبم": [
    "https://www.independentarabia.com/sites/default/files/styles/1368x911/public/article/mainimage/2023/05/11/756371-1582966800.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/Habban_Shabwa_27th_December_1993.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة نصاب التاريخية": [
    "https://shabwa-gov.com/wp-content/uploads/2021/02/background-image.jpg",
    "https://shabwa-gov.com/wp-content/uploads/2023/02/10-scaled.jpg"
  ],
  "شاطئ بالحاف": [
    "https://upload.wikimedia.org/wikipedia/commons/0/08/BirAli_Crater.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://suhail.net/userimages/2020/09/1601398130blobid0.jpg"
  ],
  "مدينة عزان التاريخية": [
    "https://reefyemen.net/wp-content/uploads/2023/12/2024-01-25-11-11-28_1566578.jpg",
    "https://shabwahalyoum.com/photos/062023/6494629426121.jpeg"
  ],
  "وادي ميفعة": [
    "https://shabwa-gov.com/wp-content/uploads/2021/02/background-image.jpg",
    "https://gadm.org/img/480/gadm/YEM/shabwah/mayfaa/YEM_shabwah_mayfaa_adm1_divs.png"
  ],
  "وادي ضراء": [
    "https://www.alayyam.info/uploads/content/1410/5YVSO6I7-GNL7EG/dara.jpg",
    "https://reefyemen.net/wp-content/uploads/2025/01/2025-01-30-22-51-25_1581183.jpg"
  ],
  "مدينة الروضة التاريخية": [
    "https://shabwa-gov.com/wp-content/uploads/2021/02/background-image.jpg",
    "https://yemenfuture.net/upimgs/images/YF2023-10-29-1948.jpg"
  ],
  "جبل الكور": [
    "https://yeniyemen.net/UploadControl/UploadImages_News/picture/2025/05/A5T_23_05_2025_07_39_49.webp",
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/%D8%B1%D8%A8%D8%A7%D8%B7_%D8%A7%D9%84%D8%B4%D9%82%D8%A7%D8%B9_.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "وادي ترج": [
    "https://upload.wikimedia.org/wikipedia/commons/d/d5/%D8%B1%D8%A8%D8%A7%D8%B7_%D8%A7%D9%84%D8%B4%D9%82%D8%A7%D8%B9_.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://reefyemen.net/wp-content/uploads/2025/01/2-1.jpg"
  ],
  "مدينة الصعيد التاريخية": [
    "https://sanaacenter.org/wp-content/uploads/2020/11/137-Shabwa-overview-Photo-by-Ammar-al-Aulaqi-1-1-1200x630.jpg",
    "https://shabwa-gov.com/wp-content/uploads/2023/02/1-6-scaled.jpg"
  ],
  "حصن نقوب": [
    "https://reefyemen.net/wp-content/uploads/2025/01/shh.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/1/1a/Approching-Beihan_1967_TG.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة رضوم الساحلية": [
    "https://i0.wp.com/ydn.news/wp-content/uploads/2025/01/01JJ6Y7QX4C5A750AGQ2QZ9QC0.jpg?fit=600%2C350&ssl=1",
    "https://i.ytimg.com/vi/iWPTQl0LLO0/maxresdefault.jpg"
  ],
  "جزيرة حلائية (بئر علي)": [
    "https://ziadahmed1.wordpress.com/wp-content/uploads/2013/12/32634_680184341996904_2081919955_n-1.jpg",
    "https://www.alayyam.info/uploads/content/2606/ANG64SI1-8SE77U-59FB/%D8%A8%D9%8A%D8%B103.webp"
  ],
  "وادي مرخة": [
    "https://shabwa-gov.com/wp-content/uploads/2023/02/13-10-1024x577.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/%D8%B1%D8%A8%D8%A7%D8%B7_%D8%A7%D9%84%D8%B4%D9%82%D8%A7%D8%B9_.jpg/1280px-%D8%B1%D8%A8%D8%A7%D8%B7_%D8%A7%D9%84%D8%B4%D9%82%D8%A7%D8%B9_.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "مدينة عتق (المتحف الوطني)": [
    "https://sabanew.net/upload/thumbs/148008083623873322.jpg",
    "http://www.sabanew.net/upload/thumbs/f87632020839e6e8bdf2aff3145fce3e.png"
  ],
  "وادي بلحاف الساحلي": [
    "https://upload.wikimedia.org/wikipedia/commons/0/08/BirAli_Crater.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://suhail.net/userimages/2020/09/1601398130blobid0.jpg"
  ],
  "مدينة ميفع التاريخية": [
    "https://shabwa-gov.com/wp-content/uploads/2021/02/background-image.jpg",
    "https://shabwahalyoum.com/photos/102020/5f8bb842876c3.jpeg"
  ],
  "مدينة الحديدة القديمة (حارة اليمن)": [
    "https://www.aljazeera.net/wp-content/uploads/2025/07/GettyImages-813102956-1752038190.jpg?resize=1920%2C1440",
    "https://althawrah.ye/wp-content/uploads/2025/11/IMG_20251124_182850_364.jpg"
  ],
  "جزيرة الطير": [
    "https://www.alayyam.info/uploads/content/0710/34EN0G00-1RRS5Z/VOLCANO2.jpg",
    "https://www.alayyam.info/uploads/content/0710/34EN0G00-1RRS5Z/VOLCANO1.jpg"
  ],
  "شاطئ الطائف (الدريهمي)": [
    "https://www.dhamarnews.com/wp-content/uploads/2015/10/%D8%A7%D9%84%D8%B5%D9%8A%D8%A7%D8%AF%D9%8A%D9%86.jpg",
    "https://www.alsahil.net/uploads/files/%D8%B71.jpg"
  ],
  "مدينة حيس التاريخية (صناعة الفخار)": [
    "https://www.sada-alsahel.net/UploadFiles/2023/May/08/c919b9a4-6e35-4059-ab18-d624f1b5ea70.jpg",
    "https://www.2dec.net/uploads/news/06-24-21-3378687.jpg"
  ],
  "مدينة بيت الفقيه التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/7/7e/Bayt_al-Faqih_market.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://alamree.net/hodeidah/hod-7.jpg"
  ],
  "جبل راس": [
    "https://images.cdn-files-a.com/uploads/1998883/2000_5c8a68ef21ca6.jpg",
    "https://www.tihamahnews.com/wp-content/uploads/2025/12/IMG_20251213_170732_997.jpg"
  ],
  "شاطئ الكدن": [
    "https://alraseefpress.net/images/2024/02/20/img-20240220-wa0006.jpg",
    "http://media.alalam.ir/uploads/855x495/2019/01/07/154688311546629400.jpg"
  ],
  "شاطئ رأس عيسى": [
    "https://www.aljazeera.net/wp-content/uploads/2026/12/1896449.jpeg-1796215746.webp?resize=1465%2C977&quality=65",
    "https://www.aljazeera.net/wp-content/uploads/2024/02/cln-1707470671.jpg?resize=1920%2C1080&quality=80"
  ],
  "فندق الساحل الذهبي (الحديدة)": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJ1yCcZAA5BRYRlKnRpQXAxZ4/0.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJAxVvV5Q7BRYRYozEGNfgG20/1.jpg"
  ],
  "وادي السردود": [
    "https://yemenfuture.net/upimgs/images/YF2021-06-27-7204.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Al_Hudaydah_Market%2C_Yemen_%2811042765095%29.jpg/330px-Al_Hudaydah_Market%2C_Yemen_%2811042765095%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "مدينة باجل التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/7/75/Bajel_1928.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.alayyam.info/uploads/content/0612/2T0JMYO0-6VJT46/kalaha.jpg"
  ],
  "جزيرة الفشت": [
    "https://yemendiscover.com/wp-content/uploads/2023/10/%D8%A7%D9%84%D8%AC%D8%B2%D8%B1-%D8%A7%D9%84%D9%81%D8%B4%D8%AA-1.png.webp",
    "https://yemendiscover.com/wp-content/uploads/2023/10/%D8%A7%D9%84%D8%AC%D8%B2%D8%B1-%D8%A7%D9%84%D8%BA%D8%B6%D8%B1%D9%8A%D9%86-1.png.webp"
  ],
  "مدينة المنصورية": [
    "https://www.yemenipress.net/wp-content/uploads/2021/11/%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9-%D8%A7%D9%84%D8%AD%D8%AF%D9%8A%D8%AF%D8%A9-%D8%A7%D9%84%D8%AC%D8%B9%D9%81%D8%B1%D9%8A.jpg",
    "https://www.tihamahnews.com/wp-content/uploads/2026/06/IMG_20260629_193014_953.jpg"
  ],
  "شاطئ الدريهمي": [
    "https://hodnews.com/wp-content/uploads/2019/05/22-2.jpg",
    "https://alamalika.net/site/wp-content/uploads/2019/11/IMG-20191026-WA0128-2.jpg"
  ],
  "مطعم ومقهى شواطئ الحديدة": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJI6btrW47BRYRwBLbiA5Q8R8/0.jpg",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcRcHg290-BCZES5gCUoOJpXuJhM502y7iT9sXxKAMk2AjhwCHyuPNVQwrL9-hUMpuAxqKjbO1a4UqIqyfE"
  ],
  "مدينة الزيدية": [
    "https://althawrah.ye/wp-content/uploads/2015/09/12-09-02-837814704.jpg",
    "https://akhbaralyom.net/userimages/2000/2100/3100/3104/t88.jpg"
  ],
  "شاطئ القطيع": [
    "https://hodnews.com/wp-content/uploads/2020/02/22.jpg",
    "https://www.aljazeera.net/wp-content/uploads/2019/01/5fe45761-08e1-4abf-b82e-ad96186e06dc.jpeg?resize=570%2C380&quality=80"
  ],
  "مدينة القناوص": [
    "https://www.yemenipress.net/wp-content/uploads/2019/10/photo_%D9%A2%D9%A0%D9%A1%D9%A9-%D9%A1%D9%A0-%D9%A0%D9%A2_%D9%A1%D9%A7-%D9%A3%D9%A1-%D9%A0%D9%A5.jpg",
    "https://www.saba.ye/storage/medium/fhSq50HgdvqiEDOsuSjsV3KYafUaSPpp.jpg"
  ],
  "مطعم خيرات البحر": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJozMO_A7bAxYRT5kVytoLxJc/0.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJI6btrW47BRYRwBLbiA5Q8R8/0.jpg"
  ],
  "حديقة الثورة (الحديدة)": [
    "https://althawrah.ye/wp-content/uploads/2023/07/555.jpg",
    "https://althawrah.ye/wp-content/uploads/2021/09/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D8%A7%D9%84%D8%B4%D8%B9%D8%A8.jpg"
  ],
  "حصن الدملؤة": [
    "https://upload.wikimedia.org/wikipedia/commons/0/07/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D8%B5%D9%88%D8%B1%D8%A9_%D8%A7%D9%88_%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%AF%D9%85%D9%84%D8%A4%D8%A9_%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%D9%8A%D8%A9_%D9%81%D9%8A_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D8%B5%D9%84%D9%88_%D8%AA%D8%B9%D8%B2.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://reefyemen.net/wp-content/uploads/2024/02/2024-02-11-19-15-17_1568018.jpg"
  ],
  "وادي الضباب": [
    "https://reefyemen.net/wp-content/uploads/2024/11/p-1.jpg",
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcQshZWNWPWyNQLXgChx9sJk7Eh6sLxgDC8Hwa5vXxDKSYgu4Dr1a1cD6yhb4l8GlPpV-A9rmVE1oZRdBh0"
  ],
  "شلالات بني شيبة": [
    "https://yemenfreedom.net/uploads/news/16912242339539031.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-07-04-4202.jpg"
  ],
  "المدرسة الأشرفية": [
    "https://althawrah.ye/wp-content/uploads/2018/09/%D8%A7%D9%84%D9%85%D8%AF%D8%B1%D8%B3%D9%87.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-05-28-9022.jpg"
  ],
  "المدرسة المظفرية": [
    "https://upload.wikimedia.org/wikipedia/commons/c/c7/The_Mussaffar_Mosque_in_Taiz.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://althawrah.ye/wp-content/uploads/2022/04/%D8%AC%D8%A7%D9%85%D8%B9.jpg"
  ],
  "فندق السعيد (تعز)": [
    "https://ak-d.tripcdn.com/images/fd/hotelintl/g2/M08/87/0A/CghzgFU9BbGAOirrAAGHYbBJWAQ636_R_960_660_R5_D.webp",
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcRNakQuChy8mT7yjU4qZpDfw02qkEPbg-LOWY2PjjAdEUhhu3VTWNZxMoCEU60Mxo-f3xU0urUZHWtIgXQ"
  ],
  "مطعم العندليب": [
    "https://www.alaraby.co.uk/sites/default/files/2024-05/TT2.jpg",
    "https://api.belqees.net/media/Socaity/2022-09-23/poster/Socaity-%D8%AF%D8%A7%D8%B1%D9%83-%D8%A7%D9%88%D9%84-%D9%85%D9%82%D9%87%D9%89-%D8%AE%D8%A7%D8%B5-%D8%A8%D8%A7%D9%84%D9%86%D8%B3%D8%A7%D8%A1-%D9%81%D9%8A-%D8%AA%D8%B9%D8%B2.webp"
  ],
  "وادي رسيان": [
    "https://reefyemen.net/wp-content/uploads/2024/07/2024-07-30-15-36-48_1572142.jpg",
    "https://reefyemen.net/wp-content/uploads/2024/06/00.jpg"
  ],
  "جبل حبشي": [
    "https://yemenfuture.net/upimgs/images/YF2024-08-08-3320.jpg",
    "https://almethaqnews.com/user_images/news/04-09-26-732860313.jpg"
  ],
  "حصن المنصورة (الحجرية)": [
    "https://reefyemen.net/wp-content/uploads/2024/02/2024-02-11-19-15-17_1568018.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D8%B5%D9%88%D8%B1%D8%A9_%D8%A7%D9%88_%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%AF%D9%85%D9%84%D8%A4%D8%A9_%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%D9%8A%D8%A9_%D9%81%D9%8A_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D8%B5%D9%84%D9%88_%D8%AA%D8%B9%D8%B2.jpg/500px-%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D8%B5%D9%88%D8%B1%D8%A9_%D8%A7%D9%88_%D9%82%D9%84%D8%B9%D8%A9_%D8%A7%D9%84%D8%AF%D9%85%D9%84%D8%A4%D8%A9_%D8%A7%D9%84%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE%D9%8A%D8%A9_%D9%81%D9%8A_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D8%B5%D9%84%D9%88_%D8%AA%D8%B9%D8%B2.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail"
  ],
  "مدينة التربة (الحجرية)": [
    "https://suhail.net/userimages/2026/09/1790710445blobid0.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/6/60/%D9%85%D9%86%D8%B7%D9%82%D8%A9_%D8%A7%D9%84%D8%AD%D8%AC%D8%B1%D9%8A%D8%A9.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شلالات وادي البركاني": [
    "https://almawqeapost.net/upimages/adds/13-03-2022-51951.jpg",
    "https://yemenfuture.net/upimgs/images/YF2024-02-18-3316.jpg"
  ],
  "جبل سامع": [
    "https://www.alsahil.net/uploads/news/03-14-21-5232545.jpg",
    "https://marebpress.com/userimages/Image/tours/601388522_9ba3d6c608.jpg"
  ],
  "مطعم البيت اليمني": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJE7MEKnRvHBYRcSs-oWmNJDY/0.jpg",
    "https://www.alaraby.co.uk/sites/default/files/2024-05/TT2.jpg"
  ],
  "فندق برج السعيد (تعز)": [
    "https://ak-d.tripcdn.com/images/fd/hotelintl/g2/M08/87/0A/CghzgFU9BbGAOirrAAGHYbBJWAQ636_R_960_660_R5_D.webp",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJBfL7o8luHBYRLqQM73qP21c/0.jpg"
  ],
  "مطعم القلعة": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcTkGen4BISrNKZXiO4XN36SmQb0yRlQ-VC_gFVPNBtnVXL6VJLFTS1rNmya0H_tcdeTaxIe0sWoWK6xwQY",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJE7MEKnRvHBYRcSs-oWmNJDY/0.jpg"
  ],
  "حديقة الثورة (تعز)": [
    "https://althawrah.ye/wp-content/uploads/2026/03/VJj-AEAovkVoNp4FFtU8c3Q_BHVjAWuw.jpg",
    "https://www.alaraby.co.uk/sites/default/files/2024-06/122.jpg"
  ],
  "حصن يفاعة": [
    "https://www.alaraby.co.uk/sites/default/files/2024-08/9_3.jpg",
    "https://www.alayyam.info/uploads/content/2408/9WW16LXA-C5HOJA-EEDE/%D9%82%D9%84%D8%B9%D8%A922.webp"
  ],
  "حصن شرف": [
    "https://reefyemen.net/wp-content/uploads/2026/07/2026-07-26-19-49-22_095362.jpg",
    "https://reefyemen.net/wp-content/uploads/2026/07/2026-07-26-19-30-03_094203.jpg"
  ],
  "مدينة حيفان": [
    "https://yemenfuture.net/upimgs/images/YF2021-07-25-6953.jpg",
    "https://saba.ye/storage/medium/vezfckHXFsrW0smZNC63IJ3W3rZexMmr.jpg"
  ],
  "وادي الوازعية": [
    "https://yemenfuture.net/upimgs/images/YF2022-08-25-2947.jpeg",
    "https://www.skynewsarabia.com/images/v1/2026/10/05/1896318/800/450/1-1896318.jpeg"
  ],
  "فندق قصر تعز": [
    "https://alharf28.com/UploadControl/UploadImages_News/picture/2023/02/A2T_04_02_2023_08_42_54.jpg",
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJBfL7o8luHBYRLqQM73qP21c/0.jpg"
  ],
  "مدينة ماوية": [
    "https://upload.wikimedia.org/wikipedia/commons/8/88/%D9%88%D8%A7%D8%AF%D9%8A_%D9%87%D9%85%D9%8A%D8%B1%D9%8A%D9%85-%D9%85%D8%A7%D9%88%D9%8A%D8%A9_%D8%AA%D8%B9%D8%B2_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yemenipress.net/wp-content/uploads/2025/04/%D9%82%D8%A8%D8%A7%D8%A6%D9%84-%D9%85%D8%A7%D9%88%D9%8A%D8%A9.png"
  ],
  "فندق التاج (تعز)": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJTZrFqtpuHBYR0pNYQ1VRgNw/0.jpg",
    "https://www.alshihabtec.com/wp-content/uploads/2025/06/CDM-4.jpeg"
  ],
  "شلالات جبل العود": [
    "https://www.yementourism.net/files/topics/89265167-a34b-406b-88e9-d688e72ee1ec.jpg",
    "https://yementourism.net/files/topics/841b2467-18d0-4577-bd8f-24ca36f03ec8.jpg"
  ],
  "مدينة يريم التاريخية": [
    "https://www.yemenipress.net/wp-content/uploads/19389879_1435297819884210_2099644524_n.jpg",
    "https://yemenfuture.net/upimgs/images/YF2025-06-16-637.jpg"
  ],
  "سد وادي السحول": [
    "https://www.yemenmonitor.com/wp-content/uploads/2023/06/%D8%A7%D9%84%D8%B3%D8%AF2-720x470.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/55a/aa5/66655aaa506f0363224356.jpg"
  ],
  "جبل ربي": [
    "https://www.albayan.ae/assets/archives/images/2022/05/28/4444932.JPG",
    "https://i.ytimg.com/vi/XUfzG4vcnPM/maxresdefault.jpg",
    "http://laamedia.com/Upload/news/pic2018/laamedia.net.111000000bvn66699o76665001111.jpg"
  ],
  "مدينة القاعدة": [
    "https://almasdaronline.com/uploads/site_images/alqaeda-city-in-Ibb-in-Yemen-20121220-205952.jpg",
    "https://almasdaronline.com/uploads/site_images/%D8%A5%D8%A8..-%D8%B4%D8%A7%D8%B1%D8%B9-%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%A7%D9%84%D9%82%D8%A7%D8%B9%D8%AF%D8%A9-%D8%A7%D9%84%D8%B1%D8%A6%D9%8A%D8%B3%D9%8A-%D9%85%D8%B3%D8%AA%D9%86%D9%82%D8%B9-%D8%B7%D9%8A%D9%86%D9%8A-%D9%83%D8%A8%D9%8A%D8%B1-%D8%A8%D9%81%D8%B9%D9%84-%D9%85%D9%8A%D8%A7%D9%87-%D8%A7%D9%84%D8%A3%D9%85%D8%B7%D8%A7%D8%B1-%D9%88%D8%B7%D9%81%D8%AD-%D8%A7%D9%84%D9%85%D8%AC%D8%A7%D8%B1%D9%8A.jpg"
  ],
  "مدينة ذو جبلة قصر الملكة أروى": [
    "https://upload.wikimedia.org/wikipedia/commons/d/d7/Queen_Arwa_al-_Sulaihi_Palace_1.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://upload.wikimedia.org/wikipedia/commons/b/bc/Jibla02_flickr.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "الجامع الكبير بجبلة": [
    "https://upload.wikimedia.org/wikipedia/commons/6/61/Queen_Arwa_Mosque_-_Jibla.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "http://ibbpost.net/attachments/49427dc7233344428.jpg"
  ],
  "وادي ميتم": [
    "https://holmakhdar.org/wp-content/uploads/2013/08/%D9%81%D9%8A-%D9%85%D9%81%D8%B1%D9%82-%D9%85%D9%8A%D8%AA%D9%85-%D8%A5%D8%A8-%D8%B1%D9%8A-%D8%A7%D9%84%D8%AE%D8%B6%D8%A7%D8%B1-%D9%85%D9%86-%D9%85%D9%8A%D8%A7%D9%87-%D8%A7%D9%84%D8%B5%D8%B1%D9%81-%D8%A7%D9%84%D8%B5%D8%AD%D9%8A-%D8%A7%D9%84%D8%B5%D9%88%D8%B1%D8%A9-%D8%B3%D9%88%D8%B4%D9%84-%D9%85%D9%8A%D8%AF%D9%8A%D8%A7.jpg",
    "https://holmakhdar.org/wp-content/uploads/2013/08/%D9%85%D9%8A%D8%A7%D9%87-%D8%A7%D9%84%D8%B5%D8%B1%D9%81-%D8%A7%D9%84%D8%B5%D8%AD%D9%8A-%D9%81%D9%8A-%D9%85%D9%81%D8%B1%D9%82-%D9%85%D9%8A%D8%AA%D9%85-%D8%A5%D8%A8-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D9%85.%D8%A7%D9%84%D8%B1%D8%B9%D9%88%D9%8A.jpg"
  ],
  "شلالات وادي الدر": [
    "https://reefyemen.net/wp-content/uploads/2026/01/2026-01-05-21-05-52_1612006.jpg",
    "https://ye-voice.com/user_images/news/05-08-23-900967177.jpg"
  ],
  "جبل المنار": [
    "https://encrypted-tbn3.gstatic.com/licensed-image?q=tbn:ANd9GcSurVWKa_WtqIKXDjxsvAJWRlf7YPptDkPf8svIB0sJpfaAsE2f3EiVkI0NqSjUgqv5ZVn4A_zYhut9iAU",
    "https://media.istockphoto.com/id/1340274903/photo/a-wonderful-view-from-the-top-of-jabal-al-manar-al-shaar-district-ibb-governorate-yemen.jpg?s=170667a&w=0&k=20&c=CgJcZD7qbelRgDP2LHNLXc5zhwrEdCnAc3BtUlBoOb8="
  ],
  "حديقة الثورة إب": [
    "https://althawrah.ye/wp-content/uploads/2023/07/555.jpg",
    "https://althawrah.ye/wp-content/uploads/2022/12/%D8%A5%D8%A8-6.jpg"
  ],
  "شلالات وادي ذي السفال": [
    "https://www.alsahil.net/uploads/news/12-17-22-618915.jpg",
    "https://i.ytimg.com/vi/uo5j6dYnzS0/maxresdefault.jpg"
  ],
  "جبل حراثة": [
    "https://i.ytimg.com/vi/rfERbwIKIi8/maxresdefault.jpg",
    "https://i.ytimg.com/vi/QJhqHYELPlQ/maxresdefault.jpg"
  ],
  "شلالات وادي النخلة": [
    "https://www.aljazeeramubasher.net/wp-content/uploads/2023/08/%D9%88%D8%A7%D8%AF%D9%8A-%D8%A7%D9%84%D9%86%D8%AE%D9%84%D8%A9-1692886175.png?resize=1200%2C630",
    "https://yemen.iom.int/sites/g/files/tmzbdl1176/files/styles/max_1300x1300/public/stories/2026-05/photo-2b_0.jpg?itok=UEWAX3fJ"
  ],
  "مدينة السدة التاريخية": [
    "https://yemenfreedom.net/uploads/news/1723209266905881.jpg",
    "https://yemenfreedom.net/uploads/news/17232092668840447.jpg"
  ],
  "حصن عمار": [
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjlXK0bQ6ytRZB8EvvB7aolt26vFOa-EU5-1oehO5bHo1rlgMzBMyQrSwXGZwFJZ-KswARE3FA-3VGxW9JNwHQ8adHRL3jS2qYX7cMW3HpEziZ3QXat99jB-sRfK2nfdCRfXzpd0vnqMk4/s1600/%D8%A7%D9%84%D8%BA%D9%8A%D9%84%D9%8A.jpg",
    "https://i.ytimg.com/vi/NhPDoqAi4s4/maxresdefault.jpg"
  ],
  "شلالات بني حبيش": [
    "https://upload.wikimedia.org/wikipedia/commons/3/3e/%D9%82%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D9%81%D8%B1%D8%A7%D8%B9%D9%8A_-_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%AD%D8%A8%D9%8A%D8%B4_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/uPnfxMuJ-2s/maxresdefault.jpg"
  ],
  "مدينة الرضمة": [
    "https://www.saba.ye/storage/medium/9321ec293ec4f14aac85a8ebc2dc580f.jpg",
    "https://m2.marebpress.net/userimages/ms2010/gold/000__75334.jpg"
  ],
  "حصن منخلة": [
    "https://www.alayyam.info/uploads/content/0707/31L6QYO0-JSS4QL/Abb1.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/IbbGovernorate.jpg/500px-IbbGovernorate.jpg?utm_source=ar.wikipedia.org&utm_campaign=parser&utm_content=thumbnail"
  ],
  "وادي السحول المزارع الخضراء": [
    "http://ibbpost.net/attachments/e1fe46a3232401971.jpg",
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/55a/aa5/66655aaa506f0363224356.jpg"
  ],
  "حديقة الصالح": [
    "http://alseaha.nano2soft.com/storage/app/uploads/public/666/4ec/a62/6664eca62fb6a980543925.jpg",
    "https://static.srpcdigital.com/styles/1200x600/public/2024-02/530702.jpeg.webp"
  ],
  "شلالات وادي ظبا": [
    "https://www.ibb-news.com/wp-content/uploads/2022/06/FB_IMG_1656003132185.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/f/f0/Al_Mashannah.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "حصن عزان بعدان": [
    "https://belqees.net/_next/image?url=https%3A%2F%2Fapi.belqees.net%2Fmedia%2FSocaity%2F2025-05-09%2Fposter%2FSocaity-2025-05-09_173744.054841.webp&w=3840&q=75",
    "https://i.ytimg.com/vi/ufDqB9rK3tk/sddefault.jpg"
  ],
  "جبل خضراء": [
    "https://almahriah.net/imgs//ups/news/Almahriah2023-08-25-06-10-56-979784.jpg/w=1200,format=webp",
    "https://holmakhdar.org//wp-content/uploads/2012/12/makaleh-hamza-almahaleh.jpg"
  ],
  "وادي الحرث": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e1/Al-Harth_-_Islah_in_Ba%27dan_District_in_Ibb.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/_ZX40OEVm28/maxresdefault.jpg"
  ],
  "شلالات وادي بناء السدة": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/%D8%B4%D9%84%D8%A7%D9%84_%D9%88%D8%A7%D8%AF%D9%8A_%D8%A8%D9%86%D8%A7.jpg/3840px-%D8%B4%D9%84%D8%A7%D9%84_%D9%88%D8%A7%D8%AF%D9%8A_%D8%A8%D9%86%D8%A7.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A5%D8%A8/%D8%B4%D9%84%D8%A7%D9%84%20%D9%88%D8%A7%D8%AF%D9%8A%20%D8%A8%D9%86%D8%A7%D8%A1-%20%D8%A7%D9%84%D8%B3%D8%AF%D8%A9.jpg"
  ],
  "مدينة حبيش حصن حبيش": [
    "https://upload.wikimedia.org/wikipedia/commons/3/3e/%D9%82%D8%B1%D9%8A%D8%A9_%D8%A7%D9%84%D9%81%D8%B1%D8%A7%D8%B9%D9%8A_-_%D9%85%D8%AF%D9%8A%D8%B1%D9%8A%D8%A9_%D8%AD%D8%A8%D9%8A%D8%B4_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://i.ytimg.com/vi/2iHPeDJS4Uc/maxresdefault.jpg"
  ],
  "ساعة بيغ بن عدن التواهي": [
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D9%87%D9%8A/%D8%B3%D8%A7%D8%B9%D8%A9%20%D8%A8%D9%8A%D8%BA%20%D8%A8%D9%86%20%D8%B9%D8%AF%D9%86.jpg",
    "https://vid.alarabiya.net/images/2017/02/27/252405e2-8edc-4ac1-83ba-f7b20578a342/252405e2-8edc-4ac1-83ba-f7b20578a342_16x9_1200x676.jpg"
  ],
  "كنيسة القديس يوسف التاريخية": [
    "https://cms.abouna.org/sites/default/files/styles/1110_400/public/2020-02/0087.png?itok=HivEz2z3",
    "https://www.middleeasteye.net/sites/default/files/styles/crop_16_9/public/main-images/Aden_Church_AFP.jpg.jpg?itok=hHLoLK7v"
  ],
  "معبد الزرادشتيين معبد الفرس": [
    "http://zoroastrians.net/wp-content/uploads/2012/08/29052011252.jpg",
    "http://arabicpress.net/archives/photo/New_arabicpress-511670.jpg"
  ],
  "مطعم الحمراء للمأكولات البحرية": [
    "https://www.salmashhad.com/wp-content/uploads/2018/07/%D8%A7%D9%84%D8%AD%D9%85%D8%B1%D8%A7%D8%A1-%D8%B9%D8%AF%D9%86.jpg",
    "https://alyoum8.net/photos/5c1befc3364fb.jpeg"
  ],
  "مطعم التواهي السياحي": [
    "https://www.alayyam.info/uploads/content/2402/9PWPMBWQ-382FVG-27E4/b8qug3ap.webp",
    "https://i.ytimg.com/vi/utsGMMknA8Y/maxresdefault.jpg"
  ],
  "حديقة 22 مايو": [
    "https://www.aden-tm.net/UploadFiles/2026/May/22/204a4c4a-e77f-4ade-bd4e-797067a1125b.jpeg",
    "https://almawqeapost.net/upimages/news/Almawqea2025-02-27-10-30-30-213695.jpg"
  ],
  "خليج الفيل جولد مور": [
    "https://upload.wikimedia.org/wikipedia/commons/a/a6/Y%C3%A9men-209.JPG?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://pembrokeshire-pictures.co.uk/raf/pics/landscape_0006_edited.jpg"
  ],
  "ساحل أبين الكورنيش الجديد": [
    "https://www.aden-tm.net/UploadFiles/2023/Nov/24/93d73e45-a79f-4b11-919f-12c99bde2dea.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/AbyanBeach.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "شاطئ البريقة": [
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D8%A8%D8%B1%D9%8A%D9%82%D8%A9/%D8%B3%D8%A7%D8%AD%D9%84%20%D9%83%D8%B2%D8%AF%20%D8%A7%D9%84%D9%86%D9%85%D8%B1.jpg",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%B9%D8%AF%D9%86/%D9%85%D9%86%D8%AA%D8%AC%D8%B9%20%D8%A7%D9%84%D8%BA%D8%AF%D9%8A%D8%B12.jpg"
  ],
  "فندق البحر الأحمر": [
    "https://www.alndaa.net/uploads/topics/images/2024/12/site_20241207202042_69c0495d_large_full.jpg",
    "https://www.alndaa.net/uploads/topics/2024/04/alnedaa-2024-04-03_03-06-31_356941.jpg"
  ],
  "مطعم ومقهى شمسان": [
    "https://shmsanpost.com/wp-content/uploads/2026/08/IMG_20260822_234948_183.jpg",
    "https://d1w7312wesee68.cloudfront.net/-aJu6TfXujRVjQXMUP6MDqh_zAdC_SZT_gYqUuZYTqA/ext:webp/quality:85/c:4000:1847:ce:0:0/plain/s3://toast-sites-resources-prod/restaurantImages/04746fbf-893b-4e57-bae1-461a3f536b3f/aden_1.jpg"
  ],
  "فندق برج عدن": [
    "https://manbaraden.com/photos/112023/655cb5a63f713.jpeg",
    "https://www.aden24.net/wp-content/uploads/2023/11/FB_IMG_1700590050860.jpg"
  ],
  "مطعم الدار البيضاء": [
    "https://daleelcom.net/imgs/guides/2022-03-071.jpg",
    "https://altnmiapress.info/photos/012023/63d57f3de51b1.jpeg"
  ],
  "منتزه رأس شمسان": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQz5oa1jBAO8G7s4cnTuPeN9XlTLgSpfmDtvREgkY6s6Zm2lQnheoKuRf3nYmsAWk5NSq373gcgaIze1Fs",
    "https://upload.wikimedia.org/wikipedia/commons/1/1e/Khormaksar_from_Shamsan_1960_RJ.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق الواحة": [
    "https://cf.bstatic.com/xdata/images/hotel/max500/678274337.jpg?k=36f555e3385dc13a832af0d9f8fedd43425f14bc0abe851eb9c4a7095b0ca671&o=&hp=1",
    "https://daleelcom.net/imgs/guides/%D8%B02.jpg"
  ],
  "جزيرة ميون بريم": [
    "https://upload.wikimedia.org/wikipedia/commons/2/20/Perim_and_Shaikh_Said_Peninsula.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://cdn.britannica.com/95/292695-050-84B2D4F9/Detailed-map-Bab-el-Mandeb-Strait-Yemen-Djibouti-Eritrea.jpg"
  ],
  "فندق القصر الملكي": [
    "https://empintl.com/wp-content/uploads/2025/09/IMG_9584-scaled-1.jpg",
    "https://swissinn.net/swissinn.net/old/OLD-26-6-2019/alqasr/cover.jpg"
  ],
  "مطعم شواطئ البريقة": [
    "https://daleelcom.net/imgs/guides/ea9de893-fa38-44fa-8fbb-8a560475fded.png",
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%A7%D9%84%D8%A8%D8%B1%D9%8A%D9%82%D8%A9/%D8%B3%D8%A7%D8%AD%D9%84%20%D9%83%D8%B2%D8%AF%20%D8%A7%D9%84%D9%86%D9%85%D8%B1.jpg"
  ],
  "فندق الخليج": [
    "https://daleelcom.net/imgs/guides/%D8%B5_%D9%8821.jpg",
    "http://daleelcom.net/imgs/guides/IMG-20211106-WA0046.jpg"
  ],
  "مطعم شواطئ أبين": [
    "https://alyoum8.net/photos/5957c2930c300.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/f/f6/AbyanBeach.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "خليج التواهي الرصيف السياحي": [
    "https://moi-gov-ye.org/files/moi-gov/01KH4ER0VW4DK61QE31BSRQC8H.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5d/%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D9%87%D9%8A_%D9%85%D9%8A%D9%86%D8%A7%D8%A1_%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%AD_-_panoramio.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original"
  ],
  "جبل حديد": [
    "https://www.alayyam.info/uploads/content/0802/3AA46IO0-V4MC4M/gabal.jpg",
    "http://aden-univ.net/uploads/NEWS-2015/FEB/09/8.jpg"
  ],
  "مطعم ومقهى شاطئ الغدير": [
    "https://yementourism.net/files/%D9%88%D8%AC%D9%87%D8%A7%D8%AA%20%D8%B3%D9%8A%D8%A7%D8%AD%D9%8A%D8%A9/%D8%B9%D8%AF%D9%86/%D9%85%D9%86%D8%AA%D8%AC%D8%B9%20%D8%A7%D9%84%D8%BA%D8%AF%D9%8A%D8%B12.jpg",
    "https://www.alayyam.info/uploads/content/2011/8F5DR03D-W18ZWT-246D/%D8%BA%D8%B1%D9%82.jpg"
  ],
  "حديقة 14 أكتوبر": [
    "https://adennews.net/wp-content/uploads/2024/11/adennews02-11-2024-778972.jpg",
    "https://almahranews.com/wp-content/uploads/2024/11/IMG_%D9%A2%D9%A0%D9%A2%D9%A4%D9%A1%D9%A1%D9%A0%D9%A2_%D9%A1%D9%A9%D9%A0%D9%A6%D9%A3%D9%A6.jpg"
  ],
  "شاطئ الديس الشرقية": [
    "https://hadhramaut.org/wp-content/uploads/2025/02/20250213_1342344272162232867278000-1024x576.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/04/fb_img_17446681806027495681556819429875.jpg"
  ],
  "شاطئ قصيعر": [
    "https://www.almethaq.net/photo/10-04-12-537538210.jpg",
    "https://upload.wikimedia.org/wikipedia/ar/2/21/%D8%A7%D9%84%D8%AA%D9%82%D8%B3%D9%8A%D9%85_%D8%A7%D9%84%D8%A5%D8%AF%D8%A7%D8%B1%D9%8A_%D9%84%D9%85%D8%AD%D8%A7%D9%81%D8%B8%D8%A9_%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق قصر السلطان": [
    "https://www.seiyun.net/TourismPlacesAssets/Palace.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/d/da/Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق قصر شبام": [
    "https://hawtapalacehotel.com/wp-content/uploads/2021/05/IMG-20210213-WA0010_3-1024x630.jpg",
    "https://hawtapalacehotel.com/wp-content/uploads/2021/01/building_9.jpg"
  ],
  "مطعم الباخرة المكلا": [
    "https://hadhramaut.org/wp-content/uploads/2025/01/fb_img_17383322306668914871200507276167.jpg",
    "https://www.sampress.net/photo/14-09-20-484862533.jpg"
  ],
  "حديقة الطفل المكلا": [
    "https://shabwahalyoum.com/photos/122022/638b5628b06ad.jpeg",
    "https://www.adngad.net/uploadfiles/2017/04/1492858423-780x470.jpg"
  ],
  "وادي رخية": [
    "https://www.yemeneconomist.com/wp-content/uploads/rakhia.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/04/fb_img_17446689631816392245642140944933.jpg"
  ],
  "مدينة القطن التاريخية": [
    "https://www.yemeneconomist.com/wp-content/uploads/alqatin2.jpg",
    "https://sabanew.net/upload/thumbs/175103758829925712.jpeg"
  ],
  "حصن العر": [
    "https://www.alayyam.info/uploads/content/0809/3IJBRPC0-C82RLS/Hdrmut.jpg",
    "https://www.alayyam.info/uploads/content/0809/3IJBRPC0-C82RLS/Hdrmut1.jpg"
  ],
  "شاطئ بروم المكلا": [
    "https://holmakhdar.org//wp-content/uploads/2020/07/%D8%B3%D8%A7%D8%AD%D9%84-%D8%A8%D8%B1%D9%88%D9%85-%D8%AD%D8%B6%D8%B1%D9%85%D9%88%D8%AA-%D8%AA%D8%B5%D9%88%D9%8A%D8%B1-%D9%87%D8%A7%D8%AC%D8%B1-%D8%A8%D9%86-%D9%81%D8%B6%D9%8A%D9%84.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748367782800-1024x793.jpg"
  ],
  "فندق هوليداي إن المكلا": [
    "https://www.hadhramaut.info/App_Images/Large/teast.gif",
    "https://cdn.worldota.net/t/640x400/content/c6/6f/c66f7e9aaf366fce4ecbdb0fbba8fe05edafc2cb.JPEG"
  ],
  "مطعم شواطئ المكلا": [
    "https://msari.net/_next/image?url=https%3A%2F%2Ffirebasestorage.googleapis.com%2Fv0%2Fb%2Fmsariapp-v2.firebasestorage.app%2Fo%2Fwebsite%252Fblog%252Fmukalla-beach-resorts-2026%252F61ec97bf-212c-4611-86bb-2f22aff11283.jpg%3Falt%3Dmedia%26token%3Dabba076c-1b1f-4d50-b8b1-6270983d1061&w=3840&q=75",
    "https://ak-d.tripcdn.com/images/fd/tg/g2/M02/CB/B6/Cghzf1W7UTOADMZAAABDmCQMEM4810_R_600_400.jpg_.webp?proc=namelogo/d_5"
  ],
  "وادي المسيلة": [
    "https://yementourism.net/files/topics/470c45a3-d9f2-446b-8caa-b5d883633a14.jpg",
    "https://yemendiscover.com/wp-content/uploads/2023/06/hero-book-cover2-1-1-1.png.webp"
  ],
  "مدينة عينات التاريخية": [
    "https://reefyemen.net/wp-content/uploads/2025/08/2025-08-30-01-21-25_1601381.jpg",
    "https://media.hadramout.center/2024/08/f5518a75-1-12.jpg"
  ],
  "قصر الرناد التاريخي تريم": [
    "https://upload.wikimedia.org/wikipedia/commons/8/8b/Al-Ranad_pre-1967.png?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.althawranews.net/wp-content/uploads/2015/09/15-02-11-1174552745.jpg"
  ],
  "شاطئ الريان المكلا": [
    "https://static.srpcdigital.com/styles/1037xauto/public/2026-02/1398859_0.jpeg.webp",
    "http://yemeni-communities.com/wp-content/uploads/%D8%A7%D9%84%D9%83%D9%84%D8%A7-....15.jpg"
  ],
  "حصن بن عياش": [
    "https://hadhramaut.org/wp-content/uploads/2025/02/10005953527063733505756660183-1024x768.jpg",
    "https://web-cdnprod.aa.com.tr/uploads/Contents/2026/06/18/thumbs_b_c_9cb7f8e79b4632e86a6fbc9703b533b4.jpg"
  ],
  "مدينة غيل باوزير العيون المائية": [
    "https://alhadarmianews.com/storage/uploads/districts/2026/10/052722bf-e1f4-4898-b238-43987613b26b.jpg",
    "https://alroya.om/thumb/830x506/uploads/images/2023/12/ikK0X.jpeg"
  ],
  "هضبة حضرموت الجول": [
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Shibam_Wadi_Hadhramaut_Yemen.jpg/1280px-Shibam_Wadi_Hadhramaut_Yemen.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
    "https://hadhramaut.org/wp-content/uploads/2025/04/wp-image6641304722224618651.jpg"
  ],
  "فندق الخليج المكلا": [
    "https://www.adngad.net/uploadfiles/2021/04/1619042686-780x470.jpg",
    "https://ik.imgkit.net/3vlqs5axxjf/external/http://images.ntmllc.com/v4/hotel/U30/U30063/U30063_EXT_Z1DCCD.JPG?tr=w-1200%2Cfo-auto"
  ],
  "فندق اللؤلؤة المكلا": [
    "https://msari.net/_next/image?url=%2Fimages%2Fdestinations%2Fquaiti_palace.jpg&w=3840&q=75",
    "https://cdn.worldota.net/t/640x400/content/c6/6f/c66f7e9aaf366fce4ecbdb0fbba8fe05edafc2cb.JPEG"
  ],
  "فندق النخيل سيئون": [
    "https://www.khbr.me/system/uploads/news/12-31-22-3546239.jpg",
    "https://www.seiyun.net/HotelAssets/royalhoteloutside_wm.jpg"
  ],
  "منتزه خور المكلا الترفيهي": [
    "https://sabatv.net/wp-content/uploads/2025/10/%D8%AE%D9%88%D8%B1-%D8%A7%D9%84%D9%85%D9%83%D9%84%D8%A7-%D8%A7%D9%84%D9%85%D8%B1%D8%AD%D9%84%D8%A9-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A%D8%A9.jpeg",
    "https://upload.wikimedia.org/wikipedia/commons/e/e6/Mukalla.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مدينة حجر الصيعر": [
    "https://www.hdrvoice.com/wp-content/uploads/2021/02/IMG-20210225-WA0048-1.jpg",
    "https://stcaden.com/photos/082026/6a7dcaf11aeaa9.28285412.jpeg"
  ],
  "وادي سر": [
    "https://suhail.net/userimages/2022/10/1667155242blobid0.jpg",
    "https://www.hdrvoice.com/wp-content/uploads/2021/01/PicsArt_01-02-01.27.34.jpg"
  ],
  "حصن السوم": [
    "https://alhadarmianews.com/storage/uploads/landmarks/2026/10/13eb273d-be16-4d15-b90d-adb9303ac5c7.webp",
    "https://sabanew.net/upload/thumbs/158868827534802109.jpg"
  ],
  "مدينة بور التاريخية": [
    "https://upload.wikimedia.org/wikipedia/commons/7/7c/Masjed-Aljama%60e.jpg?utm_source=arz.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://hadhramaut.org/wp-content/uploads/2025/03/fb_img_17432865639201039964107468845135.jpg"
  ],
  "وادي بن علي": [
    "https://sanaacenter.org/wp-content/uploads/2023/02/20230126_171448-scaled.jpg",
    "https://photos.almashhadalaraby.com/610a881f5f4c9.jpeg?tag=550x0"
  ],
  "فندق النجوم المكلا": [
    "https://i.ytimg.com/vi/9HqHR0rcm_s/hq2.jpg?sqp=-oaymwEYCOgCEOgCSFryq4qpAwoIARUAAIhC0AEB&rs=AOn4CLAii8aK1tGKDIyLV58yI8yG_8WeSA",
    "https://daleelcom.net/imgs/guides/%D8%B5_%D9%8821.jpg"
  ],
  "مطعم الديوان الحضرمي": [
    "https://aldiwan-restaurant.com/image/%D8%B1%D8%A6%D9%8A%D8%B3%D9%8A%D9%87%201.jpeg",
    "https://aldiwan-restaurant.com/image/foodImage.jpg"
  ],
  "منتزه فوه السياحي المكلا": [
    "https://www.alayyam.info/uploads/content/1909/7X4VWSD6-1YHE6F-31BA/IMG-20190901-WA0024.jpg",
    "https://www.alayyam.info/uploads/content/2203/8XHJ92T2-RL5M6V-4B5F/mmjrw81r.JPG"
  ],
  "فندق الشاطئ المكلا": [
    "https://altnmiapress.info/photos/072025/688040c41f63b.jpeg",
    "https://i.ytimg.com/vi/eoWX1wv3FoE/hqdefault.jpg"
  ],
  "حديقة الثورة المكلا": [
    "https://www.adenobserver.com/wp-content/uploads/2022/09/aljifri191-%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D9%88%D9%85%D9%86%D8%AA%D8%AC%D8%B9-%D8%A7%D9%84%D8%A7%D9%85%D8%A7%D8%B2%D9%88%D9%86-%D8%A7%D9%83%D9%88%D8%A7%D8%A8%D8%A7%D8%B1%D9%83-%D8%A7%D9%84%D9%85%D8%A7%D8%A6%D9%8A%D9%874--780x470.jpg",
    "https://i.ytimg.com/vi/jUoRpEwcR18/maxresdefault.jpg"
  ],
  "مدينة قيدون التاريخية دوعن": [
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748345042109.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/05/fb_img_17466418216345212930947481027565.jpg"
  ],
  "قرية صيف التاريخية دوعن": [
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748346866737-1024x671.jpg",
    "https://hadhramaut.org/wp-content/uploads/2025/05/FB_IMG_1748346868406.jpg"
  ],
  "شاطئ العيص الشحر": [
    "https://encrypted-tbn0.gstatic.com/licensed-image?q=tbn:ANd9GcQ0OW7qNuXK-eA2T0gFb_AvHaJdkWadzbmYwCyThbPGYLLtpHSKxJvm6zb_mLUVs_YVftLmuaq-j21XLSA",
    "https://hadhramaut.org/wp-content/uploads/2025/01/shehar-1947-54337815224460323924.jpg"
  ],
  "فندق الواحة سيئون": [
    "https://hawtapalacehotel.com/wp-content/uploads/2021/05/IMG-20210213-WA0010_3-1024x630.jpg",
    "https://www.seiyun.net/HotelAssets/royalhoteloutside_wm.jpg"
  ],
  "مدينة المكلا القديمة حي البلاد": [
    "https://upload.wikimedia.org/wikipedia/commons/e/e6/Mukalla.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://hadhramaut.org/wp-content/uploads/2025/01/hadeamout-1931-14510424950824846915-1024x750.jpg"
  ],
  "شاطئ الديس المكلا": [
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcThgk5M1hmlibbfglDpl623eWcJHiH-KKzdcF4qTlihenBpplTMdyrNefygLXuogbZfM8ZvVqQx7rr5i40",
    "https://hadhramaut.org/wp-content/uploads/2025/01/fb_img_17368291433842729348408382169467-1024x768.jpg"
  ],
  "مطعم المأكولات الحضرمية سيئون": [
    "https://www.seiyun.net/ResturantAssets/_t/ataiebresturant.jpg",
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiS5RDvxgJ9UfJkFig28Ovi5FvhD_9-Mhp86_OvkDFYuw83HpwdnnSGpUQ4B2Ic0BCbmabYU37vKpShskHU9LX_ibEmi5BztyXx1iiU2-Gjd6OWbFaVVKVZnvI6Xtu8CS66WsmW0iMwHvXdg3_VUFvBvLJ4wR_xmUxQo35vrka-pqYoiZnF4Wg-W5tjKvo/s1440/1714426001431.jpg"
  ],
  "حديقة الحيوان صنعاء": [
    "http://arabic.news.cn/2021-07/31/1310096191_16276274046451n.jpg",
    "https://static.srpcdigital.com/styles/1037xauto/public/2020/02/07/wire-24430964-1581065771-380_634x435_1.jpg.webp"
  ],
  "سمسرة النحاس": [
    "https://cdn.prod.website-files.com/67e4711942c68e6541630d42/68865f5a186bbdce6c8843a4_%D8%B3%D9%85%D8%B3%D8%B1%D8%A9%20%D8%A7%D9%84%D9%86%D8%AD%D8%A7%D8%B3.jpg",
    "https://images.cdn-files-a.com/uploads/2371235/800_5d33fbc2cc25b.jpg"
  ],
  "متحف الموروث الشعبي": [
    "https://goam.gov.ye/assets/mustor/2/0-Moroth.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/b/b5/Sana%27a_Museum.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "فندق رويال": [
    "http://daleelcom.net/imgs/guides/IgvBoENVjpg.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZPVheWTa5PYiIBTC8-zgjh-aqp5vEwcztBeYk5zFjo8RHxg&s=10"
  ],
  "مطعم الديوان الملكي": [
    "https://royal-restaurant.net/uploads/about_6a3fc5f756aa3.webp",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-e94c6a607a7ce8d771feccd8efd04fad2886b0d908d66e7160ba757b36c59508.webp"
  ],
  "مطعم ومقهى تراث": [
    "https://akbarnewsblosite.wordpress.com/wp-content/uploads/2022/09/img-20220914-wa0004.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-25949e9e7bfbc382c0b319c8ead521ee6d7b0793b4cdc28fab94cd5b9dd03e82.webp"
  ],
  "حديقة الصالح حديقة الشعب": [
    "https://althawrah.ye/wp-content/uploads/2022/03/400406800964_7005088641576233514.jpg",
    "https://www.ultrasawt.com/sites/default/files/styles/news_large/public/45119532.jpg.webp?itok=LOLPgxtP"
  ],
  "منتزه دريم لاند": [
    "https://www.ypagency.net/wp-content/uploads/2021/01/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D9%81%D9%86-%D8%B3%D9%8A%D8%AA%D9%8A.jpg",
    "https://www.yamanyoon.com/wp-content/uploads/2022/06/%D8%A7%D9%84%D8%B3%D8%A8%D8%B9%D9%8A%D9%86.jpg"
  ],
  "فندق إيلاف": [
    "https://i.ytimg.com/vi/el0wnvVjyko/maxresdefault.jpg",
    "http://daleelcom.net/imgs/guides/j69tCaMUjpg.jpg"
  ],
  "فندق شهران": [
    "https://shahranhotel.com/img/home/shahran-hotel.webp",
    "https://shahranhotel.com/img/home/shahran.webp"
  ],
  "مطعم الروضة السياحي": [
    "https://www.travelzad.com/photo/files/332365.jpg",
    "https://alshaibanigolden.com/storage/uploads/media_67ba658fd1dde.webp"
  ],
  "مطعم البستان": [
    "https://ktxdkowk5vunhonv.public.blob.vercel-storage.com/bp/ChIJw9TSsGnbAxYR1dpTrOezkoo/0.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/irhal-city-cover-sanaa-20261121-banner.webp"
  ],
  "مطعم قصر الغمدان": [
    "https://i.ytimg.com/vi/4ssuoPXDW-8/hqdefault.jpg",
    "https://besteaterys.com/wp-content/uploads/2021/01/IMG_%D9%A2%D9%A0%D9%A2%D9%A1%D9%A0%D9%A1%D9%A2%D9%A7_%D9%A2%D9%A0%D9%A2%D9%A9%D9%A5%D9%A3.jpg"
  ],
  "حديقة الروضة": [
    "https://i.ytimg.com/vi/wRnHuld1_7o/maxresdefault.jpg",
    "https://archiqoo.com/images/thumbnails/old_city_of_hadda.jpg"
  ],
  "منتزه وادي ظهر السياحي": [
    "https://upload.wikimedia.org/wikipedia/commons/4/41/Wadi_Dahr_-_panoramio.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://www.yementourism.com/images/aathenewpic/ExploreYemen/HistoricalTourism/wadidhahr/WadiDhahr.JPG"
  ],
  "فندق بلقيس": [
    "https://shebahotel.com/assets/images/frontend/facility/690e6e316249e1762553393.png",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-dc5ed9fc12be7047bea60a31be6e50c2783eadfc8ffa090ff1b0218fa4786d33.webp"
  ],
  "فندق شمر": [
    "http://daleelcom.net/imgs/guides/Vjx8r9Oajpg.jpg",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-9578a39b72f0ba3dfa526c1c3fca81aefa50d8a9fe5305f53e8b8f00aee98b19.webp"
  ],
  "فندق جولدن توليب": [
    "https://alqasm-ye.com/qssm/wp-content/uploads/2026/09/IMG-20240829-WA0011.jpg",
    "https://i.ytimg.com/vi/RfCkJ4xRyl0/hqdefault.jpg?sqp=-oaymwEmCOADEOgC8quKqQMa8AEB-AHOBoAC4AOKAgwIABABGH8gKCgbMA8=&rs=AOn4CLBJlOsJg9hx8BS2FUgAFNuusOn4Mw"
  ],
  "مطعم الشرق الأوسط": [
    "https://sh-royal.group/wp-content/uploads/2026/04/%D8%B4%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D9%85%D8%B7%D8%B9%D9%85-%D8%B9%D8%B1%D8%B6.png",
    "https://alshaibanigolden.com/storage/uploads/media_67ba658fd1dde.webp"
  ],
  "حديقة النصر": [
    "https://www.almotamar.net/photo/25-03-29-2109796236.jpg",
    "https://www.saba.ye/storage/medium/VJj-AEAovkVoNp4FFtU8c3Q_BHVjAWuw.jpg"
  ],
  "فندق فينيسيا": [
    "https://i.ytimg.com/vi/TpxRzDxv5cY/maxresdefault.jpg",
    "https://pix10.agoda.net/hotelImages/91354232/0/70533296cb3b6928e15c46295e49b7a3.jpg?ce=3&s=702x392"
  ],
  "مطعم حلب": [
    "http://daleelcom.net/imgs/guides/p10.jpg",
    "https://www.ypagency.net/wp-content/uploads/2023/12/%D8%A7%D9%84%D8%B1%D9%88%D9%8A%D8%B4%D8%A7%D9%86-1024x576.jpg"
  ],
  "مطعم القصر اليمني": [
    "https://royal-restaurant.net/uploads/about_6a3fc5f756aa3.webp",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-e94c6a607a7ce8d771feccd8efd04fad2886b0d908d66e7160ba757b36c59508.webp"
  ],
  "حديقة الوفاء": [
    "https://www.yemenmonitor.com/wp-content/uploads/2020/08/%D8%AD%D8%AF%D9%8A%D9%82%D8%A9-%D8%A7%D9%84%D8%B3%D8%A8%D8%B9%D9%8A%D9%86-780x470-1.jpg",
    "https://encrypted-tbn2.gstatic.com/licensed-image?q=tbn:ANd9GcRdkBVMRBT76dY-K8ms4HpSkDBBDIIpCcSqQRlaBRTpt-A_oRpRR3pNMvZBvOadH2OKcosWJJvfIK2Tv2M"
  ],
  "قرية حدة القديمة": [
    "https://althawrah.ye/wp-content/uploads/2016/03/6-3.jpg",
    "https://althawrah.ye/wp-content/uploads/2023/05/%D8%B5%D8%B5%D8%B5.jpg"
  ],
  "فندق السفير": [
    "http://daleelcom.net/imgs/guides/TmBARIZYjpg1.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/5/5c/M%C3%B6venpick_Hotels_-_Sana%27a_-_HDR_%2815118499305%29.jpg?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original"
  ],
  "مطعم الدار اليمنية": [
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/image-25949e9e7bfbc382c0b319c8ead521ee6d7b0793b4cdc28fab94cd5b9dd03e82.webp",
    "https://pub-b123c2c5a35541649f58c1579579e956.r2.dev/media/irhal-city-cover-sanaa-20261121-banner.webp"
  ],
  "فندق السعيد": [
    "https://althawry.net/wp-content/uploads/2026/11/29a88109-8dd0-45ff-b23e-ae9fcbbb58d6-696x1501.jpg",
    "https://www.almashhad.news/UploadFiles/2026/Nov/21/c62cad28-254f-49e7-80fd-8c7f3459b3f7.jpg"
  ],
  "فندق النجوم": [
    "https://narcissussanaa.net/assets/img/lobby_lounge-m.webp",
    "https://blog.otlaat.com/wp-content/uploads/2025/11/linus-mimietz-p3UWyaujtQo-unsplash-scaled.jpg"
  ],
  "منتزه دار الحجر السياحي": [
    "https://www.yamanyoon.com/wp-content/uploads/2025/12/%D8%B5%D9%88%D8%B1-%D9%82%D8%B5%D8%B1-%D8%AF%D8%A7%D8%B1-%D8%AD%D8%AC%D8%B1-%D8%B4%D9%85%D8%A7%D9%84-%D8%B5%D9%86%D8%B9%D8%A7%D8%A14.jpeg",
    "https://reefyemen.net/wp-content/uploads/2025/07/Dar-Al-Hajar-Sanaa-Yemen.jpg"
  ]
};

  const NORM_BY_NAME_GOV = Object.create(null);
  Object.keys(RAW_BY_NAME_GOV).forEach((k) => {
    const parts = k.split("||");
    NORM_BY_NAME_GOV[norm(parts[0]) + "||" + norm(parts[1])] = RAW_BY_NAME_GOV[k];
  });

  const NORM_BY_NAME = Object.create(null);
  Object.keys(RAW_BY_NAME).forEach((k) => {
    NORM_BY_NAME[norm(k)] = RAW_BY_NAME[k];
  });

  D.destinations.forEach((d) => {
    if (!d) return;
    const rawName = String(d.ar || d.name || "").trim().replace(/\s+/g, " ");
    const rawGov = govSlugToAr[d.gov] || String(d.gov || "").trim();
    const nName = norm(rawName);
    const nGov = norm(rawGov);

    const urls =
      RAW_BY_NAME_GOV[rawName + "||" + rawGov] ||
      NORM_BY_NAME_GOV[nName + "||" + nGov] ||
      RAW_BY_NAME[rawName] ||
      NORM_BY_NAME[nName];

    if (Array.isArray(urls) && urls.length > 0) {
      const clean = [...new Set(urls.filter(Boolean))];
      if (clean.length > 0) {
        d.gallery = clean;
        d.image = clean[0];
      }
    }
  });
})();