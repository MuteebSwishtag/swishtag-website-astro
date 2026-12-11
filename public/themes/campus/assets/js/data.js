/* Campus Store demo catalog (prices in USD cents). Content from the Campus Store source design. */
window.CAMPUS = {
  sizes: ['S','M','L','XL'],
  swatches: {Navy:'#1d2d47',Teal:'#1f6b70',Black:'#141414',Red:'#c3302d',Blue:'#2a5bd7',White:'#f3f2ee',Lavender:'#cbbde6',
             'Light Blue':'#b8cadf'},
  products: [
    {id:'campus-hoodie',name:'Campus Pullover Hoodie',price:4800,stock:30,sku:'DEMO-HOODIE',caption:'The everyday layer',badge:'Best seller',
     collection:'fleece',sizes:['S','M','L','XL','2XL'],colors:{Navy:'p-hoodie-navy',Teal:'p-hoodie-teal',Black:'p-hoodie-black'},
     desc:'A navy pullover layer with a front pocket for early starts and evenings outside.'},
    {id:'campus-tee',name:'Campus Cotton Tee',price:2200,stock:30,sku:'DEMO-TEE',caption:'The campus classic',badge:'Best seller',
     collection:'t-shirts',sizes:['S','M','L','XL','2XL'],colors:{Navy:'p-tee-navy'},
     desc:'A navy cotton crew-neck T-shirt with short sleeves and a Campus wordmark. Choose your size, then select artwork, placement, and decoration for your order.'},
    {id:'campus-cap',name:'Campus Baseball Cap',price:1800,stock:30,sku:'DEMO-CAP',caption:'The finishing touch',
     collection:'hats',colors:{Black:'p-cap-black',Navy:'p-cap-navy',Red:'p-cap-red',Blue:'p-cap-blue'},
     desc:'A six-panel cap for game days and walks across the quad.'},
    {id:'polo',name:'Performance Polo',price:4598,stock:30,sku:'DEMO-POLO',caption:'The smart essential',badge:'New',
     collection:'polos',sizes:['XS','S','M','L','XL','2XL','3XL','4XL'],sizeFees:{'2XL':200,'3XL':300,'4XL':400},
     colors:{White:'p-polo-white',Black:'p-polo-black'},desc:'A performance polo for presentation day, club events and campus tours.'},
    {id:'campus-oxford',name:'Campus Oxford Shirt',price:4200,stock:30,sku:'DEMO-OXFORD',caption:'For presentation day',
     collection:'dress-shirts',sizes:['S','M','L','XL'],colors:{Lavender:'p-oxford-lavender',Navy:'p-oxford-navy'},
     desc:'A button-down shirt for presentations, interviews, and campus events.'},
    {id:'bomber',name:'Bomber Jacket',price:4598,stock:25,sku:'DEMO-BOMBER',caption:'After-class layer',
     collection:'outerwear',sizes:['S','M','L','XL'],colors:{Black:'p-bomber-black'},hover:'p-fullzip-black',
     desc:'A black bomber jacket for after class and evenings across campus.'},
    {id:'full-zip',name:'Full-Zip Jacket',price:4200,stock:25,sku:'DEMO-JACKET',caption:'Light outer layer',
     collection:'outerwear',sizes:['S','M','L','XL'],colors:{Black:'p-fullzip-black'},hover:'p-bomber-black',
     desc:'A lightweight full-zip jacket with a stand collar.'},
    {id:'classic-polo',name:'Classic Two-Button Polo',price:4598,stock:25,sku:'DEMO-CLASSIC',caption:'Club-ready',
     collection:'polos',sizes:['S','M','L','XL'],colors:{Black:'p-classic-polo-black',White:'p-classic-polo-white'},
     desc:'A classic two-button polo for club tables, tours and department events.'},
    {id:'zip-pack',name:'Multi-Pocket Backpack',price:7350,stock:70,sku:'DEMO-ZIP',caption:'Lecture-hall ready',
     collection:'backpacks',colors:{Black:'p-pack-zip'},desc:'A multi-pocket backpack for laptops, notebooks and everything in between.'},
    {id:'tumbler',name:'Stainless Steel Double Wall Tumbler',price:2800,stock:24,sku:'DEMO-TUMBLER',caption:'Library-session ready',
     collection:'drinkware',colors:{Black:'p-tumbler-black','Light Blue':'p-tumbler-blue'},
     desc:'A double-wall stainless steel tumbler with a carry handle, lid, and straw.'},
    {id:'notebook',name:'Elastic-Band Notebook',price:462,stock:48,sku:'DEMO-NOTEBOOK',caption:'For class notes',
     collection:'notebooks',colors:{Black:'p-notebook-black'},desc:'Black notebook with an elastic closure and ribbon bookmarks.'}
  ],
  collections: [
    {id:'t-shirts',name:'T-Shirts',image:'p-tee-navy',photo:'col-tees',blurb:'The campus classic'},
    {id:'fleece',name:'Fleece & Sweatshirts',image:'p-hoodie-navy',photo:'col-fleece',blurb:'Warm layers for early starts'},
    {id:'hats',name:'Hats',image:'p-cap-black',photo:'col-hats',blurb:'The finishing touch'},
    {id:'polos',name:'Polos',image:'p-polo-white',photo:'col-polos',blurb:'Smart for presentation day'},
    {id:'outerwear',name:'Outerwear & Jackets',image:'p-bomber-black',photo:'col-outerwear',blurb:'After-class layers'},
    {id:'dress-shirts',name:'Dress Shirts',image:'p-oxford-lavender',photo:'col-dress',blurb:'Interviews and events'},
    {id:'backpacks',name:'Backpacks',image:'p-pack-zip',gear:true},
    {id:'drinkware',name:'Drinkware',image:'p-tumbler-black',gear:true},
    {id:'notebooks',name:'Notebooks',image:'p-notebook-black',gear:true},
    {id:'game-day',name:'Game Day',image:'p-cap-red',gear:true,items:['campus-tee','campus-cap','campus-hoodie','tumbler']}
  ],
  tabs: [
    {id:'everyday',name:'Everyday',items:['campus-hoodie','campus-cap','polo','campus-tee','classic-polo','tumbler']},
    {id:'layers',name:'Layers & shirts',items:['bomber','campus-oxford','classic-polo','full-zip','campus-hoodie','polo']},
    {id:'gear',name:'Gear',items:['zip-pack','tumbler','notebook','campus-cap','campus-tee']}
  ],
  featured: {id:'all-apparel',name:'All apparel',photo:'col-featured',blurb:'Every campus staple in one place'},
  gameDay: [['gd-foam','Foam fingers'],['gd-cap','Caps'],['gd-football','Kickoff'],['gd-tees','Tees'],['gd-fans','The student section'],['gd-scarf','Scarves'],['gd-megaphone','Pep rally'],['gd-helmet','Under the lights'],['gd-game','Game day']],
  help: {
    order:['How to order','Browse a collection, choose your product options, and add the item to your cart. The cart shows quantities and a subtotal before checkout.'],
    faq:['Frequently asked questions','Availability is shown on each product. For apparel, check the size guide before choosing a size. The demo uses sample merchandise data where supplier details are unavailable.'],
    logos:['Logo choices','Contact the store team to confirm whether a product can be customized. Campus artwork is available on eligible styles.'],
    contact:['University & club orders','Ordering for a club, team or university department? Contact the store team for group sizing, artwork approval and delivery timing.']
  },
  sizeChart: {S:['36–38',27],M:['39–41',28],L:['42–44',29],XL:['45–47',30],'2XL':['48–50',31]}
};

