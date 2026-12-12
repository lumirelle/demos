import { type } from 'arktype'

const Created = type({
  type: "'created'",
  orderId: 'string.uuid',
  at: 'string.date.iso',
})

const Paid = type({
  type: "'paid'",
  orderId: 'string.uuid',
  amount: 'number > 0',
  at: 'string.date.iso',
})

const Shipped = type({
  type: "'shipped'",
  orderId: 'string.uuid',
  carrier: "'dhl' | 'ups' | 'fedex'",
  tracking: 'string',
  at: 'string.date.iso',
})

export const Event = Created.or(Paid).or(Shipped)
