# Prototype Contract

## Purpose

Prove that specialist agents can coordinate around one programme-planning task
while CockroachDB preserves source-grounded memory, agent relays, and
adult-leader decisions.

Scouts.Digital is the existing service our Scout group uses for official
administration and records. A future intelligent scouting operations layer is
envisioned around planning, coordination, safety checks, and institutional
memory. Bounded Memory Core is the proof beneath that vision. It uses fictional
data only and has no connection to Scouts.Digital.

## Intended User

An adult Scout leader planning a programme for a fictional demonstration
troop.

## One Demonstrated Workflow

The leader enters:

- a programme-planning question;
- a labelled excerpt of supplied public guidance;
- fictional constraints such as meeting length and available equipment.

The prototype displays:

- Pathfinder's extracted evidence;
- Programme Builder's recalled approved memories and proposed plan;
- Duty Checker's evidence and feasibility check;
- the final adult approval, rejection, or revision request.

A later related question must visibly recall only approved memory.

## Human-Control Rule

Agents may propose and critique. Only the adult leader can mark a conclusion as
approved. Rejected conclusions must remain auditable but cannot be reused as
trusted memory.

## Data Rule

The prototype accepts public documents and fictional or anonymised operational
constraints only. It must not collect, infer, store, or display real youth
personal information.

## Cloud Exception to the CrabDen Standard

This prototype cannot be offline-first because AWS deployment and CockroachDB
Cloud are mandatory hackathon requirements. The exception is limited to this
prototype. It does not establish the architecture of a future full product.

## Definition of Credible

The prototype is credible only when it can demonstrate all of the following:

1. A real AWS-hosted URL.
2. Three visible, structured agent relays.
3. CockroachDB persistence surviving a page refresh.
4. Semantic recall during a second related task.
5. Rejected conclusions excluded from trusted recall.
6. Read-only MCP inspection of the same live memory.
7. Clear failure handling for an unreachable or inadequate source.
8. A public repository, reproducible setup, and sub-three-minute demo.

Independent fictional-data prototype; not affiliated with or endorsed by a
Scouting organisation.
