'use server'

import { revalidatePath } from 'next/cache'
import { getMaintenanceWindow, maintenancePhase } from '@/lib/maintenance'
import { createQuote, submitEntry, type LotteryError } from '@/lib/lottery/player'
import type { LotteryQuote, LotteryTicket } from '@/lib/lottery/games'
import { getUserId } from '@/lib/session'

const MESSAGES: Record<LotteryError | 'LOGIN' | 'MAINTENANCE' | 'BAD_REQUEST', string> = {
  LOGIN: 'Log in to buy a ticket.',
  MAINTENANCE: 'Lottery tickets are paused for maintenance. Please try again later.',
  BAD_REQUEST: 'Something is missing. Please check your ticket and try again.',
  NOT_FOUND: 'This ticket offer is no longer available. Please start again.',
  NOT_FOR_SALE: 'Tickets for this game are not on sale right now.',
  BAD_STAKE: 'Choose one of the ticket prices shown.',
  BAD_NUMBERS: 'Choose the full set of different numbers.',
  QUOTE_EXPIRED: 'Your ticket price expired. Please confirm again.',
  SERVICE_UNAVAILABLE: 'Lottery tickets are not available right now. Your balance has not changed.',
}

type Fail = { ok: false; message: string; code: string }

async function guard(): Promise<{ userId: string } | Fail> {
  if (maintenancePhase(getMaintenanceWindow()) === 'active') {
    return { ok: false, code: 'MAINTENANCE', message: MESSAGES.MAINTENANCE }
  }
  const userId = await getUserId()
  if (!userId) return { ok: false, code: 'LOGIN', message: MESSAGES.LOGIN }
  return { userId }
}

export async function quoteLotteryTicket(input: {
  gameCode: unknown
  stakeXaf: unknown
  numbers: unknown
}): Promise<{ ok: true; quote: LotteryQuote } | Fail> {
  const auth = await guard()
  if ('ok' in auth) return auth

  const gameCode = typeof input.gameCode === 'string' && input.gameCode.length <= 32 ? input.gameCode : null
  const stakeXaf = typeof input.stakeXaf === 'number' ? input.stakeXaf : NaN
  const numbers =
    input.numbers === null
      ? null
      : Array.isArray(input.numbers) && input.numbers.length <= 10 && input.numbers.every((n) => typeof n === 'number')
        ? (input.numbers as number[])
        : undefined
  if (!gameCode || numbers === undefined) return { ok: false, code: 'BAD_REQUEST', message: MESSAGES.BAD_REQUEST }

  const res = await createQuote(auth.userId, { gameCode, stakeXaf, numbers })
  return res.ok ? res : { ok: false, code: res.error, message: MESSAGES[res.error] }
}

export async function buyLotteryTicket(input: {
  quoteId: unknown
  requestId: unknown
  confirmed: unknown
}): Promise<{ ok: true; ticket: LotteryTicket } | Fail> {
  const auth = await guard()
  if ('ok' in auth) return auth

  const quoteId = typeof input.quoteId === 'string' && input.quoteId.length <= 80 ? input.quoteId : null
  const requestId =
    typeof input.requestId === 'string' && /^[A-Za-z0-9._:-]{16,128}$/.test(input.requestId) ? input.requestId : null
  if (!quoteId || !requestId || input.confirmed !== true) {
    return { ok: false, code: 'BAD_REQUEST', message: MESSAGES.BAD_REQUEST }
  }

  const res = await submitEntry(auth.userId, quoteId, requestId)
  if (!res.ok) return { ok: false, code: res.error, message: MESSAGES[res.error] }
  revalidatePath('/account/lottery-tickets')
  return res
}
