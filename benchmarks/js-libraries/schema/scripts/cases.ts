import type { PayloadKey } from '../fixtures/payload.ts'
import type { RuntimeModule } from '../fixtures/runtime/types.ts'

export type SpeedGroup = 'check' | 'parse'

export interface SpeedCase {
  group: SpeedGroup
  id: string
  label: string
  fn: keyof RuntimeModule
  payload: PayloadKey
}

export const speedCases = [
  {
    group: 'check',
    id: 'user-valid',
    label: 'User · valid',
    fn: 'checkUser',
    payload: 'userValid',
  },
  {
    group: 'check',
    id: 'order-valid',
    label: 'Order · valid',
    fn: 'checkOrder',
    payload: 'orderValid',
  },
  {
    group: 'check',
    id: 'order-invalid-late',
    label: 'Order · invalid (late)',
    fn: 'checkOrder',
    payload: 'orderInvalidLate',
  },
  {
    group: 'check',
    id: 'event-valid',
    label: 'Event · valid',
    fn: 'checkEvent',
    payload: 'eventValid',
  },
  {
    group: 'parse',
    id: 'user-valid',
    label: 'User · valid',
    fn: 'parseUser',
    payload: 'userValid',
  },
  {
    group: 'parse',
    id: 'order-valid',
    label: 'Order · valid',
    fn: 'parseOrder',
    payload: 'orderValid',
  },
  {
    group: 'parse',
    id: 'order-invalid-early',
    label: 'Order · invalid (early)',
    fn: 'parseOrder',
    payload: 'orderInvalidEarly',
  },
  {
    group: 'parse',
    id: 'order-invalid-late',
    label: 'Order · invalid (late)',
    fn: 'parseOrder',
    payload: 'orderInvalidLate',
  },
  {
    group: 'parse',
    id: 'event-valid',
    label: 'Event · valid',
    fn: 'parseEvent',
    payload: 'eventValid',
  },
  {
    group: 'parse',
    id: 'event-invalid',
    label: 'Event · invalid',
    fn: 'parseEvent',
    payload: 'eventInvalid',
  },
] as const satisfies readonly SpeedCase[]
