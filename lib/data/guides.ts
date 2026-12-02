import type { Locale } from '@/lib/i18n/dictionaries'

export type GuideId = 'account' | 'password' | 'deposit' | 'bet' | 'withdraw'

export interface GuideCopy {
  title: string
  summary: string
  steps: string[]
  tip?: string
  cta: string
}

export interface Guide {
  id: GuideId
  href: string
  copy: Record<Locale, GuideCopy>
}

/** Same five guides as V2's How To page, rewritten as steps that name the real buttons. */
export const GUIDES: Guide[] = [
  {
    id: 'account',
    href: '/sign-up',
    copy: {
      en: {
        title: 'Create an account',
        summary: 'Sign up with your phone number.',
        steps: [
          'Tap "Join now" at the top of the screen.',
          'Enter your phone number and choose a password.',
          'Confirm you are 21 or older and accept the terms.',
          'Tap "Create account", then enter the code we send you by SMS.',
        ],
        cta: 'Join now',
      },
      fr: {
        title: 'Créer un compte',
        summary: 'Inscrivez-vous avec votre numéro de téléphone.',
        steps: [
          "Touchez « S'inscrire » en haut de l'écran.",
          'Saisissez votre numéro de téléphone et choisissez un mot de passe.',
          "Confirmez que vous avez 21 ans ou plus et acceptez les conditions.",
          "Touchez « Créer un compte », puis saisissez le code reçu par SMS.",
        ],
        cta: "S'inscrire",
      },
    },
  },
  {
    id: 'password',
    href: '/account/password',
    copy: {
      en: {
        title: 'Change your password',
        summary: 'Keep your account secure.',
        steps: [
          'Log in and open "My account".',
          'Choose "Password".',
          'Enter your current password, then your new password twice.',
          'Save. You stay logged in on this phone.',
        ],
        tip: 'Forgot your password? Tap "Forgot password" on the log in screen and we will send you a reset code by SMS.',
        cta: 'Change password',
      },
      fr: {
        title: 'Changer votre mot de passe',
        summary: 'Gardez votre compte en sécurité.',
        steps: [
          'Connectez-vous et ouvrez « Mon compte ».',
          'Choisissez « Mot de passe ».',
          'Saisissez votre mot de passe actuel, puis le nouveau deux fois.',
          'Enregistrez. Vous restez connecté sur ce téléphone.',
        ],
        tip: "Mot de passe oublié ? Touchez « Mot de passe oublié » sur l'écran de connexion et nous vous enverrons un code par SMS.",
        cta: 'Changer le mot de passe',
      },
    },
  },
  {
    id: 'deposit',
    href: '/wallet/deposit',
    copy: {
      en: {
        title: 'Deposit',
        summary: 'Add money with MTN MoMo or Orange Money.',
        steps: [
          'Tap "Deposit" at the top of the screen.',
          'Choose MTN MoMo or Orange Money.',
          'Enter the amount and your mobile money number.',
          'Approve the payment request on your phone. Your balance updates as soon as your operator confirms.',
        ],
        cta: 'Deposit',
      },
      fr: {
        title: 'Faire un dépôt',
        summary: 'Ajoutez de l’argent avec MTN MoMo ou Orange Money.',
        steps: [
          "Touchez « Dépôt » en haut de l'écran.",
          'Choisissez MTN MoMo ou Orange Money.',
          'Saisissez le montant et votre numéro mobile money.',
          'Validez la demande de paiement sur votre téléphone. Votre solde est mis à jour dès que votre opérateur confirme.',
        ],
        cta: 'Déposer',
      },
    },
  },
  {
    id: 'bet',
    href: '/sports',
    copy: {
      en: {
        title: 'Place a bet',
        summary: 'Pick your odds, set a stake, place it.',
        steps: [
          'Open Sports or Live and pick a match.',
          'Tap an odd to add it to your bet slip. Add more matches to build a multiple.',
          'Open the bet slip and enter your stake.',
          'Check the potential win, then tap "Place bet".',
          'Follow your bet in "My Bets".',
        ],
        tip: 'Have a booking code from a friend? Enter it in the bet slip and tap "Load" to add the same selections.',
        cta: 'Browse matches',
      },
      fr: {
        title: 'Placer un pari',
        summary: 'Choisissez vos cotes, fixez la mise, pariez.',
        steps: [
          'Ouvrez Sports ou Live et choisissez un match.',
          'Touchez une cote pour l’ajouter à votre coupon. Ajoutez d’autres matchs pour un combiné.',
          'Ouvrez le coupon et saisissez votre mise.',
          'Vérifiez le gain potentiel, puis touchez « Parier ».',
          'Suivez votre pari dans « Mes paris ».',
        ],
        tip: 'Un ami vous a donné un code de réservation ? Saisissez-le dans le coupon et touchez « Charger » pour ajouter les mêmes sélections.',
        cta: 'Voir les matchs',
      },
    },
  },
  {
    id: 'withdraw',
    href: '/wallet/withdraw',
    copy: {
      en: {
        title: 'Get your winnings',
        summary: 'Withdraw to your mobile money account.',
        steps: [
          'When a bet wins, the winnings are added to your balance once it is settled.',
          'Open "My account" and choose "Withdraw".',
          'Pick your verified mobile money account and enter the amount.',
          'If asked, enter the code we send you by SMS to confirm.',
          'Track the payment in your transaction history.',
        ],
        cta: 'Withdraw',
      },
      fr: {
        title: 'Récupérer vos gains',
        summary: 'Retirez vers votre compte mobile money.',
        steps: [
          'Quand un pari est gagnant, les gains sont ajoutés à votre solde une fois le pari réglé.',
          'Ouvrez « Mon compte » et choisissez « Retrait ».',
          'Choisissez votre compte mobile money vérifié et saisissez le montant.',
          'Si demandé, saisissez le code reçu par SMS pour confirmer.',
          'Suivez le paiement dans votre historique de transactions.',
        ],
        cta: 'Retirer',
      },
    },
  },
]
