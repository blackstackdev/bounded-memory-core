from __future__ import annotations

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import (
    BaseDocTemplate,
    Flowable,
    Frame,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "output" / "pdf" / "Bounded-Memory-Core-Hackathon-Overview.pdf"
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

PAGE_W, PAGE_H = A4
TOTAL_PAGES = 9
MARGIN_X = 18 * mm
MARGIN_TOP = 20 * mm
MARGIN_BOTTOM = 18 * mm

INK = HexColor("#102019")
FOREST = HexColor("#071A13")
FOREST_2 = HexColor("#0E2A20")
GREEN = HexColor("#42CF83")
GREEN_SOFT = HexColor("#DDF7E8")
GOLD = HexColor("#E7B75A")
GOLD_SOFT = HexColor("#FFF2D8")
MUTED = HexColor("#64736C")
LINE = HexColor("#D7E0DB")
PAPER = HexColor("#F7F9F6")
RED = HexColor("#B64B4B")
RED_SOFT = HexColor("#FCE7E7")
BLUE = HexColor("#3A6F8A")
BLUE_SOFT = HexColor("#E4F1F7")


def register_fonts() -> tuple[str, str]:
    # The built-in PDF fonts render consistently across browsers and PDF engines.
    return "Helvetica", "Helvetica-Bold"


FONT, FONT_BOLD = register_fonts()


def draw_page(canvas: Canvas, doc: BaseDocTemplate):
    page_num = canvas.getPageNumber()
    canvas.saveState()
    if page_num == 1:
        canvas.setFillColor(FOREST)
        canvas.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
        canvas.setFillColor(FOREST_2)
        canvas.circle(PAGE_W * 0.83, PAGE_H * 0.82, 48 * mm, fill=1, stroke=0)
        canvas.setFillColor(HexColor("#12382A"))
        canvas.circle(PAGE_W * 0.06, PAGE_H * 0.08, 62 * mm, fill=1, stroke=0)
        canvas.setStrokeColor(HexColor("#245A42"))
        canvas.setLineWidth(0.7)
        for offset in range(8):
            x = PAGE_W - 20 * mm - offset * 8 * mm
            canvas.line(x, PAGE_H - 42 * mm, x + 34 * mm, PAGE_H - 8 * mm)
    else:
        canvas.setFillColor(PAPER)
        canvas.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
        canvas.setFillColor(FOREST)
        canvas.rect(0, PAGE_H - 11 * mm, PAGE_W, 11 * mm, fill=1, stroke=0)
        canvas.setFillColor(GREEN)
        canvas.rect(MARGIN_X, PAGE_H - 12.4 * mm, 28 * mm, 1.4 * mm, fill=1, stroke=0)
        canvas.setFont(FONT, 7.5)
        canvas.setFillColor(MUTED)
        canvas.drawString(MARGIN_X, 10 * mm, "Bounded Memory Core - Hackathon Overview")
        canvas.drawRightString(
            PAGE_W - MARGIN_X,
            10 * mm,
            f"{page_num} / {TOTAL_PAGES}",
        )
    canvas.restoreState()


class ArchitectureFlow(Flowable):
    def __init__(self, width: float, height: float = 98 * mm):
        super().__init__()
        self.width = width
        self.height = height

    def draw_box(self, canvas, x, y, w, h, title, body, fill, accent):
        canvas.setFillColor(fill)
        canvas.setStrokeColor(accent)
        canvas.setLineWidth(1)
        canvas.roundRect(x, y, w, h, 4 * mm, fill=1, stroke=1)
        canvas.setFillColor(accent)
        canvas.setFont(FONT_BOLD, 9)
        canvas.drawString(x + 4 * mm, y + h - 7 * mm, title)
        canvas.setFillColor(INK)
        canvas.setFont(FONT, 7.2)
        lines = body.split("\n")
        for index, line in enumerate(lines):
            canvas.drawString(x + 4 * mm, y + h - 13 * mm - index * 4 * mm, line)

    def arrow(self, canvas, x1, y1, x2, y2, color=GREEN):
        canvas.setStrokeColor(color)
        canvas.setFillColor(color)
        canvas.setLineWidth(1.5)
        canvas.line(x1, y1, x2, y2)
        if x2 >= x1:
            points = [(x2, y2), (x2 - 3 * mm, y2 + 1.8 * mm), (x2 - 3 * mm, y2 - 1.8 * mm)]
        else:
            points = [(x2, y2), (x2 + 3 * mm, y2 + 1.8 * mm), (x2 + 3 * mm, y2 - 1.8 * mm)]
        path = canvas.beginPath()
        path.moveTo(*points[0])
        path.lineTo(*points[1])
        path.lineTo(*points[2])
        path.close()
        canvas.drawPath(path, fill=1, stroke=0)

    def draw(self):
        c = self.canv
        w = self.width
        box_w = (w - 18 * mm) / 3
        box_h = 26 * mm
        top_y = self.height - box_h
        mid_y = 34 * mm
        bottom_y = 0

        self.draw_box(
            c,
            0,
            top_y,
            box_w,
            box_h,
            "1. Leader brief",
            "Fictional goal\nPublic source text",
            GREEN_SOFT,
            HexColor("#238B56"),
        )
        self.draw_box(
            c,
            box_w + 9 * mm,
            top_y,
            box_w,
            box_h,
            "2. Pathfinder",
            "Extracts evidence\nCreates pending memory",
            BLUE_SOFT,
            BLUE,
        )
        self.draw_box(
            c,
            2 * (box_w + 9 * mm),
            top_y,
            box_w,
            box_h,
            "3. CockroachDB",
            "Tasks and evidence\nDurable audit trail",
            GOLD_SOFT,
            HexColor("#A96E09"),
        )

        gate_w = box_w + 18 * mm
        gate_x = (w - gate_w) / 2
        self.draw_box(
            c,
            gate_x,
            mid_y,
            gate_w,
            box_h,
            "4. Adult decision gate",
            "Approve | Reject | Revise\nOnly approval unlocks recall",
            HexColor("#EDF2EF"),
            FOREST_2,
        )

        self.draw_box(
            c,
            0,
            bottom_y,
            box_w,
            box_h,
            "Rejected / revise",
            "Kept for audit\nExcluded from trusted recall",
            RED_SOFT,
            RED,
        )
        self.draw_box(
            c,
            box_w + 9 * mm,
            bottom_y,
            box_w,
            box_h,
            "Approved vector",
            "256 dimensions\nModel provenance stored",
            GREEN_SOFT,
            HexColor("#238B56"),
        )
        self.draw_box(
            c,
            2 * (box_w + 9 * mm),
            bottom_y,
            box_w,
            box_h,
            "Related recall",
            "Cosine vector search\nApproved evidence only",
            BLUE_SOFT,
            BLUE,
        )

        self.arrow(c, box_w, top_y + box_h / 2, box_w + 8 * mm, top_y + box_h / 2)
        self.arrow(c, 2 * box_w + 9 * mm, top_y + box_h / 2, 2 * box_w + 17 * mm, top_y + box_h / 2)
        c.setStrokeColor(GREEN)
        c.line(w - box_w / 2, top_y, w - box_w / 2, mid_y + box_h + 3 * mm)
        self.arrow(c, w - box_w / 2, mid_y + box_h + 3 * mm, gate_x + gate_w / 2, mid_y + box_h)
        c.setStrokeColor(RED)
        c.line(gate_x + gate_w * 0.28, mid_y, gate_x + gate_w * 0.28, bottom_y + box_h + 3 * mm)
        self.arrow(c, gate_x + gate_w * 0.28, bottom_y + box_h + 3 * mm, box_w / 2, bottom_y + box_h)
        c.setStrokeColor(GREEN)
        c.line(gate_x + gate_w * 0.72, mid_y, gate_x + gate_w * 0.72, bottom_y + box_h + 3 * mm)
        self.arrow(c, gate_x + gate_w * 0.72, bottom_y + box_h + 3 * mm, w / 2, bottom_y + box_h)
        self.arrow(c, 2 * box_w + 9 * mm, bottom_y + box_h / 2, 2 * box_w + 17 * mm, bottom_y + box_h / 2)


styles = getSampleStyleSheet()
styles.add(
    ParagraphStyle(
        "CoverEyebrow",
        fontName=FONT_BOLD,
        fontSize=9,
        leading=12,
        textColor=GREEN,
        tracking=2,
        spaceAfter=10 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "CoverTitle",
        fontName=FONT_BOLD,
        fontSize=33,
        leading=35,
        textColor=colors.white,
        spaceAfter=7 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "CoverSub",
        fontName=FONT,
        fontSize=14,
        leading=20,
        textColor=HexColor("#C8D8CF"),
        spaceAfter=12 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "SectionKicker",
        fontName=FONT_BOLD,
        fontSize=8,
        leading=11,
        textColor=GREEN,
        tracking=1.5,
        spaceAfter=2.5 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "H1Custom",
        fontName=FONT_BOLD,
        fontSize=22,
        leading=26,
        textColor=INK,
        spaceAfter=5 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "H2Custom",
        fontName=FONT_BOLD,
        fontSize=13,
        leading=17,
        textColor=FOREST_2,
        spaceBefore=4 * mm,
        spaceAfter=2 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "BodyCustom",
        fontName=FONT,
        fontSize=9.4,
        leading=14,
        textColor=INK,
        spaceAfter=3 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "BodySmall",
        fontName=FONT,
        fontSize=8,
        leading=11.5,
        textColor=INK,
        spaceAfter=1.5 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "BulletCustom",
        parent=styles["BodyCustom"],
        leftIndent=5 * mm,
        firstLineIndent=-3.2 * mm,
        bulletIndent=0,
        spaceAfter=1.8 * mm,
    )
)
styles.add(
    ParagraphStyle(
        "Callout",
        fontName=FONT_BOLD,
        fontSize=10,
        leading=15,
        textColor=FOREST,
        alignment=TA_CENTER,
    )
)
styles.add(
    ParagraphStyle(
        "CoverCallout",
        fontName=FONT_BOLD,
        fontSize=10,
        leading=15,
        textColor=colors.white,
        alignment=TA_CENTER,
    )
)
styles.add(
    ParagraphStyle(
        "TableHead",
        fontName=FONT_BOLD,
        fontSize=7.5,
        leading=10,
        textColor=colors.white,
    )
)
styles.add(
    ParagraphStyle(
        "TableCell",
        fontName=FONT,
        fontSize=7.5,
        leading=10.5,
        textColor=INK,
    )
)
styles.add(
    ParagraphStyle(
        "Source",
        fontName=FONT,
        fontSize=7.2,
        leading=10.5,
        textColor=MUTED,
        spaceAfter=2.5 * mm,
    )
)


def p(text: str, style: str = "BodyCustom") -> Paragraph:
    return Paragraph(text, styles[style])


def bullet(text: str) -> Paragraph:
    return Paragraph(f"<bullet>&#8226;</bullet>{text}", styles["BulletCustom"])


def section(kicker: str, title: str, intro: str | None = None):
    parts = [p(kicker.upper(), "SectionKicker"), p(title, "H1Custom")]
    if intro:
        parts.append(p(intro))
    return parts


def badge(text: str, bg=GREEN_SOFT, fg=FOREST_2, width=47 * mm):
    table = Table([[p(text, "Callout")]], colWidths=[width], rowHeights=[13 * mm])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), bg),
                ("BOX", (0, 0), (-1, -1), 0.8, fg),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 3 * mm),
                ("RIGHTPADDING", (0, 0), (-1, -1), 3 * mm),
            ]
        )
    )
    return table


