import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

const JABODETABEK_CITIES = ['Jakarta', 'Bogor', 'Depok', 'Tangerang', 'Bekasi'];

const CATEGORIES = [
  { name: 'Bahan Tepung', slug: 'bahan-tepung', icon: 'Wheat', description: 'Tepung terigu, tapioka, beras, dan turunannya', sortOrder: 1 },
  { name: 'Gula & Pemanis', slug: 'gula-pemanis', icon: 'Candy', description: 'Gula pasir, gula aren, madu, dan pemanis lainnya', sortOrder: 2 },
  { name: 'Minyak & Lemak', slug: 'minyak-lemak', icon: 'Droplets', description: 'Minyak goreng, mentega, margarin, dan lemak nabati', sortOrder: 3 },
  { name: 'Bumbu & Rempah', slug: 'bumbu-rempah', icon: 'Flame', description: 'Bumbu dapur, rempah-rempah, dan seasoning', sortOrder: 4 },
  { name: 'Susu & Turunannya', slug: 'susu-turunan', icon: 'Milk', description: 'Susu cair, susu bubuk, keju, yogurt, dan krim', sortOrder: 5 },
  { name: 'Telur & Olahan', slug: 'telur-olahan', icon: 'Egg', description: 'Telur segar, telur puyuh, dan produk olahan telur', sortOrder: 6 },
  { name: 'Daging & Unggas', slug: 'daging-unggas', icon: 'Beef', description: 'Daging sapi, ayam, kambing, dan olahan daging', sortOrder: 7 },
  { name: 'Seafood', slug: 'seafood', icon: 'Fish', description: 'Ikan, udang, cumi, dan hasil laut lainnya', sortOrder: 8 },
  { name: 'Sayuran Segar', slug: 'sayuran-segar', icon: 'Leaf', description: 'Sayuran segar dan sayuran olahan kalengan', sortOrder: 9 },
  { name: 'Buah & Olahan', slug: 'buah-olahan', icon: 'Cherry', description: 'Buah segar, buah kering, dan olahan buah', sortOrder: 10 },
  { name: 'Pengemas & Kemasan', slug: 'pengemas-kemasan', icon: 'Package', description: 'Kardus, plastik, botol, dan wadah kemasan', sortOrder: 11 },
  { name: 'Bahan Tambahan', slug: 'bahan-tambahan', icon: 'FlaskConical', description: 'Pengawet, pewarna, perisa, dan bahan tambahan makanan', sortOrder: 12 },
];

const SUPPLIERS = [
  {
    email: 'pt.sumber-pangan@email.com', name: 'PT Sumber Pangan Jaya', phone: '081234567890', city: 'Jakarta',
    website: 'https://sumberpangan.co.id', companyName: 'PT Sumber Pangan Jaya', isVerified: true, role: 'supplier'
  },
  {
    email: 'cv.bahari-makmur@email.com', name: 'CV Bahari Makmur', phone: '081298765432', city: 'Jakarta',
    website: '', companyName: 'CV Bahari Makmur', isVerified: true, role: 'supplier'
  },
  {
    email: 'ud.tani-sejahtera@email.com', name: 'UD Tani Sejahtera', phone: '087812345678', city: 'Bekasi',
    website: '', companyName: 'UD Tani Sejahtera', isVerified: true, role: 'supplier'
  },
  {
    email: 'pt.gula-nusantara@email.com', name: 'PT Gula Nusantara', phone: '085678901234', city: 'Tangerang',
    website: 'https://gulanusantara.id', companyName: 'PT Gula Nusantara', isVerified: false, role: 'supplier'
  },
  {
    email: 'cv.spice-king@email.com', name: 'CV Spice King Indonesia', phone: '081345678901', city: 'Bogor',
    website: '', companyName: 'CV Spice King Indonesia', isVerified: true, role: 'supplier'
  },
  {
    email: 'admin@vestagrosir.com', name: 'Admin Vesta Grosir', phone: '081200000000', city: 'Jakarta',
    companyName: 'Vesta Grosir', isVerified: true, role: 'admin'
  },
];

