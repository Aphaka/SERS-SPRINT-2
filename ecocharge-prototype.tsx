import { useState, useEffect, useRef } from "react";

// ── palette ──────────────────────────────────────────────────────────────────
// Deep navy bg, electric-green accent, amber for alerts, slate-blue for panels
const C = {
  bg: "#0B1120",
  panel: "#111827",
  border: "#1E2D40",
  green: "#22D46B",
  greenDim: "#16A34A",
  amber: "#F59E0B",
  red: "#EF4444",
  blue: "#38BDF8",
  text: "#E2E8F0",
  muted: "#64748B",
  white: "#FFFFFF",
};

// ── helpers ───────────────────────────────────────────────────────────────────
function rand(min, max) {
  return +(Math.random() * (max - min) + min).toFixed(1);
}
function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

const CHARGER_NAMES = ["Carregador A1", "Carregador A2", "Carregador B1", "Carregador B2", "Carregador C1"];

function initChargers() {
  return CHARGER_NAMES.map((name, i) => ({
    id: i,
    name,
    status: i < 3 ? "charging" : i === 3 ? "available" : "maintenance",
    powerKw: i < 3 ? rand(6, 22) : 0,
    soc: i < 3 ? rand(20, 80) : 0,
    energySource: i < 2 ? "solar" : "grid",
  }));
}

// ── sub-components ────────────────────────────────────────────────────────────
function Gauge({ label, value, max, unit, color, size = 80 }) {
  const pct = clamp(value / max, 0, 1);
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  const cx = size / 2, cy = size / 2;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width={size} height={size}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.border} strokeWidth={8} />
        <circle
          cx={cx} cy={cy} r={r} fill="none"
          stroke={color} strokeWidth={8}
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: "stroke-dasharray 0.6s ease" }}
        />
        <text x={cx} y={cy + 5} textAnchor="middle" fill={C.text} fontSize={13} fontWeight="700">
          {Math.round(value)}{unit}
        </text>
      </svg>
      <span style={{ color: C.muted, fontSize: 11, textAlign: "center" }}>{label}</span>
    </div>
  );
}

function Badge({ status }) {
  const map = {
    charging: { bg: "#0F3D24", color: C.green, label: "Carregando" },
    available: { bg: "#0F2D4A", color: C.blue, label: "Disponível" },
    maintenance: { bg: "#3D1F0F", color: C.amber, label: "Manutenção" },
  };
  const s = map[status] || map.available;
  return (
    <span style={{
      background: s.bg, color: s.color,
      borderRadius: 999, padding: "2px 10px", fontSize: 11, fontWeight: 600,
    }}>{s.label}</span>
  );
}

function SourceIcon({ src }) {
  return src === "solar"
    ? <span title="Energia Solar" style={{ fontSize: 14 }}>☀️</span>
    : <span title="Rede Elétrica" style={{ fontSize: 14 }}>🔌</span>;
}

function SparkLine({ data, color }) {
  if (data.length < 2) return null;
  const w = 120, h = 36;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}

function AlertBanner({ alerts }) {
  if (!alerts.length) return null;
  return (
    <div style={{
      background: "#3D1F0F", border: `1px solid ${C.amber}`,
      borderRadius: 8, padding: "10px 14px", marginBottom: 16,
      display: "flex", flexDirection: "column", gap: 4,
    }}>
      {alerts.map((a, i) => (
        <div key={i} style={{ color: C.amber, fontSize: 13, display: "flex", gap: 6 }}>
          ⚠️ {a}
        </div>
      ))}
    </div>
  );
}