def status_table(rows):
    data = [
        [
            p("Requirement", "TableHead"),
            p("Current status", "TableHead"),
            p("Evidence / next action", "TableHead"),
        ]
    ]
    for requirement, status, detail in rows:
        data.append(
            [
                p(requirement, "TableCell"),
                p(status, "TableCell"),
                p(detail, "TableCell"),
            ]
        )
    table = Table(
        data,
        colWidths=[47 * mm, 32 * mm, 92 * mm],
        repeatRows=1,
        hAlign="LEFT",
    )
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), FOREST_2),
                ("GRID", (0, 0), (-1, -1), 0.5, LINE),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#F1F5F2")]),
                ("TOPPADDING", (0, 0), (-1, -1), 2.5 * mm),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 2.5 * mm),
                ("LEFTPADDING", (0, 0), (-1, -1), 2.5 * mm),
                ("RIGHTPADDING", (0, 0), (-1, -1), 2.5 * mm),
            ]
        )
    )
    return table


frame = Frame(
    MARGIN_X,
    MARGIN_BOTTOM,
    PAGE_W - 2 * MARGIN_X,
    PAGE_H - MARGIN_TOP - MARGIN_BOTTOM,
    leftPadding=0,
    rightPadding=0,
    topPadding=0,
    bottomPadding=0,
)
doc = BaseDocTemplate(
    str(OUTPUT),
    pagesize=A4,
    leftMargin=MARGIN_X,
    rightMargin=MARGIN_X,
    topMargin=MARGIN_TOP,
    bottomMargin=MARGIN_BOTTOM,
    title="Bounded Memory Core - CockroachDB x AWS Hackathon Overview",
    author="Raiden and Codi",
    subject="Project explanation, verified progress, architecture, safety, and hackathon fit",
)
doc.addPageTemplates([PageTemplate(id="main", frames=[frame], onPage=draw_page)])

