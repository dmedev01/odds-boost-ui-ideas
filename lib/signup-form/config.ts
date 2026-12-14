export type Lang = 'en' | 'fr'
export type Brand = 'wandabet' | 'primebet'
export type Scheme = 'dark' | 'light'

export type FieldId =
  | 'firstName'
  | 'lastName'
  | 'idNumber'
  | 'mobile'
  | 'username'
  | 'email'
  | 'password'
  | 'confirmPassword'
  | 'dob'
  | 'promo'
  | 'referral'
  | 'captcha'
  | 'terms'

type Text = Record<Lang, string>

export interface FieldConfig {
  id: FieldId
  required: boolean
  label?: Text
  hint?: Text
  prefilled?: string
}

export interface FormPreset {
  id: string
  name: string
  description: string
  minAge: 18 | 21
  countryCode: string
  fields: FieldConfig[]
}

export const BRANDS: { id: Brand; name: string }[] = [
  { id: 'wandabet', name: 'WandaBet' },
  { id: 'primebet', name: 'PrimeBet' },
]

export const PRESETS: FormPreset[] = [
  {
    id: 'shortest',
    name: 'Shortest',
    description: 'Mobile, password, referral code from a link',
    minAge: 21,
    countryCode: '+237',
    fields: [
      { id: 'mobile', required: true },
      { id: 'password', required: true },
      { id: 'referral', required: false, prefilled: 'AMINA2026' },
      { id: 'terms', required: true },
    ],
  },
  {
    id: 'wandabet',
    name: 'WandaBet',
    description: 'Mobile first, username, date of birth, codes, robot check',
    minAge: 21,
    countryCode: '+237',
    fields: [
      { id: 'mobile', required: true },
      { id: 'username', required: false },
      { id: 'password', required: true },
      { id: 'dob', required: true },
      { id: 'promo', required: false },
      { id: 'referral', required: false },
      { id: 'captcha', required: true },
      { id: 'terms', required: true },
    ],
  },
  {
    id: 'longest',
    name: 'Longest (PrimeBet)',
    description: 'Every identity field, NIN renamed with a hint, robot check',
    minAge: 18,
    countryCode: '+234',
    fields: [
      { id: 'firstName', required: true },
      { id: 'lastName', required: true },
      {
        id: 'idNumber',
        required: true,
        label: { en: 'NIN', fr: 'NIN' },
        hint: { en: 'National Identification Number', fr: "Numéro d'identification national" },
      },
      { id: 'mobile', required: true },
      { id: 'email', required: true },
      { id: 'password', required: true },
      { id: 'confirmPassword', required: true },
      { id: 'dob', required: true },
      { id: 'promo', required: false },
      { id: 'captcha', required: true },
      { id: 'terms', required: true },
    ],
  },
  {
    id: 'long-text',
    name: 'Long labels',
    description: 'Brand-written labels and two-line hints',
    minAge: 18,
    countryCode: '+237',
    fields: [
      {
        id: 'idNumber',
        required: true,
        label: { en: 'National identity card number (CNI) or passport number', fr: "Numéro de carte nationale d'identité (CNI) ou de passeport" },
        hint: {
          en: 'Exactly as printed on your card. We use it to confirm your identity before your first withdrawal.',
          fr: 'Tel qu’indiqué sur votre carte. Nous l’utilisons pour confirmer votre identité avant votre premier retrait.',
        },
      },
      { id: 'mobile', required: true },
      { id: 'password', required: true },
      {
        id: 'promo',
        required: false,
        label: { en: 'Welcome offer code from a partner shop or poster', fr: 'Code de bienvenue reçu en point de vente ou sur une affiche' },
        hint: {
          en: 'Leave empty if you don’t have one. You can’t add it after your account is created.',
          fr: 'Laissez vide si vous n’en avez pas. Vous ne pourrez pas l’ajouter après la création du compte.',
        },
      },
      { id: 'terms', required: true },
    ],
  },
]

export const DEFAULT_PRESET: Record<Brand, string> = { wandabet: 'wandabet', primebet: 'longest' }

export const FIELD_GROUP: Record<FieldId, 'about' | 'account' | 'codes' | 'confirm'> = {
  firstName: 'about',
  lastName: 'about',
  idNumber: 'about',
  dob: 'about',
  mobile: 'account',
  username: 'account',
  email: 'account',
  password: 'account',
  confirmPassword: 'account',
  promo: 'codes',
  referral: 'codes',
  captcha: 'confirm',
  terms: 'confirm',
}

/** Above this many input fields, the form shows group headings. */
export const GROUP_THRESHOLD = 6

export const SAMPLE_VALUES: Partial<Record<FieldId, string>> = {
  firstName: 'Chiamaka',
  lastName: 'Okonkwo-Adebayo',
  idNumber: '12345678901',
  mobile: '677 12 34 56',
  username: 'chiama_k',
  email: 'chiamaka@example.com',
  password: 'secret123',
  confirmPassword: 'secret123',
  promo: 'WELCOME',
}

