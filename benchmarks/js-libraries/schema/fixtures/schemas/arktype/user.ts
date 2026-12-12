import { type } from 'arktype'

export const User = type({
  id: 'string.uuid',
  name: '1 <= string <= 80',
  email: 'string.email',
  'age?': '0 <= number.integer <= 120',
  role: "'admin' | 'editor' | 'viewer'",
  'tags?': 'string[] <= 10',
})
