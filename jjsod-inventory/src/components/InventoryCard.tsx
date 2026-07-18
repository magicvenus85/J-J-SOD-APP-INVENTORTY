import { useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import EditInventoryModal from "./EditInventoryModal";

type Props = {
  id: string;
  name: string;
};

export default function InventoryCard({ id, name }: Props) {
  const [pallets, setPallets] = useState(0);
  const [yards, setYards] = useState(0);
  const [capacity, setCapacity] = useState(50);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Usamos "Inventory" con mayúscula como requiere tu base de datos
    const ref = doc(db, "Inventory", id);

    const unsubscribe = onSnapshot(ref, (snapshot) => {
      if (!snapshot.exists()) return;

      const data = snapshot.data();

      setPallets(data.pallets ?? 0);
      setYards(data.yards ?? 0);
      setCapacity(data.capacity ?? 50);
    });

    return () => unsubscribe();
  }, [id]);

  async function updateInventory(amount: number, action: "add" | "subtract") {
    let total = pallets * capacity + yards;

    if (action === "add") {
      total += amount;
    } else {
      total -= amount;
    }

    if (total < 0) total = 0;

    const newPallets = Math.floor(total / capacity);
    
    // Protegemos el residuo de cualquier imprecisión matemática de JavaScript
    const newYards = Number((total % capacity).toFixed(2));

    try {
      await updateDoc(doc(db, "Inventory", id), {
        pallets: newPallets,
        yards: newYards,
      });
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
          <div className="inventory-number">
            {formattedInventory}
          </div>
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