const PRODUCTS = [
  // Bahan Tepung
  { supplierIdx: 0, categorySlug: 'bahan-tepung', name: 'Tepung Terigu Protein Tinggi Cakra', description: 'Tepung terigu protein tinggi untuk roti, mie, dan kue. Kemasan 25kg. Kualitas premium import.', moq: 10, price: 145000, unit: 'sak 25kg', isHalal: true, isBpom: true, city: 'Jakarta' },
  { supplierIdx: 0, categorySlug: 'bahan-tepung', name: 'Tepung Tapioka Cap Kapal Terbang', description: 'Tepung tapioka berkualitas tinggi untuk produksi kerupuk, boba, dan aneka makanan. Kemasan 25kg.', moq: 5, price: 95000, unit: 'sak 25kg', isHalal: true, isBpom: true, city: 'Jakarta' },
  { supplierIdx: 2, categorySlug: 'bahan-tepung', name: 'Tepung Beras Rose Brand', description: 'Tepung beras halus untuk kue lapis, klepon, dan jajanan pasar. Kemasan 25kg.', moq: 10, price: 125000, unit: 'sak 25kg', isHalal: true, isBpom: true, city: 'Bekasi' },
  { supplierIdx: 0, categorySlug: 'bahan-tepung', name: 'Tepung Terigu Segitiga Biru', description: 'Tepung serbaguna untuk aneka kebutuhan kuliner. Protein sedang, cocok untuk gorengan dan kue.', moq: 20, price: 118000, unit: 'sak 25kg', isHalal: true, isBpom: true, city: 'Jakarta' },

  // Gula & Pemanis
  { supplierIdx: 3, categorySlug: 'gula-pemanis', name: 'Gula Pasir Putih Kristal', description: 'Gula pasir putih kristal premium. Kemasan pabrik 50kg. Cocok untuk industri makanan & minuman.', moq: 20, price: 17500, unit: 'kg', isHalal: true, isBpom: true, city: 'Tangerang' },
  { supplierIdx: 3, categorySlug: 'gula-pemanis', name: 'Gula Aren Bubuk Organik', description: 'Gula aren murni dalam bentuk bubuk. Tanpa bahan pengawet. Kemasan 1kg.', moq: 50, price: 35000, unit: 'kg', isHalal: true, isBpom: true, city: 'Tangerang' },
  { supplierIdx: 3, categorySlug: 'gula-pemanis', name: 'Maden Kental Manis Frisian Flag', description: 'Susu kental manis untuk campuran minuman dan makanan. Harga grosir per karton (48 kaleng).', moq: 10, price: 135000, unit: 'karton (48 kaleng)', isHalal: true, isBpom: true, city: 'Tangerang' },

  // Minyak & Lemak
  { supplierIdx: 0, categorySlug: 'minyak-lemak', name: 'Minyak Goreng Bimoli 2L', description: 'Minyak goreng kelapa sawit premium. Jernih dan sehat. Grosir per karton (12 pouch).', moq: 10, price: 198000, unit: 'karton (12 x 2L)', isHalal: true, isBpom: true, city: 'Jakarta' },
  { supplierIdx: 0, categorySlug: 'minyak-lemak', name: 'Mentega Wijsman 500g', description: 'Mentega asli berkualitas premium untuk bakery dan pastry. Kemasan kaleng.', moq: 20, price: 62000, unit: 'kaleng 500g', isHalal: true, isBpom: true, city: 'Jakarta' },
  { supplierIdx: 2, categorySlug: 'minyak-lemak', name: 'Margarin Blue Band 2kg', description: 'Margarin untuk roti, kue, dan masakan. Lembut dan mudah dioles.', moq: 10, price: 58000, unit: 'pouch 2kg', isHalal: true, isBpom: true, city: 'Bekasi' },

  // Bumbu & Rempah
  { supplierIdx: 4, categorySlug: 'bumbu-rempah', name: 'Lada Putih Butiran Premium', description: 'Lada putih butiran dari Lampung. Aroma kuat, cocok untuk industri makanan.', moq: 5, price: 185000, unit: 'kg', isHalal: true, isBpom: true, city: 'Bogor' },
  { supplierIdx: 4, categorySlug: 'bumbu-rempah', name: 'Kunyit Bubuk Super', description: 'Kunyit bubuk kering berkualitas tinggi. Warna alami, aroma khas. Kemasan 1kg.', moq: 10, price: 45000, unit: 'kg', isHalal: true, isBpom: true, city: 'Bogor' },
  { supplierIdx: 4, categorySlug: 'bumbu-rempah', name: 'Kecap Manis ABC 600ml', description: 'Kecap manis kualitas premium. Per karton (12 botol). Rasa manis gurih.', moq: 10, price: 192000, unit: 'karton (12 x 600ml)', isHalal: true, isBpom: true, city: 'Bogor' },
  { supplierIdx: 4, categorySlug: 'bumbu-rempah', name: 'Bawang Merah Goreng Kemasan', description: 'Bawang merah goreng kering renyah. Praktis untuk garnish dan taburan. Kemasan 500g.', moq: 20, price: 55000, unit: 'pak 500g', isHalal: true, isBpom: true, city: 'Bogor' },

  // Susu & Turunannya
  { supplierIdx: 0, categorySlug: 'susu-turunan', name: 'Susu Bubuk Full Cream Indomilk 1kg', description: 'Susu bubuk full cream untuk minuman, bakery, dan olahan makanan. Per karton (12 pouch).', moq: 5, price: 145000, unit: 'karton (12 x 1kg)', isHalal: true, isBpom: true, city: 'Jakarta' },
  { supplierIdx: 0, categorySlug: 'susu-turunan', name: 'Keju Mozzarella Shredded 1kg', description: 'Keju mozzarella parut siap pakai untuk pizza dan pasta. Kemasan vakum.', moq: 10, price: 125000, unit: 'pak 1kg', isHalal: true, isBpom: true, city: 'Jakarta' },

  // Daging & Unggas
  { supplierIdx: 1, categorySlug: 'daging-unggas', name: 'Dada Ayam Fillet Beku', description: 'Dada ayam fillet tanpa tulang dan kulit. Beku segar, kualitas restoran. Per karung 10kg.', moq: 5, price: 42000, unit: 'kg', isHalal: true, isBpom: true, city: 'Jakarta' },
  { supplierIdx: 1, categorySlug: 'daging-unggas', name: 'Daging Sapi Giling Beku', description: 'Daging sapi giling premium untuk burger, meatball, dan sosis. Per karung 10kg.', moq: 5, price: 135000, unit: 'kg', isHalal: true, isBpom: true, city: 'Jakarta' },

  // Seafood
  { supplierIdx: 1, categorySlug: 'seafood', name: 'Udang Vannamei Size 40/50', description: 'Udang vannamei beku ukuran 40/50. Cocok untuk restoran dan industri kuliner.', moq: 20, price: 95000, unit: 'kg', isHalal: true, isBpom: true, city: 'Jakarta' },
  { supplierIdx: 1, categorySlug: 'seafood', name: 'Cumi-cumi Beku Whole', description: 'Cumi-cumi utuh beku kualitas ekspor. Bersih dan segar. Per bal 5kg.', moq: 10, price: 65000, unit: 'kg', isHalal: true, isBpom: true, city: 'Jakarta' },
  { supplierIdx: 1, categorySlug: 'seafood', name: 'Ikan Tenggiri Fillet Beku', description: 'Ikan tenggiri fillet tanpa tulang. Ideal untuk pempek, bakso ikan, dan olahan laut.', moq: 10, price: 85000, unit: 'kg', isHalal: true, isBpom: true, city: 'Jakarta' },

  // Sayuran Segar
  { supplierIdx: 2, categorySlug: 'sayuran-segar', name: 'Kentang Granola Beku', description: 'Kentang granola beku kualitas impor. Per karung 25kg. Stok harian tersedia.', moq: 10, price: 28000, unit: 'kg', isHalal: true, isBpom: false, city: 'Bekasi' },
  { supplierIdx: 2, categorySlug: 'sayuran-segar', name: 'Cabai Merah Keriting Segar', description: 'Cabai merah keriting segar langsung dari petani. Harga fluktuatif, hubungi untuk update.', moq: 50, price: 45000, unit: 'kg', isHalal: true, isBpom: false, city: 'Bekasi' },

  // Telur & Olahan
  { supplierIdx: 2, categorySlug: 'telur-olahan', name: 'Telur Ayam Negeri Segar', description: 'Telur ayam negeri segar ukuran besar. Delivery harian ke area Jabodetabek. Per butir.', moq: 1000, price: 28000, unit: 'kg (±16 butir)', isHalal: true, isBpom: true, city: 'Bekasi' },

  // Pengemas & Kemasan
  { supplierIdx: 2, categorySlug: 'pengemas-kemasan', name: 'Kardus Polos Ukuran 40x30x25', description: 'Kardus corrugated single wall. Cocok untuk pengemasan makanan. Per lembar.', moq: 100, price: 4500, unit: 'lembar', isHalal: false, isBpom: false, city: 'Bekasi' },
  { supplierIdx: 2, categorySlug: 'pengemas-kemasan', name: 'Plastik Vacuum Sealer 20cm', description: 'Plastik vacuum sealer food grade. Ketebalan 90 mikron. Per roll 100m.', moq: 20, price: 35000, unit: 'roll', isHalal: false, isBpom: true, city: 'Bekasi' },
];

