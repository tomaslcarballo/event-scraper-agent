import { z } from 'zod';

export const EventSchema = z.object({
  titulo: z.string().describe('Event title in Spanish'),
  fechaInicio: z.string().describe('Start date in ISO format (YYYY-MM-DD)'),
  fechaFin: z.string().describe('End date in ISO format (YYYY-MM-DD)'),
  categoria: z.string().describe('Event category (e.g., Musica, Teatro, Arte, Club, Fiesta, etc.)'),
  lugar: z.string().describe('Event location/venue name'),
  horario: z.string().describe('Event time as string (e.g., "21:00 - 04:00")'),
  precio: z.string().describe('Price info (e.g., "Entrada: $500", "Free", "Consumición mínima")'),
  imagen: z.string().url().describe('Image URL (will be Vercel Blob URL after processing)'),
  url: z.string().url().describe('Original event URL source'),
  fuente: z.string().describe('Source website name'),
});

export type Event = z.infer<typeof EventSchema>;

export const EventsArraySchema = z.array(EventSchema);
export type Events = z.infer<typeof EventsArraySchema>;
