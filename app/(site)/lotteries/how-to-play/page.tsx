import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LotteryTabs } from '@/components/lotteries/lottery-tabs'
import { isProductEnabled } from '@/lib/site-config'

export const metadata: Metadata = { title: 'How to play lottery' }

const STEPS = [
  {
    title: 'Pick a game',
    body: 'Open Lottery games and choose a draw, an instant game or a property draw. Each game shows its prize, draw time and ticket price.',
  },
  {
    title: 'Choose your ticket',
    body: 'For number games, pick your numbers or tap Quick pick. For other games, choose the ticket price if there is a choice.',
  },
  {
    title: 'Pay from your balance',
    body: 'Check the price and the draw time, then confirm. The ticket is paid from your Wandabet balance. Top up with MTN MoMo or Orange Money.',
  },
  {
    title: 'Follow your ticket',
    body: 'Your ticket appears in My lottery tickets straight away. After the draw it shows Won or Lost, and winnings go to your balance.',
  },
]

const GAME_TYPES = [
  { title: 'Draws', body: 'One draw at a set time. Match the drawn numbers or ticket to win.' },
  { title: 'Instant & crash', body: 'The result is shown right away, or round by round for crash and penalty games.' },
  { title: 'Property', body: 'Draws for a house, a plot of land or a cash alternative. Fewer draws, bigger prizes.' },
  { title: 'Rewards', body: 'Mystery jackpots and points you collect automatically with eligible tickets. Nothing extra to buy.' },
]

export default function LotteryHowToPage() {
  if (!isProductEnabled('lotteries')) notFound()

  return (
    <div className="flex flex-col gap-6">
      <LotteryTabs active="how-to-play" />

      <section aria-labelledby="how-steps" className="flex flex-col gap-3">
        <h2 id="how-steps" className="text-base font-black">
          Buy a ticket in four steps
        </h2>
        <ol className="grid gap-3 md:grid-cols-2">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3 rounded-xl bg-surface p-4 ring-1 ring-border">
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black text-primary-foreground"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-extrabold">{step.title}</h3>
                <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="how-types" className="flex flex-col gap-3">
        <h2 id="how-types" className="text-base font-black">
          Types of game
        </h2>
        <dl className="flex flex-col divide-y divide-border rounded-xl bg-surface ring-1 ring-border">
          {GAME_TYPES.map((type) => (
            <div key={type.title} className="flex flex-col gap-0.5 p-4 sm:flex-row sm:gap-4">
              <dt className="shrink-0 font-extrabold sm:w-40">{type.title}</dt>
              <dd className="text-pretty text-sm leading-relaxed text-muted-foreground">{type.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="how-rules" className="flex flex-col gap-2 rounded-xl bg-surface p-4 ring-1 ring-border">
        <h2 id="how-rules" className="font-black">
          Good to know
        </h2>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>You must be 21 or older with a verified account to play.</li>
          <li>Draw times are Cameroon time. Sales close shortly before each draw.</li>
          <li>Each game has its own prizes and rules, shown on its game page.</li>
          <li>A confirmed ticket cannot be cancelled.</li>
        </ul>
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm font-extrabold">
          <Link href="/lotteries" className="text-primary hover:underline">
            See lottery games
          </Link>
          <Link href="/account/responsible-gaming" className="text-primary hover:underline">
            Set limits or take a break
          </Link>
        </div>
      </section>
    </div>
  )
}
