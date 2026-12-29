import { useState } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import type { AppUser } from "./LoginScreen";

type Props = {
  open: boolean;
  user: AppUser;
  onClose: () => void;
};

export default function ChangePasswordModal({ open, user, onClose }: Props) {
  const [oldPass, setOldPass] = useState("");
  const [emailConfirm, setEmailConfirm] = useState("");
  const [newPass, setNewPass] = useState("");
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);

  if (!open) return null;

  const isAdmin = user.role === "admin";

  const handleSave = async () => {
    setMsg("");
    setIsError(false);

    if (!newPass || newPass.length < 4) {
      setIsError(true);
      setMsg("La nueva contraseña debe tener al menos 4 caracteres.");
      return;
    }

    try {
      const ref = doc(db, "Users", user.username.toLowerCase());
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        setIsError(true);
        setMsg("Usuario no encontrado.");
        return;
      }

      const data = snap.data();

      if (isAdmin) {
        if (
          !emailConfirm.trim() ||
          emailConfirm.trim().toLowerCase() !== (data.email || "").toLowerCase()
        ) {
          setIsError(true);
          setMsg("El correo no coincide con el correo de este administrador.");
          return;
        }
      } else {
        if (oldPass !== data.password) {
          setIsError(true);
          setMsg("La contraseña anterior es incorrecta.");
          return;
        }
      }

      await updateDoc(ref, { password: newPass });
      setMsg("Contraseña actualizada correctamente.");
      setOldPass("");
      setEmailConfirm("");
      setNewPass("");
      setTimeout(() => {
        setMsg("");
        onClose();
      }, 900);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setMsg("Error al cambiar la contraseña.");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Cambiar contraseña</h2>
        <p className="current-label">
          Usuario: <strong>{user.username}</strong>
        </p>

        {isAdmin ? (
          <div className="converter-group" style={{ marginTop: 15 }}>
            <label>Confirma tu correo de administrador</label>
            <input
              type="email"
              placeholder="correo@ejemplo.com"
              value={emailConfirm}
              onChange={(e) => setEmailConfirm(e.target.value)}
            />
          </div>
        ) : (
          <div className="converter-group" style={{ marginTop: 15 }}>
            <label>Contraseña anterior</label>
            <input
              type="password"
              value={oldPass}
              onChange={(e) => setOldPass(e.target.value)}
            />
          </div>
        )}

        <div className="converter-group" style={{ marginTop: 15 }}>
          <label>Nueva contraseña</label>
          <input
            type="password"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
          />
        </div>

        {msg && (
          <p className={isError ? "error-text" : "success-text"}>{msg}</p>
        )}

        <div className="modal-footer">
          <button className="cancel" onClick={onClose}>
            Cerrar
          </button>
          <button className="save" onClick={handleSave}>
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}