import type { IconName } from "../components/Icon";
import { formatNumber, formatPercent, formatRupiah } from "./format";

export type ResultTone = "positive" | "negative" | "neutral";

export interface FieldOption {
  label: string;
  value: number;
  description?: string;
}

export interface CalculatorField {
  key: string;
  label: string;
  hint?: string;
  prefix?: string;
  suffix?: string;
  default: number;
  min?: number;
  max?: number;
  step?: number;
  /** "select" dirender sebagai pilihan tombol, bukan input angka. */
  type?: "number" | "select";
  options?: readonly FieldOption[];
  /**
   * Nilai field diisi dalam satuan saham yang dipilih (lot atau lembar),
   * lalu dikonversi ke lembar sebelum dihitung.
   */
  shareUnit?: boolean;
}

export interface ResultRow {
  label: string;
  value: string;
  note?: string;
  tone?: ResultTone;
}

export interface CalculatorOutput {
  headlineLabel: string;
  headlineValue: string;
  headlineNote?: string;
  tone: ResultTone;
  rows: readonly ResultRow[];
}

export interface StoredInput {
  key: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
}

export interface HistoryEntry {
  id: string;
  /** Nama pilihan pengguna. Kosong berarti tampil dengan nama kalkulator. */
  name?: string;
  calculatorId: string;
  calculatorName: string;
  calculatorIcon: IconName;
  accent: string;
  createdAt: string;
  headlineLabel: string;
  headlineValue: string;
  headlineNote?: string;
  summary: string;
  inputs: StoredInput[];
  rows: readonly ResultRow[];
}

export type InputValues = Record<string, number>;
export type ValidationErrors = Record<string, string>;

/**
 * Satu class induk untuk semua kalkulator.
 *
 * Subclass hanya perlu mendefinisikan metadata, daftar field, dan method
 * `calculate`. Validasi, format angka, ringkasan input, serta pembuatan
 * entri riwayat diwarisi dari class ini (template method pattern).
 */
export abstract class Calculator {
  abstract readonly id: string;
  abstract readonly name: string;
  abstract readonly tagline: string;
  abstract readonly description: string;
  abstract readonly icon: IconName;
  abstract readonly accent: string;
  abstract readonly tags: readonly string[];
  abstract readonly fields: readonly CalculatorField[];

  /** Hitung hasil dari nilai input mentah. */
  abstract calculate(values: InputValues): CalculatorOutput;

  /** Nilai awal form, diambil dari definisi field. */
  defaults(): InputValues {
    const values: InputValues = {};
    for (const field of this.fields) values[field.key] = field.default;
    return values;
  }

  /**
   * Isi ulang nilai form dari entri riwayat ("Hitung lagi").
   * Riwayat lama tanpa pilihan satuan diperlakukan sebagai lembar, dan field
   * `lot` versi lama dipetakan ke field jumlah saham.
   */
  valuesFromHistory(entry: HistoryEntry): InputValues {
    const values = this.defaults();
    const stored = new Map(entry.inputs.map((item) => [item.key, item.value]));
    const hasShareUnit = stored.has(SHARE_UNIT_KEY);

    for (const field of this.fields) {
      const value = stored.get(field.key);
      if (value !== undefined && Number.isFinite(value)) {
        values[field.key] = value;
      }
    }

    const shareField = this.fields.find((field) => field.shareUnit);
    if (shareField && !hasShareUnit) {
      values[SHARE_UNIT_KEY] = 1;
      const legacyLot = stored.get("lot");
      if (legacyLot !== undefined && stored.get(shareField.key) === undefined) {
        values[shareField.key] = legacyLot;
        values[SHARE_UNIT_KEY] = 0;
      }
    }

    return values;
  }

  validate(values: InputValues): ValidationErrors {
    const errors: ValidationErrors = {};
    for (const field of this.fields) {
      const value = values[field.key];
      if (!Number.isFinite(value)) {
        errors[field.key] = "Masukkan angka yang valid.";
        continue;
      }
      if (field.type === "select") {
        if (!field.options?.some((option) => option.value === value)) {
          errors[field.key] = "Pilihan tidak valid.";
        }
        continue;
      }
      const min = field.min ?? 0;
      if (value < min) {
        errors[field.key] =
          min > 0 ? "Harus lebih dari nol." : "Tidak boleh negatif.";
        continue;
      }
      if (field.max !== undefined && value > field.max) {
        errors[field.key] = `Maksimal ${formatNumber(field.max)}.`;
      }
    }
    return errors;
  }

