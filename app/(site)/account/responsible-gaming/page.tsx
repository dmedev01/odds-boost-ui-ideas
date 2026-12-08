import type { Metadata } from 'next'
import { DefinitionRows, Field, Notice, Panel, PrimaryButton, StateSwitcher, TextInput, pickState, type StatePageProps } from '@/components/v4/ui-states'
import { TakeABreak } from '@/components/account/take-a-break'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Responsible gaming' }

const STATES = [
  { id: 'limits', label: 'Limits', uc: 'ACC-009' },
  { id: 'limit-pending', label: 'Increase pending', uc: 'ACC-009' },
  { id: 'self-exclude', label: 'Self-exclude', uc: 'ACC-010' },
  { id: 'self-exclude-other', label: 'Reason: Other', uc: 'ACC-010' },
  { id: 'self-exclude-error', label: 'Reason: error', uc: 'ACC-010' },
  { id: 'self-exclude-fr', label: 'Reason (FR)', uc: 'ACC-010' },
  { id: 'self-exclude-confirm', label: 'Confirm exclusion', uc: 'ACC-010' },
  { id: 'recover', label: 'Recover', uc: 'ACC-011' },
  { id: 'recover-sms', label: 'Recover: SMS code', uc: 'ACC-011' },
  { id: 'recover-sms-error', label: 'SMS code wrong', uc: 'ACC-011' },
  { id: 'recover-locked', label: 'Still locked', uc: 'ACC-011' },
] as const

const PERIODS = ['24 hours', '7 days', '30 days', '6 months', 'Permanent']

export default async function ResponsibleGamingPage({ searchParams }: StatePageProps) {
  const { state: requested } = await searchParams
  const state = pickState(STATES, requested).id

  return (
    <div className="flex flex-col gap-4">
      <StateSwitcher states={STATES} current={state} basePath="/account/responsible-gaming" />
      {state.startsWith('limits') || state === 'limit-pending' ? (
        <Panel title="Gambling limits" description="Lowering a limit is instant. Raising it takes effect after 24 hours.">
          {state === 'limit-pending' && (
            <Notice tone="info" title="Increase scheduled">Your daily deposit limit goes from 10,000 to 25,000 FCFA on 27 Nov at 14:38.</Notice>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ['Daily deposit', '10,000'],
              ['Weekly deposit', '50,000'],
              ['Daily stake', '20,000'],
            ].map(([label, value]) => (
              <Field key={label} label={`${label} (FCFA)`}>
                <TextInput defaultValue={value} inputMode="numeric" />
              </Field>
            ))}
          </div>
          <PrimaryButton>Save limits</PrimaryButton>
        </Panel>
      ) : state.startsWith('self-exclude') && state !== 'self-exclude-confirm' ? (
        <TakeABreak
          key={state}
          lang={state === 'self-exclude-fr' ? 'fr' : 'en'}
          initialPeriod={state === 'self-exclude' ? null : 2}
          initialReason={state === 'self-exclude-other' || state === 'self-exclude-error' ? 'other' : state === 'self-exclude-fr' ? 'personal' : null}
          initialOther={state === 'self-exclude-other' ? 'I want to spend more time with my family.' : ''}
          showErrors={state === 'self-exclude-error'}
        />
      ) : state.startsWith('recover-sms') ? (
        <Panel title="Reactivate your account" description="Your break is over. We sent a 6-digit code by SMS to +237 6•• •• 36 to confirm it's you.">
          <Field label="SMS code" error={state === 'recover-sms-error' ? 'That code is wrong. Check the SMS and try again. 2 tries left.' : undefined}>
            <TextInput
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              defaultValue={state === 'recover-sms-error' ? '482915' : ''}
              invalid={state === 'recover-sms-error'}
              className="max-w-48 text-center font-mono text-lg tracking-[0.4em]"
            />
          </Field>
          <p className="text-xs text-muted-foreground">
            No SMS? You can send a new code in 0:42.
          </p>
          <div className="flex flex-wrap gap-2">
            <PrimaryButton>Reactivate my account</PrimaryButton>
            <PrimaryButton variant="ghost" disabled>Send a new code</PrimaryButton>
          </div>
        </Panel>
      ) : state.startsWith('self-exclude') ? (
        <Panel title="Take a break" description="You will be logged out and unable to log in, deposit or bet for the chosen period.">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-bold">Period</legend>
            <div className="flex flex-wrap gap-2">
              {PERIODS.map((p) => (
                <span key={p} className={cn('rounded-full px-3 py-1.5 text-xs font-extrabold ring-1', p === '30 days' ? 'bg-brand ring-primary' : 'bg-surface-2 ring-border')}>
                  {p}
                </span>
              ))}
            </div>
          </fieldset>
          {state === 'self-exclude-confirm' ? (
            <Notice
              tone="warning"
              title="Exclude yourself for 30 days?"
              action={
                <>
                  <PrimaryButton>Yes, exclude me</PrimaryButton>
                  <PrimaryButton variant="secondary">Cancel</PrimaryButton>
                </>
              }
            >
              This cannot be undone before 26 Dec 2026. Open bets still settle and winnings are paid.
            </Notice>
          ) : (
            <PrimaryButton>Continue</PrimaryButton>
          )}
        </Panel>
      ) : (
        <Panel title="End your break" description="Available once your exclusion period is over.">
          <DefinitionRows
            rows={[
              ['Excluded since', '26 Oct 2026'],
              ['Period', '30 days'],
              ['Ends', state === 'recover' ? '25 Nov 2026 (ended)' : '26 Dec 2026'],
            ]}
          />
          {state === 'recover' ? (
            <PrimaryButton>Reactivate my account</PrimaryButton>
          ) : (
            <Notice tone="info" title="Your break is still active">You can reactivate from 26 Dec 2026. Need help? Call 8080 (free).</Notice>
          )}
        </Panel>
      )}
    </div>
  )
}
