import * as z from 'zod'
import { User as ZodUser } from '../zod/user.ts'

export const User = z.compile(ZodUser)
