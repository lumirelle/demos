import * as v from 'valibot'

const Created = v.object({
  type: v.literal('created'),
  orderId: v.pipe(v.string(), v.uuid()),
  at: v.pipe(v.string(), v.isoDateTimeSecond()),
})

const Paid = v.object({
  type: v.literal('paid'),
  orderId: v.pipe(v.string(), v.uuid()),
  amount: v.pipe(v.number(), v.gtValue(0)),
  at: v.pipe(v.string(), v.isoDateTimeSecond()),
})

const Shipped = v.object({
  type: v.literal('shipped'),
  orderId: v.pipe(v.string(), v.uuid()),
  carrier: v.picklist(['dhl', 'ups', 'fedex']),
  tracking: v.string(),
  at: v.pipe(v.string(), v.isoDateTimeSecond()),
})

export const Event = v.variant('type', [Created, Paid, Shipped])
