import { db } from '@/lib/db';
import { AddMaterialForm } from './add-material-form';
import { MaterialList } from './material-list';
import { getTranslations } from 'next-intl/server';

export default async function MaterialsPage() {
    const materials = await db.rawMaterial.findMany({
        orderBy: { createdAt: 'desc' },
        include: { unit: true },
    });
    const units = await db.unit.findMany({
        orderBy: { name: 'asc' },
    });
    const t = await getTranslations('MaterialsPage');

    return (
        <div className="container mx-auto py-10">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">{t('title')}</h1>
                <AddMaterialForm units={units} />
            </div>
            <MaterialList materials={materials} units={units} />
        </div>
    );
}
