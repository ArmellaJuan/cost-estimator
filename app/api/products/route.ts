import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    const products = await db.product.findMany({
      where: search
        ? {
            name: {
              contains: search,
              mode: 'insensitive' as const,
            },
          }
        : undefined,
      include: {
        ingredients: {
          include: {
            rawMaterial: {
              include: {
                unit: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Error fetching products' }, { status: 500 });
  }
}

