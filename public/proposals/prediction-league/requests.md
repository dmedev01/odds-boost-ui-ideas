# Prediction League – what the player screens still need from the API

Covered by the current API: login/session, languages, errors, open questions, submitting predictions, prediction history, rewards shop, redeeming.

Below is what the V4 player screens still need. Shapes are proposals – rename freely, just keep the meaning. Priority: **P1** blocks a screen, **P2** makes a screen clearer, **P3** nice to have.

---

## P1 – Missing features

### 1. Leaderboard

`GET /leaderboard?period=WEEK|SEASON&page=0&size=50`

```json
{
  "period": "WEEK",
  "periodEndsAt": "2026-12-07T23:59:59Z",
  "updatedAt": "2026-12-01T18:00:00Z",
  "entries": [
    { "rank": 1, "displayName": "Joel N.", "points": 1840 }
  ],
  "me": { "rank": 142, "points": 640, "rankChange": 18 },
  "page": 0, "size": 50, "total": 5321
}
```

- `displayName` is already masked by the server (never a full name or phone number).
- `rankChange` is the change since yesterday: positive = moved up, negative = moved down, `null` = new.
- `me` is `null` when the player has no points in this period.

### 2. Levels / divisions (only if the business wants them)

`GET /level` (or add to `/me`)

```json
{
  "current": { "code": "SILVER", "name": "Silver", "minPoints": 2000 },
  "next": { "code": "GOLD", "name": "Gold", "minPoints": 3000 },
  "pointsToNext": 660,
  "levels": [
    { "code": "BRONZE", "name": "Bronze", "minPoints": 0 },
    { "code": "SILVER", "name": "Silver", "minPoints": 2000 },
    { "code": "GOLD", "name": "Gold", "minPoints": 3000 }
  ]
}
```

If divisions move players up/down weekly, also add: `division` name, `promotionZone` (top N), `relegationZone` (bottom N), `weekEndsAt`.

**Decision needed:** if there are no levels, we remove the Division screen and the Silver progress bar from the design.

### 3. Streak (only if there is a streak rule)

Add to `/me` or the summary below:

```json
{ "streak": { "current": 3, "nextBonusAt": 5, "nextBonusPoints": 20 } }
```

**Decision needed:** if there is no streak bonus, we remove the streak card.

---

## P2 – Missing fields on existing endpoints

### 4. `GET /predictions` – show the correct answer

Add to each settled prediction:

```json
{ "correctOutcomeId": "o_123", "correctAnswer": "Chelsea", "settledAt": "2026-11-30T21:50:00Z" }
```

So "My results" can say: *You said Draw · Result: Chelsea*.

### 5. Rewards balance – when do waiting points unlock?

Today `balance.pending` is only a total. Add:

```json
{ "pending": 60, "pendingAvailableAt": "2026-12-01T21:45:00Z" }
```

Or a list if several matches are waiting: `"pendingItems": [{ "points": 60, "availableAt": "..." }]`.

### 6. `GET /redemptions` – free bet expiry

Add `expiresAt` once the free bet is credited, and `status` values the player can understand: `PENDING`, `CREDITED`, `USED`, `EXPIRED`, `FAILED`.

### 7. Daily redemption limit

`redemptionsLeftToday` exists. Also return the limit so the screen can say *2 of 3 left today*:

```json
{ "redemptionsLeftToday": 2, "redemptionsPerDay": 3 }
```

---

## P3 – Nice to have

### 8. `GET /questions/open` – kickoff changes

Add `matchStatus` (`SCHEDULED`, `POSTPONED`, `CANCELLED`) and the current `kickoffAt`, so a card can say *Kick-off moved to 20:00* instead of changing silently.

### 9. Team crests

`homeTeam: { "id": "t_1", "name": "Coton Sport", "crestUrl": "..." }`. Without it we show names only.

### 10. One call for League home

`GET /summary` – balance (ready + waiting), rank this week, streak, level, open-question count, next closing time. Saves 3–4 calls on phones with slow data.

---

## Questions for the business

1. **Unverified players** (`eligibility: VERIFIED_ONLY`): can they predict and only not redeem, or not play at all? The design assumes they can predict; redeeming shows *Verify your account*.
2. **League switched off** (`league: OFF`): hide the menu entry, or show *Coming soon*? We recommend hiding it.
3. **Levels and streaks:** are they part of launch? (See items 2 and 3.)
