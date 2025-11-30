'use client'

import { useState, useTransition } from 'react';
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
import { createProduct } from '@/app/actions/products';

interface RawMaterial {
    id: number;
    name: string;
    unit: {
        id: number;
        name: string;
        abbreviation: string;
    };
}

export function AddProductForm({ rawMaterials }: { rawMaterials: RawMaterial[] }) {
    const t = useTranslations('ProductsPage');
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [ingredients, setIngredients] = useState<{ id: number; quantity: string }[]>([]);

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
            await createProduct(formData);
            setOpen(false);
            setIngredients([]);
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>{t('add')}</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{t('add')}</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">{t('form.name')}</Label>
                        <Input id="name" name="name" required />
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
