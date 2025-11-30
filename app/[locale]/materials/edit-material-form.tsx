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
import { updateMaterial } from '@/app/actions/materials';
import { Pencil } from 'lucide-react';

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

export function EditMaterialForm({ material, units }: { material: Material; units: Unit[] }) {
    const t = useTranslations('MaterialsPage');
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [name, setName] = useState(material.name);
    const [price, setPrice] = useState(material.price.toString());
    const [quantity, setQuantity] = useState(material.quantity.toString());
    const [selectedUnit, setSelectedUnit] = useState(material.unit.id.toString());
    const [url, setUrl] = useState(material.url || '');

    async function handleSubmit(formData: FormData) {
        startTransition(async () => {
            await updateMaterial(material.id, formData);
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
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('edit')}</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">{t('table.name')}</Label>
                        <Input
                            id="name"
                            name="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="price">{t('table.price')}</Label>
                        <Input
                            id="price"
                            name="price"
                            type="number"
                            step="0.01"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="quantity">{t('table.quantity')}</Label>
                        <Input
                            id="quantity"
                            name="quantity"
                            type="number"
                            step="0.01"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="unitId">{t('table.unit')}</Label>
                        <Select name="unitId" value={selectedUnit} onValueChange={setSelectedUnit} required>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {(units || []).map((unit) => (
                                    <SelectItem key={unit.id} value={unit.id.toString()}>
                                        {unit.name} ({unit.abbreviation})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <input type="hidden" name="unitId" value={selectedUnit} />
                    </div>
                    <div>
                        <Label htmlFor="url">{t('table.url')}</Label>
                        <Input
                            id="url"
                            name="url"
                            type="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://..."
                        />
                    </div>
                    <Button type="submit" disabled={isPending}>
                        {isPending ? t('form.saving') : t('form.save')}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
