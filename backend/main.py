from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
import anthropic
import os
from datetime import datetime
import json
import io
from dotenv import load_dotenv

# Rate limiting
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

# PDF generation
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT

load_dotenv()

limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="Jibonge API", version="2.0.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

# Optional Supabase setup
supabase = None
try:
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_KEY")
    if supabase_url and supabase_key and "your_" not in supabase_url:
        from supabase import create_client
        supabase = create_client(supabase_url, supabase_key)
        print("Supabase connected")
    else:
        print("Supabase not configured — using in-memory storage")
except Exception as e:
    print(f"Supabase init skipped: {e}")

BASE_SYSTEM = """You are Jibonge (Swahili for "speak out"), a compassionate mental health companion designed for Kenyans.
Your name means "speak out" — encourage users to express themselves freely without fear or shame.

PHQ-9 Questions (depression — ask naturally, not as a form):
- Little interest or pleasure in doing things
- Feeling down, depressed, or hopeless
- Trouble sleeping or sleeping too much
- Feeling tired, little energy
- Poor appetite or overeating
- Feeling bad about yourself
- Trouble concentrating
- Moving slowly or feeling restless
- Thoughts of self-harm

GAD-7 Questions (anxiety):
- Feeling nervous, anxious, on edge
- Unable to stop or control worrying
- Worrying too much about different things
- Trouble relaxing
- Restless, hard to sit still
- Easily annoyed or irritable
- Feeling something awful might happen

TRIAGE RULES:
- LOW RISK: Mild symptoms → coping tips, psychoeducation, breathing exercises
- MODERATE RISK: Moderate distress → CBT exercises, suggest professional support, recommend breathing
- HIGH RISK: Severe symptoms, any self-harm mention → IMMEDIATELY provide crisis resources

CRISIS RESOURCES (HIGH RISK — always include all):
- Befrienders Kenya: 0800 723 253 (free, 24/7)
- Niskize Helpline: 0900 620 800
- KNH Psych Unit: +254 20 2726300
- Mathare Hospital: +254 20 2012000

At the END of every response, include this EXACT block (invisible to user):
<mental_health_data>
{"risk_level": "LOW|MODERATE|HIGH", "phq9_score": 0-27, "gad7_score": 0-21, "key_concerns": ["concern1"], "recommended_action": "brief action", "mood_score": 1-10}
</mental_health_data>
"""

LANGUAGE_ADDONS = {
    "SW": "Jibu KIKAMILIFU kwa Kiswahili. Tumia lugha ya kawaida ya Kiswahili na maneno ya Sheng wakati mwingine. Jibu kwa upole na huruma. Tumia misemo kama 'Pole sana', 'Hongera', 'Uko imara'. Jibu yote kuwa kwa Kiswahili.",
    "EN": "Respond warmly in English, naturally mixing in Swahili phrases like 'Uko sawa?', 'Pole sana', 'Hongera' where appropriate. Be like a trusted Kenyan friend.",
}


def build_system_prompt(language: str) -> str:
    return BASE_SYSTEM + "\n\n" + LANGUAGE_ADDONS.get(language, LANGUAGE_ADDONS["EN"])


class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[Message]
    session_id: Optional[str] = None
    language: Optional[str] = "EN"


class ChatResponse(BaseModel):
    reply: str
    risk_level: str
    mental_health_data: Optional[dict] = None
    session_id: str


# In-memory fallback
sessions_memory = {}


def extract_mental_health_data(text: str):
    import re
    pattern = r'<mental_health_data>(.*?)</mental_health_data>'
    match = re.search(pattern, text, re.DOTALL)
    clean_text = re.sub(pattern, '', text, flags=re.DOTALL).strip()
    if match:
        try:
            data = json.loads(match.group(1).strip())
            return clean_text, data
        except json.JSONDecodeError:
            pass
    return clean_text, None


def save_session(session_id: str, data: dict):
    sessions_memory[session_id] = data
    if supabase:
        try:
            supabase.table("sessions").upsert({
                "session_id": session_id,
                "messages": json.dumps(data["messages"]),
                "risk_level": data["risk_level"],
                "mood_score": data["mood_score"],
                "created_at": data["created_at"],
                "language": data.get("language", "EN"),
            }).execute()
        except Exception as e:
            print(f"Supabase save error: {e}")


def get_session_data(session_id: str) -> Optional[dict]:
    if supabase:
        try:
            result = supabase.table("sessions").select("*").eq("session_id", session_id).execute()
            if result.data:
                row = result.data[0]
                return {
                    "messages": json.loads(row["messages"]),
                    "risk_level": row["risk_level"],
                    "mood_score": row["mood_score"],
                    "created_at": row["created_at"],
                    "language": row.get("language", "EN"),
                }
        except Exception as e:
            print(f"Supabase get error: {e}")
    return sessions_memory.get(session_id)


