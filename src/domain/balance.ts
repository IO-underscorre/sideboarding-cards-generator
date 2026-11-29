export type BalanceState = 'empty' | 'balanced' | 'tooManyIn' | 'tooManyOut'

export interface Balance {
  state: BalanceState
  ins: number
  outs: number
  /** How many cards are missing on the shorter side. */
  diff: number
}

/** A sideboard plan is legal when as many cards come in as go out. */
export function getBalance(ins: number, outs: number): Balance {
  const diff = Math.abs(ins - outs)
  const state: BalanceState =
    ins === outs ? (ins === 0 ? 'empty' : 'balanced') : ins > outs ? 'tooManyIn' : 'tooManyOut'
  return { state, ins, outs, diff }
}
