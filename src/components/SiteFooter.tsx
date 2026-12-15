import { For } from "solid-js";
import { Icon } from "./Icon";

const footerLinks = [
  { label: "Kalkulator", href: "/#kalkulator" },
  { label: "Riwayat", href: "/#riwayat" },
  { label: "Cara kerja", href: "/#tentang" },
];

export function SiteFooter() {
  return (
    <footer class="mt-20 bg-forest-deep text-cream/80">
      <div class="mx-auto max-w-6xl px-5 pt-14 pb-8 sm:px-8">
        <div class="flex flex-col gap-10 border-b border-cream/12 pb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <div class="flex items-center gap-3">
              <span class="grid size-10 place-items-center rounded-full bg-lime/15 text-lime">
                <Icon name="leaf" size={20} />
              </span>
              <span class="font-display text-4xl leading-none text-cream">
                kalku<span class="text-clay">.</span>
              </span>
            </div>
            <p class="mt-5 max-w-sm text-sm leading-relaxed text-cream/60">
              Kalkulator saham yang tenang. Hitung dulu, baru bertindak — semua
              catatan tetap di perangkatmu.
            </p>
          </div>

          <nav
            class="flex flex-wrap gap-x-6 gap-y-3 text-sm"
            aria-label="Navigasi footer"
          >
            <For each={footerLinks}>
              {(link) => (
                <a class="transition-colors hover:text-cream" href={link.href}>
                  {link.label}
                </a>
              )}
            </For>
            {/* <a
              class="transition-colors hover:text-cream"
              href="https://github.com/solidjs/solid"
              target="_blank"
              rel="noreferrer"
            >
              SolidJS
            </a> */}
          </nav>
        </div>

        <div class="flex flex-col gap-3 pt-6 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} kalku. Dibuat{" "}
            <a class="underline" href="https://mufidz.my.id">
              Mufidz
            </a>{" "}
            untuk hitung-hitungan sendiri.
          </p>
          <p class="inline-flex items-center gap-1.5">
            <Icon name="lock" size={13} />
            Data tersimpan di localStorage browser ini.
          </p>
        </div>
      </div>
    </footer>
  );
}