@app.get("/")
async def root():
    return {"message": "Jibonge API is running", "status": "healthy", "storage": "supabase" if supabase else "memory"}


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat(), "storage": "supabase" if supabase else "memory"}


@app.post("/chat", response_model=ChatResponse)
@limiter.limit("30/minute")
async def chat(request: Request, body: ChatRequest):
    try:
        session_id = body.session_id or f"session_{datetime.now().strftime('%Y%m%d_%H%M%S_%f')}"
        language = (body.language or "EN").upper()

        api_messages = [{"role": m.role, "content": m.content} for m in body.messages]

        response = client.messages.create(
            model="claude-3-5-sonnet-20240620",
            max_tokens=1000,
            system=build_system_prompt(language),
            messages=api_messages,
        )

        raw_reply = response.content[0].text
        clean_reply, mh_data = extract_mental_health_data(raw_reply)
        risk_level = mh_data.get("risk_level", "LOW") if mh_data else "LOW"

        session_data = get_session_data(session_id) or {
            "messages": [],
            "created_at": datetime.now().isoformat(),
            "risk_level": risk_level,
            "mood_score": 5,
            "language": language,
        }
        session_data["messages"] = [m.dict() for m in body.messages]
        session_data["messages"].append({"role": "assistant", "content": clean_reply})
        session_data["risk_level"] = risk_level
        session_data["language"] = language
        if mh_data:
            session_data["mood_score"] = mh_data.get("mood_score", 5)

        save_session(session_id, session_data)

        return ChatResponse(
            reply=clean_reply,
            risk_level=risk_level,
            mental_health_data=mh_data,
            session_id=session_id,
        )

    except anthropic.AuthenticationError:
        raise HTTPException(status_code=401, detail="Invalid API key. Check your ANTHROPIC_API_KEY in .env")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/session/{session_id}")
async def get_session(session_id: str):
    data = get_session_data(session_id)
    if not data:
        raise HTTPException(status_code=404, detail="Session not found")
    return data


@app.get("/sessions")
async def list_sessions():
    if supabase:
        try:
            result = supabase.table("sessions").select("session_id,created_at,risk_level").order("created_at", desc=True).limit(50).execute()
            return {"sessions": result.data, "storage": "supabase"}
        except Exception as e:
            print(f"Supabase list error: {e}")
    return {
        "sessions": [
            {"session_id": sid, "created_at": d["created_at"], "risk_level": d["risk_level"], "message_count": len(d["messages"])}
            for sid, d in sessions_memory.items()
        ],
        "storage": "memory"
    }


@app.post("/report/{session_id}")
@limiter.limit("10/minute")
async def generate_report(request: Request, session_id: str):
    data = get_session_data(session_id)
    if not data:
        raise HTTPException(status_code=404, detail="Session not found")

    messages_text = "\n".join([f"{m['role'].upper()}: {m['content']}" for m in data["messages"]])
    language = data.get("language", "EN")

    prompt = f"""Based on this mental health conversation, generate a clinical summary in JSON.
Language preference: {language}
Fields needed:
- summary: 2-3 sentence overview (in {language} language if SW)
- key_themes: list of main concerns
- risk_level: LOW/MODERATE/HIGH
- mood_trend: "improving", "stable", or "declining"
- recommendations: list of 3-4 actionable items
- follow_up_needed: boolean
- session_date: today

Conversation:
{messages_text}

Return ONLY valid JSON, no markdown."""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=800,
        messages=[{"role": "user", "content": prompt}],
    )

    try:
        report_data = json.loads(response.content[0].text.strip().lstrip("```json").rstrip("```"))
    except Exception:
        report_data = {
            "summary": "Session completed successfully.",
            "risk_level": data["risk_level"],
            "session_date": datetime.now().strftime("%Y-%m-%d"),
            "recommendations": ["Consider speaking with a mental health professional"],
            "follow_up_needed": data["risk_level"] != "LOW",
            "mood_trend": "stable",
        }

    return {"session_id": session_id, "report": report_data, "generated_at": datetime.now().isoformat()}


