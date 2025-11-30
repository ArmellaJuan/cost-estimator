import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

export default async function HomePage() {
  const t = await getTranslations('HomePage');
  const nav = await getTranslations('Navigation');

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2 bg-background text-foreground">
      <main className="flex flex-col items-center justify-center w-full flex-1 px-20 text-center">
        <h1 className="text-6xl font-bold">
          {t('title')}
        </h1>
        <p className="mt-3 text-2xl text-muted-foreground">
          {t('subtitle')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 sm:w-full">
          <Link href="/materials" className="p-6 mt-6 text-left border rounded-xl hover:border-primary transition-colors w-96">
            <h3 className="text-2xl font-bold">{nav('materials')} &rarr;</h3>
            <p className="mt-4 text-xl text-muted-foreground">Administra tus ingredientes y precios.</p>
          </Link>
          <Link href="/products" className="p-6 mt-6 text-left border rounded-xl hover:border-primary transition-colors w-96">
            <h3 className="text-2xl font-bold">{nav('products')} &rarr;</h3>
            <p className="mt-4 text-xl text-muted-foreground">Crea productos y calcula costos.</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
