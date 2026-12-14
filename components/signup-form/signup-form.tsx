import Link from 'next/link'
import { AlertCircle, Check, Eye, Info, Loader2 } from 'lucide-react'
import { OtpCells } from '@/components/v4/ui-states'
import { cn } from '@/lib/utils'
import {
  COPY,
  FIELD_GROUP,
  GROUP_THRESHOLD,
  SAMPLE_VALUES,
  type Copy,
  type FieldConfig,
  type FieldId,
  type FormPreset,
  type FormState,
  type Lang,
  type Scheme,
} from '@/lib/signup-form/config'

interface Ctx {
  c: Copy
  lang: Lang
  preset: FormPreset
  state: FormState
  scheme: Scheme
  errors: Partial<Record<FieldId, string>>
  disabled: boolean
  filled: boolean
}

const INPUT =
  'h-12 w-full min-w-0 rounded-lg bg-surface-2 px-3 text-base font-semibold text-foreground ring-1 ring-inset ring-border outline-none placeholder:font-normal placeholder:text-muted-foreground focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60'
const INVALID = 'ring-2 ring-destructive focus:ring-destructive'

function labelFor(f: FieldConfig, ctx: Ctx) {
  return f.label?.[ctx.lang] ?? ctx.c.labels[f.id]
}

function hintFor(f: FieldConfig, ctx: Ctx): string | undefined {
  if (f.hint) return f.hint[ctx.lang]
  const h = ctx.c.hints
  if (f.id === 'mobile') return h.mobile
  if (f.id === 'username') return h.username
  if (f.id === 'password') return h.password
  if (f.id === 'dob') return h.dob(ctx.preset.minAge)
  if (f.id === 'referral' && f.prefilled) return undefined
  return undefined
}

function errorsFor(preset: FormPreset, c: Copy): Partial<Record<FieldId, string>> {
  const ids = new Set(preset.fields.map((f) => f.id))
  const out: Partial<Record<FieldId, string>> = {}
  if (ids.has('idNumber')) out.idNumber = c.errors.idNumber
  if (ids.has('email')) out.email = c.errors.email
  if (ids.has('confirmPassword')) out.confirmPassword = c.errors.confirmPassword
  if (ids.has('dob')) out.dob = c.errors.dob(preset.minAge)
  if (Object.keys(out).length === 0) {
    out.mobile = c.errors.mobile
    out.password = c.errors.password
  }
  return out
}

const ERROR_VALUES: Partial<Record<FieldId, string>> = {
  idNumber: '',
  email: 'chiamaka@example',
  confirmPassword: 'secret12',
  mobile: '',
  password: 'abc',
}

function valueFor(id: FieldId, ctx: Ctx, prefilled?: string) {
  if (prefilled) return prefilled
  if (!ctx.filled) return ''
  if (ctx.errors[id] !== undefined && id in ERROR_VALUES) return ERROR_VALUES[id]
  return SAMPLE_VALUES[id] ?? ''
}

function Label({ htmlFor, text, optional, ctx, as = 'label' }: { htmlFor?: string; text: string; optional: boolean; ctx: Ctx; as?: 'label' | 'legend' }) {
  const Tag = as
  return (
    <Tag htmlFor={as === 'label' ? htmlFor : undefined} className="text-pretty text-sm font-extrabold leading-snug text-foreground">
      {text}
      {optional && <span className="font-semibold text-muted-foreground">{` (${ctx.c.optional})`}</span>}
    </Tag>
  )
}

function Hint({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="text-pretty text-sm leading-snug text-muted-foreground">
      {children}
    </p>
  )
}

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-1.5 text-sm font-bold leading-snug text-destructive">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {children}
    </p>
  )
}

function describedBy(id: string, hint?: string, error?: string) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
}