story = []

# Cover
story.extend(
    [
        Spacer(1, 25 * mm),
        p("COCKROACHDB x AWS HACKATHON PROJECT", "CoverEyebrow"),
        p("Bounded<br/>Memory Core", "CoverTitle"),
        p(
            "Human-Governed Agent Memory for Scouting",
            "CoverSub",
        ),
        Spacer(1, 8 * mm),
    ]
)
cover_badges = Table(
    [
        [
            badge("VERSION 0.7.0"),
            badge("LIVE COCKROACHDB", GOLD_SOFT, HexColor("#A96E09")),
            badge("14 / 14 TESTS", BLUE_SOFT, BLUE),
        ]
    ],
    colWidths=[53 * mm, 58 * mm, 53 * mm],
    hAlign="LEFT",
)
cover_badges.setStyle(
    TableStyle(
        [
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4 * mm),
        ]
    )
)
story.append(cover_badges)
story.append(Spacer(1, 34 * mm))
cover_statement = Table(
    [[p("Built carefully: fictional data only, adult approval before trusted recall, and no paid Bedrock call yet.", "CoverCallout")]],
    colWidths=[PAGE_W - 2 * MARGIN_X],
)
cover_statement.setStyle(
    TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, -1), HexColor("#163C2D")),
            ("BOX", (0, 0), (-1, -1), 0.8, GREEN),
            ("TEXTCOLOR", (0, 0), (-1, -1), colors.white),
            ("TOPPADDING", (0, 0), (-1, -1), 5 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5 * mm),
        ]
    )
)
story.append(cover_statement)
story.append(Spacer(1, 17 * mm))
story.append(
    Paragraph(
        "Prepared for Raiden<br/>30 July 2026",
        ParagraphStyle(
            "CoverDate",
            fontName=FONT,
            fontSize=9,
            leading=14,
            textColor=HexColor("#AFC4B8"),
            alignment=TA_LEFT,
        ),
    )
)
story.append(PageBreak())

