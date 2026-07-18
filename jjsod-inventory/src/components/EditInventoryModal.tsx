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
  // Cambiamos el estado a string para poder manejar el input vacío sin el '0' inicial
  const [amount, setAmount] = useState<string>("");
  const [action, setAction] = useState<"add" | "subtract">("subtract");

  useEffect(() => {
    if (open) {
      setAmount(""); // Se abre vacío en lugar de mostrar 0
      setAction("subtract");
    }
  }, [open]);

  if (!open) return null;

  // Helper para manejar las sumas/restas de los botones evitando imprecisiones de decimales
  const handleStep = (step: number) => {
    const currentNum = parseFloat(amount) || 0;
    const newNum = Math.max(0, currentNum + step);
    // Usamos toFixed(2) y parseFloat para eliminar decimales fantasma (ej: 0.5000000004 -> 0.5)
    setAmount(parseFloat(newNum.toFixed(2)).toString());
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{name}</h2>

        <p className="current-label">Inventario actual</p>

        <div className="current-number">{inventory}</div>

        <label>Cantidad EN YARDAS</label>

        <div className="quantity-box">
          <button onClick={() => handleStep(-1)}>−</button>

          <input
            type="number"
            step="any" // Permite decimales en el input nativo sin que salte alerta
            value={amount}
            placeholder="0" // Muestra un 0 gris claro cuando está vacío
            onChange={(e) => setAmount(e.target.value)}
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
              const finalAmount = parseFloat(amount) || 0;
              // Si el usuario no escribió nada o es 0, no hace falta procesar el guardado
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