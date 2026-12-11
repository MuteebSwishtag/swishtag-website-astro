/* Northline Logistics BrandShop — demo catalog (all data fictional) */
(function () {
  const COLORS = {
    navy:   { name: 'Navy',          hex: '#1E3354' },
    slate:  { name: 'Slate',         hex: '#6B7684' },
    steel:  { name: 'Steel Blue',    hex: '#4F6D8C' },
    sand:   { name: 'Sand',          hex: '#D9CBB4' },
    black:  { name: 'Black',         hex: '#23262B' },
    white:  { name: 'White',         hex: '#F5F5F2' },
    forest: { name: 'Forest',        hex: '#2F4A3C' },
    rust:   { name: 'Rust',          hex: '#A8502F' },
    maroon: { name: 'Maroon',        hex: '#5E2533' },
    hivis:  { name: 'Hi-Vis Yellow', hex: '#D6E04A' },
    teal:   { name: 'Teal',          hex: '#1F6F6A' },
    wine:   { name: 'Wine',          hex: '#7A2E3F' },
    khaki:  { name: 'Khaki',         hex: '#B7A98A' }
  };
  const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'];
  const UNI = ['One size'];

  const P = (o) => Object.assign({ sizes: APPAREL_SIZES, type: 'tee', views: ['front', 'back'], badges: [], soldOut: [], rating: 4.6, reviews: 24, added: 0 }, o);

  const products = [
    P({ id: 'qzip', title: 'Northline Quarter-Zip Pullover', price: 54, type: 'qzip', category: 'Outerwear', nav: 'apparel', dept: ['office', 'drivers'], colors: ['navy', 'slate', 'black', 'forest'], badges: ['Bestseller'], added: 12,
      soldOut: [{ color: 'forest', size: 'XS' }], rating: 4.8, reviews: 132,
      desc: 'Mid-weight brushed fleece with a stand collar and antique-brass zip. Holds embroidery cleanly on the left chest and back yoke.',
      collections: ['bestsellers', 'new', 'office', 'outerwear'] }),
    P({ id: 'tee', title: 'Heavyweight Crew Tee', price: 24, type: 'tee', category: 'T-Shirts', nav: 'apparel', dept: ['onsite', 'office'], colors: ['navy', 'white', 'black', 'sand', 'rust'], added: 9,
      desc: '6.5 oz ring-spun cotton with a taped neck. A dependable base for screen print or heat transfer.',
      collections: ['bestsellers', 'tees', 'onsite'] }),
    P({ id: 'polo', title: 'Performance Polo', price: 38, type: 'polo', category: 'Polos', nav: 'apparel', dept: ['office', 'drivers'], colors: ['navy', 'steel', 'white', 'black'], soldOut: [{ color: 'white', size: '3XL' }], added: 8, rating: 4.7, reviews: 88,
      desc: 'Moisture-wicking piqué with a self-fabric collar and three-button placket. Embroidery only.',
      collections: ['bestsellers', 'polos', 'office', 'drivers'] }),
    P({ id: 'hoodie', title: 'Midweight Fleece Hoodie', price: 62, type: 'hoodie', category: 'Sweatshirts & Hoodies', nav: 'apparel', dept: ['onsite', 'office'], colors: ['black', 'navy', 'slate', 'rust'], badges: ['New'], added: 11, rating: 4.9, reviews: 41,
      desc: 'Double-lined hood, kangaroo pocket and ribbed cuffs. Large back print area for department graphics.',
      collections: ['new', 'sweats', 'onsite'] }),
    P({ id: 'softshell', title: 'Northline Softshell Jacket', price: 92, type: 'jacket', category: 'Outerwear', nav: 'apparel', dept: ['onsite', 'drivers'], colors: ['navy', 'black', 'slate'], added: 7, rating: 4.8, reviews: 57,
      desc: 'Wind- and water-resistant bonded softshell with zip pockets. Embroidered or woven patch.',
      collections: ['outerwear', 'onsite', 'drivers'] }),
    P({ id: 'vest', views: ['front'], title: 'Hi-Vis Safety Vest, Class 2', price: 28, type: 'vest', category: 'Safety', nav: 'apparel', dept: ['onsite', 'warehouse'], colors: ['hivis'], added: 6,
      desc: 'ANSI/ISEA 107 Class 2 vest with reflective tape and breakaway sides. Back imprint area for company ID.',
      collections: ['safety', 'onsite', 'warehouse'] }),
    P({ id: 'beanie', views: ['front'], title: 'Ribbed Knit Beanie', price: 18, type: 'beanie', category: 'Headwear', nav: 'apparel', dept: ['onsite'], colors: ['navy', 'black', 'rust', 'sand'], badges: ['New'], added: 10,
      desc: 'Cuffed rib knit with a woven Northline patch on the front.',
      collections: ['new', 'headwear', 'onsite'] }),
    P({ id: 'cap', views: ['front'], title: 'Structured Trucker Cap', price: 22, type: 'cap', category: 'Headwear', nav: 'apparel', dept: ['drivers', 'onsite'], colors: ['navy', 'black', 'khaki', 'forest'], added: 5,
      desc: 'Six-panel structured crown, mesh back and snapback closure. Front-panel embroidery.',
      collections: ['headwear', 'drivers'] }),
    P({ id: 'oxford', title: 'Stretch Oxford Shirt', price: 48, type: 'oxford', category: 'Shirts', nav: 'apparel', dept: ['office'], colors: ['white', 'steel', 'navy'], badges: ['New'], added: 4, rating: 4.5, reviews: 19,
      desc: 'Tailored stretch oxford for front-office and customer-facing teams. Left-chest embroidery.',
      collections: ['new', 'office'] }),
    P({ id: 'tumbler', views: ['front'], title: 'Insulated Travel Tumbler, 20 oz', price: 28, type: 'tumbler', category: 'Drinkware', nav: 'merch', dept: ['office', 'drivers'], colors: ['navy', 'black', 'white', 'teal'], sizes: UNI, added: 12, rating: 4.9, reviews: 210,
      desc: 'Double-wall stainless steel, slide lid. Laser engraving or full-colour wrap.',
      collections: ['bestsellers', 'drinkware'] }),
    P({ id: 'mug', views: ['front'], title: 'Ceramic Crew Mug, 15 oz', price: 16, type: 'mug', category: 'Drinkware', nav: 'merch', dept: ['office'], colors: ['white', 'navy', 'black'], sizes: UNI, added: 3,
      desc: 'Classic ceramic mug with a generous imprint area on both sides.',
      collections: ['drinkware', 'office'] }),
    P({ id: 'bottle', views: ['front'], title: 'Stainless Water Bottle, 24 oz', price: 26, type: 'bottle', category: 'Drinkware', nav: 'merch', dept: ['onsite', 'office'], colors: ['steel', 'black', 'forest', 'rust'], sizes: UNI, badges: ['New'], added: 2,
      desc: 'Vacuum-insulated bottle with loop cap. Laser engraving.',
      collections: ['new', 'drinkware'] }),
    P({ id: 'tote', views: ['front'], title: 'Heavy Canvas Tote', price: 20, type: 'tote', category: 'Bags', nav: 'merch', dept: ['office'], colors: ['sand', 'navy', 'black'], sizes: UNI, added: 1,
      desc: '16 oz cotton canvas with reinforced handles. Large front imprint.',
      collections: ['bags'] }),
    P({ id: 'backpack', views: ['front'], title: 'Commuter Backpack', price: 74, type: 'backpack', category: 'Bags', nav: 'merch', dept: ['office', 'drivers'], colors: ['black', 'navy', 'slate'], sizes: UNI, added: 0, rating: 4.7, reviews: 36,
      desc: 'Padded 15" laptop sleeve, water-resistant shell and trolley strap.',
      collections: ['bags', 'office'] })
  ];

  const byId = Object.fromEntries(products.map(p => [p.id, p]));

  const collections = {
    all:        { title: 'All products', desc: 'Every Northline-branded item available to employees and departments.' },
    bestsellers:{ title: 'Bestsellers', desc: 'The items Northline crews reorder most.' },
    new:        { title: 'New arrivals', desc: 'Fresh additions to the Northline program for this season.' },
    apparel:    { title: 'Apparel', desc: 'Shirts, fleece, outerwear and headwear with the Northline mark.' },
    merch:      { title: 'Merchandise', desc: 'Drinkware, bags and desk items for the office, the road and the yard.' },
    outerwear:  { title: 'Outerwear', desc: 'Jackets and pullovers for early mornings on the dock.' },
    tees:       { title: 'T-Shirts', desc: 'Everyday tees for crews and events.' },
    polos:      { title: 'Polos', desc: 'Polished polos for drivers, dispatch and the front office.' },
    sweats:     { title: 'Sweatshirts & Hoodies', desc: 'Warm fleece layers with room for department graphics.' },
    headwear:   { title: 'Headwear', desc: 'Caps and beanies.' },
    safety:     { title: 'Safety gear', desc: 'High-visibility gear for the yard and loading dock.' },
    drinkware:  { title: 'Drinkware', desc: 'Tumblers, mugs and bottles.' },
    bags:       { title: 'Bags', desc: 'Totes and backpacks.' },
    onsite:     { title: 'On-site & yard', desc: 'Durable layers and safety gear for warehouse, yard and dock teams.' },
    office:     { title: 'In-office', desc: 'Polished apparel and desk items for office and dispatch teams.' },
    drivers:    { title: 'Drivers', desc: 'Comfortable, professional gear for drivers on the road.' },
    warehouse:  { title: 'Warehouse', desc: 'Practical gear for warehouse teams.' }
  };

  window.NL_DATA = { COLORS, products, byId, collections, APPAREL_SIZES };
})();
