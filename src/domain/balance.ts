/** How a plan stands: no change yet, as many cards in as out, or one side short. */
export type BalanceState = 'empty' | 'balanced' | 'tooManyIn' | 'tooManyOut'

/** A plan's balance, with the numbers the hint under the plan prints. */
export interface Balance {
  state: BalanceState
  /** Copies coming in. */
  ins: number
  /** Copies going out. */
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
