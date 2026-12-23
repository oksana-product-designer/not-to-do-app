import { z } from 'zod'

// One schema for the not-to-do form and the save (PRD section 6, N1).
// It takes the raw text of the fields and returns what the database stores.

const wholeNumber = (max: number, message: string) =>
  z
    .string()
    .trim()
    .regex(/^\d*$/, message)
    .transform((text) => Number(text || 0))
    .refine((n) => n <= max, message)

export const notToDoSchema = z
  .object({
    projectId: z.string().transform((id) => id || null),
    title: z.string().trim().min(1, 'Name the thing you’re avoiding.').max(120, 'Keep it to 120 characters.'),
    when: z
      .string()
      .refine((text) => text === '' || !Number.isNaN(Date.parse(text)), 'Pick a full date and time, or leave it empty.')
      .transform((text) => (text ? new Date(text) : null)),
    activityId: z.string().min(1, 'Pick what you’ll do instead.'),
    hours: wholeNumber(999, 'Use whole hours, up to 999.'),
    minutes: wholeNumber(59, 'Use minutes from 0 to 59.'),
  })
  .transform(({ hours, minutes, ...rest }) => ({ ...rest, estimateMinutes: hours * 60 + minutes || null }))

export type NotToDoInput = z.input<typeof notToDoSchema>
export type NotToDoValues = z.output<typeof notToDoSchema>
