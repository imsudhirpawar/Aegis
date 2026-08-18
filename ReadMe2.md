# AEGIS DATA ARCHITECTURE v1

## Chapter 1 — The Philosophy

The most important sentence of the project:

> **Aegis never predicts the market. It models the current state of the market.**

Prediction is an output.

Understanding is the goal.

If Aegis understands the world better than anyone else, the decisions become much easier.

---

# The World Model

Aegis does not think in candles.

Aegis thinks in **Domains**.

Each domain is an independent source of truth.

```
World
│
├── Market
├── Macro
├── Correlations
├── Sessions
├── Time
├── Position
├── Psychology
├── Strategy
├── Market Structure
├── Liquidity
├── Volatility
├── News
├── Calendar
├── AI Memory
└── Decision State
```

Everything belongs somewhere.

Nothing floats around randomly.

---

# Domain 1 — Market Data

This is the heartbeat.

Without this nothing exists.

## Identity

```
Symbol

Exchange

Broker

Trading Status

Contract

Point Size

Tick Size

Contract Size
```

---

## Live Quotes

```
Bid

Ask

Mid

Spread

Bid Size

Ask Size

Last Price

Last Trade Size

Last Trade Time
```

---

## Tick Stream

```
Tick Number

Tick Timestamp

Tick Direction

Tick Delta

Tick Volume

Price Velocity

Price Acceleration
```

Notice something.

Price Velocity is **not** an indicator.

It is physics.

```
ΔPrice / ΔTime
```

Price acceleration

```
ΔVelocity / ΔTime
```

These become important later.

---

## Candle Engine

Generated internally.

Every timeframe.

```
1S

5S

15S

30S

1M

2M

3M

5M

15M

30M

1H

2H

4H

1D

1W

1MN
```

Every timeframe maintains

```
Current Candle

Previous Candle

Open

High

Low

Close

Volume

Range

Body

Upper Wick

Lower Wick

Age
```

---

# Domain 2 — Time

Markets are time dependent.

Aegis always knows

```
UTC

Broker Time

Exchange Time

Milliseconds

Microseconds (if available)

Current Session

Current Kill Zone

Trading Day

Trading Week

Trading Month

Quarter

Year
```

---

# Domain 3 — Sessions

Not just names.

State.

```
Sydney

Tokyo

London

New York
```

Each session stores

```
Open

Close

Current Status

High

Low

Range

Volume

Volatility

Liquidity Created

Liquidity Taken
```

---

# Domain 4 — Economic Calendar

Every event.

Not just high impact.

```
CPI

Core CPI

PPI

Core PPI

PCE

Core PCE

NFP

ADP

GDP

GDP Revision

PMI

ISM Manufacturing

ISM Services

Retail Sales

Consumer Confidence

Housing Starts

Building Permits

Jobless Claims

JOLTS

Average Hourly Earnings

Fed Decision

FOMC Minutes

Powell Speech

Fed Member Speech

Treasury Auction

Balance Sheet

QT

QE
```

Each event stores

```
Scheduled Time

Actual

Forecast

Previous

Revision

Importance

Surprise

Market Reaction

Still Relevant?
```

That last field is important.

A CPI release still matters hours later.

---

# Domain 5 — Fixed Income

Gold follows yields.

```
US02Y

US05Y

US10Y

US30Y

Real Yield

Yield Curve
```

---

# Domain 6 — Dollar

```
DXY

Dollar Trend

Dollar Momentum

Dollar Volatility
```

---

# Domain 7 — Correlations

```
Silver

BTC

ETH

Oil

SPX

NASDAQ

Dow

Russell

USDJPY

EURUSD
```

Each correlation stores

```
Current Trend

Current Strength

Correlation Score

Divergence

Lead/Lag
```

---

# Domain 8 — Liquidity

This deserves its own engine.

```
Equal High

Equal Low

Liquidity Pool

Buy Side

Sell Side

Resting Orders

Sweep

Grab

External Liquidity

Internal Liquidity
```

---

# Domain 9 — Structure

```
Swing High

Swing Low

Protected High

Protected Low

Trend

Range

Expansion

Correction

Impulse

Compression

Distribution

Accumulation
```

---

# Domain 10 — Smart Money

```
BOS

CHOCH

MSS

FVG

IFVG

BPR

Order Block

Breaker

Mitigation

OTE

Premium

Discount

Liquidity Void
```

---

# Domain 11 — Volatility

```
ATR

Current Volatility

Session Volatility

Historical Volatility

Spread

Tick Speed

Acceleration

Momentum
```

---

# Domain 12 — News

Not just calendar.

Live news.

```
Reuters

Bloomberg

Fed

White House

ECB

BOE

BOJ

Geopolitical Events
```

Every headline gets

```
Timestamp

Source

Entities

Importance

Sentiment

Confidence

Affected Assets

Expiration
```

---

# Domain 13 — Position State

```
Open Positions

Pending Orders

Entry

SL

TP

Current RR

Current Risk

Exposure

Margin

Drawdown

PnL
```

---

# Domain 14 — Trader State

This is where Aegis becomes personal.

```
Sleep

Stress

Emotion

Discipline

Rules Broken

Today's Mission

Confidence

Fatigue

Mistakes

Recovery Mode
```

---

# Domain 15 — Strategy State

```
Allowed Strategy

Current Bias

Current Narrative

A+ Setup

Invalidation

Checklist

Setup Score

Trade Score
```

---

# Domain 16 — AI Memory

The AI never sees raw ticks.

It sees the summarized world.

Example:

```
Current Market Narrative

Current Regime

Today's Story

Last Major BOS

Current Liquidity Objective

Current Macro Context

Session Summary

Trade Summary
```

---

# The Biggest Addition: Confidence

Every single fact in Aegis will carry metadata.

```ts
Fact<T> {
    value: T;

    confidence: number;      // 0–100

    source: string;

    timestamp: number;

    expiresAt?: number;

    dependencies: FactId[];

    version: number;
}
```

This means Aegis doesn't just know **what** it knows.

It knows:

* where it came from,
* how fresh it is,
* how reliable it is,
* and what other facts it depends on.

---

# This is where I want to raise the bar one more level

I think Aegis shouldn't just have a `WorldState`.

It should have a **Knowledge Registry**.

Instead of creating facts ad hoc, every fact type is registered with:

* Unique ID
* Domain
* Data type
* Source(s)
* Update frequency
* TTL (time-to-live)
* Confidence model
* Dependencies
* Producer(s)
* Consumer(s)

That gives us something most trading systems don't have: **a complete map of the system's knowledge**.

