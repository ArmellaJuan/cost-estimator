import { db } from '@/lib/db';
import { AddProductForm } from './add-product-form';
import { ProductList } from './product-list';
import { getTranslations } from 'next-intl/server';

export default async function ProductsPage() {
    const products = await db.product.findMany({
        orderBy: { createdAt: 'desc' },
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
    });

    const rawMaterials = await db.rawMaterial.findMany({
        orderBy: { name: 'asc' },
        include: {
            unit: true,
        },
    });

    const t = await getTranslations('ProductsPage');

    return (
        <div className="container mx-auto py-10">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">{t('title')}</h1>
                <AddProductForm rawMaterials={rawMaterials} />
            </div>
            <ProductList products={products} rawMaterials={rawMaterials} />
        </div>
    );
}
