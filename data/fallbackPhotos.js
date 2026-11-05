/**
 * Fallback / Initial Seed Photos
 * High quality curated flower, garland, poola jada, and wedding decor photographs.
 * Used for instant out-of-the-box experience and for database seeding.
 */

const samplePhotos = [
  // 1. FLOWERS (Traditional & Loose Flowers)
  {
    title: 'Fresh Yellow & Orange Marigold Garland Piles',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=80',
    description: 'Freshly harvested daily banthi puvvulu (marigold) in vibrant orange and yellow for pujas and events.',
    tags: ['marigold', 'puja', 'daily', 'yellow', 'orange'],
    createdAt: new Date('2026-09-01')
  },
  {
    title: 'Fragrant Jasmine (Mallepuvvu) Strands',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?auto=format&fit=crop&w=1200&q=80',
    description: 'Tightly woven pure white jasmine buds with rich traditional scent.',
    tags: ['jasmine', 'mallepuvvu', 'fragrant', 'white'],
    createdAt: new Date('2026-09-02')
  },
  {
    title: 'Deep Red Rose Petals for Aarti & Welcome',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    description: 'Hand-picked velvety Dutch red rose petals for flower showers and entryway rangoli.',
    tags: ['roses', 'petals', 'welcome', 'red'],
    createdAt: new Date('2026-09-03')
  },
  {
    title: 'Sacred Lotus Blossoms (Kamalam)',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80',
    description: 'Pink and white sacred lotus buds for Varalakshmi Vratam and temple rituals.',
    tags: ['lotus', 'kamalam', 'pooja', 'sacred'],
    createdAt: new Date('2026-09-04')
  },
  {
    title: 'Exotic Chrysanthemums (Chamanthi)',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?auto=format&fit=crop&w=1200&q=80',
    description: 'Golden yellow and maroon chamanthi bunches for home decoration.',
    tags: ['chrysanthemum', 'chamanthi', 'yellow', 'puja'],
    createdAt: new Date('2026-09-05')
  },
  {
    title: 'Tuberose (Sugandharaj) Flower Sticks',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
    description: 'Long aromatic single and double tuberose stems with natural floral perfume.',
    tags: ['tuberose', 'fragrant', 'white', 'vase'],
    createdAt: new Date('2026-09-06')
  },
  {
    title: 'Bright Dahlia & Gerberas Assortment',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=1200&q=80',
    description: 'Multicolor gerbera daisies for modern table settings and floral rangolis.',
    tags: ['gerbera', 'dahlia', 'multicolor', 'decor'],
    createdAt: new Date('2026-09-07')
  },
  {
    title: 'Traditional Temple Floral Thali Offering',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
    description: 'Artistically arranged pooja basket with tulasi, bilva, hibiscus, and mixed blossoms.',
    tags: ['temple', 'thali', 'hibiscus', 'tulasi'],
    createdAt: new Date('2026-09-08')
  },
  {
    title: 'Pink Lily & Carnation Stems',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1200&q=80',
    description: 'Long-lasting oriental pink lilies and ruffled carnations for festive elegance.',
    tags: ['lily', 'carnation', 'pink', 'fresh'],
    createdAt: new Date('2026-09-09')
  },
  {
    title: 'Golden Sunset Marigold Toranam Strands',
    category: 'flowers',
    imageUrl: 'https://images.unsplash.com/photo-1507290439931-a861b5a38200?auto=format&fit=crop&w=1200&q=80',
    description: 'Door entrance toranam strings crafted with mango leaves and fresh marigolds.',
    tags: ['toranam', 'marigold', 'entrance', 'festival'],
    createdAt: new Date('2026-09-10')
  },

  // 2. HAIR DECORATION (Poola Jada & Bridal Veni)
  {
    title: 'Traditional South Indian Poola Jada with Rose Petal Billalu',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1596704017254-9b121068fb31?auto=format&fit=crop&w=1200&q=80',
    description: 'Classic Telugu bridal poola jada adorned with 9 golden floral discs and fragrant jasmine base.',
    tags: ['poola jada', 'bridal', 'traditional', 'wedding'],
    createdAt: new Date('2026-09-01')
  },
  {
    title: 'Double-Layered Jasmine & Red Rose Veni',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
    description: 'Thick fragrant mallepuvvu veni accented with a border of miniature ruby red rosebuds.',
    tags: ['veni', 'jasmine', 'rose', 'bun'],
    createdAt: new Date('2026-09-02')
  },
  {
    title: 'Modern Pastel Orchid & Baby’s Breath Bridal Braid',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
    description: 'Contemporary reception look with baby’s breath sprigs and pastel lilac dendrobium orchids.',
    tags: ['modern', 'orchid', 'babys-breath', 'reception'],
    createdAt: new Date('2026-09-03')
  },
  {
    title: 'Gold Kundan & Rose Petal Jada Billalu',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    description: 'Intricately handcrafted poola jada with peacock motifs and red rose petal embroidery.',
    tags: ['kundan', 'peacock', 'royal', 'bridal'],
    createdAt: new Date('2026-09-04')
  },
  {
    title: 'Yellow Chamanthi & Lily Bun Arch',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1200&q=80',
    description: 'Bright and cheery haldi ceremony hair ring with yellow chrysanthemums and pearls.',
    tags: ['haldi', 'yellow', 'chamanthi', 'hair-ring'],
    createdAt: new Date('2026-09-05')
  },
  {
    title: 'Full Length Flower Net Braid Wrap',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1200&q=80',
    description: 'Intricate floral mesh web covering the entire braid with pearl drop tassels at the base.',
    tags: ['floral net', 'braid wrap', 'bridal', 'south-indian'],
    createdAt: new Date('2026-09-06')
  },
  {
    title: 'Multi-Color Ribbon & Carnation Veni Combo',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80',
    description: 'Vibrant triple color veni stack for half saree and sangeet celebrations.',
    tags: ['sangeet', 'half-saree', 'multi-color', 'carnation'],
    createdAt: new Date('2026-09-07')
  },
  {
    title: 'Traditional Mallepuvvu Hair Crown (Mogina Jade)',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80',
    description: 'Classic bell-shaped jasmine hair finial with divine Lakshmi medallion.',
    tags: ['mogina jade', 'jasmine', 'traditional', 'temple'],
    createdAt: new Date('2026-09-08')
  },
  {
    title: 'Blush Pink Rose Petal Floral Bun Ring',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1200&q=80',
    description: 'Delicate ombré pink rose petals shaped around a high bun for engagement party.',
    tags: ['engagement', 'rose', 'pink', 'bun ring'],
    createdAt: new Date('2026-09-09')
  },
  {
    title: 'Gajra Garland for Classical Dance & Festivals',
    category: 'hair-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=1200&q=80',
    description: 'Rich, thick circular gajra with orange kanakambaram and white malli flowers.',
    tags: ['gajra', 'dance', 'kanakambaram', 'malli'],
    createdAt: new Date('2026-09-10')
  },

  // 3. WEDDING GARLANDS (Kalyana Malalu)
  {
    title: 'Royal Rose Petal Twist Kalyana Malalu',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80',
    description: 'Signature bridal garland pair crafted with densely layered rose petals in spiral finish with pearl borders.',
    tags: ['kalyanam', 'rose petal', 'wedding', 'royal'],
    createdAt: new Date('2026-09-01')
  },
  {
    title: 'Sacred Lotus Bud & Jasmine Pellikoduku Mala',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
    description: 'Auspicious pair combining baby pink lotus blooms and fresh thick mallepuvvu cords.',
    tags: ['lotus', 'pellikoduku', 'pellikoothuru', 'telugu-wedding'],
    createdAt: new Date('2026-09-02')
  },
  {
    title: 'Exotic Purple Thai Orchid Designer Mala',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=1200&q=80',
    description: 'Modern lightweight reception garland woven with imported purple orchids and gold bead piping.',
    tags: ['orchid', 'reception', 'modern', 'lightweight'],
    createdAt: new Date('2026-09-03')
  },
  {
    title: 'Pure White Jasmine & Gold Tissue Ribbon Garland',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    description: 'Elegantly simple traditional garland highlighting the pure aroma of premium Guntur jasmine.',
    tags: ['white', 'pure', 'jasmine', 'traditional'],
    createdAt: new Date('2026-09-04')
  },
  {
    title: 'Grand Red Rose & Carnation Knot Garland',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1200&q=80',
    description: 'Full, opulent garland with grand pendants designed for North-South fusion wedding ceremonies.',
    tags: ['red rose', 'carnation', 'grand', 'fusion'],
    createdAt: new Date('2026-09-05')
  },
  {
    title: 'Pastel Peach & Cream Rose Bridal Garland',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80',
    description: 'Gentle pastel aesthetic matching modern designer lehengas and Kanjeevaram sarees.',
    tags: ['pastel', 'peach', 'cream', 'designer'],
    createdAt: new Date('2026-09-06')
  },
  {
    title: 'Green Button Mum & White Rose Ring Garland',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1589244159943-460088ed5c92?auto=format&fit=crop&w=1200&q=80',
    description: 'Refreshing mint green and pearl white aesthetic favored for daytime muhurthams.',
    tags: ['mint green', 'muhurtham', 'day wedding', 'fresh'],
    createdAt: new Date('2026-09-07')
  },
  {
    title: 'Traditional Yellow Marigold & Tulasi Mala',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1587574293340-e0011c4e8ecf?auto=format&fit=crop&w=1200&q=80',
    description: 'Sacred Vedic wedding garland infused with holy tulasi leaves and bright marigolds.',
    tags: ['tulasi', 'vedic', 'traditional', 'marigold'],
    createdAt: new Date('2026-09-08')
  },
  {
    title: 'Ombré Pink & White Rose Petal Malas',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1200&q=80',
    description: 'Smooth gradient color transition from rich crimson to pale pink and ivory.',
    tags: ['ombre', 'gradient', 'rose petal', 'romantic'],
    createdAt: new Date('2026-09-09')
  },
  {
    title: 'Royal Carnation & Golden Zari Pendant Mala',
    category: 'wedding-garlands',
    imageUrl: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1200&q=80',
    description: 'Premium heavyweight garland with handcrafted zari tassels and crystal accents.',
    tags: ['royal', 'zari', 'pendant', 'luxury'],
    createdAt: new Date('2026-09-10')
  },

  // 4. BOUQUET
  {
    title: 'Velvet Red Rose Anniversary Bouquet',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=1200&q=80',
    description: '50 premium long-stem Dutch red roses wrapped in matte black and gold foil paper with satin bow.',
    tags: ['red roses', 'anniversary', 'love', 'luxury'],
    createdAt: new Date('2026-09-01')
  },
  {
    title: 'Exotic White Lily & Blue Orchid Presentation Bunch',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?auto=format&fit=crop&w=1200&q=80',
    description: 'Fragrant Asiatic lilies paired with electric blue dendrobium orchids for VIP guest welcome.',
    tags: ['lily', 'blue orchid', 'welcome', 'vip'],
    createdAt: new Date('2026-09-02')
  },
  {
    title: 'Sunflower Sunshine Celebration Bouquet',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=1200&q=80',
    description: 'Cheerful bright yellow sunflowers nestled among eucalyptus greens and yellow solidago.',
    tags: ['sunflower', 'birthday', 'cheerful', 'yellow'],
    createdAt: new Date('2026-09-03')
  },
  {
    title: 'Pastel Dream Pink Peony & Carnations',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?auto=format&fit=crop&w=1200&q=80',
    description: 'Romantic soft pink garden flowers wrapped in blush Korean craft paper with organza ribbon.',
    tags: ['pink', 'peony', 'romantic', 'soft'],
    createdAt: new Date('2026-09-04')
  },
  {
    title: 'Vibrant Multi-Color Mixed Gerbera Bouquet',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=80',
    description: 'A burst of happiness with 20 fresh gerberas in orange, pink, yellow, and scarlet red.',
    tags: ['gerbera', 'birthday', 'colorful', 'party'],
    createdAt: new Date('2026-09-05')
  },
  {
    title: 'Elegant White Rose & Baby’s Breath Hand-Tied Bunch',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1507290439931-a861b5a38200?auto=format&fit=crop&w=1200&q=80',
    description: 'Timeless white bridal bouquet wrapped with sheer white lace and pearl pins.',
    tags: ['white roses', 'bridal bouquet', 'minimalist', 'pure'],
    createdAt: new Date('2026-09-06')
  },
  {
    title: 'Tropical Bird of Paradise & Anthurium Arrangement',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1200&q=80',
    description: 'Striking architectural flower bunch ideal for corporate inaugurations and stage presentations.',
    tags: ['tropical', 'anthurium', 'corporate', 'modern'],
    createdAt: new Date('2026-09-07')
  },
  {
    title: 'Heart-Shaped Red Rose Luxury Box Bouquet',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=1200&q=80',
    description: 'Signature heart box filled with 40 fresh red roses and Ferrero Rocher chocolates.',
    tags: ['heart box', 'luxury', 'valentines', 'roses'],
    createdAt: new Date('2026-09-08')
  },
  {
    title: 'Lavender & White Daisy Garden Handful',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
    description: 'Sweet rustic wildflowers wrapped in eco-friendly burlap and jute string.',
    tags: ['rustic', 'wildflowers', 'lavender', 'daisy'],
    createdAt: new Date('2026-09-09')
  },
  {
    title: 'Grand 100 Rose Royale Bouquet',
    category: 'bouquet',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    description: 'Showstopping giant 100 red rose bouquet for proposals and milestone golden anniversaries.',
    tags: ['100 roses', 'proposal', 'grand', 'showstopper'],
    createdAt: new Date('2026-09-10')
  },

  // 5. BIRTHDAY DECORATIONS
  {
    title: 'Magical Pastel Rainbow Ring Backdrop',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&q=80',
    description: '8-foot golden circular ring with organic pastel balloon garland, fresh floral bunches, and LED neon name sign.',
    tags: ['balloon arch', 'ring backdrop', 'neon sign', 'pastel'],
    createdAt: new Date('2026-09-01')
  },
  {
    title: 'Royal Prince Blue & Gold 1st Birthday Stage',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80',
    description: 'Crowning throne chair with navy blue, metallic chrome gold balloons, and matching floral plinths.',
    tags: ['1st birthday', 'royal', 'blue', 'gold'],
    createdAt: new Date('2026-09-02')
  },
  {
    title: 'Enchanted Butterfly & Floral Garden Theme',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1502635380763-894bc858485f?auto=format&fit=crop&w=1200&q=80',
    description: 'Lifesize 3D glowing butterflies with lush greenery, cherry blossoms, and fairy lighting.',
    tags: ['butterfly', 'fairy', 'garden', 'kids-theme'],
    createdAt: new Date('2026-09-03')
  },
  {
    title: 'Princess Pink Castle Arch & Shimmer Wall',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
    description: 'Sparkling silver shimmer sequin backdrop with baby pink floral arches and custom castle cutouts.',
    tags: ['princess', 'pink', 'shimmer', 'castle'],
    createdAt: new Date('2026-09-04')
  },
  {
    title: 'Jungle Safari Adventure Floral Stage',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    description: 'Tropical monstera leaves, wild greenery, plush animal props, and earth-toned floral accents.',
    tags: ['jungle', 'safari', 'wildlife', 'tropical'],
    createdAt: new Date('2026-09-05')
  },
  {
    title: 'Milestone 50th Golden Jubilee Birthday Stage',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&w=1200&q=80',
    description: 'Sophisticated black and gold luxury aesthetic with illuminated marquee numbers and white rose cascades.',
    tags: ['50th birthday', 'golden jubilee', 'marquee', 'luxury'],
    createdAt: new Date('2026-09-06')
  },
  {
    title: 'Boho Chic Teepee & Dried Pampas Grass Setup',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80',
    description: 'Bohemian teepee tent with pampas grass, warm fairy lights, macrame runners, and rustic flower jars.',
    tags: ['boho', 'pampas', 'rustic', 'teepee'],
    createdAt: new Date('2026-09-07')
  },
  {
    title: 'Half-Saree Ceremony (Langa Voni) Floral Stage',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    description: 'Traditional South Indian floral setting with marigold pillars, peacock figurines, and bronze vilakku.',
    tags: ['half saree', 'langa voni', 'traditional', 'telugu'],
    createdAt: new Date('2026-09-08')
  },
  {
    title: 'Baby Shower (Seemantham) Cradle Decor',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
    description: 'Wooden wooden jhula/cradle wrapped in jasmine strings with yellow banthi flower curtains.',
    tags: ['cradle', 'seemantham', 'baby shower', 'jhula'],
    createdAt: new Date('2026-09-09')
  },
  {
    title: 'Neon Glow Party & LED Floral Stage',
    category: 'birthday-decorations',
    imageUrl: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80',
    description: 'Contemporary youth birthday setting with glowing neon signboards, disco mirror balls, and vibrant floral spray.',
    tags: ['neon', 'glow', 'disco', 'party'],
    createdAt: new Date('2026-09-10')
  },

  // 6. WEDDING DECORATION (Mandapam, Stage & Arches)
  {
    title: 'Grand Temple Style Kalyana Mandapam',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
    description: 'Authentic 4-pillar South Indian wedding mandapam draped with thousands of fresh marigolds, lotus buds, and brass lamps.',
    tags: ['mandapam', 'kalyanam', 'temple', 'telugu-wedding'],
    createdAt: new Date('2026-09-01')
  },
  {
    title: 'Lush English Rose & Hydrangea Reception Stage',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
    description: 'Modern 40-foot wide floral wall backdrop with creamy hydrangeas, blush English roses, and warm ambient uplighting.',
    tags: ['reception', 'floral wall', 'hydrangea', 'luxury'],
    createdAt: new Date('2026-09-02')
  },
  {
    title: 'Grand Royal Entrance Arch with Jasmine Canopies',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1200&q=80',
    description: 'Triumphal floral arch welcoming wedding guests with fragrant cascading flower droplets.',
    tags: ['entrance', 'arch', 'jasmine', 'royal'],
    createdAt: new Date('2026-09-03')
  },
  {
    title: 'Mehendi & Sangeet Yellow Marigold Canopy Setup',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80',
    description: 'Vibrant outdoor lawn tent with bright yellow marigold curtains, colorful bolsters, and floral swings.',
    tags: ['mehendi', 'sangeet', 'marigold canopy', 'haldi'],
    createdAt: new Date('2026-09-04')
  },
  {
    title: 'Open Sky Beach & Garden Wedding Gazebo',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=1200&q=80',
    description: 'Sheer white chiffon drapes framing an octagonal wooden gazebo adorned with white carnations and greenery.',
    tags: ['gazebo', 'open air', 'garden', 'chiffon'],
    createdAt: new Date('2026-09-05')
  },
  {
    title: 'Aisle Pathway Floral Pillars & Rose Petal Carpet',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80',
    description: 'Romantic bridal walkway bordered by golden roman urns overflowing with roses and thick carpet of petals.',
    tags: ['pathway', 'aisle', 'carpet', 'urns'],
    createdAt: new Date('2026-09-06')
  },
  {
    title: 'Traditional Pellipandiri with Coconut Leaf Ceiling',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=80',
    description: 'Heritage eco-friendly pandiri with woven coconut fronds, plantain trees, and mango leaf toranams.',
    tags: ['pellipandiri', 'coconut leaf', 'heritage', 'traditional'],
    createdAt: new Date('2026-09-07')
  },
  {
    title: 'Crystal Chandelier & Floral Hanging Dome',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1200&q=80',
    description: 'Dramatic ceiling installation featuring suspended floral rings entwined with crystal prism drops.',
    tags: ['chandeliers', 'ceiling', 'crystals', 'luxury'],
    createdAt: new Date('2026-09-08')
  },
  {
    title: 'Golden Shanku Chakra & Namam Traditional Backdrop',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1587574293340-e0011c4e8ecf?auto=format&fit=crop&w=1200&q=80',
    description: 'Sacred Tirupati Venkateswara motif backdrop crafted in brass and framed with fresh red & yellow blossoms.',
    tags: ['shanku chakra', 'venkateswara', 'spiritual', 'mandap'],
    createdAt: new Date('2026-09-09')
  },
  {
    title: 'Contemporary Mirror & Candlelit Reception Stage',
    category: 'wedding-decoration',
    imageUrl: 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1200&q=80',
    description: 'Reflective mirror stage with hundreds of hurricane candle vases and cascading white dendrobium orchids.',
    tags: ['candles', 'mirrors', 'glamour', 'reception'],
    createdAt: new Date('2026-09-10')
  }
];

module.exports = samplePhotos;