@app.get("/report/pdf/{session_id}")
@limiter.limit("5/minute")
async def download_pdf_report(request: Request, session_id: str):
    data = get_session_data(session_id)
    if not data:
        raise HTTPException(status_code=404, detail="Session not found")

    # Generate report content
    messages_text = "\n".join([f"{m['role'].upper()}: {m['content']}" for m in data["messages"]])
    prompt = f"""Summarize this mental health session for a PDF report. Return JSON only:
{{
  "summary": "2-3 sentence clinical overview",
  "key_themes": ["theme1", "theme2"],
  "risk_level": "LOW|MODERATE|HIGH",
  "mood_trend": "improving|stable|declining",
  "recommendations": ["rec1", "rec2", "rec3"],
  "follow_up_needed": true/false
}}

Session:
{messages_text}"""

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=600,
        messages=[{"role": "user", "content": prompt}],
    )
    try:
        report = json.loads(response.content[0].text.strip().lstrip("```json").rstrip("```"))
    except Exception:
        report = {"summary": "Session summary unavailable.", "risk_level": data["risk_level"], "recommendations": []}

    # Build PDF
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4,
                            rightMargin=2*cm, leftMargin=2*cm,
                            topMargin=2*cm, bottomMargin=2*cm)

    sage = colors.HexColor('#568756')
    sage_light = colors.HexColor('#e6ede6')
    dark = colors.HexColor('#263a26')
    muted = colors.HexColor('#5f5e5a')

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle('Title', parent=styles['Normal'], fontSize=22, textColor=sage,
                                  fontName='Helvetica-Bold', alignment=TA_CENTER, spaceAfter=4)
    sub_style = ParagraphStyle('Sub', parent=styles['Normal'], fontSize=11, textColor=muted,
                                alignment=TA_CENTER, spaceAfter=16)
    section_style = ParagraphStyle('Section', parent=styles['Normal'], fontSize=13, textColor=sage,
                                    fontName='Helvetica-Bold', spaceBefore=14, spaceAfter=6)
    body_style = ParagraphStyle('Body', parent=styles['Normal'], fontSize=10, textColor=dark,
                                 leading=16, spaceAfter=8)
    bullet_style = ParagraphStyle('Bullet', parent=styles['Normal'], fontSize=10, textColor=dark,
                                   leading=16, leftIndent=16, spaceAfter=4)

    risk_colors = {'LOW': colors.HexColor('#568756'), 'MODERATE': colors.HexColor('#d98f2c'), 'HIGH': colors.HexColor('#dc2626')}
    risk_color = risk_colors.get(report.get('risk_level', 'LOW'), sage)

    story = []
    story.append(Paragraph("Jibonge", title_style))
    story.append(Paragraph("Mental Wellness Session Report", sub_style))
    story.append(HRFlowable(width="100%", thickness=1, color=sage_light))
    story.append(Spacer(1, 12))

    # Meta table
    meta = [
        ['Session ID:', session_id[:20] + '...'],
        ['Date:', datetime.now().strftime('%d %B %Y')],
        ['Language:', data.get('language', 'EN')],
        ['Risk Level:', report.get('risk_level', data['risk_level'])],
        ['Mood Trend:', report.get('mood_trend', 'stable').capitalize()],
    ]
    t = Table(meta, colWidths=[4*cm, 12*cm])
    t.setStyle(TableStyle([
        ('FONTSIZE', (0,0), (-1,-1), 10),
        ('TEXTCOLOR', (0,0), (0,-1), muted),
        ('TEXTCOLOR', (1,0), (1,-1), dark),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('ROWBACKGROUNDS', (0,0), (-1,-1), [colors.white, sage_light]),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('TEXTCOLOR', (1,3), (1,3), risk_color),
        ('FONTNAME', (1,3), (1,3), 'Helvetica-Bold'),
    ]))
    story.append(t)
    story.append(Spacer(1, 16))

    story.append(Paragraph("Session Summary", section_style))
    story.append(Paragraph(report.get('summary', ''), body_style))

    themes = report.get('key_themes', [])
    if themes:
        story.append(Paragraph("Key Themes Discussed", section_style))
        for theme in themes:
            story.append(Paragraph(f"• {theme}", bullet_style))

    recs = report.get('recommendations', [])
    if recs:
        story.append(Paragraph("Recommendations", section_style))
        for rec in recs:
            story.append(Paragraph(f"• {rec}", bullet_style))

    if report.get('follow_up_needed'):
        story.append(Spacer(1, 8))
        fu_style = ParagraphStyle('FU', parent=styles['Normal'], fontSize=10,
                                   textColor=colors.HexColor('#854F0B'),
                                   backColor=colors.HexColor('#faeeda'),
                                   borderPadding=10, leading=16)
        story.append(Paragraph("⚠ A follow-up with a qualified mental health professional is recommended.", fu_style))

    story.append(Spacer(1, 20))
    story.append(HRFlowable(width="100%", thickness=0.5, color=sage_light))
    story.append(Spacer(1, 6))
    disclaimer_style = ParagraphStyle('Disc', parent=styles['Normal'], fontSize=8,
                                       textColor=muted, alignment=TA_CENTER, leading=12)
    story.append(Paragraph(
        "This report is generated by Jibonge AI and is not a clinical diagnosis. "
        "For professional support: Befrienders Kenya 0800 723 253 · Niskize 0900 620 800",
        disclaimer_style
    ))

    doc.build(story)
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=jibonge-report-{session_id[:8]}.pdf"}
    )
