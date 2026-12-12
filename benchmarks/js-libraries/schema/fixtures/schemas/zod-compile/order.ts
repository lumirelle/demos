import * as z from 'zod'
import { Order as ZodOrder } from '../zod/order.ts'

export const Order = z.compile(ZodOrder)