# Hackathon
story.extend(
    section(
        "01 - The opportunity",
        "What the hackathon is asking us to build",
        "The official challenge is not simply to make an AI chatbot. It asks for an agentic application whose useful behaviour depends on reliable, persistent memory stored in CockroachDB and deployed on AWS.",
    )
)
hackathon_cards = Table(
    [
        [
            badge("DEADLINE<br/>18 AUG 2026", GREEN_SOFT, HexColor("#238B56"), 52 * mm),
            badge("PRIZE POOL<br/>USD 8,750", GOLD_SOFT, HexColor("#A96E09"), 52 * mm),
            badge("ONLINE<br/>PUBLIC", BLUE_SOFT, BLUE, 52 * mm),
        ]
    ],
    colWidths=[57 * mm, 57 * mm, 57 * mm],
)
hackathon_cards.setStyle(
    TableStyle(
        [
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5 * mm),
        ]
    )
)
story.extend([hackathon_cards, Spacer(1, 5 * mm)])
story.append(p("The technical minimum", "H2Custom"))
story.extend(
    [
        bullet("<b>CockroachDB must be the persistent memory layer.</b> The agent should store, retrieve, and act on memory such as task state, context, embeddings, or structured data."),
        bullet("<b>Use at least two listed CockroachDB tools.</b> Options include Managed MCP, Distributed Vector Indexing, ccloud CLI, and the Agent Skills repository."),
        bullet("<b>Use at least one AWS service.</b> Examples include Amazon Bedrock, AWS Lambda, ECS/EKS, S3, or SageMaker."),
    ]
)
story.append(p("What must be submitted", "H2Custom"))
story.extend(
    [
        bullet("A public open-source repository with source, dependencies, setup instructions, example configuration, and an open-source licence."),
        bullet("A functional demo URL."),
        bullet("A public YouTube or Vimeo video shorter than three minutes, visibly demonstrating the CockroachDB memory layer."),
        bullet("A clear explanation of which CockroachDB tools and AWS services were used and what each one actually does."),
    ]
)
story.append(
    Table(
        [[p("<b>Important:</b> our project is a verified development prototype, not yet a valid final submission. Managed MCP is live and read-only; a live AWS service still needs to be completed.", "BodyCustom")]],
        colWidths=[PAGE_W - 2 * MARGIN_X],
        style=TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), GOLD_SOFT),
                ("BOX", (0, 0), (-1, -1), 0.8, GOLD),
                ("TOPPADDING", (0, 0), (-1, -1), 4 * mm),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4 * mm),
                ("LEFTPADDING", (0, 0), (-1, -1), 4 * mm),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4 * mm),
            ]
        ),
    )
)
story.append(PageBreak())

