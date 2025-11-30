'use client'

import { useTranslations } from 'next-intl';
import { useState, useEffect, useTransition } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { deleteMaterial } from '@/app/actions/materials';
import { EditMaterialForm } from './edit-material-form';
import { formatPrice, formatNumber } from '@/lib/utils';

interface Unit {
    id: number;
    name: string;
    abbreviation: string;
}

interface Material {
    id: number;
    name: string;
    price: number;
    quantity: number;
    unit: Unit;
    url: string | null;
}

export function MaterialList({ materials: initialMaterials, units }: { materials: Material[]; units: Unit[] }) {
    const t = useTranslations('MaterialsPage');
    const [isPending, startTransition] = useTransition();
    const [materials, setMaterials] = useState<Material[]>(initialMaterials);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        const searchMaterials = async () => {
            if (searchQuery.trim() === '') {
                setMaterials(initialMaterials);
                return;
            }

            setIsSearching(true);
            try {
                const response = await fetch(`/api/materials?search=${encodeURIComponent(searchQuery)}`);
                if (response.ok) {
                    const data = await response.json();
                    setMaterials(data);
                }
            } catch (error) {
                console.error('Error searching materials:', error);
            } finally {
                setIsSearching(false);
            }
        };

        const debounceTimer = setTimeout(() => {
            searchMaterials();
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [searchQuery, initialMaterials]);

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <Input
                    type="text"
                    placeholder={t('search.placeholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="max-w-sm"
                />
                {isSearching && <span className="text-sm text-gray-500">{t('search.searching')}</span>}
            </div>
            <div className="border rounded-md">
                <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t('table.name')}</TableHead>
                        <TableHead>{t('table.price')}</TableHead>
                        <TableHead>{t('table.quantity')}</TableHead>
                        <TableHead>{t('table.unit')}</TableHead>
                        <TableHead>{t('table.costPerUnit')}</TableHead>
                        <TableHead>{t('table.url')}</TableHead>
                        <TableHead>{t('table.actions')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {materials.map((material) => (
                        <TableRow key={material.id}>
                            <TableCell>{material.name}</TableCell>
                            <TableCell>{formatPrice(material.price)}</TableCell>
                            <TableCell>{formatNumber(material.quantity, 2, true)}</TableCell>
                            <TableCell>{material.unit.abbreviation}</TableCell>
                            <TableCell>
                                {formatPrice(material.price / material.quantity)} / {material.unit.abbreviation}
                            </TableCell>
                            <TableCell>
                                {material.url ? (
                                    <a
                                        href={material.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:text-blue-800 underline"
                                    >
                                        {t('table.viewUrl')}
                                    </a>
                                ) : (
                                    <span className="text-gray-400">-</span>
                                )}
                            </TableCell>
                            <TableCell>
                                <div className="flex gap-2">
                                    <EditMaterialForm material={material} units={units} />
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => startTransition(() => deleteMaterial(material.id))}
                                        disabled={isPending}
                                    >
                                        {t('delete')}
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            </div>
        </div>
    );
}
