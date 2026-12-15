import type { IconName } from "../../components/Icon";
import {
  Calculator,
  SHARE_UNIT_FIELD,
  SHARES_PER_LOT,
  shareUnitInfo,
  toShares,
  type CalculatorOutput,
  type InputValues,
} from "../calculator";

export class DividendCalculator extends Calculator {
  readonly id = "dividend";
  readonly name = "Dividen";
  readonly tagline = "Berapa dividen yang kamu dapat?";
  readonly description =
    "Hitung total dividen tahunan dan bulanan dari saham yang kamu miliki, lengkap dengan dividend yield sebagai pembanding.";
  readonly icon: IconName = "dividend";
  readonly accent = "#b45f3f";
  readonly tags = ["Dividen", "Passive income", "Yield"];

  readonly fields = [
    SHARE_UNIT_FIELD,
    {
      key: "shares",
      label: "Jumlah saham",
      default: 0,
      min: 0,
      step: 0.01,
      shareUnit: true,
    },
    {
      key: "dividendPerShare",
      label: "Dividen per lembar per tahun",
      default: 0,
      min: 0,
      step: 0.01,
      prefix: "Rp",
    },
    {
      key: "buyPrice",
      label: "Harga beli rata-rata",
      default: 0,
      min: 0,
      step: 0.01,
      prefix: "Rp",
      suffix: "/lembar",
    },
    {
      key: "currentPrice",
      label: "Harga pasar sekarang",
      default: 0,
      min: 0,
      step: 0.01,
      prefix: "Rp",
      suffix: "/lembar",
    },
  ] as const;

  calculate(values: InputValues): CalculatorOutput {
    const unit = shareUnitInfo(values);
    const shares = Math.max(0, toShares(values.shares ?? 0, unit));
    const dps = Math.max(0, values.dividendPerShare ?? 0);
    const buyPrice = Math.max(0, values.buyPrice ?? 0);
    const currentPrice = Math.max(0, values.currentPrice ?? 0);

    const invested = buyPrice * shares;
    const annual = dps * shares;
    const monthly = annual / 12;

    const yieldNow = currentPrice > 0 ? (dps / currentPrice) * 100 : 0;

    const yieldOnCost = buyPrice > 0 ? (dps / buyPrice) * 100 : 0;

    const payback = annual > 0 ? invested / annual : Number.POSITIVE_INFINITY;

    return {
      headlineLabel: "Dividen yang kamu dapat per tahun",
      headlineValue: this.rupiah(annual),
      headlineNote: `${this.rupiah(monthly)} per bulan · Dividend yield ${this.percent(yieldNow)}`,
      tone: annual > 0 ? "positive" : "neutral",
      rows: [
        {
          label: "Jumlah lembar saham",
          value: `${this.number(shares)} lembar`,
          note: `${this.number(shares / SHARES_PER_LOT)} lot · diisi ${this.number(values.shares ?? 0)} ${unit.label}.`,
        },
        {
          label: "Dividen per bulan",
          value: this.rupiah(monthly),
          note: "Rata-rata, sebelum pajak.",
        },
        {
          label: "Dividend yield sekarang",
          value: this.percent(yieldNow),
          note: `Dihitung dari harga pasar ${this.rupiah(currentPrice)}.`,
        },
        {
          label: "Yield on cost",
          value: this.percent(yieldOnCost),
          tone: "positive",
          note: "Imbal hasil berdasarkan harga beli.",
        },
        {
          label: "Total modal",
          value: this.rupiah(invested),
          note: `${this.number(shares)} lembar × ${this.rupiah(buyPrice)}.`,
        },
        {
          label: "Balik modal dari dividen",
          value: Number.isFinite(payback)
            ? `${this.number(payback)} tahun`
            : "—",
          note: "Jika dividen dan harga tidak berubah.",
        },
      ],
    };
  }
}
