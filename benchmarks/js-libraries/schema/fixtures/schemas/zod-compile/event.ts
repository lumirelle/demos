import * as z from 'zod'
import { Event as ZodEvent } from '../zod/event.ts'

export const Event = z.compile(ZodEvent)
