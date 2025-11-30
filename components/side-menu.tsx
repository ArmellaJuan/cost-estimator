'use client'

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Menu, Home, Package, Layers } from 'lucide-react';

export function SideMenu() {
    const t = useTranslations('Navigation');
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px]">
                <SheetHeader>
                    <SheetTitle>{t('menu')}</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-4 mt-6">
                    <Link
                        href="/"
                        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors"
                        onClick={() => setOpen(false)}
                    >
                        <Home className="h-5 w-5" />
                        <span className="font-medium">{t('home')}</span>
                    </Link>
                    <Link
                        href="/materials"
                        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors"
                        onClick={() => setOpen(false)}
                    >
                        <Layers className="h-5 w-5" />
                        <span className="font-medium">{t('materials')}</span>
                    </Link>
                    <Link
                        href="/products"
                        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors"
                        onClick={() => setOpen(false)}
                    >
                        <Package className="h-5 w-5" />
                        <span className="font-medium">{t('products')}</span>
                    </Link>
                </div>
            </SheetContent>
        </Sheet>
    );
}
