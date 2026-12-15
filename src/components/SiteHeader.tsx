import { useLocation } from '@solidjs/router';
import { For } from 'solid-js';
import { Icon } from './Icon';

const links = [
  { label: 'Kalkulator', href: '/#kalkulator' },
  { label: 'Riwayat', href: '/#riwayat' },
  { label: 'Tentang', href: '/#tentang' },
];

export function SiteHeader() {
  const location = useLocation();
  const onCalculator = () => location.pathname.startsWith('/calculator');

  return (
    <header class="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-xl">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <a href="/" class="group flex items-center gap-2.5" aria-label="kalku, ke halaman utama">
          <span class="grid size-9 place-items-center rounded-full bg-forest text-lime transition-transform duration-300 group-hover:-rotate-12">
            <Icon name="leaf" size={19} />
          </span>
          <span class="font-display text-[27px] leading-none tracking-tight">
            kalku<span class="text-clay">.</span>
          </span>
        </a>

        <nav class="hidden items-center gap-0.5 md:flex" aria-label="Navigasi utama">
          <For each={links}>
            {(link) => (
              <a
                href={link.href}
                class={[
                  'rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-sand/50 hover:text-ink',
                  { 'bg-sand/50 text-ink': link.label === 'Kalkulator' && onCalculator() },
                ]}
              >
                {link.label}
              </a>
            )}
          </For>
        </nav>

        <a
          href="/#kalkulator"
          class="group inline-flex items-center gap-2 rounded-full bg-forest py-2 pr-2 pl-4 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
        >
          <span class="hidden sm:inline">Mulai hitung</span>
          <span class="sm:hidden">Hitung</span>
          <span class="grid size-7 place-items-center rounded-full bg-lime/15 text-lime transition-transform duration-300 group-hover:translate-x-0.5">
            <Icon name="arrow-right" size={15} />
          </span>
        </a>
      </div>
    </header>
  );
}
