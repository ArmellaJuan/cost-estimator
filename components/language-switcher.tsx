'use client'

import { useTransition } from 'react';
import { useLocale } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export function LanguageSwitcher() {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();

    const switchLanguage = (newLocale: string) => {
        startTransition(() => {
            router.replace(pathname, { locale: newLocale });
        });
    };

    return (
        <div className="flex items-center gap-2">
            <Button
                variant={locale === 'es' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => switchLanguage('es')}
                disabled={isPending}
                className="gap-2"
            >
                <span className="text-lg">🇦🇷</span>
                <span className="hidden sm:inline">ES</span>
            </Button>
            <Button
                variant={locale === 'en' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => switchLanguage('en')}
                disabled={isPending}
                className="gap-2"
            >
                <span className="text-lg">🇺🇸</span>
                <span className="hidden sm:inline">EN</span>
            </Button>
        </div>
    );
}
