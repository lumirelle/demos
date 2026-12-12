import { Event } from '../schemas/arktype/event.ts'
import { Order } from '../schemas/arktype/order.ts'
import { User } from '../schemas/arktype/user.ts'
import type { Check, Parse } from './types.ts'

export const checkUser: Check = (input) => User.allows(input)
export const parseUser: Parse = (input) => User(input)

export const checkOrder: Check = (input) => Order.allows(input)
export const parseOrder: Parse = (input) => Order(input)

export const checkEvent: Check = (input) => Event.allows(input)
export const parseEvent: Parse = (input) => Event(input)
