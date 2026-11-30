import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const BASE_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const DATA_DIR = path.join(BASE_DIR, "leads");

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

async function capiLeadSenden(req: Request, eventId: string) {
  const pixelId = "2291472008088896";
  const token = process.env.META_CAPI_TOKEN;
  if (!token) return;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const ua = req.headers.get("user-agent") || "";
  const cookies = req.headers.get("cookie") || "";
  const fbp = (cookies.match(/(?:^|;\s*)_fbp=([^;]+)/) || [])[1] || "";
  const fbc = (cookies.match(/(?:^|;\s*)_fbc=([^;]+)/) || [])[1] || "";
  try {
    await fetch(`https://graph.facebook.com/v23.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        data: [{
          event_name: "Lead",
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,
          action_source: "website",
          event_source_url: "https://www.operativer-einkauf.ch/",
          user_data: {
            ...(ip ? { client_ip_address: ip } : {}),
            ...(ua ? { client_user_agent: ua } : {}),
            ...(fbp ? { fbp } : {}),
            ...(fbc ? { fbc } : {}),
          },
        }],
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch { /* best-effort */ }
}

async function leadMailSenden(lead: Record<string, unknown>) {
  const key = process.env.BREVO_API_KEY;
  const von = process.env.MAIL_FROM;
  const an = (process.env.MAIL_TO || "").split(",").map(s => s.trim()).filter(Boolean);
  if (!key || !von || !an.length) return;

  const felder: [string, string][] = [
    ["Stelle", String(lead.stelle || "")],
    ["Name", String(lead.name || "")],
    ["E-Mail", String(lead.email || "")],
    ["Telefon", String(lead.phone || "")],
    ["Score", `${lead.score} (${lead.scoreLabel})`],
    ["Quelle", `${lead.source} / ${lead.medium}`],
  ];
  const daten = lead.data as Record<string, string> | undefined;
  if (daten) {
    for (const [k, v] of Object.entries(daten)) {
      if (v) felder.push([k, String(v)]);
    }
  }

  const zeilen = felder
    .filter(([, v]) => v && v !== "undefined")
    .map(([l, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5b6068;vertical-align:top">${esc(l)}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`)
    .join("");

  const betreff = `Neuer Lead: ${lead.name} – ${lead.stelle || "Teamleiter Operativer Einkauf"}`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px"><p>Neue Bewerbung über operativer-einkauf.ch</p><table>${zeilen}</table><p style="color:#5b6068;font-size:12px">ID ${esc(String(lead.id))}, ${esc(String(lead.createdAt))}</p></div>`;

  try {
    await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Operativer Einkauf Bewerbung", email: von },
        to: an.map(email => ({ email })),
        replyTo: lead.email ? { email: String(lead.email) } : undefined,
        subject: betreff,
        htmlContent: html,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch { /* best-effort */ }
}

export async function POST(req: Request) {
  const body = await req.json();
  const { stelle, name, email, phone, data, score, scoreLabel, source, medium } = body;

  if (!name || !email || !phone) {
    return NextResponse.json({ error: "Name, E-Mail und Telefon sind Pflichtfelder." }, { status: 400 });
  }

  const lead = {
    id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    stelle: stelle || "Teamleiter Operativer Einkauf",
    name,
    email: email.trim(),
    phone: phone.trim(),
    data: data || {},
    score: score || 0,
    scoreLabel: scoreLabel || "Prüfen",
    source: source || "operativer-einkauf.ch",
    medium: medium || "website",
    status: "neu",
    notes: "",
    createdAt: new Date().toISOString(),
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, `${lead.id}.json`);
  await fs.writeFile(filePath, JSON.stringify(lead, null, 2));

  const eventId = crypto.randomUUID();

  const promises: Promise<unknown>[] = [];

  promises.push(capiLeadSenden(req, eventId));
  promises.push(leadMailSenden(lead));

  await Promise.allSettled(promises);

  return NextResponse.json({ success: true, id: lead.id, eventId });
}

const SESSIONS_FILE = path.join(BASE_DIR, "sessions.json");

async function checkAuth(key: string | null): Promise<boolean> {
  if (key === "bachmann2024") return true;
  if (!key) return false;
  try {
    const raw = await fs.readFile(SESSIONS_FILE, "utf-8");
    const sessions = JSON.parse(raw) as { token: string; expiresAt: string }[];
    return sessions.some(s => s.token === key && new Date(s.expiresAt) > new Date());
  } catch { return false; }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("key");
  if (!(await checkAuth(secret))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const files = await fs.readdir(DATA_DIR);
    const leads = await Promise.all(
      files.filter(f => f.endsWith(".json")).map(async f => {
        const raw = await fs.readFile(path.join(DATA_DIR, f), "utf-8");
        return JSON.parse(raw);
      })
    );
    leads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return NextResponse.json(leads);
  } catch {
    return NextResponse.json([]);
  }
}

export async function PATCH(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("key");
  if (!(await checkAuth(secret))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  const body = await req.json();
  const { id, status, notes, editName, editEmail, editPhone } = body;
  if (!id) {
    return NextResponse.json({ error: "id ist ein Pflichtfeld" }, { status: 400 });
  }

  try {
    const files = await fs.readdir(DATA_DIR);
    const file = files.find(f => f.includes(id) || f === `${id}.json`);
    if (!file) {
      return NextResponse.json({ error: "Lead nicht gefunden" }, { status: 404 });
    }

    const filePath = path.join(DATA_DIR, file);
    const lead = JSON.parse(await fs.readFile(filePath, "utf-8"));
    if (status) lead.status = status;
    if (notes !== undefined) lead.notes = notes;
    if (editName !== undefined) lead.name = editName;
    if (editEmail !== undefined) lead.email = editEmail;
    if (editPhone !== undefined) lead.phone = editPhone;
    await fs.writeFile(filePath, JSON.stringify(lead, null, 2));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Fehler beim Aktualisieren" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const secret = url.searchParams.get("key");
  if (!(await checkAuth(secret))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!id) {
    return NextResponse.json({ error: "id ist ein Pflichtfeld" }, { status: 400 });
  }

  try {
    const files = await fs.readdir(DATA_DIR);
    const file = files.find(f => f.includes(id) || f === `${id}.json`);
    if (!file) {
      return NextResponse.json({ error: "Lead nicht gefunden" }, { status: 404 });
    }

    await fs.unlink(path.join(DATA_DIR, file));
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Fehler beim Löschen" }, { status: 500 });
  }
}
