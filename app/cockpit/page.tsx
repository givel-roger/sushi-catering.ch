"use client";

import { useState, useEffect, useCallback } from "react";

type Lead = {
  id: string;
  stelle: string;
  name: string;
  email: string;
  phone: string;
  data: Record<string, string>;
  score: number;
  scoreLabel: string;
  source: string;
  medium: string;
  status: string;
  notes: string;
  createdAt: string;
};

const STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  neu: { label: "Neu", color: "bg-red-100 text-red-700 border-red-200", bg: "bg-red-50/60" },
  kontaktiert: { label: "Kontaktiert", color: "bg-blue-100 text-blue-700 border-blue-200", bg: "" },
  gespraech: { label: "Gespräch", color: "bg-amber-100 text-amber-700 border-amber-200", bg: "" },
  eingestellt: { label: "Eingestellt", color: "bg-green-100 text-green-700 border-green-200", bg: "" },
  abgesagt: { label: "Abgesagt", color: "bg-gray-100 text-gray-500 border-gray-200", bg: "" },
};

function ScoreBadge({ score }: { score: number }) {
  let color = "bg-red-100 text-red-700 border-red-200";
  if (score >= 70) color = "bg-green-100 text-green-700 border-green-200";
  else if (score >= 50) color = "bg-yellow-100 text-yellow-700 border-yellow-200";
  else if (score >= 30) color = "bg-orange-100 text-orange-700 border-orange-200";
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${color}`}>
      {score}%
    </span>
  );
}

function datum(iso: string) {
  return new Date(iso).toLocaleString("de-CH", { timeZone: "Europe/Zurich", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function Cockpit() {
  const [view, setView] = useState<"loading" | "setup" | "login" | "forgot" | "reset" | "dashboard">("loading");
  const [token, setToken] = useState("");
  const [userName, setUserName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupName, setSetupName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [data, setData] = useState<Lead[]>([]);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [sortBy, setSortBy] = useState<"score" | "date">("score");
  const [filterStatus, setFilterStatus] = useState<string>("alle");
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const api = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.json();
  };

  const loadLeads = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`/api/lead?key=${encodeURIComponent(token)}`);
      if (res.ok) setData(await res.json());
    } catch { /* ignore */ }
  }, [token]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rt = params.get("reset");
    if (rt) {
      setResetToken(rt);
      setView("reset");
      window.history.replaceState({}, "", "/cockpit");
      return;
    }
    const stored = localStorage.getItem("cockpit_token");
    if (stored) {
      api({ action: "verify", token: stored }).then(r => {
        if (r.success) { setToken(stored); setUserName(r.name); setView("dashboard"); }
        else { localStorage.removeItem("cockpit_token"); setView("login"); }
      });
    } else { setView("login"); }
  }, []);

  useEffect(() => { if (view === "dashboard" && token) loadLeads(); }, [view, token, loadLeads]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const r = await api({ action: "login", email, password });
    setBusy(false);
    if (r.success) { setToken(r.token); setUserName(r.name); localStorage.setItem("cockpit_token", r.token); setView("dashboard"); }
    else {
      if (r.error === "E-Mail oder Passwort falsch.") {
        const sr = await api({ action: "check-setup" });
        if (sr.needsSetup) setView("setup"); else setError(r.error);
      } else setError(r.error);
    }
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const r = await api({ action: "setup", email, name: setupName, password });
    setBusy(false);
    if (r.success) {
      const lr = await api({ action: "login", email, password });
      if (lr.success) { setToken(lr.token); setUserName(lr.name); localStorage.setItem("cockpit_token", lr.token); setView("dashboard"); }
    } else setError(r.error);
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault(); setError(""); setSuccess(""); setBusy(true);
    await api({ action: "forgot", email });
    setBusy(false);
    setSuccess("Falls ein Konto mit dieser E-Mail existiert, wurde ein Reset-Link gesendet.");
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const r = await api({ action: "reset", token: resetToken, password: newPassword });
    setBusy(false);
    if (r.success) { setSuccess("Passwort erfolgreich geändert."); setTimeout(() => setView("login"), 2000); }
    else setError(r.error);
  }

  async function updateLead(id: string, updates: Record<string, unknown>) {
    await fetch(`/api/lead?key=${encodeURIComponent(token)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    loadLeads();
  }

  async function deleteLead(id: string) {
    await fetch(`/api/lead?key=${encodeURIComponent(token)}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setDeleteConfirm(null);
    setSelected(null);
    loadLeads();
  }

  function openDetail(b: Lead) {
    setSelected(b);
    setEditing(false);
    setEditName(b.name);
    setEditEmail(b.email);
    setEditPhone(b.phone);
    setEditNotes(b.notes || "");
  }

  function startEdit() {
    if (!selected) return;
    setEditName(selected.name);
    setEditEmail(selected.email);
    setEditPhone(selected.phone);
    setEditNotes(selected.notes || "");
    setEditing(true);
  }

  async function saveEdit() {
    if (!selected) return;
    await updateLead(selected.id, { editName, editEmail, editPhone, notes: editNotes });
    setSelected({ ...selected, name: editName, email: editEmail, phone: editPhone, notes: editNotes });
    setEditing(false);
  }

  function logout() {
    api({ action: "logout", token }); setToken(""); localStorage.removeItem("cockpit_token"); setView("login");
  }

  if (view === "loading") return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><p className="text-gray-400">Laden...</p></div>;

  if (view === "setup") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5">
        <form onSubmit={handleSetup} className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Cockpit einrichten</h1>
          <p className="text-gray-500 text-sm mb-6">Erstelle deinen ersten Admin-Account.</p>
          {error && <p className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded-lg">{error}</p>}
          <input type="text" value={setupName} onChange={e => setSetupName(e.target.value)} placeholder="Dein Name" className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 mb-3 focus:outline-none focus:border-blue-500" required />
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="E-Mail" className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 mb-3 focus:outline-none focus:border-blue-500" required />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Passwort (min. 6 Zeichen)" className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:border-blue-500" required minLength={6} />
          <button type="submit" disabled={busy} className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer">{busy ? "..." : "Account erstellen"}</button>
        </form>
      </div>
    );
  }

  if (view === "forgot") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5">
        <form onSubmit={handleForgot} className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Passwort vergessen</h1>
          <p className="text-gray-500 text-sm mb-6">Gib deine E-Mail ein und wir senden dir einen Reset-Link.</p>
          {error && <p className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded-lg">{error}</p>}
          {success && <p className="text-green-600 text-sm mb-4 bg-green-50 p-3 rounded-lg">{success}</p>}
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="E-Mail" className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:border-blue-500" required />
          <button type="submit" disabled={busy} className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer mb-3">{busy ? "..." : "Reset-Link senden"}</button>
          <button type="button" onClick={() => { setView("login"); setError(""); setSuccess(""); }} className="w-full text-gray-500 text-sm hover:text-gray-700 cursor-pointer">Zurück zum Login</button>
        </form>
      </div>
    );
  }

  if (view === "reset") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5">
        <form onSubmit={handleReset} className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Neues Passwort</h1>
          <p className="text-gray-500 text-sm mb-6">Wähle ein neues Passwort für dein Konto.</p>
          {error && <p className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded-lg">{error}</p>}
          {success && <p className="text-green-600 text-sm mb-4 bg-green-50 p-3 rounded-lg">{success}</p>}
          <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Neues Passwort (min. 6 Zeichen)" className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:border-blue-500" required minLength={6} />
          <button type="submit" disabled={busy} className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer">{busy ? "..." : "Passwort speichern"}</button>
        </form>
      </div>
    );
  }

  if (view === "login") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-5">
        <form onSubmit={handleLogin} className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Cockpit</h1>
          <p className="text-gray-500 text-sm mb-6">Bewerbungen für Teamleiter Operativer Einkauf</p>
          {error && <p className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded-lg">{error}</p>}
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="E-Mail" className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 mb-3 focus:outline-none focus:border-blue-500" required />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Passwort" className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:border-blue-500" required />
          <button type="submit" disabled={busy} className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer mb-3">{busy ? "..." : "Anmelden"}</button>
          <button type="button" onClick={() => { setView("forgot"); setError(""); }} className="w-full text-gray-500 text-sm hover:text-gray-700 cursor-pointer">Passwort vergessen?</button>
        </form>
      </div>
    );
  }

  // Dashboard
  const filtered = filterStatus === "alle" ? data : data.filter(d => d.status === filterStatus);
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "score") return b.score - a.score;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const stats = {
    total: data.length,
    neu: data.filter(d => d.status === "neu").length,
    avgScore: data.length ? Math.round(data.reduce((s, d) => s + d.score, 0) / data.length) : 0,
    top: data.filter(d => d.score >= 70).length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Bewerbungs-Cockpit</h1>
          <p className="text-xs text-gray-500">Teamleiter Operativer Einkauf · Confiserie Bachmann</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{userName}</span>
          <button onClick={loadLeads} className="text-sm text-gray-600 hover:text-gray-900 cursor-pointer">&#8635; Aktualisieren</button>
          <button onClick={logout} className="text-sm text-red-600 hover:text-red-800 cursor-pointer">Abmelden</button>
        </div>
      </nav>

      <div className="max-w-[1400px] mx-auto p-6">
        {/* Beschreibung */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-blue-900">
            <strong>Bewerbungs-Cockpit</strong> — Hier siehst du alle Bewerbungen, die über die Landingpage eingegangen sind. Neue Bewerbungen sind <span className="text-red-600 font-bold">rot markiert</span> und müssen bearbeitet werden. Du kannst jeden Bewerber kontaktieren, bearbeiten oder löschen. Ändere den Status, um den Fortschritt zu verfolgen.
          </p>
        </div>

        {/* Statistiken */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Bewerbungen", val: stats.total, color: "text-gray-900" },
            { label: "Neue", val: stats.neu, color: stats.neu > 0 ? "text-red-600" : "text-gray-400" },
            { label: "Ø Score", val: `${stats.avgScore}%`, color: "text-yellow-600" },
            { label: "Top-Kandidaten (≥70%)", val: stats.top, color: "text-green-600" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-5 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
            </div>
          ))}
        </div>

        {/* Filter und Sortierung */}
        <div className="flex flex-wrap items-center justify-between mb-4 gap-3">
          <div className="flex items-center gap-2">
            <p className="text-sm text-gray-600">{sorted.length} Bewerbung{sorted.length !== 1 ? "en" : ""}</p>
            <div className="flex gap-1 ml-3">
              {[{ id: "alle", label: "Alle" }, ...Object.entries(STATUS_LABELS).map(([id, s]) => ({ id, label: s.label }))].map(f => (
                <button key={f.id} onClick={() => setFilterStatus(f.id)}
                  className={`text-xs px-2.5 py-1 rounded-full cursor-pointer transition-colors ${filterStatus === f.id ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                  {f.label}{f.id !== "alle" && ` (${data.filter(d => d.status === f.id).length})`}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSortBy("score")} className={`text-xs px-3 py-1.5 rounded-full cursor-pointer ${sortBy === "score" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>Nach Score</button>
            <button onClick={() => setSortBy("date")} className={`text-xs px-3 py-1.5 rounded-full cursor-pointer ${sortBy === "date" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>Nach Datum</button>
          </div>
        </div>

        {/* Tabelle */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {sorted.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Keine Bewerbungen {filterStatus !== "alle" ? `mit Status "${STATUS_LABELS[filterStatus]?.label}"` : "eingegangen"}.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wider">
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">E-Mail</th>
                    <th className="px-4 py-3">Telefon</th>
                    <th className="px-4 py-3">Erfahrung</th>
                    <th className="px-4 py-3">Quelle</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Datum</th>
                    <th className="px-4 py-3">Aktionen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sorted.map((b) => {
                    const st = STATUS_LABELS[b.status];
                    return (
                      <tr key={b.id} className={`transition-colors ${b.status === "neu" ? "bg-red-50/40 hover:bg-red-50/70" : "hover:bg-gray-50"}`}>
                        <td className="px-4 py-3"><ScoreBadge score={b.score} /></td>
                        <td className="px-4 py-3 font-medium text-gray-900">{b.name}</td>
                        <td className="px-4 py-3"><a href={`mailto:${b.email}`} className="text-blue-600 hover:underline">{b.email}</a></td>
                        <td className="px-4 py-3">{b.phone ? <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="text-blue-600 hover:underline">{b.phone}</a> : "—"}</td>
                        <td className="px-4 py-3 text-gray-600">{b.data?.Erfahrung || "—"}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{b.source}/{b.medium}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${st?.color || "bg-gray-100 text-gray-600"}`}>
                            {b.status === "neu" && "● "}{st?.label || b.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">{datum(b.createdAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button onClick={() => openDetail(b)} className="text-blue-600 hover:text-blue-800 text-xs cursor-pointer font-medium">Details</button>
                            <button onClick={() => setDeleteConfirm(b.id)} className="text-red-400 hover:text-red-600 text-xs cursor-pointer">Löschen</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Löschen-Bestätigung */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Bewerbung löschen?</h3>
            <p className="text-sm text-gray-600 mb-5">Diese Bewerbung wird unwiderruflich gelöscht. Dieser Vorgang kann nicht rückgängig gemacht werden.</p>
            <div className="flex gap-3">
              <button onClick={() => deleteLead(deleteConfirm)} className="flex-1 bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-red-700 cursor-pointer">Ja, löschen</button>
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 cursor-pointer">Abbrechen</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail-/Bearbeitungsdialog */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selected.name}</h2>
                <p className="text-sm text-gray-500">{selected.scoreLabel} · {selected.score}%</p>
              </div>
              <ScoreBadge score={selected.score} />
            </div>

            {!editing ? (
              <>
                {/* Kontaktdaten */}
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Kontaktdaten</p>
                  <div className="space-y-1.5">
                    <p className="text-sm"><span className="text-gray-500 w-16 inline-block">E-Mail:</span> <a href={`mailto:${selected.email}`} className="text-blue-600 hover:underline">{selected.email}</a></p>
                    <p className="text-sm"><span className="text-gray-500 w-16 inline-block">Telefon:</span> {selected.phone ? <a href={`tel:${selected.phone.replace(/\s/g, "")}`} className="text-blue-600 hover:underline">{selected.phone}</a> : "—"}</p>
                  </div>
                </div>

                {/* Alle Funnel-Daten */}
                {selected.data && Object.entries(selected.data).filter(([, v]) => v).length > 0 && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Angaben aus dem Bewerbungsformular</p>
                    <div className="space-y-1.5">
                      {Object.entries(selected.data).filter(([, v]) => v).map(([k, v]) => (
                        <p key={k} className="text-sm"><span className="text-gray-500">{k}:</span> <span className="font-medium">{v}</span></p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Meta-Info */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Stelle</p>
                    <p className="text-sm font-medium">{selected.stelle}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Quelle</p>
                    <p className="text-sm font-medium">{selected.source}/{selected.medium}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">Eingegangen</p>
                    <p className="text-sm font-medium">{datum(selected.createdAt)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">ID</p>
                    <p className="text-sm font-medium text-gray-400 truncate">{selected.id}</p>
                  </div>
                </div>

                {/* Notizen */}
                {selected.notes && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <p className="text-xs text-yellow-700 uppercase tracking-wider mb-1">Notizen</p>
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{selected.notes}</p>
                  </div>
                )}

                {/* Status ändern */}
                <div className="mb-5">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Status ändern</p>
                  <div className="flex flex-wrap gap-2">
                    {(["neu", "kontaktiert", "gespraech", "eingestellt", "abgesagt"] as const).map((s) => (
                      <button key={s}
                        onClick={() => { updateLead(selected.id, { status: s }); setSelected({ ...selected, status: s }); }}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
                          selected.status === s ? STATUS_LABELS[s].color + " ring-2 ring-offset-1 ring-gray-300" : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                        }`}>
                        {STATUS_LABELS[s].label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Aktionsbuttons */}
                <div className="flex gap-2">
                  <button onClick={startEdit} className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 cursor-pointer">Bearbeiten</button>
                  <button onClick={() => setDeleteConfirm(selected.id)} className="bg-red-50 text-red-600 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-red-100 cursor-pointer border border-red-200">Löschen</button>
                  <button onClick={() => setSelected(null)} className="bg-gray-100 text-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 cursor-pointer">Schliessen</button>
                </div>
              </>
            ) : (
              <>
                {/* Bearbeitungsmodus */}
                <div className="space-y-3 mb-5">
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider">Name</label>
                    <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full border-2 border-gray-200 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider">E-Mail</label>
                    <input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} className="w-full border-2 border-gray-200 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider">Telefon</label>
                    <input type="tel" value={editPhone} onChange={e => setEditPhone(e.target.value)} className="w-full border-2 border-gray-200 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider">Notizen</label>
                    <textarea value={editNotes} onChange={e => setEditNotes(e.target.value)} rows={4} placeholder="Interne Notizen zu diesem Bewerber..." className="w-full border-2 border-gray-200 rounded-lg px-3 py-2 mt-1 text-sm focus:outline-none focus:border-blue-500 resize-none" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 cursor-pointer">Speichern</button>
                  <button onClick={() => setEditing(false)} className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-200 cursor-pointer">Abbrechen</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
