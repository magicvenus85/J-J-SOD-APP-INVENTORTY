import { useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";

export type AppUser = {
  username: string;
  role: "admin" | "user";
  email?: string;
};

type Props = {
  onLogin: (user: AppUser) => void;
};

export default function LoginScreen({ onLogin }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanUser = username.trim().toLowerCase();

    if (!cleanUser || !password) {
      setError("Ingresa usuario y contraseña.");
      return;
    }

    setLoading(true);
    try {
      const userRef = doc(db, "Users", cleanUser);
      const snap = await getDoc(userRef);

      if (!snap.exists()) {
        setError("Usuario no encontrado.");
        return;
      }

      const data = snap.data();

      if (data.active === false) {
        setError("Este usuario está desactivado.");
        return;
      }

      if (data.password !== password) {
        setError("Contraseña incorrecta.");
        return;
      }

      const loggedUser: AppUser = {
        username: data.username || cleanUser,
        role: data.role === "admin" ? "admin" : "user",
        email: data.email || "",
      };

      localStorage.setItem("jjsod_user", JSON.stringify(loggedUser));
      onLogin(loggedUser);
    } catch (err) {
      console.error(err);
      setError("Error al iniciar sesión. Revisa tu conexión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>J&JSod Inventory</h1>
        <p className="login-subtitle">Inicia sesión para continuar</p>

        <div className="converter-group">
          <label htmlFor="login-user">Usuario</label>
          <input
            id="login-user"
            type="text"
            placeholder="Ej: miguel"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </div>

        <div className="converter-group" style={{ marginTop: 15 }}>
          <label htmlFor="login-pass">Contraseña</label>
          <input
            id="login-pass"
            type="password"
            placeholder="Tu contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="modify-btn" type="submit" disabled={loading} style={{ marginTop: 22 }}>
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}