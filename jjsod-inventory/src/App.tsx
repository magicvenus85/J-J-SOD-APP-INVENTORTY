import { useEffect, useState } from "react";
import "./App.css";
import InventoryCard from "./components/InventoryCard";
import AreaConverter from "./components/AreaConverter";
import LoginScreen, { type AppUser } from "./components/LoginScreen";
import ChangePasswordModal from "./components/ChangePasswordModal";
import AdminPanel from "./components/AdminPanel";
import CalendarView from "./components/CalendarView";

const TIME_ZONE = "America/Chicago";
const CUTOFF_HOUR = 16; // 4:00 PM

// Devuelve la fecha "YYYY-MM-DD" en America/Chicago.
// Si ya pasaron las 4:00 PM, devuelve automáticamente el día siguiente.
function getEffectiveDateStr(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value || 0);

  const year = get("year");
  const month = get("month");
  const day = get("day");
  const hour = get("hour");

  const localDate = new Date(Date.UTC(year, month - 1, day));
  if (hour >= CUTOFF_HOUR) {
    localDate.setUTCDate(localDate.getUTCDate() + 1);
  }

  return localDate.toISOString().split("T")[0];
}

function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().split("T")[0];
}

function App() {
  const [user, setUser] = useState<AppUser | null>(() => {
    const saved = localStorage.getItem("jjsod_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [now, setNow] = useState<Date>(new Date());
  const effectiveToday = getEffectiveDateStr(now);

  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getEffectiveDateStr(new Date())
  );
  const [view, setView] = useState<
    "inventory" | "calendar" | "conversions" | "admin"
  >("inventory");
  const [passModalOpen, setPassModalOpen] = useState(false);

  // Reloj en vivo
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Si la app está abierta y dan las 4:00 PM, avanza automáticamente la fecha activa
  useEffect(() => {
    setSelectedDate(effectiveToday);
  }, [effectiveToday]);

  if (!user) {
    return <LoginScreen onLogin={(u) => setUser(u)} />;
  }

  const handleLogout = () => {
    localStorage.removeItem("jjsod_user");
    setUser(null);
    setView("inventory");
  };

  const formattedDate = new Intl.DateTimeFormat("es-ES", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const formattedTime = new Intl.DateTimeFormat("es-ES", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(now);

  return (
    <div className="app">
      <div className="header-bar">
        <div>
          <h1>J&JSod Inventory</h1>
          <p className="user-badge">
            Usuario: <strong>{user.username}</strong> (
            {user.role === "admin" ? "Admin" : "Usuario"})
          </p>
        </div>

        <div className="clock-box">
          <div className="clock-time">{formattedTime}</div>
          <div className="clock-date">{formattedDate}</div>
          <div className="cutoff-note">
            Corte diario: 4:00 PM (activo: {effectiveToday})
          </div>
        </div>
      </div>

      <div className="tabs">
        <button
          className={view === "inventory" ? "tab-btn active" : "tab-btn"}
          onClick={() => setView("inventory")}
        >
          Inventario por fecha
        </button>
        <button
          className={view === "calendar" ? "tab-btn active" : "tab-btn"}
          onClick={() => setView("calendar")}
        >
          Calendario
        </button>
        <button
          className={view === "conversions" ? "tab-btn active" : "tab-btn"}
          onClick={() => setView("conversions")}
        >
          Conversiones
        </button>
        {user.role === "admin" && (
          <button
            className={view === "admin" ? "tab-btn active" : "tab-btn"}
            onClick={() => setView("admin")}
          >
            Admin / Logs
          </button>
        )}
        <button className="tab-btn" onClick={() => setPassModalOpen(true)}>
          Cambiar clave
        </button>
        <button className="tab-btn logout-btn" onClick={handleLogout}>
          Salir
        </button>
      </div>

      {view === "calendar" && (
        <CalendarView
          selectedDate={selectedDate}
          activeDate={effectiveToday}
          onSelectDate={(dateStr) => {
            setSelectedDate(dateStr);
            setView("inventory");
          }}
        />
      )}

      {view === "conversions" && <AreaConverter />}

      {view === "admin" && user.role === "admin" && (
  <AdminPanel currentUser={user.username} />
)}

      {view === "inventory" && (
        <>
          <div className="date-bar">
            <label htmlFor="date-picker">Fecha del inventario:</label>
            <input
              id="date-picker"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <button
              className="mini-btn"
              onClick={() => setSelectedDate(effectiveToday)}
            >
              Día activo ({effectiveToday})
            </button>
            <button
              className="mini-btn secondary"
              onClick={() => setSelectedDate(addDays(effectiveToday, 1))}
            >
              Siguiente día
            </button>
          </div>

          <div className="inventory-grid">
            <InventoryCard
              id="Palmetto"
              name="St. Augustine Palmetto"
              selectedDate={selectedDate}
              currentUser={user.username}
            />
            <InventoryCard
              id="Raleigh"
              name="St. Augustine Raleigh"
              selectedDate={selectedDate}
              currentUser={user.username}
            />
            <InventoryCard
              id="tifway419"
              name="Bermuda Tifway 419"
              selectedDate={selectedDate}
              currentUser={user.username}
            />
            <InventoryCard
              id="celebration"
              name="Bermuda Celebration"
              selectedDate={selectedDate}
              currentUser={user.username}
            />
            <InventoryCard
              id="zeon"
              name="Zoysia Zeon / Emerald"
              selectedDate={selectedDate}
              currentUser={user.username}
            />
            <InventoryCard
              id="palisade"
              name="Zoysia Palisade"
              selectedDate={selectedDate}
              currentUser={user.username}
            />
            <InventoryCard
              id="provista"
              name="St. Augustine ProVista"
              selectedDate={selectedDate}
              currentUser={user.username}
            />
            <InventoryCard
              id="tiftuf"
              name="Bermuda TifTuf"
              selectedDate={selectedDate}
              currentUser={user.username}
            />
          </div>
        </>
      )}

      <ChangePasswordModal
        open={passModalOpen}
        user={user}
        onClose={() => setPassModalOpen(false)}
      />
    </div>
  );
}

export default App;