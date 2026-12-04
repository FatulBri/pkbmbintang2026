import { z } from 'zod';

export const CHAT_MAX_MESSAGE_LENGTH = 500;

export const chatRequestSchema = z.object({
  locale: z.enum(['id', 'en']).optional(),
  pesan: z
    .string({ message: 'Pertanyaan harus berupa teks.' })
    .trim()
    .min(1, 'Pertanyaan tidak boleh kosong.')
    .max(
      CHAT_MAX_MESSAGE_LENGTH,
      `Pertanyaan terlalu panjang. Maksimal ${CHAT_MAX_MESSAGE_LENGTH} karakter.`
    ),
});
