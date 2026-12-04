import type { Locale } from '@/lib/i18n/dictionaries'
import type { MatchMarket } from './markets'

// Plain-language explanation for each market family, keyed off the stable ids built in markets.ts.
// Returns null for markets without an explanation so the info button is not shown.

interface HelpContext {
  home: string
  away: string
  live: boolean
  locale: Locale
}

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

export function marketHelp(market: MatchMarket, { home, away, live, locale }: HelpContext): string | null {
  const L = (en: string, fr: string) => (locale === 'fr' ? fr : en)
  const id = market.id
  const scoredSoFar = live ? L(' Goals already scored count.', ' Les buts déjà marqués comptent.') : ''
  let m: RegExpExecArray | null

  if (id === '1x2') {
    return market.outcomes.length === 3
      ? L(
          `Pick the result at the end of normal time: 1 = ${home} wins, X = draw, 2 = ${away} wins. Extra time and penalties don't count.`,
          `Choisissez le résultat à la fin du temps réglementaire : 1 = victoire de ${home}, X = match nul, 2 = victoire de ${away}. Prolongations et tirs au but ne comptent pas.`,
        )
      : L(
          'Pick the winner of the match, including any overtime or tie-break.',
          'Choisissez le vainqueur du match, prolongation ou tie-break compris.',
        )
  }

  if (id === 'dc') {
    return L(
      `Covers two of the three results, so you win more often but at lower odds. 1X: ${home} wins or draw. 12: either team wins. X2: draw or ${away} wins.`,
      `Couvre deux des trois résultats : vous gagnez plus souvent, mais à une cote plus basse. 1X : ${home} gagne ou nul. 12 : l'une des deux équipes gagne. X2 : nul ou ${away} gagne.`,
    )
  }

  if (id === 'dnb') {
    return L(
      'Pick a winner. If the match ends in a draw, your stake is refunded.',
      'Choisissez un vainqueur. En cas de match nul, votre mise est remboursée.',
    )
  }

  if ((m = /^ou-([\d.]+)$/.exec(id))) {
    const line = Number(m[1])
    return L(
      `Total goals by both teams. Over ${line} wins with ${Math.ceil(line)} or more goals, Under ${line} with ${Math.floor(line)} or fewer.${scoredSoFar}`,
      `Total des buts des deux équipes. Plus de ${line} gagne avec ${Math.ceil(line)} buts ou plus, Moins de ${line} avec ${Math.floor(line)} ou moins.${scoredSoFar}`,
    )
  }

  if ((m = /^tt-(home|away)-([\d.]+)$/.exec(id))) {
    const team = m[1] === 'home' ? home : away
    const line = Number(m[2])
    return L(
      `Only ${team}'s goals count. Over ${line} wins if they score ${Math.ceil(line)} or more, Under ${line} if they score ${Math.floor(line)} or fewer.${scoredSoFar}`,
      `Seuls les buts de ${team} comptent. Plus de ${line} gagne s'ils marquent ${Math.ceil(line)} buts ou plus, Moins de ${line} s'ils en marquent ${Math.floor(line)} ou moins.${scoredSoFar}`,
    )
  }

  if (id === 'btts') {
    return L(
      'Yes wins if both teams score at least one goal. No wins if one or both teams fail to score.',
      "Oui gagne si les deux équipes marquent au moins un but. Non gagne si au moins une équipe ne marque pas.",
    )
  }

  if (id === 'oe') {
    return L(
      'Bet on whether the total number of goals is odd (1, 3, 5…) or even (0, 2, 4…). A 0-0 counts as even.',
      'Pariez sur un total de buts impair (1, 3, 5…) ou pair (0, 2, 4…). Un 0-0 compte comme pair.',
    )
  }

  if ((m = /^ah-([mp])([\d.]+)$/.exec(id))) {
    const line = Number(m[2]) * (m[1] === 'm' ? -1 : 1)
    const margin = Math.floor(Math.abs(line)) + 1
    const condition =
      line < 0
        ? L(`${home} must win by ${margin} or more`, `${home} doit gagner par ${margin} d'écart ou plus`)
        : L(`${home} must not lose by ${margin} or more`, `${home} ne doit pas perdre par ${margin} d'écart ou plus`)
    return L(
      `${signed(line)} is added to ${home}'s final score (and ${signed(-line)} to ${away}'s). So ${condition}. There is no draw.`,
      `${signed(line)} est ajouté au score final de ${home} (et ${signed(-line)} à celui de ${away}). Donc ${condition}. Pas de match nul possible.`,
    )
  }

  if ((m = /^eh-(\d)-(\d)$/.exec(id))) {
    const homeStarts = m[1] !== '0'
    const leader = homeStarts ? home : away
    const adjusted = homeStarts ? '2-1' : '1-2'
    return L(
      `${leader} starts with a 1-goal lead. The bet is settled on that adjusted score, so 1, X and 2 are all possible. Example: a 1-1 final becomes ${adjusted}.`,
      `${leader} part avec un but d'avance. Le pari est réglé sur ce score ajusté : 1, X et 2 restent possibles. Exemple : un 1-1 final devient ${adjusted}.`,
    )
  }

  if (id === 'cs') {
    return L(
      'Pick the exact final score. "Any other score" covers every score not listed.',
      'Choisissez le score final exact. « Autre score » couvre tous les scores non listés.',
    )
  }

  if (id === 'ht-1x2') {
    return L(
      `Result at half-time only: 1 = ${home} leading, X = level, 2 = ${away} leading.`,
      `Résultat à la mi-temps uniquement : 1 = ${home} mène, X = égalité, 2 = ${away} mène.`,
    )
  }

  if (id === 'ht-ft') {
    return L(
      `Predict the half-time and full-time results together. The first sign is half-time, the second is full-time. Example: X/1 means level at half-time and ${home} winning at the end.`,
      `Pronostiquez le résultat à la mi-temps et en fin de match. Le premier signe est la mi-temps, le second la fin du match. Exemple : X/1 = égalité à la pause, puis victoire de ${home}.`,
    )
  }

  if ((m = /^ht-ou-([\d.]+)$/.exec(id))) {
    const line = Number(m[1])
    return L(
      `Goals in the 1st half only. Over ${line} wins with ${Math.ceil(line)} or more goals before half-time.`,
      `Buts de la 1re mi-temps uniquement. Plus de ${line} gagne avec ${Math.ceil(line)} buts ou plus avant la pause.`,
    )
  }

  if (id === 'hsh') {
    return L(
      'Which half has more goals. "Equal" wins if both halves have the same number of goals.',
      'Quelle mi-temps compte le plus de buts. « Égalité » gagne si les deux mi-temps ont autant de buts.',
    )
  }

  if (id === 'fts') {
    return L(
      'Which team scores the first goal. "No goal" wins if the match ends 0-0.',
      'Quelle équipe marque le premier but. « Aucun but » gagne si le match finit 0-0.',
    )
  }

  if ((m = /^(clean|nil)-(home|away)$/.exec(id))) {
    const team = m[2] === 'home' ? home : away
    return m[1] === 'clean'
      ? L(`Yes wins if ${team} concede no goals.`, `Oui gagne si ${team} n'encaisse aucun but.`)
      : L(`Yes wins if ${team} win and concede no goals.`, `Oui gagne si ${team} gagne sans encaisser de but.`)
  }

  return null
}
