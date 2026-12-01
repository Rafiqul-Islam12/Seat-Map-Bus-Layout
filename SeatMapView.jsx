// =====================================================================
// File 4: SeatMapView.jsx  —  Member 4 (Reusable bus layout component)
// FR-G3-06
//
//   <SeatMapView map={seatMap} onCellClick={fn} selectedId={id}
//                statusColor={fn} cellSize={44} bodyWidth={250} />
// =====================================================================

const SEAT_STYLES = {
  GENERAL:        { bg: "#10b981", dark: "#047857", text: "General" },
  STAFF:          { bg: "#3b82f6", dark: "#1d4ed8", text: "Staff" },
  WOMEN:          { bg: "#ec4899", dark: "#be185d", text: "Women" },
  OUT_OF_SERVICE: { bg: "#cbd5e1", dark: "#94a3b8", text: "Out of Service" },
};

const BUS_COLORS = { RED: "#dc2626", BLUE: "#2563eb" };

function SteeringIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#334155" strokeWidth="2.2">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" fill="#334155" />
      <path d="M12 14.5V21M9.6 11.2L3.4 9.6M14.4 11.2l6.2-1.6" />
    </svg>
  );
}

// Door icon
function DoorIcon({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#92400e" strokeWidth="2">
      <rect x="6" y="3" width="12" height="18" rx="1.5" />
      <path d="M6 21h12" />
      <circle cx="14.8" cy="12.5" r="1.1" fill="#92400e" />
    </svg>
  );
}

function SeatCell({ cell, w, h, selected, clickable, onClick, statusColor }) {
  const size = Math.min(w, h);
  const base = {
    width: w, height: h, position: "relative", boxSizing: "border-box",
    display: "flex", alignItems: "center", justifyContent: "center",
    userSelect: "none", cursor: clickable ? "pointer" : "default",
    transition: "transform .08s",
  };

  if (cell.type === "SEAT") {
    const style = SEAT_STYLES[cell.category] || SEAT_STYLES.GENERAL;
    const custom = statusColor && statusColor(cell);
    const bg = custom || style.bg;
    const out = cell.category === "OUT_OF_SERVICE";
    return (
      <div title={cell.reason ? `${cell.label} · ${cell.reason}` : cell.label} onClick={onClick}
        style={{
          ...base,
          borderRadius: "10px 10px 6px 6px",
          background: out
            ? "repeating-linear-gradient(45deg,#e2e8f0 0 6px,#cbd5e1 6px 12px)"
            : `linear-gradient(180deg, ${bg} 0%, ${bg} 70%, ${custom || style.dark} 70%)`,
          color: out ? "#64748b" : "white",
          fontSize: size * 0.28, fontWeight: 700, letterSpacing: .3,
          boxShadow: selected ? "0 0 0 3px #0f172a" : cell.overridden ? "0 0 0 2px #ef4444" : "0 1px 2px rgba(0,0,0,.15)",
        }}>
        {/* armrest */}
        <span style={{ position: "absolute", left: -2, top: "35%", width: 3, height: "45%", borderRadius: 2, background: out ? "#94a3b8" : style.dark }} />
        <span style={{ position: "absolute", right: -2, top: "35%", width: 3, height: "45%", borderRadius: 2, background: out ? "#94a3b8" : style.dark }} />
        {out ? "✕" : cell.label}
      </div>
    );
  }

  if (cell.type === "DRIVER") {
    return (
      <div title="Driver" onClick={onClick}
        style={{ ...base, borderRadius: 10, background: "#f1f5f9", border: "2px solid #cbd5e1", flexDirection: "column" }}>
        <SteeringIcon size={size * 0.55} />
        <span style={{ fontSize: 9, color: "#475569", fontWeight: 600 }}>Driver</span>
      </div>
    );
  }

  if (cell.type === "DOOR") {
    return (
      <div title="Door" onClick={onClick}
        style={{ ...base, borderRadius: 8, background: "#fef3c7", border: "2px dashed #f59e0b", flexDirection: "column" }}>
        <DoorIcon size={size * 0.5} />
        <span style={{ fontSize: 9, color: "#92400e", fontWeight: 600 }}>Door</span>
      </div>
    );
  }

  if (cell.type === "AISLE") {
    return <div title="Aisle" onClick={onClick} style={{ ...base, background: clickable ? "rgba(148,163,184,.08)" : "transparent", borderRadius: 6 }} />;
  }

  // EMPTY
  return <div onClick={onClick} style={{ ...base, borderRadius: 8, border: clickable ? "1px dashed #e2e8f0" : "none" }} />;
}

