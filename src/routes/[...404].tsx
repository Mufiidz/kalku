import { Title } from '@solidjs/meta';
import type { RouteDefinition } from '@solidjs/router';
import { httpStatus } from '@solidjs/web';
import { Icon } from '../components/Icon';

export const route = {
  preload: () => httpStatus(404),
} satisfies RouteDefinition;

export default function NotFound() {
  return (
    <main class="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-5 text-center">
      <Title>Halaman tidak ditemukan — kalku.</Title>
      <span class="grid size-14 place-items-center rounded-full bg-forest/8 text-forest">
        <Icon name="leaf" size={26} />
      </span>
      <p class="mt-5 font-mono text-[11px] tracking-[0.2em] text-ink-soft uppercase">
        404 · jalan buntu
      </p>
      <h1 class="mt-2 font-display text-4xl">Halaman ini tidak ada di taman.</h1>
      <p class="mt-3 text-sm leading-relaxed text-ink-soft">
        Tautannya mungkin salah, atau halamannya sudah dipindah. Kembali saja ke
        jalur utama.
      </p>
      <a
        href="/"
        class="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
      >
        Kembali ke beranda
        <Icon name="arrow-right" size={15} />
      </a>
    </main>
  );
}
