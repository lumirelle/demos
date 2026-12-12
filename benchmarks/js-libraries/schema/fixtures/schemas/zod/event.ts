import * as z from 'zod'

const Created = z.object({
  type: z.literal('created'),
  orderId: z.uuid(),
  at: z.iso.datetime({ local: true }),
})

const Paid = z.object({
  type: z.literal('paid'),
  orderId: z.uuid(),
  amount: z.number().positive(),
  at: z.iso.datetime({ local: true }),
})

const Shipped = z.object({
  type: z.literal('shipped'),
  orderId: z.uuid(),
  carrier: z.enum(['dhl', 'ups', 'fedex']),
  tracking: z.string(),
  at: z.iso.datetime({ local: true }),
})

export const Event = z.discriminatedUnion('type', [Created, Paid, Shipped])
