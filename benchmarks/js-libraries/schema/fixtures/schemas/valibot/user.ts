import * as v from 'valibot'

export const User = v.object({
  id: v.pipe(v.string(), v.uuid()),
  name: v.pipe(v.string(), v.minLength(1), v.maxLength(80)),
  email: v.pipe(v.string(), v.email()),
  age: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(120))),
  role: v.picklist(['admin', 'editor', 'viewer']),
  tags: v.optional(v.pipe(v.array(v.string()), v.maxLength(10))),
})
