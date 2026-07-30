# Bounded Memory Core - Demo Script

Target duration: 2 minutes 40 seconds.

## 0:00-0:22 - The context

> Scouts.Digital is the existing service our Scout group uses for official
> administration and records. Our longer-term vision is an intelligent
> scouting operations layer around programme planning, safety, coordination, and
> institutional memory. This hackathon build does not connect to Scouts.Digital.
> Bounded Memory Core proves the human-controlled foundation using fictional
> data only.

Show the "Why this exists" panel and the three cards: Today, Tomorrow, and This
prototype.

## 0:22-0:42 - The problem and the promise

> Scout programmes involve safety decisions, handovers, and revisions that
> should not disappear when a meeting ends or a leader changes. The promise is
> simple: agents may help extract, plan, and check, but an adult decides what
> becomes trusted memory.

Show the headline and adult-control boundary.

## 0:42-1:22 - Three visible specialist relays

> I enter one fictional programme brief and supplied public guidance.
> Pathfinder extracts grounded requirements. Programme Builder turns those
> requirements into a structured two-hour plan. Duty Checker then tests the
> proposal for evidence, feasibility, and safety gaps. Each relay is stored in
> CockroachDB with its role, kind, source, and task lineage.

Run Pathfinder and briefly scroll through the three roles. Point out that Duty
Checker asks for adult review instead of approving its own work.

## 1:22-1:50 - Revision without erasing history

> If the adult requests a revision, Bounded Memory Core does not overwrite the first
> attempt. It creates an immutable linked child task, carries the adult feedback
> into both downstream relays, and requires a fresh decision.

Request a revision, enter a short note, and run the revised relay. Point out the
revision number and parent task.

## 1:50-2:15 - Remember with permission

> Only after adult approval do the task's events receive vectors and become
> eligible for trusted recall. Pending, rejected, and revision-requested events
> remain auditable but are excluded. A later search returns approved memories
> with provenance, role, model, and similarity.

Approve the revised task, search approved memory, and show the result cards.

## 2:15-2:34 - Honest technical status

> Today the bounded flow runs against CockroachDB Cloud on AWS, including
> persistent records, linked revisions, and distributed vector indexing. The
> deterministic provider proves the memory mechanics without a paid Bedrock
> call. The second CockroachDB tool is now live too: cluster-scoped Managed MCP
> can inspect these databases, tables, schemas, and aggregate task states with
> an OAuth grant limited to mcp:read. The same application is live on AWS
> Lambda. Optional Titan semantic validation remains deliberately gated.

Show the persistence indicator and, if useful, the architecture page or
CockroachDB console in a separate tab.

## 2:34-2:40 - Close

> Bounded Memory Core is not a whole operating system. It is the accountable
> rebar beneath responsible agent assistance: durable memory, visible handoffs,
> and human authority.

End on the headline: "Plan with evidence. Remember with permission."

## Recording notes

- Keep the final public video under three minutes.
- Do not show database passwords, connection strings, `.env.local`, account
  identifiers, or private Scout information.
- Use only the fictional default brief.
- State unfinished integrations honestly: Managed MCP and Lambda are complete,
  while Bedrock model invocation remains gated.
- Close with: "Independent fictional-data prototype; not affiliated with or
  endorsed by a Scouting organisation."
- Official challenge page:
  <https://cockroachdb-ai.devpost.com/>