async function seed() {
  console.log('🌱 Seeding Vesta Grosir database...');

  // Seed categories
  console.log('📦 Creating categories...');
  const categories: Record<string, string> = {};
  for (const cat of CATEGORIES) {
    const created = await db.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categories[cat.slug] = created.id;
  }
  console.log(`✅ Created ${Object.keys(categories).length} categories`);

  // Seed users (suppliers)
  console.log('👤 Creating suppliers...');
  const users: string[] = [];
  for (const sup of SUPPLIERS) {
    const user = await db.user.upsert({
      where: { email: sup.email },
      update: {},
      create: {
        ...sup,
        password: 'hashed_dummy_' + sup.email, // dummy password
      },
    });
    users.push(user.id);
  }
  console.log(`✅ Created ${users.length} users`);

  // Seed products
  console.log('🛍️ Creating products...');
  let productCount = 0;
  for (const prod of PRODUCTS) {
    const supplier = SUPPLIERS[prod.supplierIdx];
    const slug = prod.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/g, '');
    await db.product.create({
      data: {
        supplierId: users[prod.supplierIdx],
        name: prod.name,
        slug,
        description: prod.description,
        categoryId: categories[prod.categorySlug],
        price: prod.price,
        unit: prod.unit,
        moq: prod.moq,
        isHalal: prod.isHalal,
        isBpom: prod.isBpom,
        city: prod.city,
        whatsapp: supplier.phone,
        phone: supplier.phone,
        website: supplier.website,
      },
    });
    productCount++;
  }
  console.log(`✅ Created ${productCount} products`);

  // Create highlight ads (active ones for display)
  console.log('⭐ Creating highlight ads...');
  const featuredProducts = await db.product.findMany({
    take: 5,
    where: { isHalal: true, isBpom: true },
  });

  for (let i = 0; i < Math.min(4, featuredProducts.length); i++) {
    const product = featuredProducts[i];
    await db.highlightAd.create({
      data: {
        supplierId: product.supplierId,
        productId: product.id,
        status: i < 3 ? 'active' : 'pending',
        expiresAt: i < 3 ? new Date(Date.now() + 24 * 60 * 60 * 1000) : null,
        approvedAt: i < 3 ? new Date() : null,
        paymentProofUrl: '/placeholder-proof.jpg',
      },
    });
  }
  console.log('✅ Created highlight ads');

  // Create some analytics data
  console.log('📊 Creating analytics data...');
  const allProducts = await db.product.findMany();
  for (const product of allProducts) {
    const views = Math.floor(Math.random() * 200) + 10;
    await db.product.update({
      where: { id: product.id },
      data: { views },
    });

    // Add some click analytics
    const waClicks = Math.floor(Math.random() * 20) + 1;
    const phoneClicks = Math.floor(Math.random() * 10);
    for (let i = 0; i < waClicks; i++) {
      await db.analytic.create({
        data: {
          productId: product.id,
          supplierId: product.supplierId,
          clickType: 'wa',
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        },
      });
    }
    for (let i = 0; i < phoneClicks; i++) {
      await db.analytic.create({
        data: {
          productId: product.id,
          supplierId: product.supplierId,
          clickType: 'phone',
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }
  console.log('✅ Created analytics data');

  console.log('🎉 Seeding complete!');
}

seed()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });