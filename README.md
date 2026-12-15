# kalku.

Kalkulator saham pribadi dengan tampilan hangat ala taman: krem, hijau hutan,
dan tipografi serif. Dibuat dengan **SolidJS 2.0**, **Tailwind CSS v4**, dan
**localStorage** — tanpa backend dan tanpa akun.

## Kalkulator

| Kalkulator       | Hasil utama                                   |
| ---------------- | --------------------------------------------- |
| Average Down     | Rata-rata harga baru setelah menambah posisi  |
| Dividen          | Total dividen tahunan/bulanan + dividend yield |
| Target Jual      | Harga jual minimum setelah fee & target profit |
| Compound Growth  | Perkiraan nilai akhir dari setoran rutin      |

Semua hasil dihitung langsung saat input diketik. Tekan **Simpan ke riwayat**
untuk menyimpan hasil ke halaman utama. Sebelum menyimpan, kamu bisa mengisi
**Nama catatan** (opsional); jika dikosongkan, riwayat tetap tampil dengan
nama kalkulator seperti sebelumnya. Riwayat disimpan di
`localStorage` dengan key `kalku.history.v1` (maksimal 60 catatan) dan bisa
difilter, dibuka detailnya, dihapus satu per satu, atau dihapus semua.

Tombol **Hitung lagi** pada detail riwayat membuka kalkulator dengan seluruh
input, satuan, dan nama catatan terisi ulang. Dalam mode ini tombol simpan
berubah menjadi **Perbarui riwayat**: catatan yang sama diperbarui (tanpa
menambah entri baru) dan waktu pembuatannya dipertahankan.

### Satuan lot atau lembar

Kalkulator yang memakai jumlah saham (Average Down, Dividen, Target Jual)
punya pilihan **Satuan hitung** di paling atas form:

- **Lot** — 1 lot dihitung 100 lembar.
- **Lembar** — angka dipakai apa adanya.

Saat satuan diganti, angka saham yang sudah diisi ikut dikonversi supaya
jumlah lembarnya tidak berubah. Harga tetap selalu dalam Rupiah per lembar.
Field bertanda `shareUnit: true` di metadata kalkulator akan otomatis
memakai label satuan terpilih, dan pilihan satuan disimpan juga di ringkasan
riwayat.

## Menjalankan

```bash
bun install
bun run dev       # http://localhost:3000
bun run build     # output statis di dist/client
bun run serve     # preview hasil build
bun run test      # vitest
```

## Struktur

```
src/
  lib/
    calculator.ts    # abstract Calculator + tipe bersama
    calculators/
      average-down.ts
      dividend.ts
      target-sell.ts
      compound.ts
      index.ts       # registry + export
    history.ts       # store riwayat + sinkronisasi localStorage
    format.ts        # format Rupiah, persen, tanggal
  components/
    CalculatorCard.tsx
    HistoryPanel.tsx
    Icon.tsx
    SiteHeader.tsx
    SiteFooter.tsx
  routes/
    index.tsx            # hero, menu kalkulator, riwayat, cara kerja
    calculator/[id].tsx  # form + panel hasil + simpan
```

## Inheritance di web

Bisa, dan di proyek ini dipakai untuk menghindari duplikasi logika. Semua
kalkulator mewarisi satu class abstrak:

```ts
export abstract class Calculator {
  abstract readonly id: string;
  abstract readonly fields: readonly CalculatorField[];
  abstract calculate(values: InputValues): CalculatorOutput;

  defaults() { /* dari fields */ }
  validate(values) { /* validasi seragam */ }
  historyEntry(values) { /* template method untuk riwayat */ }
}
```

Setiap kalkulator cukup menjadi subclass:

```ts
export class AverageDownCalculator extends Calculator {
  readonly id = 'average-down';
  readonly fields = [/* ... */];

  calculate(values) {
    // ...
  }
}
```

`defaults()`, `validate()`, format angka, ringkasan input, dan pembuatan
entri riwayat semuanya diwarisi. Untuk menambah kalkulator baru: buat satu
subclass di file sendiri (misalnya `lib/calculators/position-size.ts`),
daftarkan di `lib/calculators/index.ts`, lalu buat perhitungannya. Halaman
`/calculator/:id` otomatis menyesuaikan form dan panel hasil dari metadata
calculator tersebut.

Catatan implementasi Solid 2.0: hasil kalkulator memakai
`createMemo(() => calc.calculate(inputs))` dengan pembacaan store langsung,
bukan `snapshot()` di dalam memo, agar perubahan tiap field ikut terlacak.
Sinkronisasi localStorage memakai `createEffect(() => JSON.stringify(...))`
sehingga pembacaan store terjadi di fase compute dan penulisan storage di
fase apply.
