import { getBalance } from '@/domain/balance'
import { useTranslation } from '@/i18n/useTranslation'

/**
 * How a plan with `ins` copies coming in and `outs` going out balances, in words ("Balanced: 3
 * in, 3 out."). Shown under the plan, and read out after each change to it.
 */
export function useBalanceText(): (ins: number, outs: number) => string {
  const { t } = useTranslation()
  return (ins, outs) => {
    const balance = getBalance(ins, outs)
    return t(`matchup.balance.${balance.state}`, {
      ins: balance.ins,
      outs: balance.outs,
      diff: balance.diff,
    })
  }
}
