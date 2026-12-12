const uuid = (index: number) => `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`

const roles = ['admin', 'editor', 'viewer'] as const
const statuses = ['pending', 'paid', 'shipped'] as const
const carriers = ['dhl', 'ups', 'fedex'] as const

const at = (index: number) => `2026-12-${String(10 + (index % 10)).padStart(2, '0')}T09:30:00`

const makeUser = (index: number) => ({
  id: uuid(index + 1),
  name: `User ${index}`,
  email: `user${index}@example.com`,
  ...(index % 2 === 0 ? { age: 20 + index } : {}),
  role: roles[index % roles.length]!,
  ...(index % 2 === 0 ? { tags: [`tag-${index}`, 'common'] } : {}),
})

const makeItem = (index: number) => ({
  sku: `SKU-${String(index).padStart(4, '0')}`,
  title: `Item ${index}`,
  quantity: (index % 9) + 1,
  price: Number(((index + 1) * 1.25).toFixed(2)),
})

const makeOrder = (index: number) => ({
  id: uuid(index + 100),
  status: statuses[index % statuses.length]!,
  customer: {
    name: `Customer ${index}`,
    email: `customer${index}@example.com`,
    ...(index % 2 === 0 ? { age: 30 + index } : {}),
  },
  items: Array.from({ length: 10 }, (_, itemIndex) => makeItem(itemIndex)),
  ...(index % 2 === 0 ? { tags: ['priority', `batch-${index}`] } : {}),
  createdAt: at(index),
})

const makeEvent = (index: number) => {
  const variant = index % 3
  if (variant === 0) {
    return { type: 'created' as const, orderId: uuid(index + 200), at: at(index) }
  }
  if (variant === 1) {
    return { type: 'paid' as const, orderId: uuid(index + 200), amount: 10 + index, at: at(index) }
  }
  return {
    type: 'shipped' as const,
    orderId: uuid(index + 200),
    carrier: carriers[index % carriers.length]!,
    tracking: `TRACK-${index}`,
    at: at(index),
  }
}

const userValid = Array.from({ length: 8 }, (_, index) => makeUser(index))
const orderValid = Array.from({ length: 8 }, (_, index) => makeOrder(index))
const eventValid = Array.from({ length: 8 }, (_, index) => makeEvent(index))

const orderInvalidEarly = orderValid.map((order, index) => ({ ...order, id: index }))

const orderInvalidLate = orderValid.map((order) => ({
  ...order,
  items: order.items.map((item, index) =>
    index === order.items.length - 1 ? { ...item, quantity: 0 } : item),
}))

const eventInvalid = Array.from({ length: 8 }, (_, index) => ({
  type: 'paid' as const,
  orderId: uuid(index + 300),
  amount: 0,
  at: at(index),
}))

export const payloads = {
  userValid,
  orderValid,
  orderInvalidEarly,
  orderInvalidLate,
  eventValid,
  eventInvalid,
} as const

export type PayloadKey = keyof typeof payloads
