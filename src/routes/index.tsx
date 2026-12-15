import { Title } from "@solidjs/meta";
import { For } from "solid-js";
import { CalculatorCard } from "../components/CalculatorCard";
import { HistoryPanel } from "../components/HistoryPanel";
import { Icon } from "../components/Icon";
import { calculators } from "../lib/calculators";

const tickerItems = calculators.map((e) => e.name);

const steps = [
  {
    number: "01",
    title: "Isi angkanya",
    body: "Form dibuat sesederhana mungkin. Cukup masukkan harga, per lot atau per lembar, dan asumsi yang kamu punya.",
  },
  {
    number: "02",
    title: "Baca hasilnya",
    body: "Angka utama muncul besar, detail perhitungannya tersusun rapi di bawahnya. Tidak ada yang disembunyikan.",
  },
  {
    number: "03",
    title: "Simpan ke riwayat",
    body: "Tekan simpan, dan hasilnya turun ke riwayat di halaman utama. Bisa dibuka lagi kapan saja.",
  },
];

export default function Home() {
  return (
    <main>
      <Title>kalku. — kalkulator saham yang tenang</Title>

      <section class="relative overflow-hidden">
        <div
          class="pointer-events-none absolute top-8 left-[8%] hidden text-forest/15 lg:block"
          aria-hidden="true"
        >
          <Icon name="leaf" size={150} strokeWidth={0.7} />
        </div>
        <div
          class="pointer-events-none absolute top-24 right-[6%] hidden rotate-12 text-clay/12 lg:block"
          aria-hidden="true"
        >
          <Icon name="spark" size={110} strokeWidth={0.7} />
        </div>
        <div
          class="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-105 w-180 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(217,229,184,0.5),transparent_65%)] blur-2xl"
          aria-hidden="true"
        />

        <div class="relative mx-auto max-w-4xl px-5 pt-16 pb-20 text-center sm:px-8 sm:pt-24 sm:pb-24">
          <p class="animate-rise inline-flex items-center gap-2 rounded-full border border-line/80 bg-paper-soft/75 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] text-ink-soft uppercase">
            <span class="relative flex size-1.5">
              <span class="absolute inline-flex size-full animate-ping rounded-full bg-moss opacity-70" />
              <span class="relative inline-flex size-1.5 rounded-full bg-forest" />
            </span>
            Beta · kalkulator saham pribadi
          </p>

          <h1 class="animate-rise-1 mt-7 font-display text-[clamp(3.3rem,9.4vw,7rem)] leading-[0.9] tracking-tight">
            Hitung pelan-pelan,
            <span class="mt-1 block text-forest">
              beli dengan <span class="text-clay italic">tenang.</span>
            </span>
          </h1>

          <p class="animate-rise-2 mx-auto mt-7 max-w-xl text-[15px] leading-relaxed text-ink-soft sm:text-base">
            Average down, dividen, target jual, sampai compounding — dalam satu
            tempat yang tidak buru-buru. Tanpa akun, tanpa data yang dikirim ke
            mana-mana.
          </p>

          <div class="animate-rise-3 mt-9 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#kalkulator"
              class="group inline-flex items-center gap-2.5 rounded-full bg-forest py-3 pr-3 pl-6 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
            >
              Mulai menghitung
              <span class="grid size-7 place-items-center rounded-full bg-lime/15 text-lime transition-transform duration-300 group-hover:translate-x-0.5">
                <Icon name="arrow-right" size={15} />
              </span>
            </a>
            <a
              href="/#riwayat"
              class="inline-flex items-center gap-2 rounded-full border border-line/90 bg-paper-soft/50 px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-ink-soft/50"
            >
              <Icon name="history" size={16} />
              Lihat riwayat
            </a>
          </div>

          <div class="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-[10px] tracking-[0.14em] text-ink-soft/70 uppercase">
            <span>{calculators.length} kalkulator</span>
            <span class="hidden size-1 rounded-full bg-line sm:block" />
            <span>100% di browser</span>
            <span class="hidden size-1 rounded-full bg-line sm:block" />
            <span>0 akun</span>
          </div>
        </div>
      </section>

      <div class="overflow-hidden border-y border-line/70 bg-paper-soft/40">
        <div class="ticker flex w-max items-center py-3" aria-hidden="true">
          <Ticker />
          <Ticker />
        </div>
      </div>

      <section
        id="kalkulator"
        class="mx-auto max-w-6xl scroll-mt-24 px-5 pt-20 sm:px-8 sm:pt-24"
      >
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-ink-soft uppercase">
              <Icon name="calculator" size={14} />
              Menu kalkulator
            </p>
            <h2 class="mt-3 font-display text-4xl leading-none tracking-tight sm:text-5xl">
              Pilih yang mau dihitung.
            </h2>
          </div>
          <p class="max-w-xs text-sm leading-relaxed text-ink-soft sm:text-right">
            {calculators.length} kalkulator untuk keputusan yang lebih tenang.
            Hasilnya bisa langsung disimpan ke riwayat.
          </p>
        </div>

        <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:gap-5">
          <For each={calculators}>
            {(calculator, index) => (
              <CalculatorCard calc={calculator} index={index()} />
            )}
          </For>
        </div>

        <div class="mt-5 flex flex-col items-start justify-between gap-4 rounded-3xl border border-forest/15 bg-forest px-5 py-5 text-cream sm:flex-row sm:items-center sm:px-7">
          <div class="flex items-start gap-3.5">
            <span class="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-lime/15 text-lime">
              <Icon name="lock" size={17} />
            </span>
            <div>
              <p class="text-sm font-medium">
                Tidak ada yang dikirim ke server.
              </p>
              <p class="mt-1 text-xs leading-relaxed text-cream/60">
                Riwayat hitungan tinggal di localStorage browser ini. Kamu bisa
                menghapusnya kapan saja dari halaman riwayat.
              </p>
            </div>
          </div>
          <span class="rounded-full border border-cream/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-cream/50 uppercase">
            localStorage only
          </span>
        </div>
      </section>

      <HistoryPanel />

      <section
        id="tentang"
        class="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24 sm:px-8"
      >
        <div class="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p class="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-ink-soft uppercase">
              <Icon name="spark" size={14} />
              Cara kerja
            </p>
            <h2 class="mt-3 font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl">
              Tiga langkah,
              <span class="block text-forest italic">tanpa ribet.</span>
            </h2>
            <p class="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
              kalku dibuat untuk hitungan pribadi yang sering diulang: average
              down, cek dividen, atau menentukan harga jual. Semuanya selesai di
              browser.
            </p>

            <div class="mt-8 rounded-3xl border border-line/75 bg-cream/70 p-5">
              <p class="font-display text-2xl leading-tight">
                “Angka yang jelas membuat keputusan terasa lebih ringan.”
              </p>
              <p class="mt-3 font-mono text-[10px] tracking-[0.16em] text-ink-soft/70 uppercase">
                Catatan dari kalku
              </p>
            </div>
          </div>

          <ol class="space-y-3">
            <For each={steps}>
              {(step) => (
                <li class="group flex gap-5 rounded-3xl border border-line/70 bg-paper-soft/55 p-5 transition-colors hover:border-line sm:p-6">
                  <span class="font-mono text-[11px] tracking-[0.16em] text-clay/80">
                    {step.number}
                  </span>
                  <div>
                    <h3 class="font-display text-2xl leading-none">
                      {step.title}
                    </h3>
                    <p class="mt-2.5 max-w-md text-sm leading-relaxed text-ink-soft">
                      {step.body}
                    </p>
                  </div>
                </li>
              )}
            </For>
            <li class="flex flex-wrap items-center justify-between gap-4 px-1 pt-3">
              <p class="text-xs text-ink-soft">
                Mulai dari yang paling sering kamu pakai.
              </p>
              <a
                href="/calculator/average-down"
                class="group inline-flex items-center gap-2 text-sm font-medium text-forest"
              >
                Coba average down
                <Icon
                  name="arrow-right"
                  size={15}
                  class="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </a>
            </li>
          </ol>
        </div>
      </section>
    </main>
  );
}

function Ticker() {
  return (
    <div class="flex shrink-0 items-center">
      <For each={[...tickerItems, ...tickerItems]}>
        {(item) => (
          <span class="flex items-center gap-8 pr-8 font-mono text-[10px] tracking-[0.2em] text-ink-soft/55 uppercase">
            {item}
            <Icon name="leaf" size={12} class="text-moss/70" />
          </span>
        )}
      </For>
    </div>
  );
}
