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

export class AverageDownCalculator extends Calculator {
  readonly id = "average-down";
  readonly name = "Average Down";
  readonly tagline = "Turunkan harga rata-rata";
  readonly description =
    "Lihat rata-rata baru dan tambahan modal saat kamu menambah posisi di harga yang lebih rendah.";
  readonly icon: IconName = "average-down";
  readonly accent = "#2f6b4f";
  readonly tags = ["Saham", "Rata-rata", "Posisi"];

  readonly fields = [
    SHARE_UNIT_FIELD,
    {
      key: "shares",
      label: "Jumlah saham saat ini",
      default: 1,
      min: 0.01,
      step: 0.01,
      shareUnit: true,
    },
    {
      key: "averagePrice",
      label: "Harga rata-rata sekarang",
      default: 1_200,
      min: 0.01,
      step: 0.01,
      prefix: "Rp",
      suffix: "/lembar",
    },
    {
      key: "addShares",
      label: "Jumlah saham tambahan",
      default: 1,
      min: 0.01,
      step: 0.01,
      shareUnit: true,
      hint: "Beli di harga pasar saat ini.",
    },
    {
      key: "currentPrice",
      label: "Harga pasar sekarang",
      default: 900,
      min: 0.01,
      step: 0.01,
      prefix: "Rp",
      suffix: "/lembar",
    },
  ] as const;

  calculate(values: InputValues): CalculatorOutput {
    const unit = shareUnitInfo(values);
    const shares = Math.max(0, toShares(values.shares ?? 0, unit));
    const averagePrice = Math.max(0, values.averagePrice ?? 0);
    const currentPrice = Math.max(0, values.currentPrice ?? 0);
    const addShares = Math.max(0, toShares(values.addShares ?? 0, unit));

    // Modal posisi lama dan pembelian tambahan
    const oldCost = shares * averagePrice;
    const addCost = addShares * currentPrice;

    // Total kepemilikan dan modal
    const newShares = shares + addShares;
    const totalCost = oldCost + addCost;

    // Harga rata-rata baru
    const newAverage = newShares > 0 ? totalCost / newShares : 0;

    // Perubahan harga rata-rata dalam persen
    const change =
      averagePrice > 0 ? ((newAverage - averagePrice) / averagePrice) * 100 : 0;

    // Persentase kenaikan harga untuk mencapai break-even
    const neededRise =
      currentPrice > 0 ? ((newAverage - currentPrice) / currentPrice) * 100 : 0;

    const lower = newAverage < averagePrice;

    return {
      headlineLabel: "Rata-rata baru",
      headlineValue: this.rupiah(newAverage),
      headlineNote: `${this.number(newShares)} lembar · ${this.number(newShares / SHARES_PER_LOT)} lot`,
      tone: lower ? "positive" : "neutral",

      rows: [
        {
          label: "Rata-rata lama",
          value: this.rupiah(averagePrice),
        },
        {
          label: "Total saham",
          value: `${this.number(newShares)} lembar`,
          note: `${this.number(shares)} + ${this.number(addShares)} lembar.`,
        },
        {
          label: "Modal posisi lama",
          value: this.rupiah(oldCost),
        },
        {
          label: "Modal tambahan",
          value: this.rupiah(addCost),
          note: `${this.number(addShares)} lembar × ${this.rupiah(currentPrice)}.`,
        },
        {
          label: "Total modal setelah average down",
          value: this.rupiah(totalCost),
          note: `${this.rupiah(oldCost)} + ${this.rupiah(addCost)}.`,
        },
        {
          label: "Perubahan rata-rata",
          value: this.signedPercent(change),
          tone: change < 0 ? "positive" : change > 0 ? "negative" : "neutral",
          note:
            change < 0
              ? "Rata-rata turun."
              : change > 0
                ? "Rata-rata naik."
                : "Rata-rata tidak berubah.",
        },
        {
          label: "Kenaikan yang dibutuhkan",
          value: this.percent(neededRise),
          note: `Dari harga pasar ${this.rupiah(currentPrice)} untuk mencapai break-even.`,
        },
      ],
    };
  }
}
