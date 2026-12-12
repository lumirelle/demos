import { type } from 'arktype'

const Customer = type({
  name: '1 <= string <= 80',
  email: 'string.email',
  'age?': '0 <= number.integer <= 120',
})

const Item = type({
  sku: 'string',
  title: '1 <= string <= 120',
  quantity: '1 <= number.integer <= 99',
  price: 'number >= 0',
})

export const Order = type({
  id: 'string.uuid',
  status: "'pending' | 'paid' | 'shipped'",
  customer: Customer,
  items: Item.array().atLeastLength(1).atMostLength(20),
  'tags?': 'string[] <= 10',
  createdAt: 'string.date.iso',
})
