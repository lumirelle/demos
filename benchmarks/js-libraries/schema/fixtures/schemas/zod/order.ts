import * as z from 'zod'

const Customer = z.object({
  name: z.string().min(1).max(80),
  email: z.email(),
  age: z.number().int().min(0).max(120).optional(),
})

const Item = z.object({
  sku: z.string(),
  title: z.string().min(1).max(120),
  quantity: z.number().int().min(1).max(99),
  price: z.number().min(0),
})

export const Order = z.object({
  id: z.uuid(),
  status: z.enum(['pending', 'paid', 'shipped']),
  customer: Customer,
  items: z.array(Item).min(1).max(20),
  tags: z.array(z.string()).max(10).optional(),
  createdAt: z.iso.datetime({ local: true }),
})
