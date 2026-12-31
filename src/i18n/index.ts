import { en } from './en.ts';
import { es } from './es.ts';

export const messages = { en, es };
export type Language = keyof typeof messages;
export type Messages = typeof en;