function TextField({ f, ctx, type = 'text', inputMode, autoComplete, upper }: { f: FieldConfig; ctx: Ctx; type?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']; autoComplete?: string; upper?: boolean }) {
  const id = `su-${f.id}`
  const hint = hintFor(f, ctx)
  const error = ctx.errors[f.id]
  const fromLink = f.id === 'referral' && f.prefilled
  return (
    <div id={`field-${f.id}`} className="flex scroll-mt-24 flex-col gap-1.5">
      <Label htmlFor={id} text={labelFor(f, ctx)} optional={!f.required} ctx={ctx} />
      {hint && <Hint id={`${id}-hint`}>{hint}</Hint>}
      <input
        id={id}
        name={f.id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        defaultValue={valueFor(f.id, ctx, f.prefilled)}
        required={f.required}
        disabled={ctx.disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint || (fromLink ? 'x' : undefined), error)}
        className={cn(INPUT, upper && 'uppercase', error && INVALID)}
      />
      {fromLink && (
        <p id={`${id}-hint`} className="flex items-center gap-1.5 text-sm font-semibold text-success">
          <Check className="size-4 shrink-0" aria-hidden />
          {ctx.c.hints.referralFromLink}
        </p>
      )}
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </div>
  )
}

function MobileField({ f, ctx }: { f: FieldConfig; ctx: Ctx }) {
  const id = 'su-mobile'
  const hint = hintFor(f, ctx)
  const error = ctx.errors.mobile
  const taken = ctx.state === 'taken'
  const t = ctx.c.form.taken
  return (
    <div id="field-mobile" className="flex scroll-mt-24 flex-col gap-1.5">
      <Label htmlFor={id} text={labelFor(f, ctx)} optional={false} ctx={ctx} />
      {hint && <Hint id={`${id}-hint`}>{hint}</Hint>}
      <div
        className={cn(
          'flex h-12 items-stretch overflow-hidden rounded-lg bg-surface-2 ring-1 ring-inset ring-border focus-within:ring-2 focus-within:ring-primary',
          (error || taken) && INVALID,
          ctx.disabled && 'opacity-60',
        )}
      >
        <span className="flex shrink-0 items-center border-r border-border px-3 text-base font-extrabold text-foreground" aria-hidden>
          {ctx.preset.countryCode}
        </span>
        <input
          id={id}
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          aria-label={`${labelFor(f, ctx)}, ${ctx.preset.countryCode}`}
          defaultValue={valueFor('mobile', ctx)}
          required
          disabled={ctx.disabled}
          aria-invalid={error || taken ? true : undefined}
          aria-describedby={describedBy(id, hint, error || (taken ? 'taken' : undefined))}
          className="min-w-0 flex-1 bg-transparent px-3 text-base font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground disabled:cursor-not-allowed"
          placeholder="6XX XX XX XX"
        />
      </div>
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
      {taken && (
        <div id={`${id}-error`} role="alert" className="mt-1 flex flex-col gap-3 rounded-lg bg-destructive/10 p-3 ring-1 ring-destructive/40">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-extrabold text-foreground">{t.title}</p>
              <p className="text-pretty text-sm leading-snug text-foreground/80">{t.body}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/sign-in" className="flex h-11 items-center justify-center rounded-lg bg-primary px-3 text-sm font-extrabold text-primary-foreground">
              {t.login}
            </Link>
            <Link href="/forgot-password" className="flex h-11 items-center justify-center rounded-lg bg-surface-2 px-3 text-sm font-extrabold text-foreground ring-1 ring-inset ring-border">
              {t.reset}
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

function PasswordField({ f, ctx }: { f: FieldConfig; ctx: Ctx }) {
  const id = `su-${f.id}`
  const hint = hintFor(f, ctx)
  const error = ctx.errors[f.id]
  return (
    <div id={`field-${f.id}`} className="flex scroll-mt-24 flex-col gap-1.5">
      <Label htmlFor={id} text={labelFor(f, ctx)} optional={!f.required} ctx={ctx} />
      {hint && <Hint id={`${id}-hint`}>{hint}</Hint>}
      <div className="relative">
        <input
          id={id}
          name={f.id}
          type="password"
          autoComplete="new-password"
          defaultValue={valueFor(f.id, ctx)}
          required={f.required}
          disabled={ctx.disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(INPUT, 'pr-12', error && INVALID)}
        />
        <button
          type="button"
          disabled={ctx.disabled}
          aria-label={ctx.c.show}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground disabled:opacity-60"
        >
          <Eye className="size-5" aria-hidden />
        </button>
      </div>
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </div>
  )
}

function DobField({ f, ctx }: { f: FieldConfig; ctx: Ctx }) {
  const hint = hintFor(f, ctx)
  const error = ctx.errors.dob
  const parts = error ? ['12', '05', '2010'] : ctx.filled ? ['14', '03', '1998'] : ['', '', '']
  const boxes = [
    { key: 'day', label: ctx.c.dob.day, placeholder: 'DD', max: 2, ac: 'bday-day' },
    { key: 'month', label: ctx.c.dob.month, placeholder: 'MM', max: 2, ac: 'bday-month' },
    { key: 'year', label: ctx.c.dob.year, placeholder: 'YYYY', max: 4, ac: 'bday-year' },
  ]
  return (
    <fieldset
      id="field-dob"
      className="flex scroll-mt-24 flex-col gap-1.5"
      aria-describedby={describedBy('su-dob', hint, error)}
    >
      <Label as="legend" text={labelFor(f, ctx)} optional={!f.required} ctx={ctx} />
      {hint && <Hint id="su-dob-hint">{hint}</Hint>}
      <div className="grid grid-cols-[1fr_1fr_1.5fr] gap-2">
        {boxes.map((b, i) => (
          <div key={b.key} className="flex flex-col gap-1">
            <label htmlFor={`su-dob-${b.key}`} className="text-xs font-bold text-muted-foreground">
              {b.label}
            </label>
            <input
              id={`su-dob-${b.key}`}
              name={`dob-${b.key}`}
              inputMode="numeric"
              autoComplete={b.ac}
              maxLength={b.max}
              placeholder={b.placeholder}
              defaultValue={parts[i]}
              disabled={ctx.disabled}
              aria-invalid={error ? true : undefined}
              className={cn(INPUT, 'text-center tabular-nums', error && INVALID)}
            />
          </div>
        ))}
      </div>
      {error && <ErrorText id="su-dob-error">{error}</ErrorText>}
    </fieldset>
  )
}

function Captcha({ ctx }: { ctx: Ctx }) {
  const dark = ctx.scheme === 'dark'
  const ticked = ctx.filled && ctx.state !== 'captcha-missing' && ctx.state !== 'captcha-failed'
  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="img"
        aria-label="Google reCAPTCHA checkbox (third-party widget, not restyled)"
        className={cn(
          'flex h-[78px] w-[304px] max-w-full items-center justify-between rounded-[3px] border px-3 shadow-sm',
          dark ? 'border-[#4a4a4a] bg-[#222222] text-[#ffffff]' : 'border-[#d3d3d3] bg-[#f9f9f9] text-[#000000]',
        )}
      >
        <span className="flex items-center gap-3 text-[14px] font-normal">
          <span
            className={cn(
              'flex size-7 items-center justify-center rounded-[2px] border-2',
              dark ? 'border-[#6f6f6f] bg-[#222222]' : 'border-[#c1c1c1] bg-[#ffffff]',
            )}
          >
            {ticked && <Check className="size-6 text-[#009e55]" strokeWidth={3} aria-hidden />}
          </span>
          {"I'm not a robot"}
        </span>
        <span className={cn('flex flex-col items-center text-[10px] leading-tight', dark ? 'text-[#a0a0a0]' : 'text-[#555555]')}>
          <span className="mb-0.5 size-7 rounded-full border-4 border-[#1c3aa9] border-r-[#4285f4] border-b-[#ababab]" aria-hidden />
          reCAPTCHA
          <span className="text-[8px]">Privacy - Terms</span>
        </span>
      </div>
    </div>
  )
}

function Terms({ f, ctx }: { f: FieldConfig; ctx: Ctx }) {
  const t = ctx.c.terms(ctx.preset.minAge)
  return (
    <div className="flex items-start gap-3">
      <input
        id="su-terms"
        type="checkbox"
        required={f.required}
        defaultChecked={ctx.filled}
        disabled={ctx.disabled}
        className="mt-0.5 size-5 shrink-0 accent-primary"
      />
      <label htmlFor="su-terms" className="text-pretty text-sm font-semibold leading-relaxed text-foreground">
        {t.before}
        <Link href="/rules" className="font-extrabold text-(--link) underline underline-offset-2">
          {t.terms}
        </Link>
        {t.and}
        <Link href="/rules" className="font-extrabold text-(--link) underline underline-offset-2">
          {t.privacy}
        </Link>
        {t.after}
      </label>
    </div>
  )
}

function renderField(f: FieldConfig, ctx: Ctx) {
  switch (f.id) {
    case 'mobile':
      return <MobileField key={f.id} f={f} ctx={ctx} />
    case 'password':
    case 'confirmPassword':
      return <PasswordField key={f.id} f={f} ctx={ctx} />
    case 'dob':
      return <DobField key={f.id} f={f} ctx={ctx} />
    case 'email':
      return <TextField key={f.id} f={f} ctx={ctx} type="email" inputMode="email" autoComplete="email" />
    case 'idNumber':
      return <TextField key={f.id} f={f} ctx={ctx} autoComplete="off" />
    case 'firstName':
      return <TextField key={f.id} f={f} ctx={ctx} autoComplete="given-name" />
    case 'lastName':
      return <TextField key={f.id} f={f} ctx={ctx} autoComplete="family-name" />
    case 'username':
      return <TextField key={f.id} f={f} ctx={ctx} autoComplete="username" />
    case 'promo':
    case 'referral':
      return <TextField key={f.id} f={f} ctx={ctx} autoComplete="off" upper />
    case 'captcha':
      return <Captcha key={f.id} ctx={ctx} />
    case 'terms':
      return <Terms key={f.id} f={f} ctx={ctx} />
  }
}

/** Keeps first + last name side by side (from sm up) when the brand puts them next to each other. */
function renderRun(fields: FieldConfig[], ctx: Ctx) {
  const out: React.ReactNode[] = []
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i]
    const next = fields[i + 1]
    if (f.id === 'firstName' && next?.id === 'lastName') {
      out.push(
        <div key="names" className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-3">
          {renderField(f, ctx)}
          {renderField(next, ctx)}
        </div>,
      )
      i++
    } else out.push(renderField(f, ctx))
  }
  return out
}

function FormAlert({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-lg bg-destructive/10 p-3 ring-1 ring-destructive/40">
      <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-extrabold text-foreground">{title}</p>
        {children && <div className="text-pretty text-sm leading-snug text-foreground/80">{children}</div>}
        {action}
      </div>
    </div>
  )
}

function Header({ ctx, step }: { ctx: Ctx; step: 1 | 2 }) {
  return (
    <header className="flex flex-col gap-1.5">
      <p className="text-xs font-extrabold uppercase tracking-wide text-(--link)">{ctx.c.step(step)}</p>
      <h1 className="text-balance text-2xl font-black text-foreground">{step === 1 ? ctx.c.title : ctx.c.sms.title}</h1>
      {step === 1 && (
        <p className="text-sm text-muted-foreground">
          {`${ctx.c.haveAccount} `}
          <Link href="/sign-in" className="font-extrabold text-(--link) underline underline-offset-2">
            {ctx.c.logIn}
          </Link>
        </p>
      )}
    </header>
  )
}

function SmsStep({ ctx }: { ctx: Ctx }) {
  const s = ctx.c.sms
  const masked = `${ctx.preset.countryCode} 6•• •• 34 56`
  return (
    <div className="flex flex-col gap-5">
      <Header ctx={ctx} step={2} />
      <p className="text-pretty text-sm leading-relaxed text-foreground/80">{s.body(masked)}</p>
      <OtpCells length={4} label={s.code} />
      <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
        <Info className="size-4 shrink-0" aria-hidden />
        {s.resendIn}
      </p>
      <button type="button" className="flex h-12 w-full items-center justify-center rounded-lg bg-primary px-4 text-base font-extrabold text-primary-foreground">
        {s.verify}
      </button>
      <button type="button" className="self-center text-sm font-extrabold text-(--link) underline underline-offset-2">
        {s.change}
      </button>
    </div>
  )
}

export function SignupForm({ preset, lang, state, scheme }: { preset: FormPreset; lang: Lang; state: FormState; scheme: Scheme }) {
  const c = COPY[lang]
  const ctx: Ctx = {
    c,
    lang,
    preset,
    state,
    scheme,
    errors: state === 'errors' ? errorsFor(preset, c) : {},
    disabled: state === 'sending',
    filled: state !== 'empty',
  }

  if (state === 'sms') return <SmsStep ctx={ctx} />

  const inputs = preset.fields.filter((f) => FIELD_GROUP[f.id] !== 'confirm')
  const confirm = preset.fields.filter((f) => FIELD_GROUP[f.id] === 'confirm')
  const grouped = inputs.length > GROUP_THRESHOLD
  const groups = (['about', 'account', 'codes'] as const)
    .map((g) => ({ id: g, fields: inputs.filter((f) => FIELD_GROUP[f.id] === g) }))
    .filter((g) => g.fields.length > 0)
  const errorIds = Object.keys(ctx.errors) as FieldId[]

  return (
    <form className="flex flex-col gap-6" noValidate aria-busy={ctx.disabled || undefined}>
      <Header ctx={ctx} step={1} />

      {grouped ? (
        groups.map((g) => (
          <section key={g.id} aria-labelledby={`grp-${g.id}`} className="flex flex-col gap-5">
            <h2 id={`grp-${g.id}`} className="border-b border-border pb-2 text-base font-black text-foreground">
              {c.groups[g.id]}
            </h2>
            {renderRun(g.fields, ctx)}
          </section>
        ))
      ) : (
        <div className="flex flex-col gap-5">{renderRun(inputs, ctx)}</div>
      )}

      {confirm.length > 0 && <div className="flex flex-col gap-4">{confirm.map((f) => renderField(f, ctx))}</div>}

      <div className="flex flex-col gap-3">
        {state === 'errors' && (
          <FormAlert title={c.errors.summary(errorIds.length)}>
            <ul className="flex flex-col gap-0.5">
              {errorIds.map((id) => (
                <li key={id}>
                  <a href={`#field-${id}`} className="font-bold text-(--link) underline underline-offset-2">
                    {labelFor(preset.fields.find((f) => f.id === id)!, ctx)}
                  </a>
                </li>
              ))}
            </ul>
          </FormAlert>
        )}
        {state === 'captcha-missing' && <FormAlert title={c.form.captchaMissing.title}>{c.form.captchaMissing.body}</FormAlert>}
        {state === 'captcha-failed' && <FormAlert title={c.form.captchaFailed.title}>{c.form.captchaFailed.body}</FormAlert>}
        {state === 'unavailable' && <FormAlert title={c.form.unavailable.title}>{c.form.unavailable.body}</FormAlert>}

        <button
          type="submit"
          disabled={ctx.disabled}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-base font-extrabold text-primary-foreground hover:bg-primary/90 disabled:cursor-wait"
        >
          {ctx.disabled && <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />}
          {ctx.disabled ? c.sending : state === 'unavailable' ? c.tryAgain : c.submit}
        </button>
      </div>
    </form>
  )
}

/** Every input state side by side, for the "Field states" review state. */
export function FieldStates({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const rows: { name: string; value: string; cls?: string; error?: string; disabled?: boolean }[] = [
    { name: 'Empty', value: '' },
    { name: 'Focused', value: '', cls: 'ring-2 ring-primary' },
    { name: 'Filled', value: 'Chiamaka' },
    { name: 'Error', value: '', cls: INVALID, error: c.errors.idNumber },
    { name: 'Disabled (sending)', value: 'Chiamaka', disabled: true },
  ]
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-black text-foreground">Field states</h1>
        <p className="text-sm text-muted-foreground">Same for every text field. Mobile, password and date of birth follow the same rules.</p>
      </header>
      {rows.map((r) => (
        <div key={r.name} className="flex flex-col gap-1.5">
          <p className="text-xs font-extrabold uppercase tracking-wide text-(--link)">{r.name}</p>
          <span className="text-sm font-extrabold text-foreground">{c.labels.firstName}</span>
          <div aria-hidden className={cn(INPUT, 'flex items-center', r.cls, r.disabled && 'opacity-60')}>
            {r.value || <span className="font-normal text-muted-foreground">{r.name === 'Focused' ? '|' : ''}</span>}
          </div>
          {r.error && <ErrorText id={`spec-${r.name}`}>{r.error}</ErrorText>}
        </div>
      ))}
      <div className="flex flex-col gap-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wide text-(--link)">Error messages</p>
        <ul className="flex flex-col gap-2">
          {[c.errors.idNumber, c.errors.confirmPassword, c.errors.dob(18), c.errors.email].map((e) => (
            <li key={e}>
              <ErrorText id={`spec-${e}`}>{e}</ErrorText>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
