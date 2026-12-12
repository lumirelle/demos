import * as v from 'valibot'
import { Event } from '../schemas/valibot/event.ts'
import { Order } from '../schemas/valibot/order.ts'
import { User } from '../schemas/valibot/user.ts'
import type { Check, Parse } from './types.ts'

export const checkUser: Check = (input) => v.is(User, input)
export const parseUser: Parse = (input) => v.safeParse(User, input)

export const checkOrder: Check = (input) => v.is(Order, input)
export const parseOrder: Parse = (input) => v.safeParse(Order, input)

export const checkEvent: Check = (input) => v.is(Event, input)
export const parseEvent: Parse = (input) => v.safeParse(Event, input)
