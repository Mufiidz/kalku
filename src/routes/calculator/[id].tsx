import { Title } from "@solidjs/meta";
import { useSearchParams, type RouteProps } from "@solidjs/router";
import {
  For,
  Show,
  createMemo,
  createSignal,
  createStore,
  onSettled,
  untrack,
} from "solid-js";
import { Icon } from "../../components/Icon";
import type { Calculator, CalculatorField } from "../../lib/calculators";
import {
  convertShareValues,
  getCalculator,
  SHARE_UNIT_KEY,
  SHARES_PER_LOT,
  shareUnitInfo,
} from "../../lib/calculators";
import { formatNumber } from "../../lib/format";
import { history, historyActions } from "../../lib/history";

export default function CalculatorPage(props: RouteProps<"/calculator/:id">) {
  const calculator = createMemo(() => getCalculator(props.params.id));

  return (
    <>
      <Title>
        {calculator()
          ? `${calculator()!.name} — kalku.`
          : "Kalkulator — kalku."}
      </Title>
      <Show when={calculator()} keyed fallback={<MissingCalculator />}>
        {(calc) => <CalculatorWorkspace calc={calc} />}
      </Show>
    </>
  );
}

function CalculatorWorkspace(props: { calc: Calculator }) {
  const [searchParams] = useSearchParams();

  // Entri riwayat yang dibuka lewat tombol "Hitung lagi".
  const restoredEntry = untrack(() => {
    const entryId =
      typeof searchParams.entry === "string" ? searchParams.entry : undefined;
    if (!entryId) return undefined;
    return history.items.find(
      (item) => item.id === entryId && item.calculatorId === props.calc.id,
    );
  });

  const initial = untrack(() =>
    restoredEntry
      ? props.calc.valuesFromHistory(restoredEntry)
      : props.calc.defaults(),
  );

  const editingId = restoredEntry?.id ?? null;

  // State numerik untuk kalkulasi
  const [inputs, setInputs] = createStore(initial);

  // State string untuk mempertahankan teks input
  const initialDrafts = untrack(
    () =>
      Object.fromEntries(
        props.calc.fields.map((field) => [
          field.key,
          String(initial[field.key] ?? ""),
        ]),
      ) as Record<string, string>,
  );

  const [inputDrafts, setInputDrafts] = createStore(initialDrafts);

  const [entryName, setEntryName] = createSignal(restoredEntry?.name ?? "");

  const [saved, setSaved] = createSignal(false);
  let savedTimer: ReturnType<typeof setTimeout> | undefined;

  const errors = createMemo(() => props.calc.validate(inputs));

  // Pastikan semua input merupakan angka valid
  const draftsValid = createMemo(() =>
    props.calc.fields.every(
      (field) => parseDecimalInput(inputDrafts[field.key]) !== undefined,
    ),
  );

  const valid = createMemo(
    () => draftsValid() && Object.keys(errors()).length === 0,
  );

  const output = createMemo(() => props.calc.calculate(inputs));

  const unit = createMemo(() => shareUnitInfo(inputs));

  const fieldSuffix = (field: CalculatorField) =>
    field.shareUnit ? unit().label : field.suffix;

  const fieldHint = (field: CalculatorField) => {
    if (!field.shareUnit) return field.hint;
    const value = inputs[field.key] ?? 0;
    const shares = value * unit().perUnit;
    return unit().isLot
      ? `${formatNumber(value)} lot = ${formatNumber(shares)} lembar`
      : `${formatNumber(value)} lembar = ${formatNumber(shares / SHARES_PER_LOT)} lot`;
  };

  onSettled(() => {
    return () => {
      if (savedTimer) clearTimeout(savedTimer);
    };
  });

  const updateField = (key: string, value: string) => {
    const parsed = parseDecimalInput(value);

    // Ganti satuan: konversi angka saham supaya jumlah lembar tetap sama.
    if (key === SHARE_UNIT_KEY && parsed !== undefined) {
      const converted = convertShareValues(props.calc.fields, inputs, parsed);

      setInputs((draft) => {
        for (const [fieldKey, nextValue] of Object.entries(converted)) {
          draft[fieldKey] = nextValue;
        }
        draft[key] = parsed;
      });

      setInputDrafts((draft) => {
        for (const [fieldKey, nextValue] of Object.entries(converted)) {
          draft[fieldKey] = String(nextValue);
        }
        draft[key] = value;
      });

      setSaved(false);
      return;
    }

    // Pertahankan teks asli pengguna
    setInputDrafts((draft) => {
      draft[key] = value;
    });

    // Update nilai numerik hanya jika valid
    if (parsed !== undefined) {
      setInputs((draft) => {
        draft[key] = parsed;
      });
    }

    setSaved(false);
  };

  const reset = () => {
    setInputs((draft) => {
      for (const field of props.calc.fields) {
        draft[field.key] = field.default;
      }
    });

    setInputDrafts((draft) => {
      for (const field of props.calc.fields) {
        draft[field.key] = String(field.default);
      }
    });

    setSaved(false);
  };

  const save = () => {
    if (!valid()) return;

    const name = entryName().trim();
    const entry = {
      ...props.calc.historyEntry({ ...inputs }),
      name: name || undefined,
    };

    if (editingId) {
      historyActions.update(editingId, { ...entry, id: editingId });
    } else {
      historyActions.add(entry);
    }

    setSaved(true);

    if (savedTimer) clearTimeout(savedTimer);

    savedTimer = setTimeout(() => setSaved(false), 4000);
  };

  const saveLabel = createMemo(() => {
    if (editingId) {
      return saved() ? "Riwayat diperbarui" : "Perbarui riwayat";
    }
    return saved() ? "Tersimpan ke riwayat" : "Simpan ke riwayat";
  });

  return (
    <main class="mx-auto w-full max-w-6xl px-5 pt-10 pb-4 sm:px-8 sm:pt-14">
      <a
        href="/#kalkulator"
        class="group inline-flex items-center gap-2 text-xs font-medium text-ink-soft transition-colors hover:text-forest"
      >
        <Icon
          name="arrow-right"
          size={14}
          class="rotate-180 transition-transform duration-300 group-hover:-translate-x-0.5"
        />
        Semua kalkulator
      </a>

      <header class="mt-6 flex flex-col gap-5 border-b border-line/70 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div class="flex items-start gap-4">
          <span
            class="mt-1 grid size-12 shrink-0 place-items-center rounded-2xl border"
            style={{
              color: props.calc.accent,
              "background-color": `${props.calc.accent}14`,
              "border-color": `${props.calc.accent}28`,
            }}
          >
            <Icon name={props.calc.icon} size={23} />
          </span>
          <div>
            <p class="font-mono text-[10px] tracking-[0.18em] text-ink-soft uppercase">
              {props.calc.tagline}
            </p>
            <h1 class="mt-2 font-display text-[clamp(2.7rem,6vw,4.2rem)] leading-[0.92] tracking-tight">
              {props.calc.name}
            </h1>
            <p class="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
              {props.calc.description}
            </p>
          </div>
        </div>

        <div class="flex shrink-0 flex-wrap gap-1.5">
          <For each={props.calc.tags}>
            {(tag) => (
              <span class="rounded-full border border-line/80 bg-paper-soft/60 px-2.5 py-1 text-[11px] font-medium text-ink-soft">
                {tag}
              </span>
            )}
          </For>
        </div>
      </header>

      <div class="mt-7 grid items-start gap-5 lg:grid-cols-[1.12fr_0.88fr]">
        <section class="rounded-4xl border border-line/75 bg-paper-soft/70 p-5 sm:p-7">
          <div class="flex items-center justify-between gap-4">
            <div>
              <h2 class="font-display text-2xl leading-none">Data masukan</h2>
              <p class="mt-1.5 text-xs text-ink-soft">
                Hasil dihitung langsung saat kamu mengetik.
              </p>
            </div>
            <button
              type="button"
              onClick={reset}
              class="inline-flex items-center gap-1.5 rounded-full border border-line/80 px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-ink-soft/50 hover:text-ink"
            >
              <Icon name="reset" size={13} />
              Reset
            </button>
          </div>

          <div class="mt-6 space-y-5">
            <For each={props.calc.fields}>
              {(field) => {
                const error = () => errors()[field.key];
                return (
                  <div>
                    <div class="mb-2 flex items-baseline justify-between gap-3">
                      <label
                        for={
                          field.type === "select"
                            ? undefined
                            : `field-${field.key}`
                        }
                        class="text-xs font-medium text-ink"
                      >
                        {field.label}
                      </label>
                      <Show when={fieldHint(field)}>
                        <span class="text-right text-[10px] text-ink-soft/70">
                          {fieldHint(field)}
                        </span>
                      </Show>
                    </div>

                    <Show
                      when={field.type === "select"}
                      fallback={
                        <div class="relative">
                          <Show when={field.prefix}>
                            <span class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-mono text-xs text-ink-soft/70">
                              {field.prefix}
                            </span>
                          </Show>
                          <input
                            id={`field-${field.key}`}
                            type="text"
                            inputmode="decimal"
                            min={field.min}
                            max={field.max}
                            step={field.step ?? "any"}
                            value={inputs[field.key]}
                            onInput={(event) =>
                              updateField(field.key, event.currentTarget.value)
                            }
                            class={[
                              "w-full rounded-2xl border bg-cream/80 py-3 font-mono text-[15px] text-ink transition-colors outline-none",
                              "focus:border-forest focus:ring-4 focus:ring-forest/8",
                              field.prefix ? "pl-12" : "pl-4",
                              fieldSuffix(field) ? "pr-24" : "pr-4",
                              error()
                                ? "border-clay/60"
                                : "border-line/80 hover:border-line",
                            ]}
                          />
                          <Show when={fieldSuffix(field)}>
                            <span class="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 font-mono text-[11px] text-ink-soft/65">
                              {fieldSuffix(field)}
                            </span>
                          </Show>
                        </div>
                      }
                    >
                      <div
                        class="grid grid-cols-2 gap-1.5 rounded-2xl border border-line/80 bg-cream/80 p-1.5"
                        role="group"
                        aria-label={field.label}
                      >
                        <For each={field.options ?? []}>
                          {(option) => {
                            const active = () =>
                              inputs[field.key] === option.value;
                            return (
                              <button
                                type="button"
                                onClick={() =>
                                  updateField(field.key, String(option.value))
                                }
                                aria-pressed={active() ? "true" : "false"}
                                class={[
                                  "flex flex-col items-center gap-0.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors",
                                  active()
                                    ? "bg-forest text-cream shadow-sm"
                                    : "text-ink-soft hover:bg-sand/40 hover:text-ink",
                                ]}
                              >
                                {option.label}
                                <span
                                  class={[
                                    "font-mono text-[9px] font-normal tracking-wide",
                                    active()
                                      ? "text-cream/60"
                                      : "text-ink-soft/60",
                                  ]}
                                >
                                  {option.description ?? ""}
                                </span>
                              </button>
                            );
                          }}
                        </For>
                      </div>
                    </Show>

                    <Show when={error()}>
                      <p class="mt-1.5 text-[11px] text-clay">{error()}</p>
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>

          <div class="mt-7 flex items-start gap-2.5 rounded-2xl bg-sand/35 px-4 py-3">
            <Icon name="leaf" size={15} class="mt-0.5 shrink-0 text-moss" />
            <p class="text-[11px] leading-relaxed text-ink-soft">
              Semua perhitungan berjalan di browser. Angka yang kamu masukkan
              tidak dikirim ke server mana pun.
            </p>
          </div>
        </section>

        <aside class="lg:sticky lg:top-24">
          <div class="overflow-hidden rounded-4xl bg-forest text-cream shadow-[0_30px_60px_-35px_rgba(20,49,34,0.7)]">
            <div class="relative p-6 sm:p-7">
              <div
                class="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-lime/10 blur-2xl"
                aria-hidden="true"
              />

              <div class="relative flex items-center justify-between gap-3">
                <p class="font-mono text-[10px] tracking-[0.18em] text-cream/55 uppercase">
                  {output().headlineLabel}
                </p>
                <span class="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] text-cream/60 uppercase">
                  <span
                    class="size-1.5 rounded-full"
                    style={{
                      "background-color":
                        output().tone === "positive"
                          ? "#d9e5b8"
                          : output().tone === "negative"
                            ? "#d98d70"
                            : "#b9c4b4",
                    }}
                  />
                  live
                </span>
              </div>

              <p class="numeric relative mt-3 font-mono text-[clamp(1.9rem,4.2vw,2.8rem)] leading-none font-medium tracking-[-0.03em] text-cream">
                {output().headlineValue}
              </p>
              <Show when={output().headlineNote}>
                <p class="relative mt-2.5 text-xs text-cream/60">
                  {output().headlineNote}
                </p>
              </Show>

              <dl class="relative mt-7 space-y-0">
                <For each={output().rows}>
                  {(row) => (
                    <div class="flex items-baseline justify-between gap-5 border-t border-dashed border-cream/15 py-3">
                      <dt class="text-[11px] text-cream/55">{row.label}</dt>
                      <dd
                        class={[
                          "numeric text-right font-mono text-xs font-medium",
                          { "text-lime": row.tone === "positive" },
                          { "text-[#f0b39a]": row.tone === "negative" },
                        ]}
                      >
                        {row.value}
                      </dd>
                    </div>
                  )}
                </For>
              </dl>
            </div>

            <div class="relative border-t border-cream/12 bg-forest-deep/45 p-5 sm:px-7">
              <label
                for="history-name"
                class="flex items-baseline justify-between gap-3 font-mono text-[9px] tracking-[0.12em] text-cream/45 uppercase"
              >
                Nama catatan
                <span class="text-[9px] tracking-normal normal-case text-cream/30">
                  opsional
                </span>
              </label>
              <input
                id="history-name"
                type="text"
                maxlength={60}
                value={entryName()}
                placeholder={props.calc.name}
                onInput={(event) => {
                  setEntryName(event.currentTarget.value);
                  setSaved(false);
                }}
                class="mt-2 w-full rounded-xl border border-cream/15 bg-cream/8 px-3.5 py-2.5 font-mono text-xs text-cream transition-colors outline-none placeholder:text-cream/30 focus:border-lime/60 focus:ring-2 focus:ring-lime/10"
              />
              <Show when={editingId}>
                <p class="mt-2 flex items-center gap-1.5 text-[10px] leading-relaxed text-lime/75">
                  <Icon name="reset" size={11} />
                  Mode perbarui: catatan ini ditimpa, bukan dibuat baru.
                </p>
              </Show>

              <button
                type="button"
                onClick={save}
                disabled={!valid()}
                class={[
                  "group mt-3 flex w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-semibold transition-all",
                  valid()
                    ? "bg-lime text-forest-deep hover:bg-[#e4eecb]"
                    : "cursor-not-allowed bg-cream/10 text-cream/35",
                ]}
              >
                <Icon name={saved() ? "check" : "history"} size={16} />
                {saveLabel()}
              </button>
              <Show when={saved()}>
                <a
                  href="/#riwayat"
                  class="mt-3 flex items-center justify-center gap-1.5 text-xs text-cream/70 transition-colors hover:text-cream"
                >
                  Lihat di halaman riwayat
                  <Icon name="arrow-right" size={13} />
                </a>
              </Show>
              <p class="mt-3 text-center text-[10px] leading-relaxed text-cream/35">
                Simulasi untuk membantu keputusan pribadi, bukan saran
                investasi.
              </p>
            </div>
          </div>

          <div class="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-line/70 bg-paper-soft/50 px-4 py-3">
            <p class="text-[11px] text-ink-soft">
              Hasil berubah otomatis saat input diubah.
            </p>
            <a
              href="/#riwayat"
              class="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-forest"
            >
              Riwayat
              <Icon name="arrow-up-right" size={12} />
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}

function MissingCalculator() {
  return (
    <main class="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-5 text-center">
      <span class="grid size-14 place-items-center rounded-full bg-forest/8 text-forest">
        <Icon name="calculator" size={26} />
      </span>
      <h1 class="mt-5 font-display text-4xl">Kalkulator tidak ditemukan.</h1>
      <p class="mt-3 text-sm leading-relaxed text-ink-soft">
        Mungkin tautannya salah, atau kalkulatornya sudah dipindah. Kembali ke
        daftar untuk memilih yang lain.
      </p>
      <a
        href="/#kalkulator"
        class="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-cream"
      >
        Lihat semua kalkulator
        <Icon name="arrow-right" size={15} />
      </a>
    </main>
  );
}

function parseDecimalInput(value: string): number | undefined {
  const normalized = value.trim().replace(",", ".");

  // Mendukung integer dan desimal, termasuk .5 dan -0.5
  if (!/^-?(?:\d+|\d*\.\d+)$/.test(normalized)) {
    return undefined;
  }

  const parsed = Number(normalized);

  return Number.isFinite(parsed) ? parsed : undefined;
}
