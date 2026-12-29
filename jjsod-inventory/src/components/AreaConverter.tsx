import { useState } from "react";

export default function AreaConverter() {
  const [sqFt, setSqFt] = useState<string>("");
  const [sqYd, setSqYd] = useState<string>("");

  const handleSqFtChange = (value: string) => {
    setSqFt(value);
    const num = parseFloat(value);
    if (value === "" || isNaN(num)) {
      setSqYd("");
    } else {
      setSqYd((num / 9).toFixed(2));
    }
  };

  const handleSqYdChange = (value: string) => {
    setSqYd(value);
    const num = parseFloat(value);
    if (value === "" || isNaN(num)) {
      setSqFt("");
    } else {
      setSqFt((num * 9).toFixed(2));
    }
  };

  const clearFields = () => {
    setSqFt("");
    setSqYd("");
  };

  return (
    <div className="converter-card">
      <h2>Conversor de Área</h2>
      <p className="converter-subtitle">1 yarda cuadrada (sq yd) = 9 pies cuadrados (sq ft)</p>

      <div className="converter-group">
        <label htmlFor="sqft-input">Pies cuadrados (sq ft)</label>
        <input
          id="sqft-input"
          type="number"
          min="0"
          step="any"
          placeholder="Ej: 450"
          value={sqFt}
          onChange={(e) => handleSqFtChange(e.target.value)}
        />
      </div>

      <div className="converter-swap">⇅</div>

      <div className="converter-group">
        <label htmlFor="sqyd-input">Yardas cuadradas (sq yd)</label>
        <input
          id="sqyd-input"
          type="number"
          min="0"
          step="any"
          placeholder="Ej: 50"
          value={sqYd}
          onChange={(e) => handleSqYdChange(e.target.value)}
        />
      </div>

      <button className="modify-btn" onClick={clearFields}>
        Limpiar
      </button>
    </div>
  );
}