// ── main ──────────────────────────────────────────────────────────────────────
export default function EcoCharge() {
  const [chargers, setChargers] = useState(initChargers);
  const [solar, setSolar] = useState(18.4);
  const [gridDraw, setGridDraw] = useState(12.1);
  const [co2Saved, setCo2Saved] = useState(0);
  const [history, setHistory] = useState({ solar: [18], grid: [12], total: [30] });
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const tickRef = useRef(tick);
  tickRef.current = tick;

  // ── simulation loop ───────────────────────────────────────────────────────
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      const t = tickRef.current + 1;
      setTick(t);

      // Solar output follows a sine curve (simulates daylight arc)
      const hour = (t % 48) / 48; // 0..1 over 48 ticks = "one day"
      const rawSolar = Math.sin(Math.PI * hour) * 24 + rand(-1.5, 1.5);
      const newSolar = clamp(+rawSolar.toFixed(1), 0, 30);

      // Charger updates
      setChargers(prev => prev.map(c => {
        if (c.status === "maintenance") return c;
        if (c.status === "available") return c;
        const newSoc = clamp(c.soc + rand(0.3, 1.2), 0, 100);
        const done = newSoc >= 99;
        const src = newSolar > 10 ? "solar" : "grid";
        return {
          ...c,
          soc: done ? 100 : newSoc,
          status: done ? "available" : "charging",
          powerKw: done ? 0 : clamp(c.powerKw + rand(-1, 1), 4, 22),
          energySource: src,
        };
      }));

      // Grid draw = total demand - solar covered
      const totalDemand = rand(22, 38);
      const gridNeeded = clamp(totalDemand - newSolar, 0, 38);
      setSolar(newSolar);
      setGridDraw(+gridNeeded.toFixed(1));
      setCo2Saved(prev => +(prev + newSolar * 0.02).toFixed(2)); // 0.02 kg CO2/kWh avoided

      setHistory(prev => {
        const trim = arr => arr.slice(-30);
        return {
          solar: trim([...prev.solar, newSolar]),
          grid: trim([...prev.grid, gridNeeded]),
          total: trim([...prev.total, totalDemand]),
        };
      });
    }, 1500);
    return () => clearInterval(id);
  }, [paused]);

  // ── derived ───────────────────────────────────────────────────────────────
  const totalDemand = +(solar + gridDraw).toFixed(1);
  const solarPct = totalDemand > 0 ? Math.round((solar / totalDemand) * 100) : 0;
  const chargingCount = chargers.filter(c => c.status === "charging").length;
  const alerts = [];
  if (gridDraw > 30) alerts.push("Demanda da rede elétrica elevada — redistribuindo carga.");
  if (solar < 5) alerts.push("Geração solar baixa — priorizando horário de baixa demanda.");
  chargers.forEach(c => { if (c.status === "maintenance") alerts.push(`${c.name} em manutenção.`); });

  // ── styles ────────────────────────────────────────────────────────────────
  const card = {
    background: C.panel, border: `1px solid ${C.border}`,
    borderRadius: 12, padding: "16px 18px",
  };
  const tabBtn = (id) => ({
    background: activeTab === id ? C.green : "transparent",
    color: activeTab === id ? C.bg : C.muted,
    border: "none", borderRadius: 8,
    padding: "7px 14px", cursor: "pointer",
    fontWeight: 600, fontSize: 13, transition: "all 0.2s",
  });
  const kpiBox = {
    background: C.panel, border: `1px solid ${C.border}`,
    borderRadius: 12, padding: "14px 16px",
    display: "flex", flexDirection: "column", gap: 4,
  };

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh", background: C.bg, color: C.text,
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      padding: "0 0 40px 0",
    }}>
      {/* header */}
      <div style={{
        background: C.panel, borderBottom: `1px solid ${C.border}`,
        padding: "14px 20px", display: "flex", alignItems: "center",
        justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>⚡</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: 17, color: C.green, letterSpacing: "-0.3px" }}>
              EcoCharge Smart Grid
            </div>
            <div style={{ fontSize: 11, color: C.muted }}>Painel de Monitoramento — Simulação</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: paused ? C.amber : C.green,
            boxShadow: `0 0 6px ${paused ? C.amber : C.green}`,
          }} />
          <span style={{ fontSize: 12, color: C.muted }}>{paused ? "Pausado" : "Ao vivo"}</span>
          <button onClick={() => setPaused(p => !p)} style={{
            background: paused ? C.greenDim : C.border,
            border: "none", borderRadius: 8,
            color: C.text, padding: "5px 12px",
            cursor: "pointer", fontSize: 12, fontWeight: 600,
          }}>
            {paused ? "▶ Retomar" : "⏸ Pausar"}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "20px 16px 0" }}>
        {/* nav tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {[
            { id: "dashboard", label: "📊 Dashboard" },
            { id: "chargers", label: "🔌 Carregadores" },
            { id: "sustainability", label: "🌱 Sustentabilidade" },
          ].map(t => (
            <button key={t.id} style={tabBtn(t.id)} onClick={() => setActiveTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        <AlertBanner alerts={alerts} />

        {/* ── DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* KPIs */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
              {[
                { label: "☀️ Geração Solar", value: `${solar} kW`, sub: `${solarPct}% da demanda`, color: C.amber },
                { label: "🔌 Consumo da Rede", value: `${gridDraw} kW`, sub: "complementar", color: C.blue },
                { label: "⚡ Demanda Total", value: `${totalDemand} kW`, sub: "instantânea", color: C.green },
                { label: "🚗 Carregando", value: `${chargingCount}/${chargers.length}`, sub: "veículos ativos", color: C.green },
              ].map(k => (
                <div key={k.label} style={kpiBox}>
                  <span style={{ fontSize: 12, color: C.muted }}>{k.label}</span>
                  <span style={{ fontSize: 24, fontWeight: 800, color: k.color, letterSpacing: "-0.5px" }}>{k.value}</span>
                  <span style={{ fontSize: 11, color: C.muted }}>{k.sub}</span>
                </div>
              ))}
            </div>

            {/* gauges + spark */}
            <div style={{ ...card, display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center" }}>
              <Gauge label="Solar" value={solar} max={30} unit="kW" color={C.amber} />
              <Gauge label="Rede" value={gridDraw} max={40} unit="kW" color={C.blue} />
              <Gauge label="% Solar" value={solarPct} max={100} unit="%" color={C.green} />
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>Solar vs Rede (últimos 30s)</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div>
                    <span style={{ fontSize: 10, color: C.amber }}>☀️ Solar</span>
                    <SparkLine data={history.solar} color={C.amber} />
                  </div>
                  <div>
                    <span style={{ fontSize: 10, color: C.blue }}>🔌 Rede</span>
                    <SparkLine data={history.grid} color={C.blue} />
                  </div>
                </div>
              </div>
            </div>

            {/* energy mix bar */}
            <div style={card}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Mix Energético</div>
              <div style={{ height: 18, borderRadius: 9, overflow: "hidden", background: C.border, display: "flex" }}>
                <div style={{
                  width: `${solarPct}%`, background: `linear-gradient(90deg, ${C.amber}, #FCD34D)`,
                  transition: "width 0.8s ease",
                }} />
                <div style={{ flex: 1, background: C.blue, opacity: 0.7 }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.muted, marginTop: 6 }}>
                <span>☀️ Solar {solarPct}%</span>
                <span>🔌 Rede {100 - solarPct}%</span>
              </div>
            </div>
          </div>
        )}

        {/* ── CHARGERS ── */}
        {activeTab === "chargers" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {chargers.map(c => (
              <div key={c.id} style={{
                ...card, display: "flex", flexWrap: "wrap",
                alignItems: "center", gap: 16,
              }}>
                <div style={{ flex: "1 1 140px" }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{c.name}</div>
                  <Badge status={c.status} />
                </div>
                {c.status === "charging" && (
                  <>
                    <div style={{ flex: "1 1 120px" }}>
                      <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>Estado de carga (SoC)</div>
                      <div style={{ height: 10, background: C.border, borderRadius: 5, overflow: "hidden" }}>
                        <div style={{
                          width: `${c.soc}%`, height: "100%",
                          background: c.soc > 80 ? C.green : c.soc > 40 ? C.amber : C.red,
                          transition: "width 1s ease",
                        }} />
                      </div>
                      <div style={{ fontSize: 11, color: C.text, marginTop: 3 }}>{c.soc.toFixed(0)}%</div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: C.green }}>{c.powerKw.toFixed(1)}</div>
                      <div style={{ fontSize: 10, color: C.muted }}>kW</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <SourceIcon src={c.energySource} />
                      <span style={{ fontSize: 12, color: C.muted }}>
                        {c.energySource === "solar" ? "Solar" : "Rede"}
                      </span>
                    </div>
                  </>
                )}
                {c.status === "available" && (
                  <div style={{ color: C.muted, fontSize: 13 }}>Aguardando veículo</div>
                )}
                {c.status === "maintenance" && (
                  <div style={{ color: C.amber, fontSize: 13 }}>Fora de serviço</div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── SUSTAINABILITY ── */}
        {activeTab === "sustainability" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
              {[
                { icon: "🌿", label: "CO₂ Evitado", value: `${co2Saved.toFixed(2)} kg`, color: C.green },
                { icon: "☀️", label: "Energia Solar Usada", value: `${solar} kW`, color: C.amber },
                { icon: "📉", label: "Redução de Rede", value: `${solarPct}%`, color: C.blue },
              ].map(k => (
                <div key={k.label} style={{ ...kpiBox, alignItems: "center", textAlign: "center" }}>
                  <span style={{ fontSize: 28 }}>{k.icon}</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: k.color }}>{k.value}</span>
                  <span style={{ fontSize: 12, color: C.muted }}>{k.label}</span>
                </div>
              ))}
            </div>

            <div style={card}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
                Princípios de Sustentabilidade
              </div>
              {[
                { icon: "☀️", title: "Energia Solar Fotovoltaica", desc: "Integração com painéis via GoodWe — solar tem prioridade no carregamento." },
                { icon: "⚡", title: "Eficiência Energética", desc: "Algoritmos distribuem a carga nos períodos de menor demanda e maior oferta renovável." },
                { icon: "📊", title: "Redução de Desperdício", desc: "Monitoramento contínuo identifica perdas e ineficiências em tempo real." },
                { icon: "🚌", title: "Mobilidade Sustentável", desc: "Infraestrutura confiável e limpa para expansão da frota elétrica urbana." },
              ].map(p => (
                <div key={p.title} style={{
                  display: "flex", gap: 12, padding: "10px 0",
                  borderBottom: `1px solid ${C.border}`,
                }}>
                  <span style={{ fontSize: 20, marginTop: 2 }}>{p.icon}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{p.title}</div>
                    <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{p.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ ...card, background: "#0B2516", borderColor: C.greenDim }}>
              <div style={{ fontSize: 13, color: C.green, lineHeight: 1.6 }}>
                🌍 <strong>Ciclo virtuoso:</strong> à medida que a capacidade solar cresce, o impacto
                ambiental dos eletropostos diminui proporcionalmente — reduzindo custos operacionais
                e emissões de CO₂ simultaneamente.
              </div>
            </div>
          </div>
        )}

        {/* footer */}
        <div style={{ textAlign: "center", marginTop: 28, fontSize: 11, color: C.muted }}>
          EcoCharge Smart Grid • FIAP Global Solution 2026 • Protótipo funcional simulado
        </div>
      </div>
    </div>
  );
}