# Why
story.extend(
    section(
        "02 - The idea",
        "Why Bounded Memory Core exists",
        "Scouts.Digital is the existing service our Scout group uses for official administration and records. A future intelligent scouting operations layer is envisioned around planning, coordination, safety checks, and institutional memory. This hackathon build is the smaller proof beneath that vision.",
    )
)
story.append(p("Today, tomorrow, and this prototype", "H2Custom"))
story.extend(
    [
        bullet("<b>Scouts.Digital today:</b> official administration and records used by our Scout group."),
        bullet("<b>Scouting operations tomorrow:</b> an intelligent layer for planning, coordination, safety checks, and durable institutional memory."),
        bullet("<b>Memory Core now:</b> a bounded proof that specialist agents can hand work forward while an adult controls what becomes trusted memory."),
        bullet("<b>Hard boundary:</b> fictional data only, with no connection to, scraping of, or modification of Scouts.Digital."),
    ]
)
story.append(p("Why durable, accountable memory matters", "H2Custom"))
story.extend(
    [
        bullet("Programme knowledge is repeatedly rediscovered instead of being retained as trusted organisational memory."),
        bullet("AI output can appear confident even when its evidence is weak, stale, or never reviewed by a responsible adult."),
        bullet("Pathfinder, Programme Builder, and Duty Checker create visible handoffs; CockroachDB preserves the evidence, revisions, decisions, and recall provenance."),
        bullet("Only an adult approval makes an event eligible for vector recall. Pending, rejected, and revision-requested work remains excluded."),
    ]
)
comparison = Table(
    [
        [p("Future full product", "TableHead"), p("Hackathon prototype", "TableHead")],
        [p("Long-term product", "TableCell"), p("Time-bounded proof", "TableCell")],
        [p("Real operational platform", "TableCell"), p("Fictional demonstration data only", "TableCell")],
        [p("Many modes and integrations", "TableCell"), p("One programme-planning workflow", "TableCell")],
        [p("May complement official systems in future", "TableCell"), p("No Scouts.Digital connection, scraping, or modification", "TableCell")],
        [p("Production ambition", "TableCell"), p("Honest prototype status", "TableCell")],
    ],
    colWidths=[85.5 * mm, 85.5 * mm],
)
comparison.setStyle(
    TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, 0), FOREST_2),
            ("GRID", (0, 0), (-1, -1), 0.5, LINE),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#F1F5F2")]),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 3 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3 * mm),
            ("LEFTPADDING", (0, 0), (-1, -1), 3 * mm),
            ("RIGHTPADDING", (0, 0), (-1, -1), 3 * mm),
        ]
    )
)
story.extend([Spacer(1, 5 * mm), comparison])
story.append(PageBreak())

# Timeline
story.extend(
    section(
        "03 - The build",
        "What we completed, brick by brick",
        "Each version deliberately proved one risky assumption before the next layer was added.",
    )
)
timeline_rows = [
    (
        "v0.0.1",
        "Foundation",
        "Fresh repository, scope, architecture, privacy limits, acceptance criteria, MIT licence, and sealed baseline commit.",
    ),
    (
        "v0.1.0",
        "Thin vertical slice",
        "Node.js and TypeScript app, Pathfinder extraction, CockroachDB persistence, task reload, private local configuration, and first live smoke test.",
    ),
    (
        "v0.2.0",
        "Adult control",
        "Persistent approve, reject, and revise decisions; immutable audit record; duplicate decisions blocked; trust-state replay in the browser.",
    ),
    (
        "v0.3.0",
        "Approved vector memory",
        "256-dimension vectors stored only after approval, cosine vector index, approved-only recall API and UI, provenance display, and Titan V2 adapter kept disabled.",
    ),
    (
        "v0.4.0",
        "Structured relays",
        "Programme Builder and Duty Checker produce visible, persisted handoffs grounded in Pathfinder evidence and approved memory.",
    ),
    (
        "v0.5.0",
        "Linked revisions",
        "An adult revision request creates an immutable child, carries feedback into both relays, and requires fresh approval.",
    ),
    (
        "v0.5.1",
        "Judge-facing story",
        "Web, README, PDF, and timed demo narration now explain Scouts.Digital today, intelligent scouting operations tomorrow, and this bounded proof.",
    ),
    (
        "v0.6.0",
        "Read-only cloud inspection",
        "Cluster-scoped Managed MCP uses an explicit mcp:read OAuth grant and inspects the live database, tables, schema, and aggregate task states.",
    ),
]
timeline_data = [[p("Version", "TableHead"), p("Brick", "TableHead"), p("What changed", "TableHead")]]
for version, brick_name, detail in timeline_rows:
    timeline_data.append([p(version, "TableCell"), p(f"<b>{brick_name}</b>", "TableCell"), p(detail, "TableCell")])
