import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs, setDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase/config";
import "./App.css";
import InventoryCard from "./components/InventoryCard";
import AreaConverter from "./components/AreaConverter";

const TIME_ZONE = "America/Chicago";

function getFechaLocal(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function App() {
  const [view, setView] = useState<"today" | "tomorrow" | "conversions">("today");
  const [now, setNow] = useState<Date>(new Date());
  const collectionName = view === "today" ? "Inventory" : "InventoryTomorrow";

  const todayStr = getFechaLocal(now);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function checkDailyRollover() {
      const settingsRef = doc(db, "Settings", "rollover");
      const settingsSnap = await getDoc(settingsRef);

      if (settingsSnap.exists() && settingsSnap.data().lastDate === todayStr) {
        return;
      }

      const tomorrowSnap = await getDocs(collection(db, "InventoryTomorrow"));

      if (!tomorrowSnap.empty) {
        const batch = writeBatch(db);

        tomorrowSnap.forEach((docSnap) => {
          const todayRef = doc(db, "Inventory", docSnap.id);
          batch.set(todayRef, docSnap.data(), { merge: true });
        });

        await batch.commit();
      }

      await setDoc(settingsRef, { lastDate: todayStr }, { merge: true });
    }

    checkDailyRollover().catch((err) => console.error("Error en cambio diario:", err));
  }, [todayStr]);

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

  const pageTitle =
    view === "today"
      ? "J&JSod Inventory"
      : view === "tomorrow"
      ? "Inventario de Mañana"
      : "Conversiones";

  return (
    <div className="app">
      <div className="header-bar">
        <h1>{pageTitle}</h1>

        <div className="clock-box">
          <div className="clock-time">{formattedTime}</div>
          <div className="clock-date">{formattedDate}</div>
        </div>
      </div>

      <div className="tabs">
        <button
          className={view === "today" ? "tab-btn active" : "tab-btn"}
          onClick={() => setView("today")}
        >
          Hoy
        </button>
        <button
          className={view === "tomorrow" ? "tab-btn active" : "tab-btn"}
          onClick={() => setView("tomorrow")}
        >
          Inventario de mañana
        </button>
        <button
          className={view === "conversions" ? "tab-btn active" : "tab-btn"}
          onClick={() => setView("conversions")}
        >
          Conversiones
        </button>
      </div>

      {view === "conversions" ? (
        <AreaConverter />
      ) : (
        <div className="inventory-grid">
          <InventoryCard id="Palmetto" name="St. Augustine Palmetto" collectionName={collectionName} />
          <InventoryCard id="Raleigh" name="St. Augustine Raleigh" collectionName={collectionName} />
          <InventoryCard id="tifway419" name="Bermuda Tifway 419" collectionName={collectionName} />
          <InventoryCard id="celebration" name="Bermuda Celebration" collectionName={collectionName} />
          <InventoryCard id="zeon" name="Zoysia Zeon / Emerald" collectionName={collectionName} />
          <InventoryCard id="palisade" name="Zoysia Palisade" collectionName={collectionName} />
          <InventoryCard id="provista" name="St. Augustine ProVista" collectionName={collectionName} />
          <InventoryCard id="tiftuf" name="Bermuda TifTuf" collectionName={collectionName} />
        </div>
      )}
    </div>
  );
}

export default App;