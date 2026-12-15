import { For } from 'solid-js';

export type IconName =
  | 'average-down'
  | 'dividend'
  | 'target'
  | 'compound'
  | 'leaf'
  | 'arrow-right'
  | 'arrow-up-right'
  | 'chevron-down'
  | 'history'
  | 'trash'
  | 'check'
  | 'lock'
  | 'spark'
  | 'reset'
  | 'calculator';

/**
 * Semua ikon digambar sebagai path supaya cukup satu elemen <path> per baris.
 * Data bentuknya statis, jadi aman dirender berulang di banyak komponen.
 */
const iconPaths: Record<IconName, readonly string[]> = {
  'average-down': ['M4 18 9.5 12.5l3.5 3.5L20 7', 'M20 12V7h-5'],
  dividend: [
    'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
    'M12 7.5v9M14.8 9.3c-.6-.8-1.6-1.3-2.8-1.3-1.7 0-3 1-3 2.4 0 3.4 6 1.7 6 4.7 0 1.3-1.3 2.2-3 2.2-1.3 0-2.4-.5-3-1.4',
  ],
  target: [
    'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
    'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0',
    'M12 3.5V6M12 18v2.5M3.5 12H6M18 12h2.5',
  ],
  compound: [
    'M12 21v-7',
    'M12 14c0-4.5-3-7-7-7 0 4.5 3 7 7 7Z',
    'M12 17c0-3.6 2.4-5.6 5.6-5.6 0 3.6-2.4 5.6-5.6 5.6Z',
  ],
  leaf: [
    'M20 4C10 4 5 8.5 5 15c0 2.8.8 4.3.8 4.3C8 12 13 8 20 4Z',
    'M5 20c1-4 4-7 8-8.5',
  ],
  'arrow-right': ['M4 12h15M13 6l6 6-6 6'],
  'arrow-up-right': ['M7 17 17 7M9 7h8v8'],
  'chevron-down': ['m6 9 6 6 6-6'],
  history: ['M3.5 12a8.5 8.5 0 1 0 2.6-6.1', 'M3.5 4.5V9H8', 'M12 7.5V12l3 2'],
  trash: [
    'M4.5 7h15M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7',
    'M10 11v5M14 11v5',
  ],
  check: ['m5 12.5 4.5 4.5L19 7'],
  lock: [
    'M7.5 10h9a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 17.5v-5A2.5 2.5 0 0 1 7.5 10Z',
    'M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10',
  ],
  spark: [
    'M12 3.5c.6 4.8 3.7 7.9 8.5 8.5-4.8.6-7.9 3.7-8.5 8.5-.6-4.8-3.7-7.9-8.5-8.5 4.8-.6 7.9-3.7 8.5-8.5Z',
  ],
  reset: ['M4 12a8 8 0 1 0 2.4-5.7', 'M4 4.5V9h4.5'],
  calculator: [
    'M7.5 3.5h9A2.5 2.5 0 0 1 19 6v12a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18V6a2.5 2.5 0 0 1 2.5-2.5Z',
    'M8 7.5h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01',
  ],
};

export function Icon(props: {
  name: IconName;
  class?: string;
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={props.size ?? 20}
      height={props.size ?? 20}
      fill="none"
      stroke="currentColor"
      stroke-width={props.strokeWidth ?? 1.6}
      stroke-linecap="round"
      stroke-linejoin="round"
      class={props.class}
      aria-hidden="true"
    >
      <For each={iconPaths[props.name]}>{(path) => <path d={path} />}</For>
    </svg>
  );
}
