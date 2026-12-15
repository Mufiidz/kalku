import type { Calculator } from "../calculator";
import { AverageDownCalculator } from "./average-down";
import { DividendCalculator } from "./dividend";

export { Calculator } from "../calculator";
export type {
  CalculatorField,
  CalculatorOutput,
  HistoryEntry,
  InputValues,
  ResultRow,
  ResultTone,
  StoredInput,
  ValidationErrors,
} from "../calculator";

export {
  convertShareValues,
  SHARE_HINT,
  SHARE_UNIT_FIELD,
  SHARE_UNIT_KEY,
  SHARE_UNIT_OPTIONS,
  SHARES_PER_LOT,
  shareUnitInfo,
  toShares,
} from "../calculator";
export type { FieldOption, ShareUnitInfo } from "../calculator";

export { AverageDownCalculator } from "./average-down";
export { DividendCalculator } from "./dividend";

export const calculators: readonly Calculator[] = [
  new AverageDownCalculator(),
  new DividendCalculator(),
];

export function getCalculator(id: string | undefined): Calculator | undefined {
  return calculators.find((calculator) => calculator.id === id);
}
