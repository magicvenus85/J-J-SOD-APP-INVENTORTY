import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import EditInventoryModal from "./EditInventoryModal";

type Props = {
  id: string;
  name: string;
  selectedDate: string;
  currentUser: string;
};

function formatInventory(totalYards: number, capacity: number): string {
  const isNegative = totalYards < 0;
  const absTotal = Math.abs(totalYards);
  const p = Math.floor(absTotal / capacity);
  const y = Number((absTotal % capacity).toFixed(2));
  const sign = isNegative && (p > 0 || y > 0) ? "-" : "";
  return `${sign}${p}.${y.toString().padStart(2, "0")}`;
}

export default function InventoryCard({
  id,
  name,
  selectedDate,
  currentUser,
}: Props) {
  const [totalYards, setTotalYards] = useState(0);
  const [capacity, setCapacity] = useState(50);
  const [lastBy, setLastBy] = useState("");
  const [lastAt, setLastAt] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ref = doc(db, "InventoryByDate", selectedDate);

    const unsubscribe = onSnapshot(ref, (snapshot) => {
      if (!snapshot.exists()) {
        setTotalYards(0);
        setCapacity(50);
        setLastBy("");
        setLastAt("");
        return;
      }

      const data = snapshot.data();
      const item = data[id];

      if (!item) {
        setTotalYards(0);
        setCapacity(50);
        setLastBy("");
        setLastAt("");
        return;
      }

      const cap = item.capacity ?? 50;
      const savedTotal =
        typeof item.totalYards === "number"
          ? item.totalYards
          : (item.pallets ?? 0) * cap + (item.yards ?? 0);

      setTotalYards(savedTotal);
      setCapacity(cap);
      setLastBy(item.lastBy ?? "");
      setLastAt(item.lastAt ?? "");
    });

    return () => unsubscribe();
  }, [id, selectedDate]);

  async function updateInventory(amount: number, action: "add" | "subtract") {
    const previousFormatted = formatInventory(totalYards, capacity);

    // Ahora sí permite números negativos
    const newTotal =
      action === "add" ? totalYards + amount : totalYards - amount;

    const isNegative = newTotal < 0;
    const absTotal = Math.abs(newTotal);
    const newPallets = (isNegative ? -1 : 1) * Math.floor(absTotal / capacity);
    const newYards = (isNegative ? -1 : 1) * Number((absTotal % capacity).toFixed(2));
    const nextFormatted = formatInventory(newTotal, capacity);

    const nowTime = new Intl.DateTimeFormat("es-ES", {
      timeZone: "America/Chicago",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());

    try {
      await setDoc(
        doc(db, "InventoryByDate", selectedDate),
        {
          [id]: {
            pallets: newPallets,
            yards: newYards,
            totalYards: Number(newTotal.toFixed(2)),
            capacity: capacity,
            lastBy: currentUser,
            lastAt: nowTime,
          },
        },
        { merge: true }
      );

      await addDoc(collection(db, "Logs"), {
        date: selectedDate,
        grassId: id,
        grassName: name,
        user: currentUser,
        action,
        amount,
        previous: previousFormatted,
        next: nextFormatted,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error actualizando el inventario:", error);
    }
  }

  const formattedInventory = formatInventory(totalYards, capacity);

  return (
    <>
      <div className="card">
        <div>
          <h2>{name}</h2>
          <div
            className={`inventory-number ${totalYards < 0 ? "negative-number" : ""}`}
          >
            {formattedInventory}
          </div>
          <p className="last-change">
            {lastBy ? `Último cambio: ${lastBy} (${lastAt})` : "Sin cambios aún"}
          </p>
        </div>

        <button className="modify-btn" onClick={() => setOpen(true)}>
          Modificar
        </button>
      </div>

      <EditInventoryModal
        open={open}
        name={name}
        inventory={formattedInventory}
        onClose={() => setOpen(false)}
        onSave={updateInventory}
      />
    </>
  );
}