'use client'

import { useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';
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
import { deleteProduct } from '@/app/actions/products';
import { useTransition } from 'react';
import { EditProductForm } from './edit-product-form';
import { formatPrice, convertToGrams, formatQuantityWithUnit, formatWeight } from '@/lib/utils';

interface Product {
    id: number;
    name: string;
    ingredients: {
        quantity: number;
        rawMaterial: {
            id: number;
            name: string;
            price: number;
            quantity: number; // base quantity for price
            unit: {
                id: number;
                name: string;
                abbreviation: string;
            };
        };
    }[];
}

interface RawMaterial {
    id: number;
    name: string;
    unit: {
        id: number;
        name: string;
        abbreviation: string;
    };
}

export function ProductList({ products: initialProducts, rawMaterials }: { products: Product[]; rawMaterials: RawMaterial[] }) {
    const t = useTranslations('ProductsPage');
    const [isPending, startTransition] = useTransition();
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [gramsInputs, setGramsInputs] = useState<Record<number, string>>({});
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const calculateCost = (product: Product) => {
        return product.ingredients.reduce((total, ing) => {
            const costPerUnit = ing.rawMaterial.price / ing.rawMaterial.quantity;
            return total + (costPerUnit * ing.quantity);
        }, 0);
    };

    const calculateTotalWeight = (product: Product): number => {
        return product.ingredients.reduce((total, ing) => {
            const weightInGrams = convertToGrams(ing.quantity, ing.rawMaterial.unit.abbreviation);
            return total + weightInGrams;
        }, 0);
    };

    const calculatePricePerGram = (product: Product): number => {
        const totalCost = calculateCost(product);
        const totalWeight = calculateTotalWeight(product);
        return totalWeight > 0 ? totalCost / totalWeight : 0;
    };

    const calculatePriceForGrams = (product: Product, grams: number): number => {
        const pricePerGram = calculatePricePerGram(product);
        return pricePerGram * grams;
    };

    const handleGramsInputChange = (productId: number, value: string) => {
        setGramsInputs(prev => ({
            ...prev,
            [productId]: value
        }));
    };

    useEffect(() => {
        const searchProducts = async () => {
            if (searchQuery.trim() === '') {
                setProducts(initialProducts);
                return;
            }

            setIsSearching(true);
            try {
                const response = await fetch(`/api/products?search=${encodeURIComponent(searchQuery)}`);
                if (response.ok) {
                    const data = await response.json();
                    setProducts(data);
                }
            } catch (error) {
                console.error('Error searching products:', error);
            } finally {
                setIsSearching(false);
            }
        };

        const debounceTimer = setTimeout(() => {
            searchProducts();
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [searchQuery, initialProducts]);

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
                        <TableHead>{t('table.ingredients')}</TableHead>
                        <TableHead>{t('table.cost')}</TableHead>
                        <TableHead>{t('table.totalWeight')}</TableHead>
                        <TableHead>{t('table.pricePerGram')}</TableHead>
                        <TableHead>{t('table.calculatePriceByGrams')}</TableHead>
                        <TableHead>{t('table.actions')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.map((product) => {
                        const totalWeight = calculateTotalWeight(product);
                        const pricePerGram = calculatePricePerGram(product);
                        const gramsInput = gramsInputs[product.id] || '';
                        const calculatedPrice = gramsInput ? calculatePriceForGrams(product, parseFloat(gramsInput) || 0) : 0;

                        return (
                            <TableRow key={product.id}>
                                <TableCell>{product.name}</TableCell>
                                <TableCell>
                                    <ul className="list-disc list-inside">
                                        {product.ingredients.map((ing, i) => {
                                            const costPerUnit = ing.rawMaterial.price / ing.rawMaterial.quantity;
                                            const ingredientCost = costPerUnit * ing.quantity;
                                            return (
                                                <li key={i}>
                                                    {ing.rawMaterial.name}: {formatQuantityWithUnit(ing.quantity, ing.rawMaterial.unit.abbreviation)} ({formatPrice(ingredientCost)})
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </TableCell>
                                <TableCell>{formatPrice(calculateCost(product))}</TableCell>
                                <TableCell>{formatWeight(totalWeight)}</TableCell>
                                <TableCell>{formatPrice(pricePerGram)}/g</TableCell>
                                <TableCell>
                                    <div className="flex gap-2 items-center">
                                        <Input
                                            type="number"
                                            step="0.01"
                                            placeholder={t('form.grams')}
                                            value={gramsInput}
                                            onChange={(e) => handleGramsInputChange(product.id, e.target.value)}
                                            className="w-24"
                                        />
                                        {gramsInput && parseFloat(gramsInput) > 0 && (
                                            <span className="text-sm font-medium">
                                                = {formatPrice(calculatedPrice)}
                                            </span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex gap-2">
                                        <EditProductForm product={product} rawMaterials={rawMaterials} />
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => startTransition(() => deleteProduct(product.id))}
                                            disabled={isPending}
                                        >
                                            {t('delete')}
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
            </div>
        </div>
    );
}
