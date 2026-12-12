import * as z from 'zod'

export const User = z.object({
  id: z.uuid(),
  name: z.string().min(1).max(80),
  email: z.email(),
  age: z.number().int().min(0).max(120).optional(),
  role: z.enum(['admin', 'editor', 'viewer']),
  tags: z.array(z.string()).max(10).optional(),
})
