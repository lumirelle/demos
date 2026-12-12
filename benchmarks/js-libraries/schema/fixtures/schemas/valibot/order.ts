import * as v from 'valibot'

const Customer = v.object({
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(80)),
  email: v.pipe(v.string(), v.email()),
  age: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(120))),
})

const Item = v.object({
  sku: v.string(),
  title: v.pipe(v.string(), v.minLength(1), v.maxLength(120)),
  quantity: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(99)),
  price: v.pipe(v.number(), v.minValue(0)),
})

export const Order = v.object({
  id: v.pipe(v.string(), v.uuid()),
  status: v.picklist(['pending', 'paid', 'shipped']),
  customer: Customer,
  items: v.pipe(v.array(Item), v.minLength(1), v.maxLength(20)),
  tags: v.optional(v.pipe(v.array(v.string()), v.maxLength(10))),
  createdAt: v.pipe(v.string(), v.isoDateTimeSecond()),
})
