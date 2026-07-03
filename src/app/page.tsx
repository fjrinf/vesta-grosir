import { db } from "@/lib/db";
import { HomePageClient } from "@/components/homepage/home-page-client";

async function getHighlightAds() {
  try {
    const now = new Date();
    const ads = await db.highlightAd.findMany({
      where: {
        status: 'active',
        expiresAt: { gte: now },
      },
      include: {
        product: {
          include: {
            supplier: {
              select: {
                companyName: true,
                city: true,
                isVerified: true,
              },
            },
          },
        },
      },
      orderBy: { approvedAt: 'desc' },
      take: 10,
    });

    return ads.map((ad) => ({
      id: ad.id,
      productName: ad.product.name,
      productDescription: ad.product.description,
      productImage: ad.product.imageUrl,
      supplierName: ad.product.supplier.companyName,
      supplierCity: ad.product.supplier.city,
      isVerified: ad.product.supplier.isVerified,
      isHalal: ad.product.isHalal,
      isBpom: ad.product.isBpom,
      price: ad.product.price,
      unit: ad.product.unit,
      moq: ad.product.moq,
      productSlug: ad.product.slug,
      whatsapp: ad.product.whatsapp,
    }));
  } catch (error) {
    console.error('Failed to fetch highlight ads:', error);
    return [];
  }
}

async function getCategories() {
  try {
    const categories = await db.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    });

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon,
      description: cat.description,
      productCount: cat._count.products,
    }));
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return [];
  }
}

async function getInitialProducts() {
  try {
    const products = await db.product.findMany({
      where: { isActive: true },
      orderBy: { views: 'desc' },
      take: 12,
      include: {
        category: {
          select: { name: true, slug: true },
        },
        supplier: {
          select: {
            companyName: true,
            city: true,
            isVerified: true,
            phone: true,
            website: true,
          },
        },
      },
    });

    const total = await db.product.count({ where: { isActive: true } });
    return { products, total };
  } catch (error) {
    console.error('Failed to fetch initial products:', error);
    return { products: [], total: 0 };
  }
}

export default async function HomePage() {
  const [ads, categories, { products: initialProducts, total: totalProducts }] = await Promise.all([
    getHighlightAds(),
    getCategories(),
    getInitialProducts(),
  ]);

  return (
    <HomePageClient
      categories={categories}
      ads={ads}
      initialProducts={initialProducts}
      totalProducts={totalProducts}
    />
  );
}