timeline = Table(timeline_data, colWidths=[24 * mm, 42 * mm, 105 * mm], repeatRows=1)
timeline.setStyle(
    TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, 0), FOREST_2),
            ("GRID", (0, 0), (-1, -1), 0.5, LINE),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#F1F5F2")]),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 2.5 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 2.5 * mm),
            ("LEFTPADDING", (0, 0), (-1, -1), 3 * mm),
            ("RIGHTPADDING", (0, 0), (-1, -1), 3 * mm),
        ]
    )
)
story.append(timeline)
story.append(Spacer(1, 6 * mm))
story.append(p("Cloud and security foundation", "H2Custom"))
story.extend(
    [
        bullet("Created a CockroachDB Cloud Basic cluster on AWS us-east-1 and a private SQL application user."),
        bullet("Created cost-controlled AWS access with root and IAM multi-factor authentication."),
        bullet("Enabled AWS free-tier alerts and a zero-spend budget guard."),
        bullet("Stored database secrets only in ignored local configuration; nothing sensitive was placed in source, chat, or screenshots."),
    ]
)
story.append(
    Table(
        [[p("No Amazon Bedrock model invocation has been made. The current vector proof uses a deterministic, free provider with the same 256-value schema planned for Titan V2.", "BodyCustom")]],
        colWidths=[PAGE_W - 2 * MARGIN_X],
        style=TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), BLUE_SOFT),
                ("BOX", (0, 0), (-1, -1), 0.8, BLUE),
                ("TOPPADDING", (0, 0), (-1, -1), 4 * mm),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4 * mm),
                ("LEFTPADDING", (0, 0), (-1, -1), 4 * mm),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4 * mm),
            ]
        ),
    )
)
story.append(PageBreak())

# Architecture
story.extend(
    section(
        "04 - The system",
        "How the memory flow works",
        "The important design choice is that vector search is downstream of human approval. Similarity never outranks authority.",
    )
)
story.append(ArchitectureFlow(PAGE_W - 2 * MARGIN_X))
story.append(Spacer(1, 4 * mm))
story.append(p("Technology responsibilities", "H2Custom"))
tech = Table(
    [
        [p("Component", "TableHead"), p("Job in this project", "TableHead")],
        [p("<b>Node.js + TypeScript</b>", "TableCell"), p("Bounded web application, validation, orchestration, and testable domain contracts.", "TableCell")],
        [p("<b>CockroachDB Cloud</b>", "TableCell"), p("Durable tasks, evidence, decisions, embeddings, provenance, and cosine vector index.", "TableCell")],
        [p("<b>Amazon Bedrock</b>", "TableCell"), p("Titan V2 adapter, current price, and one-model IAM policy are ready; the first paid call remains explicitly gated.", "TableCell")],
        [p("<b>AWS Lambda</b>", "TableCell"), p("Planned host and serverless execution layer; not deployed yet.", "TableCell")],
        [p("<b>Managed MCP</b>", "TableCell"), p("Live cluster-scoped inspection using an explicit mcp:read OAuth grant; application SQL credentials remain separate.", "TableCell")],
    ],
    colWidths=[50 * mm, 121 * mm],
)
tech.setStyle(
    TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, 0), FOREST_2),
            ("GRID", (0, 0), (-1, -1), 0.5, LINE),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#F1F5F2")]),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 2.6 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 2.6 * mm),
            ("LEFTPADDING", (0, 0), (-1, -1), 3 * mm),
            ("RIGHTPADDING", (0, 0), (-1, -1), 3 * mm),
        ]
    )
)
story.append(tech)
story.append(PageBreak())

# Safety
story.extend(
    section(
        "05 - The trust model",
        "Why the project remembers with permission",
        "The project treats memory as an accountable record, not a pile of AI output. Every reused item must remain traceable to its source and adult decision.",
    )
)
safety_rows = [
    ("Fictional data only", "No youth names, contact details, dates of birth, or real troop records."),
    ("No Scouts.Digital access", "No connection, scraping, or modification of the live Scouts.Digital service."),
    ("Adult authority", "Agents may extract, propose, and critique. Only an adult can approve memory."),
    ("Immutable first verdict", "A second decision cannot silently overwrite the original audit record."),
    ("Approved-only retrieval", "Pending, rejected, and revision-requested evidence is excluded from trusted recall."),
    ("Provenance", "Recall shows the source label, source hash, approval state, model, and similarity."),
    ("Secret isolation", "Credentials remain in ignored local configuration and are never included in the repository."),
    ("Cost control", "Deterministic extraction and vectors were used before any paid Bedrock invocation."),
]
safety_data = []
for title, body in safety_rows:
    safety_data.append([p(f"<b>{title}</b>", "TableCell"), p(body, "TableCell")])
