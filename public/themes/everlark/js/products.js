/* Everlark Health Company Store — demo catalog (all store data fictional) */
(function () {
  const COLORS = {
    teal:   { name: 'Everlark Teal', hex: '#1B5E63' },
    navy:   { name: 'Navy',          hex: '#1F2F4A' },
    black:  { name: 'Black',         hex: '#23262B' },
    ceil:   { name: 'Ceil Blue',     hex: '#8FB4D4' },
    wine:   { name: 'Wine',          hex: '#7A2E45' },
    pewter: { name: 'Pewter',        hex: '#8C9096' },
    coral:  { name: 'Coral',         hex: '#D9785F' },
    white:  { name: 'White',         hex: '#F4F2EE' },
    sand:   { name: 'Sand',          hex: '#D9CBB4' },
    khaki:  { name: 'Khaki',         hex: '#B7A98A' },
    orig:   { name: 'Everlark Teal', hex: '#1B5E63' }
  };
  const APPAREL_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
  const PANT_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', '2XL'];
  const SHOE_SIZES = ['5', '6', '7', '8', '9', '10', '11', '12'];
  const SOCK_SIZES = ['S', 'M', 'L', 'XL'];
  const UNI = ['One size'];
  const ALL_ROLES = ['students', 'doctors', 'nurses', 'allied'];

  const P = (o) => Object.assign({ sizes: APPAREL_SIZES, type: 'tee', views: ['front', 'back'], badges: [], soldOut: [], rating: 4.6, reviews: 24, added: 0, brand: '' }, o);

  const products = [
    // ---------- Scrubs ----------
    P({ id: 'scrubtop', title: 'Everlark V-Neck Scrub Top', price: 28, type: 'scrubtop', category: 'Scrub Tops', nav: 'scrubs', dept: ALL_ROLES, brand: 'Cherokee',
      colors: ['teal', 'navy', 'ceil', 'wine', 'black', 'coral', 'pewter'], badges: ['Bestseller'], added: 20, rating: 4.9, reviews: 418,
      desc: 'Four-way stretch fabric with a modern V-neck, two roomy front pockets and side vents. Holds left-chest embroidery of your name and credentials cleanly.',
      collections: ['scrubs', 'scrub-tops', 'bestsellers', 'students', 'doctors', 'nurses', 'allied', 'on-shift'] }),
    P({ id: 'scrubpant', views: ['front'], sizes: PANT_SIZES, title: 'Straight-Leg Drawstring Scrub Pant', price: 26, type: 'scrubpant', category: 'Scrub Pants', nav: 'scrubs', dept: ALL_ROLES, brand: 'WonderWink',
      colors: ['teal', 'navy', 'ceil', 'wine', 'black', 'coral', 'pewter'], added: 14, rating: 4.7, reviews: 203,
      desc: 'Classic straight leg with a soft drawstring waist, two front pockets and a cargo pocket. Matches every Everlark scrub top color.',
      collections: ['scrubs', 'scrub-pants', 'students', 'doctors', 'nurses', 'allied', 'on-shift'] }),
    P({ id: 'scrubset', views: ['front'], title: 'Everlark Scrub Set (Top + Pant)', price: 49, type: 'scrubset', category: 'Scrub Sets', nav: 'scrubs', dept: ALL_ROLES, brand: 'Cherokee',
      colors: ['teal', 'navy', 'ceil', 'wine', 'black'], badges: ['Bestseller', 'Save $5'], added: 18, rating: 4.9, reviews: 266,
      desc: 'A matched V-neck top and straight-leg pant in the same colorway, bundled at a set price. The easiest way to build a full uniform.',
      collections: ['scrubs', 'scrub-sets', 'bestsellers', 'students', 'doctors', 'nurses', 'allied', 'on-shift'] }),
    P({ id: 'jogger', views: ['front'], sizes: PANT_SIZES, title: 'Jogger Scrub Pant', price: 32, type: 'jogger', category: 'Jogger Scrubs', nav: 'scrubs', dept: ['students', 'nurses', 'allied'], brand: 'Healing Hands',
      colors: ['teal', 'navy', 'black', 'wine', 'pewter'], badges: ['New'], added: 12, rating: 4.8, reviews: 154,
      desc: 'Tapered jogger leg with ribbed cuffs, drawstring waist and zip cargo pocket. A favorite with students and night-shift nurses.',
      collections: ['scrubs', 'joggers', 'new', 'students', 'nurses', 'allied', 'on-shift'] }),
    P({ id: 'labcoat', views: ['front'], title: 'Physician Long Lab Coat', price: 58, type: 'labcoat', category: 'Lab Coats', nav: 'scrubs', dept: ['doctors'], brand: 'Barco',
      colors: ['white'], badges: ['Doctors'], added: 9, rating: 4.8, reviews: 97,
      desc: 'Knee-length tailored lab coat in crisp poly-cotton twill with notched lapels, chest pocket and two lower pockets. Left-chest embroidery for name and credentials.',
      collections: ['scrubs', 'lab-coats', 'doctors', 'physicians'] }),
    P({ id: 'studentcoat', views: ['front'], title: 'Student Short Lab Coat', price: 36, type: 'studentcoat', category: 'Lab Coats', nav: 'scrubs', dept: ['students'], brand: 'Landau',
      colors: ['white'], badges: ['Students'], added: 8, rating: 4.7, reviews: 61,
      desc: 'Hip-length consultation coat for nursing, medical and PA students. Three pockets for pens, penlight and pocket guides, with program-name embroidery.',
      collections: ['scrubs', 'lab-coats', 'students', 'student-bundles'] }),
    P({ id: 'underscrub', views: ['front'], title: 'Long-Sleeve Underscrub', price: 22, type: 'underscrub', category: 'Underscrubs', nav: 'scrubs', dept: ALL_ROLES, brand: 'WonderWink',
      colors: ['teal', 'black', 'white', 'navy'], added: 6, rating: 4.6, reviews: 48,
      desc: 'Soft fitted long-sleeve layer worn under scrub tops for cold units and early shifts.',
      collections: ['scrubs', 'underscrubs', 'students', 'doctors', 'nurses', 'allied'] }),
    P({ id: 'scrubjacket', views: ['front'], title: 'Zip-Front Scrub Jacket', price: 42, type: 'scrubjacket', category: 'Scrub Jackets', nav: 'scrubs', dept: ALL_ROLES, brand: 'Landau',
      colors: ['teal', 'navy', 'black'], added: 7, rating: 4.7, reviews: 52,
      desc: 'Lightweight zip jacket with a stand collar and two lower pockets, made for cool corridors and overnight shifts.',
      collections: ['scrubs', 'scrub-jackets', 'outerwear', 'students', 'doctors', 'nurses', 'allied'] }),
    P({ id: 'socks', views: ['front'], sizes: SOCK_SIZES, title: 'Graduated Compression Socks', price: 16, type: 'socks', category: 'Compression Socks', nav: 'scrubs', dept: ALL_ROLES, brand: 'Dickies Medical',
      colors: ['teal', 'black', 'coral', 'navy'], added: 5, rating: 4.5, reviews: 39,
      desc: 'Knee-high 15–20 mmHg compression socks with a cushioned foot for 12-hour shifts.',
      collections: ['scrubs', 'socks', 'students', 'doctors', 'nurses', 'allied'] }),
    P({ id: 'clogs', views: ['front'], sizes: SHOE_SIZES, title: 'Comfort Medical Clogs', price: 54, type: 'clogs', category: 'Clogs & Footwear', nav: 'scrubs', dept: ALL_ROLES, brand: 'Carhartt',
      colors: ['teal', 'black', 'white'], badges: ['New'], added: 4, rating: 4.6, reviews: 33,
      desc: 'Slip-resistant, easy-clean clogs with a cushioned footbed and ventilation ports.',
      collections: ['scrubs', 'footwear', 'new', 'students', 'doctors', 'nurses', 'allied', 'on-shift'] }),

    // ---------- Apparel / outerwear ----------
    P({ id: 'fleece', views: ['front'], title: 'Sherpa Full-Zip Fleece Jacket', price: 64, type: 'fleece', category: 'Outerwear', nav: 'apparel', dept: ALL_ROLES, brand: 'Carhartt',
      colors: ['teal', 'navy', 'black', 'sand'], badges: ['Bestseller'], added: 11, rating: 4.9, reviews: 188,
      desc: 'Plush sherpa fleece with a stand collar and full zip. The off-shift layer staff wear over scrubs on the walk to the car.',
      collections: ['outerwear', 'apparel', 'bestsellers', 'off-shift'] }),
    P({ id: 'qzip', title: 'Everlark Quarter-Zip Pullover', price: 52, type: 'qzip', category: 'Outerwear', nav: 'apparel', dept: ALL_ROLES,
      colors: ['teal', 'navy', 'black', 'pewter'], added: 10, rating: 4.8, reviews: 121,
      desc: 'Mid-weight brushed fleece with a stand collar and zip. Holds embroidery on the left chest and back yoke.',
      collections: ['outerwear', 'apparel', 'off-shift', 'kits'] }),
    P({ id: 'polo', title: 'Performance Polo', price: 38, type: 'polo', category: 'Polos', nav: 'apparel', dept: ['doctors', 'allied'],
      colors: ['teal', 'navy', 'white', 'black'], added: 6, rating: 4.7, reviews: 74,
      desc: 'Moisture-wicking piqué with a self-fabric collar. A polished option for clinic days, leadership and administrative teams.',
      collections: ['apparel', 'polos', 'doctors'] }),
    P({ id: 'hoodie', title: 'Midweight Fleece Hoodie', price: 56, type: 'hoodie', category: 'Sweatshirts & Hoodies', nav: 'apparel', dept: ['students', 'nurses'],
      colors: ['teal', 'navy', 'black', 'coral'], badges: ['New'], added: 9, rating: 4.8, reviews: 66,
      desc: 'Double-lined hood and kangaroo pocket. Popular for student programs, residency cohorts and wellness events.',
      collections: ['apparel', 'sweats', 'new', 'students', 'off-shift'] }),
    P({ id: 'softshell', title: 'Everlark Softshell Jacket', price: 88, type: 'softshell', category: 'Outerwear', nav: 'apparel', dept: ['doctors', 'allied'],
      colors: ['teal', 'navy', 'black'], added: 3, rating: 4.7, reviews: 28,
      desc: 'Wind- and water-resistant bonded softshell with zip pockets for transport teams and outdoor hospital events.',
      collections: ['outerwear', 'apparel'] }),

    // ---------- Headwear ----------
    P({ id: 'beanie', views: ['front'], sizes: UNI, title: 'Ribbed Knit Beanie', price: 18, type: 'beanie', category: 'Headwear', nav: 'apparel', dept: ALL_ROLES,
      colors: ['teal', 'navy', 'coral', 'sand'], added: 4, rating: 4.6, reviews: 31,
      desc: 'Cuffed rib knit with a woven Everlark patch on the front.',
      collections: ['headwear', 'off-shift'] }),
    P({ id: 'cap', views: ['front'], sizes: UNI, title: 'Structured Cap', price: 22, type: 'cap', category: 'Headwear', nav: 'apparel', dept: ALL_ROLES,
      colors: ['teal', 'navy', 'sand', 'black'], added: 2, rating: 4.5, reviews: 22,
      desc: 'Six-panel structured crown with an adjustable strap. Front-panel embroidery.',
      collections: ['headwear'] }),

    // ---------- Drinkware ----------
    P({ id: 'tumbler', views: ['front'], sizes: UNI, title: 'Insulated Shift Tumbler, 20 oz', price: 28, type: 'tumbler', category: 'Drinkware', nav: 'accessories', dept: ALL_ROLES,
      colors: ['teal', 'navy', 'white', 'coral'], badges: ['Bestseller'], added: 13, rating: 4.9, reviews: 240,
      desc: 'Double-wall stainless steel with a slide lid. Laser engraving or full-color wrap.',
      collections: ['drinkware', 'bestsellers', 'kits', 'on-shift'] }),
    P({ id: 'bottle', views: ['front'], sizes: UNI, title: 'Stainless Water Bottle, 24 oz', price: 26, type: 'bottle', category: 'Drinkware', nav: 'accessories', dept: ALL_ROLES,
      colors: ['teal', 'black', 'coral', 'white'], added: 3, rating: 4.6, reviews: 35,
      desc: 'Vacuum-insulated bottle with loop cap. Laser engraving.',
      collections: ['drinkware'] }),
    P({ id: 'mug', views: ['front'], sizes: UNI, title: 'Ceramic Break-Room Mug, 15 oz', price: 16, type: 'mug', category: 'Drinkware', nav: 'accessories', dept: ALL_ROLES,
      colors: ['white', 'teal', 'navy'], added: 1, rating: 4.5, reviews: 18,
      desc: 'Classic ceramic mug with a generous imprint area on both sides.',
      collections: ['drinkware'] }),

    // ---------- Bags ----------
    P({ id: 'tote', views: ['front'], sizes: UNI, title: 'Heavy Canvas Tote', price: 20, type: 'tote', category: 'Bags', nav: 'accessories', dept: ALL_ROLES,
      colors: ['sand', 'teal', 'navy'], added: 2, rating: 4.6, reviews: 27,
      desc: '16 oz cotton canvas with reinforced handles. Large front imprint for program or department names.',
      collections: ['bags', 'students', 'kits'] }),
    P({ id: 'backpack', views: ['front'], sizes: UNI, title: 'Clinical Backpack', price: 68, type: 'backpack', category: 'Bags', nav: 'accessories', dept: ['students', 'doctors'],
      colors: ['black', 'teal', 'navy'], added: 2, rating: 4.7, reviews: 30,
      desc: 'Padded 15" laptop sleeve and wipe-clean lining for students, residents and physicians on rotation.',
      collections: ['bags', 'students'] }),

    // ---------- Accessories ----------
    P({ id: 'badgereel', views: ['front'], sizes: UNI, title: 'Retractable Badge Reel + Holder', price: 9, type: 'badgereel', category: 'Badge Reels & Accessories', nav: 'accessories', dept: ALL_ROLES,
      colors: ['orig'], badges: ['Bestseller'], added: 15, rating: 4.8, reviews: 312,
      desc: 'Everlark teal retractable reel with a 30" cord and clear horizontal badge holder. Dome-printed logo on the reel face.',
      collections: ['accessories', 'bestsellers', 'students', 'doctors', 'nurses', 'allied', 'kits', 'on-shift'] })
  ];

  const byId = Object.fromEntries(products.map(p => [p.id, p]));

  const collections = {
    all:        { title: 'All products', desc: 'Every Everlark-branded item for staff, physicians and students.' },
    scrubs:     { title: 'Scrubs', desc: 'Scrub tops, pants, sets, joggers and lab coats — shop by role or by item.' },
    students:   { title: 'Students', desc: 'Student-friendly pricing, program-color scrubs and starter bundles for nursing, medical and PA / allied health students.', role: true },
    doctors:    { title: 'Doctors & Physicians', desc: 'Tailored scrubs, long lab coats and polished layers for physicians, residents and attendings.', role: true },
    nurses:     { title: 'Nurses', desc: 'Stretch scrubs, joggers, compression socks and clogs built for 12-hour shifts.', role: true },
    allied:     { title: 'Allied Health & Techs', desc: 'Durable scrubs and layers for imaging, lab, respiratory and surgical techs.', role: true },
    'scrub-tops':   { title: 'Scrub Tops', desc: 'V-neck scrub tops in seven Everlark colorways.', parent: 'scrubs' },
    'scrub-pants':  { title: 'Scrub Pants', desc: 'Straight-leg drawstring scrub pants.', parent: 'scrubs' },
    'scrub-sets':   { title: 'Scrub Sets', desc: 'Matched top and pant bundles.', parent: 'scrubs' },
    joggers:        { title: 'Jogger Scrubs', desc: 'Tapered jogger scrub pants with ribbed cuffs.', parent: 'scrubs' },
    'lab-coats':    { title: 'Lab Coats', desc: 'Student short coats and physician long coats.', parent: 'scrubs' },
    underscrubs:    { title: 'Underscrubs', desc: 'Long-sleeve layers worn under scrub tops.', parent: 'scrubs' },
    'scrub-jackets':{ title: 'Scrub Jackets', desc: 'Lightweight zip-front scrub jackets.', parent: 'scrubs' },
    socks:          { title: 'Compression Socks', desc: 'Graduated compression socks for long shifts.', parent: 'scrubs' },
    footwear:       { title: 'Clogs & Footwear', desc: 'Slip-resistant medical clogs.', parent: 'scrubs' },
    apparel:    { title: 'Apparel', desc: 'Polos, hoodies, quarter-zips and fleece with the Everlark mark.' },
    polos:      { title: 'Polos', desc: 'Polished performance polos.' },
    sweats:     { title: 'Sweatshirts & Hoodies', desc: 'Warm fleece layers.' },
    outerwear:  { title: 'Outerwear', desc: 'Sherpa fleece, quarter-zips, softshells and scrub jackets.' },
    headwear:   { title: 'Headwear', desc: 'Caps and beanies.' },
    drinkware:  { title: 'Drinkware', desc: 'Tumblers, mugs and bottles for the nurses’ station.' },
    bags:       { title: 'Bags', desc: 'Totes and clinical backpacks.' },
    accessories:{ title: 'Badge Reels & Accessories', desc: 'Badge reels, holders and small branded accessories.' },
    kits:       { title: 'Onboarding Kits', desc: 'Ready-made kits for new hires and new student cohorts.' },
    bestsellers:{ title: 'Bestsellers', desc: 'The items Everlark teams reorder most.' },
    new:        { title: 'New arrivals', desc: 'Fresh additions to the Everlark program this season.' },
    'on-shift': { title: 'On Shift', desc: 'Scrubs and shift essentials.' },
    'off-shift':{ title: 'Off Shift', desc: 'Fleece and layers for after the shift.' }
  };

  const roles = [
    { key: 'students', label: 'Students', sub: 'Nursing · Medical · PA & allied health', img: 'images/lifestyle/students.webp' },
    { key: 'doctors', label: 'Doctors & Physicians', sub: 'Attendings · Residents · Fellows', img: 'images/lifestyle/doctors.webp' },
    { key: 'nurses', label: 'Nurses', sub: 'RN · LPN · CNA', img: 'images/lifestyle/nurses.webp' },
    { key: 'allied', label: 'Allied Health & Techs', sub: 'Imaging · Lab · Respiratory · Surgical', img: 'images/lifestyle/allied.webp' }
  ];

  window.NL_DATA = { COLORS, products, byId, collections, roles, APPAREL_SIZES };
})();
