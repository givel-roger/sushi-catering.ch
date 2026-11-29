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

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  neu: { label: "Neu", color: "bg-blue-100 text-blue-800" },
  kontaktiert: { label: "Kontaktiert", color: "bg-yellow-100 text-yellow-800" },
  gespraech: { label: "Gespräch", color: "bg-purple-100 text-purple-800" },
  eingestellt: { label: "Eingestellt", color: "bg-green-100 text-green-800" },
  abgesagt: { label: "Abgesagt", color: "bg-red-100 text-red-800" },
};

function ScoreBadge({ score }: { score: number }) {
  let color = "bg-red-100 text-red-700";
  if (score >= 70) color = "bg-green-100 text-green-700";
  else if (score >= 50) color = "bg-yellow-100 text-yellow-700";
  else if (score >= 30) color = "bg-orange-100 text-orange-700";
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${color}`}>
      {score}%
    </span>
  );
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
      if (res.ok) {
        setData(await res.json());
      }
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
        if (r.success) {
          setToken(stored);
          setUserName(r.name);
          setView("dashboard");
        } else {
          localStorage.removeItem("cockpit_token");
          setView("login");
        }
      });
    } else {
      setView("login");
    }
  }, []);

  useEffect(() => {
    if (view === "dashboard" && token) loadLeads();
  }, [view, token, loadLeads]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const r = await api({ action: "login", email, password });
    setBusy(false);
    if (r.success) {
      setToken(r.token);
      setUserName(r.name);
      localStorage.setItem("cockpit_token", r.token);
      setView("dashboard");
    } else {
      if (r.error === "E-Mail oder Passwort falsch.") {
        const setupR = await api({ action: "setup", email: "test@check", name: "test", password: "123456" });
        if (setupR.error === "Bereits eingerichtet.") {
          setError(r.error);
        } else {
          setView("setup");
        }
      } else {
        setError(r.error);
      }
    }
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const r = await api({ action: "setup", email, name: setupName, password });
    setBusy(false);
    if (r.success) {
      const lr = await api({ action: "login", email, password });
      if (lr.success) {
        setToken(lr.token);
        setUserName(lr.name);
        localStorage.setItem("cockpit_token", lr.token);
        setView("dashboard");
      }
    } else {
      setError(r.error);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    await api({ action: "forgot", email });
    setBusy(false);
    setSuccess("Falls ein Konto mit dieser E-Mail existiert, wurde ein Reset-Link gesendet.");
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const r = await api({ action: "reset", token: resetToken, password: newPassword });
    setBusy(false);
    if (r.success) {
      setSuccess("Passwort erfolgreich geändert. Du kannst dich jetzt anmelden.");
      setTimeout(() => setView("login"), 2000);
    } else {
      setError(r.error);
    }
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/lead?key=${encodeURIComponent(token)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadLeads();
  }

  function logout() {
    api({ action: "logout", token });
    setToken("");
    localStorage.removeItem("cockpit_token");
    setView("login");
  }

  if (view === "loading") {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><p className="text-gray-400">Laden...</p></div>;
  }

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
          <button type="submit" disabled={busy} className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer">
            {busy ? "..." : "Account erstellen"}
          </button>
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
          <button type="submit" disabled={busy} className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer mb-3">
            {busy ? "..." : "Reset-Link senden"}
          </button>
          <button type="button" onClick={() => { setView("login"); setError(""); setSuccess(""); }} className="w-full text-gray-500 text-sm hover:text-gray-700 cursor-pointer">
            Zurück zum Login
          </button>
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
          <button type="submit" disabled={busy} className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer">
            {busy ? "..." : "Passwort speichern"}
          </button>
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
          <button type="submit" disabled={busy} className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors cursor-pointer mb-3">
            {busy ? "..." : "Anmelden"}
          </button>
          <button type="button" onClick={() => { setView("forgot"); setError(""); }} className="w-full text-gray-500 text-sm hover:text-gray-700 cursor-pointer">
            Passwort vergessen?
          </button>
        </form>
      </div>
    );
  }

  const sorted = [...data].sort((a, b) => {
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
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Bewerbungen", val: stats.total, color: "text-gray-900" },
            { label: "Neue", val: stats.neu, color: "text-blue-600" },
            { label: "Ø Score", val: `${stats.avgScore}%`, color: "text-yellow-600" },
            { label: "Top-Kandidaten (≥70%)", val: stats.top, color: "text-green-600" },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-5 border border-gray-200">
              <p className="text-xs text-gray-500 mb-1">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">{data.length} Bewerbung{data.length !== 1 ? "en" : ""}</p>
          <div className="flex gap-2">
            <button onClick={() => setSortBy("score")} className={`text-xs px-3 py-1.5 rounded-full cursor-pointer ${sortBy === "score" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>Nach Score</button>
            <button onClick={() => setSortBy("date")} className={`text-xs px-3 py-1.5 rounded-full cursor-pointer ${sortBy === "date" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600"}`}>Nach Datum</button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {sorted.length === 0 ? (
            <div className="p-12 text-center text-gray-400">Noch keine Bewerbungen eingegangen.</div>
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
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Datum</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sorted.map((b) => (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3"><ScoreBadge score={b.score} /></td>
                      <td className="px-4 py-3 font-medium text-gray-900">{b.name}</td>
                      <td className="px-4 py-3 text-gray-600">{b.email}</td>
                      <td className="px-4 py-3 text-gray-600">{b.phone}</td>
                      <td className="px-4 py-3 text-gray-600">{b.data?.Erfahrung || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_LABELS[b.status]?.color || "bg-gray-100 text-gray-600"}`}>
                          {STATUS_LABELS[b.status]?.label || b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{new Date(b.createdAt).toLocaleDateString("de-CH")}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => setSelected(b)} className="text-blue-600 hover:text-blue-800 text-xs cursor-pointer">Details</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selected.name}</h2>
                <p className="text-sm text-gray-500">{selected.email} · {selected.phone}</p>
              </div>
              <ScoreBadge score={selected.score} />
            </div>

            <div className="space-y-4 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Stelle</p>
                <p className="text-sm font-medium text-gray-900">{selected.stelle}</p>
              </div>
              {selected.data && Object.entries(selected.data).filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{k}</p>
                  <p className="text-sm font-medium text-gray-900">{v}</p>
                </div>
              ))}
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Score</p>
                <p className="text-sm font-medium text-gray-900">{selected.score}% ({selected.scoreLabel})</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Quelle</p>
                <p className="text-sm font-medium text-gray-900">{selected.source} / {selected.medium}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Bewerbung eingegangen</p>
                <p className="text-sm font-medium text-gray-900">{new Date(selected.createdAt).toLocaleString("de-CH")}</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Status ändern</p>
              <div className="flex flex-wrap gap-2">
                {(["neu", "kontaktiert", "gespraech", "eingestellt", "abgesagt"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => { updateStatus(selected.id, s); setSelected({ ...selected, status: s }); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      selected.status === s
                        ? STATUS_LABELS[s].color + " ring-2 ring-offset-1 ring-gray-300"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {STATUS_LABELS[s].label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => setSelected(null)} className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors">
              Schliessen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
