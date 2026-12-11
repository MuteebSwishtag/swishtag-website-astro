/* Wardline demo catalog. Prices are USD per unit for 1–24 / 25–99 / 100+ units. */
window.WARDLINE = {
  img: 'assets/img/',
  tiers: ['1–24', '25–99', '100+'],
  sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL'],
  decorations: [
    { name: 'None', fee: 0 },
    { name: 'Hospital logo', fee: 450 },
    { name: 'Staff name', fee: 350 },
    { name: 'Logo and staff name', fee: 700 }
  ],
  artwork: ['No logo', 'Primary logo', 'Icon mark', 'Custom artwork'],
  topPlacements: ['Left chest', 'Right chest', 'Left sleeve', 'Right sleeve', 'Back yoke'],
  pantPlacements: ['Left thigh', 'Right thigh'],
  products: [
    {
      id: 'scrub-sets', sku: 'WD-101', category: 'Scrub sets', name: 'Prime Unisex Scrub Set',
      badge: 'Bestseller', prices: [5699, 5199, 4699],
      blurb: 'Our most-ordered set: a modern V-neck top and matching jogger-style pant in a four-way stretch fabric that holds color through industrial laundering.',
      details: ['V-neck top with chest pocket and back yoke', 'Elastic-waist pant with cargo pocket', 'Four-way stretch, wrinkle resistant', 'Unisex sizing XS–2XL'],
      fabric: '77% polyester, 18% rayon, 5% spandex. Machine wash warm, tumble dry low.',
      colors: [
        ['Navy', '#243453', 'lt110_navy', 'lt110_navy_3'],
        ['Black', '#222327', 'lt110_black', 'lt110_black_2'],
        ['Ceil Blue', '#809bc9', 'lt110_ceil', 'lt110_ceil_1'],
        ['Blue', '#254783', 'lt110_royal', 'lt110_royal_3'],
        ['Caribbean Blue', '#126879', 'lt110_caribbean_2', 'lt110_caribbean_alt'],
        ['Gray', '#585957', 'lt110_pewter', 'lt110_pewter_2']
      ]
    },
    {
      id: 'lab-coats', sku: 'WD-202', category: 'Lab coats', name: "Women's Fitted Lab Coat",
      badge: 'Embroidery ready', prices: [4999, 4599, 4199],
      blurb: 'A tailored, hip-length lab coat with a notched lapel, princess seams and snap front. Clean chest panels make it ideal for logo and name embroidery.',
      details: ['Notched lapel collar', 'Princess seams for a fitted shape', 'Two patch pockets and a chest pocket', 'Snap front closure'],
      fabric: '65% polyester, 35% cotton twill with soil release. Machine wash warm.',
      colors: [
        ['White', '#f8f8f8', '82400_white', '82400_white_detail'],
        ['Black', '#222327', '82400_black', '82400_black_detail']
      ]
    },
    {
      id: 'scrub-pants', sku: 'WD-303', category: 'Scrub pants', name: 'Quoro Relaxed Scrub Pant',
      badge: '5 colors', prices: [3999, 3699, 3299], pants: true,
      blurb: 'A relaxed straight-leg pant with a comfort waistband, deep cargo pocket and reinforced seams built for twelve-hour shifts.',
      details: ['Elastic and drawcord waistband', 'Cargo pocket with pen slot', 'Relaxed straight leg', 'Available in petite and tall on request'],
      fabric: '72% polyester, 21% rayon, 7% spandex. Machine wash warm.',
      colors: [
        ['Navy', '#243453', 'lb410_navy', 'lb410_navy_1'],
        ['Hunter Green', '#245544', 'lb410_hunter', 'lb410_hunter_detail'],
        ['Burgundy', '#6f293e', 'lb410_wine', 'lb410_wine_1'],
        ['Charcoal', '#393d46', 'lb410_pewter', 'lb410_pewter_2'],
        ['Black', '#222327', 'lb410_black', 'lb410_black_3']
      ]
    },
    {
      id: 'scrub-tops', sku: 'WD-404', category: 'Scrub tops', name: 'V-Neck Tuck-In Scrub Top',
      badge: 'New', prices: [3499, 3299, 2999],
      blurb: 'A V-neck scrub top with a tuck-in silhouette and badge loop. Pair it with any Wardline scrub pant.',
      details: ['Tuck-in or untucked wear', 'Badge loop and pen pocket', 'Side vents for movement', 'Sizes XS–2XL'],
      fabric: '77% polyester, 18% rayon, 5% spandex. Machine wash warm.',
      colors: [
        ['Blue', '#254783', 'lt101_galaxy', 'lt101_galaxy_1'],
        ['Black', '#222327', 'lt101_black', 'lt101_black_3']
      ]
    },
    {
      id: 'scrub-prints', sku: 'WD-505', category: 'Prints', name: 'Leslie V-Neck Print Scrub Top',
      badge: 'Print', prices: [3699, 3399, 3099],
      blurb: 'Two cheerful prints for units that allow patterned tops, like pediatrics and outpatient care. Pair with solid scrub pants.',
      details: ['Mock-wrap V-neck', 'Two patch pockets', 'Side slits', 'Soft-touch poplin'],
      fabric: '100% polyester poplin. Machine wash cold.',
      colors: [
        ['Billy Cat', '#434453', '384blc_billycat', '384blc_billycat_1'],
        ['Twilight Camellia', '#d779a3', '384twc_twilightcamellia', '384twc_twilightcamellia_detail']
      ]
    },
    {
      id: 'scrub-jackets', sku: 'WD-606', category: 'Scrub jackets', name: 'Snap-Front Warm-Up Scrub Jacket',
      badge: 'Layering', prices: [4899, 4499, 4199],
      blurb: 'A snap-front warm-up layer with rib-knit collar and cuffs. Wear it over scrubs on cold units and early starts.',
      details: ['Snap front closure', 'Rib-knit collar and cuffs', 'Chest pocket and two lower pockets', 'Sizes XS–2XL'],
      fabric: '65% polyester, 35% cotton. Machine wash warm.',
      colors: [
        ['Navy', '#243453', 'lj709_navy', 'lj709_navy_3'],
        ['Black', '#222327', 'lj709_black', 'lj709_black_3']
      ]
    }
  ]
};