safety_table = Table(safety_data, colWidths=[51 * mm, 120 * mm])
safety_table.setStyle(
    TableStyle(
        [
            ("GRID", (0, 0), (-1, -1), 0.5, LINE),
            ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.white, HexColor("#F1F5F2")]),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 3 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3 * mm),
            ("LEFTPADDING", (0, 0), (-1, -1), 3 * mm),
            ("RIGHTPADDING", (0, 0), (-1, -1), 3 * mm),
        ]
    )
)
story.append(safety_table)
story.append(Spacer(1, 6 * mm))
story.append(p("The decisive browser test", "H2Custom"))
story.append(
    Table(
        [
            [
                badge("1. PENDING<br/>NOT RECALLED", RED_SOFT, RED, 51 * mm),
                badge("2. ADULT<br/>APPROVES", GOLD_SOFT, HexColor("#A96E09"), 51 * mm),
                badge("3. MEMORY<br/>RANKS FIRST", GREEN_SOFT, HexColor("#238B56"), 51 * mm),
            ]
        ],
        colWidths=[57 * mm, 57 * mm, 57 * mm],
        style=TableStyle(
            [
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5 * mm),
            ]
        ),
    )
)
story.append(
    p(
        "A unique fictional 'cobalt lantern' memory was searched while pending and did not appear. After the adult approved it, the same memory appeared as the highest-similarity result with its source and approval badge.",
        "BodyCustom",
    )
)
story.append(PageBreak())

# Proof
story.extend(
    section(
        "06 - Verification",
        "What is proven today",
        "The following statements are backed by executable tests, live database checks, or browser inspection - not by intention alone.",
    )
)
verification = status_table(
    [
        ("TypeScript build", "PASS", "Strict type check completed without errors."),
        ("Automated suite", "12 / 12 PASS", "Service, Pathfinder, relay, revision, decision, HTTP, and recall coverage."),
        ("CockroachDB migration", "PASS TWICE", "All five migrations applied and reran idempotently."),
        ("Live vector schema", "PASS", "VECTOR(256) column and approved-memory cosine index present."),
        ("Trust boundary", "PASS", "Zero unapproved rows contained vectors."),
        ("Live linked-revision smoke", "PASS", "Original excluded; approved child persisted five events and returned five matches."),
        ("Browser - desktop", "PASS", "Revision, linked rerun, fresh approval, and recall flow inspected."),
        ("Browser - mobile", "PASS", "Responsive judge context and workflow inspected without horizontal overflow."),
        ("Bedrock spend", "USD 0", "Adapter present, but no model invocation or paid credit use."),
    ]
)
story.append(verification)
story.append(Spacer(1, 6 * mm))
story.append(p("What this does not prove yet", "H2Custom"))
story.extend(
    [
        bullet("Semantic retrieval quality from Titan V2. The deterministic provider proves mechanics and filtering, not production semantics."),
        bullet("Semantic agent reasoning. The deterministic three-role relays prove contracts and handoffs, not production reasoning quality."),
        bullet("A public AWS-hosted demo, operational monitoring, or production-grade runtime permissions."),
    ]
)
story.append(PageBreak())

# Fit matrix and next
story.extend(
    section(
        "07 - Submission readiness",
        "How the current build fits the judging criteria",
        "The project is strongest where memory design, safety, and real-world purpose overlap. The mandatory integrations are complete; the remaining work is about presenting the proof clearly.",
    )
)
fit_table = status_table(
    [
        ("CockroachDB persistent memory", "COMPLETE", "Tasks, evidence, decisions, embeddings, and provenance are live."),
        ("CockroachDB tool 1: Vector Indexing", "COMPLETE", "Distributed cosine vector index is created and queried."),
        ("CockroachDB tool 2: Managed MCP", "COMPLETE", "Cluster-scoped mcp:read OAuth; live database, table, schema, and aggregate-query proof."),
        ("At least one AWS service", "COMPLETE", "The verified application runs on an AWS Lambda Function URL."),
        ("Functional public demo", "COMPLETE", "The Lambda URL serves the interface and bounded fictional-data workflow."),
        ("Public open-source repository", "COMPLETE", "github.com/blackstackdev/bounded-memory-core contains the verified release tree."),
        ("Public demo video under 3 minutes", "PENDING", "Record after the final normal, rejected, and failure paths are stable."),
        ("Architecture diagram", "READY", "This document includes the current memory flow."),
    ]
)
story.append(fit_table)
story.append(Spacer(1, 5 * mm))
story.append(p("Recommended remaining order", "H2Custom"))
story.extend(
    [
        bullet("<b>1.</b> Record the sub-three-minute public demo video."),
        bullet("<b>2.</b> Record the Devpost registration status and complete the submission."),
        bullet("<b>3.</b> Keep optional Titan V2 activation behind its explicit paid-call approval gate."),
    ]
)
story.append(PageBreak())

