export type Check = (input: unknown) => boolean

export type Parse = (input: unknown) => unknown

export interface RuntimeModule {
  checkUser: Check
  parseUser: Parse
  checkOrder: Check
  parseOrder: Parse
  checkEvent: Check
  parseEvent: Parse
}
