import { For } from "solid-js";
import type { Calculator } from "../lib/calculators";
import { Icon } from "./Icon";

export function CalculatorCard(props: { calc: Calculator; index: number }) {
  return (
    <a
      href={`/calculator/${props.calc.id}`}
      class="calc-card group relative flex flex-col overflow-hidden rounded-4xl border border-line/75 bg-cream/75 p-6 sm:p-8"
      style={{ "--calc-accent-shadow": `${props.calc.accent}73` }}
      aria-label={`Buka kalkulator ${props.calc.name}`}
    >
      <div
        class="pointer-events-none absolute -top-16 -right-14 size-44 rounded-full opacity-55 blur-2xl transition-opacity duration-500 group-hover:opacity-80"
        style={{
          "background-color": `${props.calc.accent}22`,
        }}
        aria-hidden="true"
      />

      <div class="relative flex items-start justify-between gap-4">
        <span
          class="grid size-12 place-items-center rounded-2xl border"
          style={{
            color: props.calc.accent,
            "background-color": `${props.calc.accent}14`,
            "border-color": `${props.calc.accent}28`,
          }}
        >
          <Icon name={props.calc.icon} size={23} />
        </span>
        <span class="font-mono text-[11px] tracking-[0.24em] text-ink-soft/60">
          {String(props.index + 1).padStart(2, "0")}
        </span>
      </div>

      <div class="relative mt-6 flex flex-1 flex-col">
        <p class="text-xs font-medium tracking-[0.14em] text-ink-soft uppercase">
          {props.calc.tagline}
        </p>
        <h3 class="mt-2 font-display text-[2rem] leading-none tracking-tight sm:text-[2.35rem]">
          {props.calc.name}
        </h3>
        <p class="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
          {props.calc.description}
        </p>

        <div class="mt-auto flex items-end justify-between gap-4 pt-8">
          <div class="flex flex-wrap gap-1.5">
            <For each={props.calc.tags}>
              {(tag) => (
                <span class="rounded-full border border-line/70 bg-paper/60 px-2.5 py-1 text-[11px] font-medium text-ink-soft">
                  {tag}
                </span>
              )}
            </For>
          </div>
          <span class="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-line/70 text-ink transition-all duration-300 group-hover:border-transparent group-hover:text-cream">
            <span
              class="absolute size-10 scale-75 rounded-full opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100"
              style={{ "background-color": props.calc.accent }}
              aria-hidden="true"
            />
            <Icon
              name="arrow-up-right"
              size={18}
              class="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </a>
  );
}
