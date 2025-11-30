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
import { createMaterial } from '@/app/actions/materials';

interface Unit {
    id: number;
    name: string;
    abbreviation: string;
}

export function AddMaterialForm({ units }: { units: Unit[] }) {
    const t = useTranslations('MaterialsPage');
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [selectedUnit, setSelectedUnit] = useState<string>('');

    async function handleSubmit(formData: FormData) {
        startTransition(async () => {
            await createMaterial(formData);
            setOpen(false);
            setSelectedUnit('');
        });
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>{t('add')}</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('add')}</DialogTitle>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">{t('table.name')}</Label>
                        <Input id="name" name="name" required />
                    </div>
                    <div>
                        <Label htmlFor="price">{t('table.price')}</Label>
                        <Input id="price" name="price" type="number" step="0.01" required />
                    </div>
                    <div>
                        <Label htmlFor="quantity">{t('table.quantity')}</Label>
                        <Input id="quantity" name="quantity" type="number" step="0.01" required />
                    </div>
                    <div>
                        <Label htmlFor="unitId">{t('table.unit')}</Label>
                        <Select name="unitId" value={selectedUnit} onValueChange={setSelectedUnit} required>
                            <SelectTrigger>
                                <SelectValue placeholder={t('form.selectUnit')} />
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
                        <Input id="url" name="url" type="url" placeholder="https://..." />
                    </div>
                    <Button type="submit" disabled={isPending}>
                        {isPending ? t('form.saving') : t('form.save')}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