function SeatMapView({ map, onCellClick, selectedId, statusColor, cellSize = 44, bodyWidth, showLegend = true }) {
  if (!map || !map.cells) return <p style={{ color: "#64748b" }}>Loading...</p>;

  const sorted = [...map.cells].sort((a, b) => a.row - b.row || a.col - b.col);
  const gap = Math.round(cellSize * 0.18);
  const cellW = bodyWidth ? Math.floor((bodyWidth - gap * (map.cols - 1)) / map.cols) : cellSize;
  const wheel = { position: "absolute", width: 9, height: cellSize * 0.9, background: "#1e293b", borderRadius: 4 };
  const bodyColor = BUS_COLORS[map.busColor] || "#334155";

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
      {/* ---------- Bus body ---------- */}
      <div style={{
        position: "relative", background: "#ffffff", padding: `${gap + 4}px ${gap + 8}px ${gap + 10}px`,
        border: `4px solid ${bodyColor}`, borderRadius: "46px 46px 18px 18px",
        boxShadow: "0 10px 25px -10px rgba(15,23,42,.35)",
      }}>
        {/* wheels */}
        <span style={{ ...wheel, left: -12, top: cellSize * 1.6 }} />
        <span style={{ ...wheel, right: -12, top: cellSize * 1.6 }} />
        <span style={{ ...wheel, left: -12, bottom: cellSize * 0.9 }} />
        <span style={{ ...wheel, right: -12, bottom: cellSize * 0.9 }} />

        {/* windshield */}
        <div style={{
          height: 14, margin: `0 ${gap}px ${gap + 4}px`, borderRadius: "18px 18px 4px 4px",
          background: "linear-gradient(180deg,#bae6fd,#7dd3fc)", border: "1px solid #38bdf8",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 9, fontWeight: 700, color: "#0369a1", letterSpacing: 2,
        }}>FRONT</div>

        {/* seat grid */}
        <div style={{ display: "grid", gap, gridTemplateColumns: `repeat(${map.cols}, ${cellW}px)` }}>
          {sorted.map((cell) => (
            <SeatCell key={cell.id} cell={cell} w={cellW} h={cellSize}
              selected={cell.id === selectedId}
              clickable={!!onCellClick}
              onClick={() => onCellClick && onCellClick(cell)}
              statusColor={statusColor} />
          ))}
        </div>

        {/* rear */}
        <div style={{ height: 6, marginTop: gap + 6, borderRadius: 4, background: "#e2e8f0" }} />
      </div>

      {map.totalSeats != null && (
        <div style={{ marginTop: 12, fontSize: 13, color: "#334155" }}>
          Total seats: <b>{map.totalSeats}</b>
        </div>
      )}

      {/* ---------- Legend ---------- */}
      {showLegend && (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 8, fontSize: 12, color: "#475569", maxWidth: 360 }}>
          {Object.entries(SEAT_STYLES).map(([key, v]) => (
            <span key={key} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, display: "inline-block",
                background: key === "OUT_OF_SERVICE" ? "repeating-linear-gradient(45deg,#e2e8f0 0 3px,#94a3b8 3px 5px)" : v.bg }} />
              {v.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