  inputSummary(values: InputValues): string {
    const unit = shareUnitInfo(values);
    return this.fields
      .map((field) => {
        const value = values[field.key];
        if (field.type === "select") {
          const option = field.options?.find((item) => item.value === value);
          return `${field.label}: ${option?.label ?? "—"}`;
        }
        const number = Number.isFinite(value) ? formatNumber(value) : "—";
        const suffix = field.shareUnit ? unit.label : field.suffix;
        return `${field.label}: ${number}${suffix ? ` ${suffix}` : ""}`;
      })
      .join(" · ");
  }

  /** Ubah hasil hitung menjadi record riwayat yang siap disimpan. */
  historyEntry(values: InputValues, createdAt = new Date()): HistoryEntry {
    const output = this.calculate(values);
    const unit = shareUnitInfo(values);
    return {
      id: createId(),
      calculatorId: this.id,
      calculatorName: this.name,
      calculatorIcon: this.icon,
      accent: this.accent,
      createdAt: createdAt.toISOString(),
      headlineLabel: output.headlineLabel,
      headlineValue: output.headlineValue,
      headlineNote: output.headlineNote,
      summary: this.inputSummary(values),
      inputs: this.fields.map((field) => {
        const option =
          field.type === "select"
            ? field.options?.find((item) => item.value === values[field.key])
            : undefined;
        return {
          key: field.key,
          label: field.label,
          value: values[field.key] ?? 0,
          prefix: field.prefix,
          suffix: option
            ? option.label.toLowerCase()
            : field.shareUnit
              ? unit.label
              : field.suffix,
        };
      }),
      rows: output.rows,
    };
  }

  protected rupiah(value: number): string {
    return formatRupiah(value);
  }

  protected percent(value: number): string {
    return formatPercent(value);
  }

  protected number(value: number): string {
    return formatNumber(value);
  }

  protected signedPercent(value: number): string {
    return `${value > 0 ? "+" : ""}${formatPercent(value)}`;
  }
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `calc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const SHARE_HINT = "1 lot = 100 lembar";
export const SHARES_PER_LOT = 100;
export const SHARE_UNIT_KEY = "shareUnit";

export const SHARE_UNIT_OPTIONS: readonly FieldOption[] = [
  { label: "Lot", value: 0, description: "1 lot = 100 lembar" },
  { label: "Lembar", value: 1, description: "Satuan per lembar" },
];

/**
 * Field pilihan satuan saham. Ditaruh paling atas pada kalkulator yang
 * menerima jumlah saham supaya pengguna memilih dulu mau menghitung per
 * lot atau per lembar.
 */
export const SHARE_UNIT_FIELD: CalculatorField = {
  key: SHARE_UNIT_KEY,
  label: "Satuan hitung",
  type: "select",
  options: SHARE_UNIT_OPTIONS,
  default: 0,
  hint: SHARE_HINT,
};

export interface ShareUnitInfo {
  value: number;
  label: "lot" | "lembar";
  perUnit: number;
  isLot: boolean;
}

/** Satuan saham yang sedang dipilih pada nilai input. Default: lot. */
export function shareUnitInfo(values: InputValues): ShareUnitInfo {
  const value = values[SHARE_UNIT_KEY] ?? 0;
  if (value === 1) {
    return { value, label: "lembar", perUnit: 1, isLot: false };
  }
  return { value: 0, label: "lot", perUnit: SHARES_PER_LOT, isLot: true };
}

/** Konversi jumlah dalam satuan terpilih menjadi lembar saham. */
export function toShares(value: number, unit: ShareUnitInfo): number {
  return value * unit.perUnit;
}

/**
 * Konversi semua field saham saat satuan diganti (misalnya lot → lembar),
 * supaya jumlah lembar yang diwakili tetap sama.
 */
export function convertShareValues(
  fields: readonly CalculatorField[],
  values: InputValues,
  nextUnit: number,
): InputValues {
  const previous = shareUnitInfo(values);
  const next = shareUnitInfo({ ...values, [SHARE_UNIT_KEY]: nextUnit });
  const converted: InputValues = {};

  for (const field of fields) {
    if (!field.shareUnit) continue;
    const shares = (values[field.key] ?? 0) * previous.perUnit;
    converted[field.key] = roundShareValue(shares / next.perUnit);
  }

  return converted;
}

function roundShareValue(value: number): number {
  return Math.round(value * 10_000) / 10_000;
}

