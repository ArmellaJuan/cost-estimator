'use client'

import { useState, useTransition, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { updateProduct } from '@/app/actions/products';
import { Pencil } from 'lucide-react';

interface RawMaterial {
    id: number;
    name: string;
    unit: {
        id: number;
        name: string;
        abbreviation: string;
    };
}

interface Product {
    id: number;
    name: string;
    ingredients: {
        quantity: number;
        rawMaterial: {
            id: number;
            name: string;
            unit: {
                id: number;
                name: string;
                abbreviation: string;
            };
        };
    }[];
}

export function EditProductForm({ product, rawMaterials }: { product: Product; rawMaterials: RawMaterial[] }) {
    const t = useTranslations('ProductsPage');
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [productName, setProductName] = useState(product.name);
    const [ingredients, setIngredients] = useState<{ id: number; quantity: string }[]>([]);

    useEffect(() => {
        // Initialize ingredients from product
        setIngredients(product.ingredients.map(ing => ({
            id: ing.rawMaterial.id,
            quantity: ing.quantity.toString()
        })));
    }, [product]);

    const addIngredient = () => {
        setIngredients([...ingredients, { id: 0, quantity: '' }]);
    };

    const updateIngredient = (index: number, field: 'id' | 'quantity', value: number | string) => {
        const newIngredients = [...ingredients];
        newIngredients[index] = { ...newIngredients[index], [field]: value };
        setIngredients(newIngredients);
    };

    const removeIngredient = (index: number) => {
        setIngredients(ingredients.filter((_, i) => i !== index));
    };

    async function handleSubmit(formData: FormData) {
        // Filter out invalid ingredients and convert quantity strings to numbers
        const validIngredients = ingredients
            .filter(i => i.id > 0 && parseFloat(i.quantity) > 0)
            .map(i => ({
                id: i.id,
                quantity: parseFloat(i.quantity) || 0
            }));
        formData.append('ingredients', JSON.stringify(validIngredients));

        startTransition(async () => {
            await updateProduct(product.id, formData);
            setOpen(false);
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Pencil className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{t('edit')}</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">{t('form.name')}</Label>
                        <Input
                            id="name"
                            name="name"
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <Label>{t('form.ingredients')}</Label>
                        {ingredients.map((ing, index) => (
                            <div key={index} className="flex gap-2 mt-2 items-end">
                                <div className="flex-1">
                                    <Select
                                        value={ing.id ? ing.id.toString() : ''}
                                        onValueChange={(val) => updateIngredient(index, 'id', parseInt(val))}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder={t('form.selectIngredient')} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {rawMaterials.map((m) => (
                                                <SelectItem key={m.id} value={m.id.toString()}>
                                                    {m.name} ({m.unit.abbreviation})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-32">
                                    <Input
                                        type="number"
                                        step="0.01"
                                        placeholder={t('form.quantity')}
                                        value={ing.quantity}
                                        onChange={(e) => updateIngredient(index, 'quantity', e.target.value)}
                                        required
                                    />
                                </div>
                                <Button type="button" variant="destructive" onClick={() => removeIngredient(index)}>
                                    X
                                </Button>
                            </div>
                        ))}
                        <Button type="button" variant="outline" onClick={addIngredient} className="mt-2">
                            {t('form.addIngredient')}
                        </Button>
                    </div>

                    <Button type="submit" disabled={isPending}>
                        {isPending ? t('form.saving') : t('form.save')}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
