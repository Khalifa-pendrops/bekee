import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { Product } from '@/types';

export const dynamic = 'force-dynamic';

function revalidateStorefrontPaths(product?: Partial<Product> | null) {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/shop');
    if (product?.slug) {
      revalidatePath(`/products/${product.slug}`);
    }
    if (product?.categorySlug) {
      revalidatePath(`/categories/${product.categorySlug}`);
    }
    if (Array.isArray(product?.collectionSlugs)) {
      product.collectionSlugs.forEach((col) => {
        if (col) revalidatePath(`/collections/${col}`);
      });
    }
  } catch (revalErr) {
    console.warn('[API /api/admin/products] Revalidation warning:', revalErr);
  }
}

export async function GET() {
  try {
    const products = await db.getAllProductsForAdmin();
    return NextResponse.json(products, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (error: any) {
    console.error('[API /api/admin/products GET] Error:', error);
    return NextResponse.json(
      { error: 'Failed to load admin products', message: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.name || !body.categorySlug || !body.variants || body.variants.length === 0) {
      return NextResponse.json(
        { error: 'Product name, category, and at least one sellable variant are required.' },
        { status: 400 }
      );
    }

    let product: Product;
    if (body.id) {
      const updated = await db.updateProduct(body.id, body);
      if (!updated) {
        return NextResponse.json({ error: 'Product not found for update' }, { status: 404 });
      }
      product = updated;
    } else {
      product = await db.createProduct(body);
    }

    revalidateStorefrontPaths(product);

    return NextResponse.json({
      success: true,
      product,
      message: body.id
        ? 'Product updated successfully.'
        : 'Product published successfully to ARUBEKEE COLLECTION.',
    });
  } catch (error: any) {
    console.error('[API /api/admin/products] Error:', error);
    return NextResponse.json(
      { error: 'Failed to save product', message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}

export async function PATCH(req: NextRequest) {
  return POST(req);
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id');

    if (!id) {
      const body = await req.json().catch(() => null);
      id = body?.id;
    }

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const archived = await db.updateProduct(id, {
      isArchived: true,
      isPublished: false,
    });

    if (!archived) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    revalidateStorefrontPaths(archived);

    return NextResponse.json({
      success: true,
      message: 'Product removed from storefront catalogue.',
    });
  } catch (error: any) {
    console.error('[API /api/admin/products DELETE] Error:', error);
    return NextResponse.json(
      { error: 'Failed to remove product', message: error.message },
      { status: 500 }
    );
  }
}