export const COPY = {
  en: {
    title: 'Create your account',
    haveAccount: 'Already have an account?',
    logIn: 'Log in',
    step: (n: number) => `Step ${n} of 2`,
    optional: 'optional',
    groups: { about: 'About you', account: 'Your account', codes: 'Bonus codes', confirm: 'Confirm' },
    labels: {
      firstName: 'First name',
      lastName: 'Last name',
      idNumber: 'ID number (CNI)',
      mobile: 'Mobile number',
      username: 'Username',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm password',
      dob: 'Date of birth',
      promo: 'Promo code',
      referral: 'Referral code',
    } as Record<string, string>,
    hints: {
      mobile: 'We’ll send a code by SMS to check it’s yours.',
      username: 'Shown on leaderboards instead of your name.',
      password: 'At least 8 characters with letters and a number',
      dob: (age: number) => `You must be ${age} or older.`,
      referralFromLink: 'Added from your invite link.',
    },
    dob: { day: 'Day', month: 'Month', year: 'Year' },
    show: 'Show password',
    hide: 'Hide password',
    terms: (age: number) => ({ before: `I am ${age} or older and I accept the `, terms: 'Terms', and: ' and the ', privacy: 'Privacy policy', after: '.' }),
    submit: 'Create account',
    sending: 'Creating your account…',
    tryAgain: 'Try again',
    errors: {
      idNumber: 'Enter your ID number',
      confirmPassword: 'Passwords don’t match',
      dob: (age: number) => `You must be at least ${age}`,
      email: 'Invalid format. Use name@example.com',
      mobile: 'Enter your mobile number',
      password: 'Use at least 8 characters with letters and a number',
      summary: (n: number) => `${n} fields need your attention`,
    },
    form: {
      captchaMissing: { title: 'Tick “I’m not a robot”', body: 'It’s just above this message.' },
      captchaFailed: { title: 'The robot check failed', body: 'Tick the box again and try once more.' },
      unavailable: { title: 'Sign-up is unavailable right now', body: 'Nothing was saved. Please try again in a few minutes.' },
      taken: { title: 'This number already has an account', body: 'Log in instead, or reset your password if you forgot it.', login: 'Log in', reset: 'Reset password' },
    },
    sms: {
      title: 'Check your phone',
      body: (num: string) => `Enter the 4-digit code we sent by SMS to ${num}.`,
      code: 'SMS code',
      verify: 'Verify and finish',
      resendIn: 'Resend code in 0:45',
      change: 'Change number',
    },
  },
  fr: {
    title: 'Créer votre compte',
    haveAccount: 'Vous avez déjà un compte ?',
    logIn: 'Se connecter',
    step: (n: number) => `Étape ${n} sur 2`,
    optional: 'facultatif',
    groups: { about: 'Vous', account: 'Votre compte', codes: 'Codes bonus', confirm: 'Confirmation' },
    labels: {
      firstName: 'Prénom',
      lastName: 'Nom',
      idNumber: 'Numéro d’identité (CNI)',
      mobile: 'Numéro de mobile',
      username: 'Pseudo',
      email: 'E-mail',
      password: 'Mot de passe',
      confirmPassword: 'Confirmer le mot de passe',
      dob: 'Date de naissance',
      promo: 'Code promo',
      referral: 'Code de parrainage',
    } as Record<string, string>,
    hints: {
      mobile: 'Nous envoyons un code par SMS pour vérifier qu’il est à vous.',
      username: 'Affiché dans les classements à la place de votre nom.',
      password: 'Au moins 8 caractères avec des lettres et un chiffre',
      dob: (age: number) => `Vous devez avoir ${age} ans ou plus.`,
      referralFromLink: 'Ajouté depuis votre lien d’invitation.',
    },
    dob: { day: 'Jour', month: 'Mois', year: 'Année' },
    show: 'Afficher le mot de passe',
    hide: 'Masquer le mot de passe',
    terms: (age: number) => ({
      before: `J’ai ${age} ans ou plus et j’accepte les `,
      terms: 'Conditions générales',
      and: ' et la ',
      privacy: 'Politique de confidentialité',
      after: '.',
    }),
    submit: 'Créer mon compte',
    sending: 'Création du compte…',
    tryAgain: 'Réessayer',
    errors: {
      idNumber: 'Saisissez votre numéro d’identité',
      confirmPassword: 'Les mots de passe ne correspondent pas',
      dob: (age: number) => `Vous devez avoir au moins ${age} ans`,
      email: 'Format invalide. Exemple : nom@exemple.com',
      mobile: 'Saisissez votre numéro de mobile',
      password: 'Au moins 8 caractères avec des lettres et un chiffre',
      summary: (n: number) => `${n} champs à corriger`,
    },
    form: {
      captchaMissing: { title: 'Cochez « Je ne suis pas un robot »', body: 'La case se trouve juste au-dessus.' },
      captchaFailed: { title: 'La vérification anti-robot a échoué', body: 'Cochez à nouveau la case et réessayez.' },
      unavailable: { title: 'L’inscription est indisponible', body: 'Rien n’a été enregistré. Réessayez dans quelques minutes.' },
      taken: {
        title: 'Ce numéro a déjà un compte',
        body: 'Connectez-vous, ou réinitialisez votre mot de passe si vous l’avez oublié.',
        login: 'Se connecter',
        reset: 'Réinitialiser',
      },
    },
    sms: {
      title: 'Vérifiez votre téléphone',
      body: (num: string) => `Saisissez le code à 4 chiffres envoyé par SMS au ${num}.`,
      code: 'Code SMS',
      verify: 'Vérifier et terminer',
      resendIn: 'Renvoyer le code dans 0:45',
      change: 'Changer de numéro',
    },
  },
}

export type Copy = (typeof COPY)['en']

export const STATES = [
  { id: 'empty', label: 'Empty' },
  { id: 'filled', label: 'Filled' },
  { id: 'errors', label: 'Field errors' },
  { id: 'captcha-missing', label: 'Robot not ticked' },
  { id: 'captcha-failed', label: 'Robot check failed' },
  { id: 'unavailable', label: 'Service unavailable' },
  { id: 'taken', label: 'Number registered' },
  { id: 'sending', label: 'Sending' },
  { id: 'sms', label: 'Step 2 · SMS code' },
  { id: 'fields', label: 'Field states' },
] as const

export type FormState = (typeof STATES)[number]['id']
