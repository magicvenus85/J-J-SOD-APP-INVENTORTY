import { useEffect, useState } from "react";

type Props = {
  open: boolean;
  name: string;
  inventory: string;
  onClose: () => void;
  onSave: (amount: number, action: "add" | "subtract") => void;
};

export default function EditInventoryModal({
  open,
  name,
  inventory,
  onClose,
  onSave,
}: Props) {
  const [amount, setAmount] = useState<string>("");
  const [action, setAction] = useState<"add" | "subtract">("subtract");

  useEffect(() => {
    if (open) {
      setAmount(""); // Limpia el input eliminando el 0 inicial
      setAction("subtract");
    }
  }, [open]);

  if (!open) return null;

  // Controla los botones + y - usando operaciones con enteros estrictos
  const handleStep = (step: number) => {
    const currentNum = parseInt(amount, 10) || 0;
    const newNum = Math.max(0, currentNum + step);
    setAmount(newNum.toString());
  };

  // Impide la escritura manual de puntos, comas o cualquier carácter no entero
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^\d*$/.test(val)) {
      setAmount(val);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{name}</h2>

        <p className="current-label">Inventario actual</p>
        <div className="current-number">{inventory}</div>

        <label>Cantidad EN YARDAS (Solo enteros)</label>

        <div className="quantity-box">
          <button onClick={() => handleStep(-1)}>−</button>

          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={amount}
            placeholder="0"
            onChange={handleInputChange}
          />

          <button onClick={() => handleStep(1)}>+</button>
        </div>

        <div className="action-buttons">
          <button
            className={action === "subtract" ? "selected" : ""}
            onClick={() => setAction("subtract")}
          >
            Restar
          </button>

          <button
            className={action === "add" ? "selected" : ""}
            onClick={() => setAction("add")}
          >
            Agregar
          </button>
        </div>

        <div className="modal-footer">
          <button className="cancel" onClick={onClose}>
            Cancelar
          </button>

          <button
            className="save"
            onClick={() => {
              const finalAmount = parseInt(amount, 10) || 0;
              
              if (finalAmount > 0) {
                onSave(finalAmount, action);
              }
              onClose();
            }}
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}