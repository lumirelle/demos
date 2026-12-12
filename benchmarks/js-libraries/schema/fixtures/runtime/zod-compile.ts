import { Event } from '../schemas/zod-compile/event.ts'
import { Order } from '../schemas/zod-compile/order.ts'
import { User } from '../schemas/zod-compile/user.ts'
import type { Check, Parse } from './types.ts'

export const checkUser: Check = (input) => User.validate(input)
export const parseUser: Parse = (input) => User.safeParse(input)

export const checkOrder: Check = (input) => Order.validate(input)
export const parseOrder: Parse = (input) => Order.safeParse(input)

export const checkEvent: Check = (input) => Event.validate(input)
export const parseEvent: Parse = (input) => Event.safeParse(input)
