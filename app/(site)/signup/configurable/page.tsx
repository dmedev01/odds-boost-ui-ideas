import type { Metadata } from 'next'
import { ReviewControls, type ReviewParams } from '@/components/signup-form/review-controls'
import { FieldStates, SignupForm } from '@/components/signup-form/signup-form'
import { BRANDS, DEFAULT_PRESET, PRESETS, STATES, type Brand, type FormState, type Lang, type Scheme } from '@/lib/signup-form/config'

export const metadata: Metadata = {
  title: 'Sign-up form · configurable fields',
  description: 'Design review for the quick sign-up form each brand configures in its back office.',
}

type SP = Promise<Record<string, string | string[] | undefined>>

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v
}

const NOTES: { q: string; a: string }[] = [
  {
    q: 'Required and optional',
    a: 'Mark only optional fields, with “(optional)” after the label. No asterisks and no explainer line: most fields are required, so marking the few that aren’t is shorter and needs no legend. Mobile and password never get a marker.',
  },
  {
    q: 'Labels and hints',
    a: 'Labels wrap onto as many lines as needed. Hints sit between the label and the box, so they stay visible while typing and can run to two lines. Errors appear under the box with an icon, and never replace the hint.',
  },
  {
    q: 'Errors',
    a: 'Field errors show under the field in red with a red border. When several fields fail, a summary above the button lists them as links that jump to each field. Errors not tied to one field (robot check, service down) appear just above the button.',
  },
  {
    q: 'Groups or steps',
    a: 'One page. Up to 6 input fields: no headings. Above 6: headings “About you”, “Your account”, “Bonus codes”, keeping the brand’s order inside each group. No extra steps, since the SMS code already makes it two.',
  },
  {
    q: 'Side by side',
    a: 'First and last name share a row from tablet width up when the brand puts them next to each other. Everything else stays full width, including on desktop, so long labels and hints have room.',
  },
  {
    q: 'Date of birth',
    a: 'Three number boxes (day, month, year), not a calendar. Scrolling a calendar back 20+ years is slow on a phone; typing 14 03 1998 is quick and opens the number keypad.',
  },
  {
    q: 'Robot check',
    a: 'Google’s widget is shown as-is (304 × 78, light or dark to match the theme) just above the button. On narrow phones it keeps its size; the card padding leaves room down to 340 px.',
  },
  {
    q: 'PrimeBet colours',
    a: 'Placeholder yellow-on-black, since the repo has no PrimeBet palette yet. Swap the values in the PrimeBet skin in globals.css once you send the brand colours.',
  },
]

export default async function ConfigurableSignupPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const brand = (BRANDS.find((b) => b.id === one(sp.brand))?.id ?? 'wandabet') as Brand
  const scheme: Scheme = one(sp.scheme) === 'light' ? 'light' : 'dark'
  const lang: Lang = one(sp.lang) === 'fr' ? 'fr' : 'en'
  const preset = PRESETS.find((p) => p.id === one(sp.form)) ?? PRESETS.find((p) => p.id === DEFAULT_PRESET[brand])!
  const state = (STATES.find((s) => s.id === one(sp.state))?.id ?? 'empty') as FormState

  const params: ReviewParams = { brand, scheme, form: preset.id, lang, state }
  const summary = [BRANDS.find((b) => b.id === brand)!.name, scheme === 'dark' ? 'Dark' : 'Light', preset.name, lang.toUpperCase(), STATES.find((s) => s.id === state)!.label].join(' · ')

  return (
    <div className="flex flex-col gap-4">
      <ReviewControls
        base="/signup/configurable"
        params={params}
        summary={summary}
        groups={[
          { name: 'State', param: 'state', options: STATES.map((s) => ({ id: s.id, label: s.label })) },
          { name: 'Form (brand back-office setup)', param: 'form', options: PRESETS.map((p) => ({ id: p.id, label: `${p.name} · ${p.fields.length} items` })) },
          { name: 'Brand', param: 'brand', options: BRANDS.map((b) => ({ id: b.id, label: b.name })) },
          { name: 'Theme', param: 'scheme', options: [{ id: 'dark', label: 'Dark' }, { id: 'light', label: 'Light' }] },
          { name: 'Language', param: 'lang', options: [{ id: 'en', label: 'English' }, { id: 'fr', label: 'Français' }] },
        ]}
      />

      <div data-skin={brand} data-scheme={scheme} className="signup-skin rounded-xl bg-background px-3 py-6 text-foreground sm:px-8 sm:py-10">
        <div className="mx-auto w-full max-w-lg rounded-xl bg-surface p-5 ring-1 ring-border sm:p-8">
          {state === 'fields' ? <FieldStates lang={lang} /> : <SignupForm preset={preset} lang={lang} state={state} scheme={scheme} />}
        </div>
      </div>

      <section aria-labelledby="notes" className="flex flex-col gap-3 rounded-xl bg-surface p-5">
        <h2 id="notes" className="text-lg font-black">
          Design decisions
        </h2>
        <dl className="flex flex-col divide-y divide-border">
          {NOTES.map((n) => (
            <div key={n.q} className="flex flex-col gap-1 py-3">
              <dt className="text-sm font-extrabold">{n.q}</dt>
              <dd className="text-pretty text-sm leading-relaxed text-muted-foreground">{n.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
