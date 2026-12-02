import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/* O tailwind-merge precisa conhecer as fontes e sombras do tema para não descartá-las
   como se fossem tamanhos de texto ou cores. */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-family': [{ font: ['sans', 'display', 'icon'] }],
      shadow: [{ shadow: ['segment', 'modal', 'menu', 'toast', 'knob', 'focus', 'device'] }],
    },
  },
});

/** Junta classes condicionais e resolve conflitos do Tailwind (a última vence). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