# Sources and closing
story.extend(
    section(
        "08 - Sources and summary",
        "The short version",
        "Bounded Memory Core is the smallest honest prototype of a responsible scouting-agent foundation: specialised agents that can preserve useful knowledge without bypassing adult authority.",
    )
)
summary_table = Table(
    [
        [p("WHY", "TableHead"), p("WHAT", "TableHead"), p("PROOF", "TableHead")],
        [
            p("Agents need durable memory, but youth-serving workflows require privacy, provenance, and human control.", "TableCell"),
            p("A fictional programme-planning flow with persistent evidence, immutable adult decisions, and approved-only vector recall.", "TableCell"),
            p("Live CockroachDB linked revisions, vector recall, read-only Managed MCP inspection, AWS Lambda, 14/14 automated tests, and zero paid Bedrock calls.", "TableCell"),
        ],
    ],
    colWidths=[57 * mm, 57 * mm, 57 * mm],
)
summary_table.setStyle(
    TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, 0), FOREST_2),
            ("GRID", (0, 0), (-1, -1), 0.5, LINE),
            ("BACKGROUND", (0, 1), (-1, -1), colors.white),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 4 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4 * mm),
            ("LEFTPADDING", (0, 0), (-1, -1), 3 * mm),
            ("RIGHTPADDING", (0, 0), (-1, -1), 3 * mm),
        ]
    )
)
story.append(summary_table)
story.append(Spacer(1, 4 * mm))
story.append(
    p(
        "Independent fictional-data prototype; not affiliated with or endorsed by a Scouting organisation.",
        "BodySmall",
    )
)
story.append(Spacer(1, 8 * mm))
story.append(p("Primary sources", "H2Custom"))
sources = [
    (
        "1. Official hackathon overview, requirements, prizes, judging, and submission checklist",
        "https://cockroachdb-ai.devpost.com/",
    ),
    (
        "2. CockroachDB Vector Indexes - creation, cosine operators, and non-empty-table guidance",
        "https://www.cockroachlabs.com/docs/stable/vector-indexes",
    ),
    (
        "3. CockroachDB VECTOR data type",
        "https://www.cockroachlabs.com/docs/stable/vector",
    ),
    (
        "4. CockroachDB Cloud Managed MCP connection and OAuth scopes",
        "https://www.cockroachlabs.com/docs/cockroachcloud/connect-to-the-cockroachdb-cloud-mcp-server",
    ),
    (
        "5. Amazon Titan Text Embeddings V2 model and supported dimensions",
        "https://docs.aws.amazon.com/bedrock/latest/userguide/titan-embedding-models.html",
    ),
    (
        "6. Titan embedding request parameters",
        "https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-titan-embed-text.html",
    ),
    (
        "7. Amazon Bedrock inference prerequisites",
        "https://docs.aws.amazon.com/bedrock/latest/userguide/inference-prereq.html",
    ),
    (
        "8. Amazon Bedrock pricing",
        "https://aws.amazon.com/bedrock/pricing/",
    ),
]
for label, url in sources:
    story.append(
        Paragraph(
            f"{label}<br/><link href='{url}' color='#3A6F8A'>{url}</link>",
            styles["Source"],
        )
    )
story.append(Spacer(1, 8 * mm))
closing = Table(
    [[p("Current state: the memory foundation is real. The final hackathon submission is not finished yet - and the roadmap says exactly what remains.", "Callout")]],
    colWidths=[PAGE_W - 2 * MARGIN_X],
)
closing.setStyle(
    TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, -1), GREEN_SOFT),
            ("BOX", (0, 0), (-1, -1), 0.9, GREEN),
            ("TOPPADDING", (0, 0), (-1, -1), 5 * mm),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5 * mm),
            ("LEFTPADDING", (0, 0), (-1, -1), 5 * mm),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5 * mm),
        ]
    )
)
story.append(closing)

doc.build(story)
print(OUTPUT)
