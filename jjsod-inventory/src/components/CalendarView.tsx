import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase/config";

type Props = {
  selectedDate: string;
  activeDate: string;
  onSelectDate: (dateStr: string) => void;
};

const WEEK_DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function CalendarView({
  selectedDate,
  activeDate,
  onSelectDate,
}: Props) {
  const [datesWithOrders, setDatesWithOrders] = useState<Set<string>>(new Set());

  const [initialYear, initialMonth] = selectedDate.split("-").map(Number);
  const [year, setYear] = useState(initialYear || new Date().getFullYear());
  const [month, setMonth] = useState((initialMonth || 1) - 1); // 0 = Enero

  useEffect(() => {
    // Solo consulta los movimientos donde se quitó pasto (órdenes)
    const q = query(
      collection(db, "Logs"),
      where("action", "==", "subtract")
    );

   const unsub = onSnapshot(q, (snap) => {
      const filled = new Set<string>();
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data?.date && data.deleted !== true) {
          filled.add(data.date);
        }
      });
      setDatesWithOrders(filled);
    });

    return () => unsub();
  }, []);

  const monthName = new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month, 1));

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0=Dom
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; // Lunes = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="calendar-card">
      <div className="calendar-header">
        <button className="mini-btn secondary" onClick={handlePrevMonth}>
          ← Anterior
        </button>
        <h2 style={{ textTransform: "capitalize" }}>{monthName}</h2>
        <button className="mini-btn secondary" onClick={handleNextMonth}>
          Siguiente →
        </button>
      </div>

      <div className="calendar-legend">
        <span><span className="dot has-order"></span> Día con orden (se quitó pasto)</span>
        <span><span className="dot is-active"></span> Día activo (corte 4 PM)</span>
      </div>

      <div className="calendar-grid">
        {WEEK_DAYS.map((day) => (
          <div key={day} className="calendar-weekday">
            {day}
          </div>
        ))}

        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="calendar-day empty" />;
          }

          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
            day
          ).padStart(2, "0")}`;
          const hasOrder = datesWithOrders.has(dateStr);
          const isActive = dateStr === activeDate;
          const isSelected = dateStr === selectedDate;

          return (
            <button
              key={dateStr}
              className={`calendar-day ${hasOrder ? "has-order" : ""} ${
                isActive ? "is-active" : ""
              } ${isSelected ? "is-selected" : ""}`}
              onClick={() => onSelectDate(dateStr)}
            >
              <span className="day-number">{day}</span>
              {hasOrder && <span className="order-badge">●</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}