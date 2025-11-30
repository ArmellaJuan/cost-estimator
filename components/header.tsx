'use client'

import { useTranslations } from 'next-intl';
import { SideMenu } from './side-menu';
import { LanguageSwitcher } from './language-switcher';

export function Header() {
    const t = useTranslations('HomePage');

    return (
        <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-16 items-center justify-between px-4">
                <div className="flex items-center gap-4">
                    <SideMenu />
                    <h1 className="text-xl font-bold hidden sm:block">{t('title')}</h1>
                </div>
                <LanguageSwitcher />
            </div>
        </header>
    );
}
