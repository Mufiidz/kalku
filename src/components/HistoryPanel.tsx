import { For, Show, createMemo, createSignal } from 'solid-js';
import type { HistoryEntry } from '../lib/calculators';
import { calculators } from '../lib/calculators';
import { formatDateTime, formatRelativeTime } from '../lib/format';
import { history, historyActions } from '../lib/history';
import { Icon } from './Icon';

export function HistoryPanel() {
  const [filter, setFilter] = createSignal('all');
  const [openId, setOpenId] = createSignal<string | null>(null);
  const [confirmClear, setConfirmClear] = createSignal(false);

  const filtered = createMemo(() => {
    const active = filter();
    if (active === 'all') return history.items;
    return history.items.filter((entry) => entry.calculatorId === active);
  });

  const countFor = (calculatorId: string) =>
    calculatorId === 'all'
      ? history.items.length
      : history.items.filter((entry) => entry.calculatorId === calculatorId).length;

  const toggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  const remove = (id: string) => {
    if (openId() === id) setOpenId(null);
    historyActions.remove(id);
  };

  const clearAll = () => {
    setOpenId(null);
    setConfirmClear(false);
    historyActions.clear();
  };

  return (
    <section id="riwayat" class="mx-auto w-full max-w-6xl scroll-mt-24 px-5 pt-24 sm:px-8">
      <div class="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p class="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.22em] text-ink-soft uppercase">
            <Icon name="history" size={14} />
            Jejak hitungan
          </p>
          <h2 class="mt-3 font-display text-4xl leading-none tracking-tight sm:text-5xl">
            Riwayatmu, di sini.
          </h2>
          <p class="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
            Setiap hitungan yang kamu simpan akan tercatat di bawah ini. Disimpan
            di localStorage, jadi tetap ada saat halaman ditutup.
          </p>
        </div>

        <div class="flex items-center gap-2 rounded-full border border-line/70 bg-paper-soft/70 px-4 py-2">
          <span class="size-1.5 rounded-full bg-moss" />
          <span class="font-mono text-xs text-ink-soft">
            {history.items.length} catatan tersimpan
          </span>
        </div>
      </div>

      <div class="mt-8 overflow-hidden rounded-4xl border border-line/75 bg-paper-soft/65">
        <div class="flex flex-col gap-3 border-b border-line/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter riwayat">
            <button
              type="button"
              onClick={() => setFilter('all')}
              aria-pressed={filter() === 'all' ? 'true' : 'false'}
              class={[
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                filter() === 'all'
                  ? 'border-forest bg-forest text-cream'
                  : 'border-line/80 bg-transparent text-ink-soft hover:border-ink-soft/50 hover:text-ink',
              ]}
            >
              Semua
              <span class="font-mono text-[10px] opacity-70">{countFor('all')}</span>
            </button>
            <For each={calculators}>
              {(calculator) => (
                <button
                  type="button"
                  onClick={() => setFilter(calculator.id)}
                  aria-pressed={filter() === calculator.id ? 'true' : 'false'}
                  class={[
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                    filter() === calculator.id
                      ? 'border-forest bg-forest text-cream'
                      : 'border-line/80 bg-transparent text-ink-soft hover:border-ink-soft/50 hover:text-ink',
                  ]}
                >
                  {calculator.name}
                  <span class="font-mono text-[10px] opacity-70">
                    {countFor(calculator.id)}
                  </span>
                </button>
              )}
            </For>
          </div>

          <Show when={history.items.length > 0}>
            <div class="flex items-center gap-2 text-xs">
              <Show
                when={confirmClear()}
                fallback={
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-ink-soft transition-colors hover:bg-clay/10 hover:text-clay"
                  >
                    <Icon name="trash" size={14} />
                    Hapus semua
                  </button>
                }
              >
                <span class="text-ink-soft">Yakin hapus semua?</span>
                <button
                  type="button"
                  onClick={clearAll}
                  class="rounded-full bg-clay px-3 py-1.5 font-medium text-cream transition-colors hover:bg-clay/90"
                >
                  Ya, hapus
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  class="rounded-full px-2 py-1.5 text-ink-soft transition-colors hover:text-ink"
                >
                  Batal
                </button>
              </Show>
            </div>
          </Show>
        </div>

        <Show
          when={filtered().length > 0}
          fallback={
            <div class="flex flex-col items-center justify-center px-6 py-16 text-center">
              <span class="grid size-14 place-items-center rounded-full bg-forest/8 text-forest">
                <Icon name="leaf" size={26} />
              </span>
              <p class="mt-5 font-display text-2xl">
                {history.items.length === 0
                  ? 'Belum ada jejak hitungan.'
                  : 'Belum ada riwayat di filter ini.'}
              </p>
              <p class="mt-2 max-w-sm text-sm text-ink-soft">
                {history.items.length === 0
                  ? 'Pilih satu kalkulator, isi angkanya, lalu simpan hasilnya supaya muncul di sini.'
                  : 'Coba pilih kalkulator lain atau kembali ke semua riwayat.'}
              </p>
              <Show
                when={history.items.length > 0}
                fallback={
                  <a
                    href="/#kalkulator"
                    class="mt-5 inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
                  >
                    Pilih kalkulator
                    <Icon name="arrow-right" size={15} />
                  </a>
                }
              >
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  class="mt-5 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink-soft/60"
                >
                  Lihat semua riwayat
                </button>
              </Show>
            </div>
          }
        >
          <ul>
            <For each={filtered()}>
              {(entry) => (
                <HistoryRow
                  entry={entry}
                  open={openId() === entry.id}
                  onToggle={() => toggle(entry.id)}
                  onRemove={() => remove(entry.id)}
                />
              )}
            </For>
          </ul>
        </Show>
      </div>

      <p class="mt-3 px-1 text-right font-mono text-[10px] tracking-wide text-ink-soft/60">
        Maksimal 60 catatan terakhir · kalku.history.v1
      </p>
    </section>
  );
}