/* ---------- Collection + product page data (added for collection.html / product.html) ----------
   Demo values: ratings, review counts, specs and lead times are SAMPLE data for the prototype. */
(function(C){
  const T = {
    shirt:{methods:[['embroidery','Embroidery',0],['screen','Screen print',150],['heat','Heat transfer',200]],
           locations:[['left-chest','Left chest',0,[63,36]],['right-chest','Right chest',0,[37,36]],['left-sleeve','Left sleeve',150,[86,40]],['full-back','Full back',300,[50,50]]]},
    cap:{methods:[['embroidery','Embroidery',0],['heat','Heat transfer',200]],
         locations:[['front','Front center',0,[50,40]],['side','Left side',150,[22,50]],['back','Back arch',150,[50,70]]]},
    bag:{methods:[['embroidery','Embroidery',0],['heat','Heat transfer',200]],
         locations:[['front-pocket','Front pocket',0,[50,62]],['top-panel','Top panel',150,[50,25]]]},
    cup:{methods:[['laser','Laser engraving',0],['print','Full-color print',150]],
         locations:[['front','Front',0,[42,52]],['wrap','Wrap-around',200,[42,52]]]},
    book:{methods:[['deboss','Debossed',0],['foil','Foil stamp',100]],
          locations:[['cover','Front cover',0,[50,40]],['corner','Lower corner',0,[70,78]]]}
  };
  C.decor = T;
  C.tiers = [[1,0],[12,.08],[48,.15],[144,.22]]; // [min qty, discount]
  C.persFee = 300;
  C.threads = {White:'#f7f5ef',Gold:'#eac37e',Coral:'#ee8164',Navy:'#173d51'};
  C.roles = [
    {id:'students',name:'Students',sub:'Everyday campus staples',photo:'look-walk'},
    {id:'clubs',name:'Clubs & Orgs',sub:'Matching sets for your group',photo:'col-featured'},
    {id:'staff',name:'Departments & Staff',sub:'Polished for events and tours',photo:'styled-hall'},
    {id:'alumni',name:'Alumni & Fans',sub:'Game day and reunion gear',photo:'gd-fans'}
  ];
  const X = {
    'campus-hoodie':{type:'shirt',rating:4.8,reviews:212,roles:['students','clubs','alumni'],life:'look-hoodie',lifeAlt:'Student wearing a navy campus hoodie outside a columned building',pers:[50,47],thread:'White',
      specs:{Fabric:'Midweight cotton-blend fleece, brushed inside',Fit:'Relaxed unisex fit',Features:'Lined hood, front pouch pocket, rib cuffs',Care:'Machine wash cold, tumble dry low'}},
    'campus-tee':{type:'shirt',rating:4.7,reviews:348,roles:['students','clubs','alumni'],life:'col-tees',lifeAlt:'Student in a crew-neck tee walking through a sunny archway',pers:[50,42],thread:'White',
      specs:{Fabric:'Soft ringspun cotton jersey',Fit:'Classic unisex fit',Features:'Crew neck, taped shoulders',Care:'Machine wash cold, tumble dry low'}},
    'campus-cap':{type:'cap',rating:4.6,reviews:157,roles:['students','alumni','clubs'],life:'gd-cap',lifeAlt:'Student adjusting a black baseball cap',pers:[58,33],persRot:-8,persSize:.85,thread:'White',
      specs:{Fabric:'Cotton twill, structured six-panel crown',Fit:'One size, adjustable strap back',Features:'Pre-curved visor, embroidered eyelets',Care:'Spot clean only'}},
    'polo':{type:'shirt',rating:4.7,reviews:96,roles:['staff','clubs'],life:'cmp-polo',lifeAlt:'Man in a white performance polo against a white brick wall',pers:[64,34],persSize:.66,thread:'Navy',threadBy:{Black:'White'},
      specs:{Fabric:'Moisture-wicking performance knit',Fit:'Modern fit, extended sizes to 4XL',Features:'Three-button placket, flat-knit collar',Care:'Machine wash cold, hang dry'}},
    'campus-oxford':{type:'shirt',rating:4.5,reviews:64,roles:['staff','students'],life:'col-dress',lifeAlt:'Student in a white button-down shirt reading in a library',pers:[62,38],persSize:.62,thread:'Navy',threadBy:{Navy:'White'},
      specs:{Fabric:'Cotton oxford weave',Fit:'Tailored fit',Features:'Button-down collar, chest pocket',Care:'Machine wash warm, iron medium'}},
    'bomber':{type:'shirt',rating:4.6,reviews:73,roles:['students','alumni'],life:'cmp-bomber',lifeAlt:'Man in a black bomber jacket standing in a vineyard',pers:[64,31],persSize:.66,thread:'White',
      specs:{Fabric:'Water-resistant nylon shell, quilted lining',Fit:'Regular fit',Features:'Rib-knit collar, cuffs and hem; zip pockets',Care:'Machine wash cold, gentle cycle'}},
    'full-zip':{type:'shirt',rating:4.5,reviews:58,roles:['staff','students'],life:'col-outerwear',lifeAlt:'Man in a light full-zip jacket in front of a red brick wall',pers:[64,31],persSize:.66,thread:'White',
      specs:{Fabric:'Lightweight soft-shell',Fit:'Regular fit',Features:'Stand collar, full-length zip',Care:'Machine wash cold, hang dry'}},
    'classic-polo':{type:'shirt',rating:4.6,reviews:81,roles:['clubs','staff'],life:'col-polos',lifeAlt:'Man in a navy polo in front of an ornate iron door',pers:[64,31],persSize:.62,persBy:{White:[63,27]},thread:'White',threadBy:{White:'Navy'},
      specs:{Fabric:'Cotton piqué',Fit:'Classic fit',Features:'Two-button placket, side vents',Care:'Machine wash cold, tumble dry low'}},
    'zip-pack':{type:'bag',rating:4.8,reviews:119,roles:['students','staff'],life:'mega-gear',lifeAlt:'Three students with backpacks walking along a campus path',pers:[42,58],persSize:.9,thread:'White',
      specs:{Material:'Durable polyester with water-repellent finish',Capacity:'Padded 15-inch laptop sleeve',Features:'Multiple zip pockets, side bottle pockets',Care:'Spot clean'}},
    'tumbler':{type:'cup',rating:4.9,reviews:264,roles:['students','staff','alumni'],life:'layers-lawn',lifeAlt:'Students studying together on a campus lawn',pers:[40,56],persRot:0,persSize:.8,thread:'White',threadBy:{'Light Blue':'Navy'},
      specs:{Material:'Double-wall 18/8 stainless steel',Capacity:'40 oz',Features:'Carry handle, press-in lid, reusable straw',Care:'Hand wash recommended'}},
    'notebook':{type:'book',rating:4.7,reviews:142,roles:['students','staff'],life:'stl-park',lifeAlt:'Student writing in a notebook on campus steps',pers:[52,44],persRot:12,thread:'Gold',
      specs:{Material:'Soft-touch hard cover',Pages:'192 ruled pages, ribbon bookmarks',Features:'Elastic closure, back pocket',Care:'Wipe clean'}}
  };
  C.products.forEach(p => Object.assign(p, X[p.id] || {}, {maxOrder:999}));
})(window.CAMPUS);
