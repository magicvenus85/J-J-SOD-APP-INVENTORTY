import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import EditInventoryModal from "./EditInventoryModal";

type Props = {
  id: string;
  name: string;
  collectionName: string; // <-- Nuevo
};

export default function InventoryCard({ id, name, collectionName }: Props) {
  const [pallets, setPallets] = useState(0);
  const [yards, setYards] = useState(0);
  const [capacity, setCapacity] = useState(50);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ref = doc(db, collectionName, id);

    const unsubscribe = onSnapshot(ref, (snapshot) => {
      if (!snapshot.exists()) {
        setPallets(0);
        setYards(0);
        setCapacity(50);
        return;
      }

      const data = snapshot.data();

      setPallets(data.pallets ?? 0);
      setYards(data.yards ?? 0);
      setCapacity(data.capacity ?? 50);
    });

    return () => unsubscribe();
  }, [id, collectionName]);

  async function updateInventory(amount: number, action: "add" | "subtract") {
    let total = pallets * capacity + yards;

    if (action === "add") {
      total += amount;
    } else {
      total -= amount;
    }

    if (total < 0) total = 0;

    const newPallets = Math.floor(total / capacity);
    const newYards = Number((total % capacity).toFixed(2));

    try {
      await setDoc(
        doc(db, collectionName, id),
        {
          pallets: newPallets,
          yards: newYards,
          capacity: capacity,
        },
        { merge: true }
      );
    } catch (error) {
      console.error("Error actualizando el inventario:", error);
    }
  }

  const formattedInventory = `${pallets}.${yards.toString().padStart(2, "0")}`;

  return (
    <>
      <div className="card">
        <div>
          <h2>{name}</h2>
          <div className="inventory-number">{formattedInventory}</div>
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