function HistoryRow(props: {
  entry: HistoryEntry;
  open: boolean;
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <li class="border-b border-line/60 last:border-b-0">
      <button
        type="button"
        onClick={() => props.onToggle()}
        aria-expanded={props.open ? 'true' : 'false'}
        class="flex w-full items-center gap-3.5 px-4 py-4 text-left transition-colors hover:bg-sand/25 sm:gap-4 sm:px-5"
      >
        <span
          class="grid size-10 shrink-0 place-items-center rounded-xl border"
          style={{
            color: props.entry.accent,
            'background-color': `${props.entry.accent}12`,
            'border-color': `${props.entry.accent}26`,
          }}
        >
          <Icon name={props.entry.calculatorIcon} size={18} />
        </span>

        <span class="min-w-0 flex-1">
          <span class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span class="text-sm font-semibold">
              {props.entry.name || props.entry.calculatorName}
            </span>
            <Show when={props.entry.name}>
              <span class="rounded-full border border-line/70 bg-sand/40 px-1.5 py-0.5 font-mono text-[9px] tracking-wide text-ink-soft/80">
                {props.entry.calculatorName}
              </span>
            </Show>
            <span class="font-mono text-[10px] text-ink-soft/70">
              {formatRelativeTime(props.entry.createdAt)}
            </span>
          </span>
          <span class="mt-0.5 block truncate font-mono text-[11px] text-ink-soft/80">
            {props.entry.summary}
          </span>
        </span>

        <span class="hidden shrink-0 text-right sm:block">
          <span class="numeric block font-mono text-sm font-medium">
            {props.entry.headlineValue}
          </span>
          <span class="block text-[10px] text-ink-soft/70">
            {props.entry.headlineLabel}
          </span>
        </span>

        <span class="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft">
          <Icon
            name="chevron-down"
            size={17}
            class={
              props.open
                ? 'rotate-180 transition-transform duration-300'
                : 'transition-transform duration-300'
            }
          />
        </span>
      </button>

      <Show when={props.open}>
        <div class="border-t border-line/50 bg-paper/45 px-4 py-5 sm:px-5">
          <div class="flex flex-wrap items-start justify-between gap-3 sm:hidden">
            <div>
              <p class="numeric font-mono text-xl font-medium">
                {props.entry.headlineValue}
              </p>
              <p class="text-[11px] text-ink-soft">{props.entry.headlineLabel}</p>
            </div>
          </div>

          <dl class="mt-1 grid gap-x-8 gap-y-4 sm:mt-0 sm:grid-cols-2">
            <For each={props.entry.rows}>
              {(row) => (
                <div class="flex items-baseline justify-between gap-4 border-b border-dashed border-line/60 pb-2">
                  <dt class="text-xs text-ink-soft">{row.label}</dt>
                  <dd
                    class={[
                      'numeric text-right font-mono text-xs font-medium',
                      { 'text-forest': row.tone === 'positive' },
                      { 'text-clay': row.tone === 'negative' },
                    ]}
                  >
                    {row.value}
                  </dd>
                </div>
              )}
            </For>
          </dl>

          <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p class="font-mono text-[10px] text-ink-soft/60">
              {formatDateTime(props.entry.createdAt)}
            </p>
            <div class="flex items-center gap-2">
              <a
                href={`/calculator/${props.entry.calculatorId}?entry=${encodeURIComponent(props.entry.id)}`}
                class="inline-flex items-center gap-1.5 rounded-full border border-line/80 px-3 py-1.5 text-xs font-medium transition-colors hover:border-forest/50 hover:text-forest"
              >
                Hitung lagi
                <Icon name="arrow-up-right" size={13} />
              </a>
              <button
                type="button"
                onClick={() => props.onRemove()}
                class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-ink-soft transition-colors hover:bg-clay/10 hover:text-clay"
              >
                <Icon name="trash" size={13} />
                Hapus
              </button>
            </div>
          </div>
        </div>
      </Show>
    </li>
  );
}
