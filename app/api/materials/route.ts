import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    const materials = await db.rawMaterial.findMany({
      where: search
        ? {
            name: {
              contains: search,
              mode: 'insensitive' as const,
            },
          }
        : undefined,
      include: {
        unit: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(materials);
  } catch (error) {
    console.error('Error fetching materials:', error);
    return NextResponse.json({ error: 'Error fetching materials' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, price, quantity, unit } = body;

    if (!name || !price || !quantity || !unit) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const material = await db.rawMaterial.create({
      data: {
        name,
        price: parseFloat(price),
        quantity: parseFloat(quantity),
        unit,
      },
    });

    return NextResponse.json(material);
  } catch (error) {
    return NextResponse.json({ error: 'Error creating material' }, { status: 500 });
  }
}
