import { useEffect, useState } from "react";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";

type Props = {
  currentUser: string;
};

type UserRow = {
  id: string;
  username: string;
  role: "admin" | "user";
  email?: string;
  active: boolean;
};

type LogRow = {
  id: string;
  date: string;
  grassName: string;
  user: string;
  action: string;
  amount: number;
  previous: string;
  next: string;
  deleted?: boolean;
  deletedBy?: string;
  deletedAt?: string;
  createdAt?: { toDate?: () => Date };
};

export default function AdminPanel({ currentUser }: Props) {
  const [section, setSection] = useState<"logs" | "users">("logs");
  const [users, setUsers] = useState<UserRow[]>([]);
  const [logs, setLogs] = useState<LogRow[]>([]);

  // Formulario para nuevo usuario
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"user" | "admin">("user");
  const [newEmail, setNewEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, "Users"), (snap) => {
      const list: UserRow[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          username: data.username || d.id,
          role: data.role === "admin" ? "admin" : "user",
          email: data.email || "",
          active: data.active !== false,
        });
      });
      setUsers(list);
    });

    const logsQuery = query(
      collection(db, "Logs"),
      orderBy("createdAt", "desc"),
      limit(50)
    );
    const unsubLogs = onSnapshot(logsQuery, (snap) => {
      const list: LogRow[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          date: data.date,
          grassName: data.grassName,
          user: data.user,
          action: data.action,
          amount: data.amount,
          previous: data.previous,
          next: data.next,
          deleted: data.deleted === true,
          deletedBy: data.deletedBy || "",
          deletedAt: data.deletedAt || "",
          createdAt: data.createdAt,
        });
      });
      setLogs(list);
    });

    return () => {
      unsubUsers();
      unsubLogs();
    };
  }, []);

  const handleDeleteLog = async (log: LogRow) => {
    // Primera confirmación
    const confirm1 = window.confirm(
      `¿Seguro que deseas eliminar este registro?\n\n${log.grassName} (${log.date}) - ${log.user}`
    );
    if (!confirm1) return;

    // Segunda confirmación
    const confirm2 = window.confirm(
      `CONFIRMACIÓN FINAL:\n¿Estás 100% seguro de eliminar este registro? Quedará marcado como eliminado por "${currentUser}".`
    );
    if (!confirm2) return;

    const nowTime = new Intl.DateTimeFormat("es-ES", {
      timeZone: "America/Chicago",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());

    await updateDoc(doc(db, "Logs", log.id), {
      deleted: true,
      deletedBy: currentUser,
      deletedAt: nowTime,
    });
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg("");
    const clean = newUsername.trim().toLowerCase();

    if (!clean || !newPassword) {
      setStatusMsg("Completa usuario y contraseña.");
      return;
    }
    if (newRole === "admin" && !newEmail.trim()) {
      setStatusMsg("Los administradores necesitan un correo.");
      return;
    }

    await setDoc(doc(db, "Users", clean), {
      username: clean,
      password: newPassword,
      role: newRole,
      email: newRole === "admin" ? newEmail.trim().toLowerCase() : "",
      active: true,
    });

    setNewUsername("");
    setNewPassword("");
    setNewEmail("");
    setNewRole("user");
    setStatusMsg(`Usuario "${clean}" guardado.`);
  };

  const handleResetPassword = async (userId: string) => {
    const pass = window.prompt(`Nueva contraseña para "${userId}":`);
    if (!pass || pass.length < 4) return;
    await updateDoc(doc(db, "Users", userId), { password: pass });
    setStatusMsg(`Contraseña de "${userId}" actualizada.`);
  };

  const handleToggleActive = async (u: UserRow) => {
    await updateDoc(doc(db, "Users", u.id), { active: !u.active });
  };

  return (
    <div className="admin-container">
      <div className="tabs" style={{ marginBottom: 20 }}>
        <button
          className={section === "logs" ? "tab-btn active" : "tab-btn"}
          onClick={() => setSection("logs")}
        >
          Registro de cambios
        </button>
        <button
          className={section === "users" ? "tab-btn active" : "tab-btn"}
          onClick={() => setSection("users")}
        >
          Usuarios
        </button>
      </div>

      {section === "logs" ? (
        <div className="admin-card">
          <h2>Últimos 50 cambios</h2>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Fecha/Hora</th>
                  <th>Usuario</th>
                  <th>Día Inv.</th>
                  <th>Variedad</th>
                  <th>Acción</th>
                  <th>Antes → Después</th>
                  <th>Estado / Acción</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: 20 }}>
                      Aún no hay cambios registrados.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr
                      key={log.id}
                      style={
                        log.deleted
                          ? { opacity: 0.65, background: "#fef2f2" }
                          : undefined
                      }
                    >
                      <td>
                        {log.createdAt?.toDate
                          ? log.createdAt.toDate().toLocaleString("es-ES")
                          : "—"}
                      </td>
                      <td>
                        <strong>{log.user}</strong>
                      </td>
                      <td>{log.date}</td>
                      <td
                        style={
                          log.deleted
                            ? { textDecoration: "line-through" }
                            : undefined
                        }
                      >
                        {log.grassName}
                      </td>
                      <td>
                        {log.action === "add" ? "+" : "-"}
                        {log.amount} yd
                      </td>
                      <td>
                        {log.previous} → <strong>{log.next}</strong>
                      </td>
                      <td>
                        {log.deleted ? (
                          <span style={{ color: "#c62828", fontSize: 13 }}>
                            Eliminado por <strong>{log.deletedBy}</strong>
                            {log.deletedAt ? ` (${log.deletedAt})` : ""}
                          </span>
                        ) : (
                          <button
                            className="mini-btn"
                            style={{ background: "#c62828" }}
                            onClick={() => handleDeleteLog(log)}
                          >
                            Eliminar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="admin-card">
          <h2>Crear usuario</h2>
          <form className="create-user-form" onSubmit={handleCreateUser}>
            <input
              type="text"
              placeholder="Usuario (ej: juan)"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
            />
            <input
              type="text"
              placeholder="Contraseña"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as "user" | "admin")}
            >
              <option value="user">Usuario normal</option>
              <option value="admin">Administrador</option>
            </select>
            {newRole === "admin" && (
              <input
                type="email"
                placeholder="Correo del admin"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            )}
            <button className="save" type="submit">
              Guardar usuario
            </button>
          </form>

          {statusMsg && (
            <p className="success-text" style={{ marginTop: 10 }}>
              {statusMsg}
            </p>
          )}

          <h2 style={{ marginTop: 30 }}>Usuarios registrados</h2>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Correo</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.username}</strong>
                    </td>
                    <td>{u.role === "admin" ? "Admin" : "Usuario"}</td>
                    <td>{u.email || "—"}</td>
                    <td>{u.active ? "Activo" : "Inactivo"}</td>
                    <td style={{ display: "flex", gap: 8 }}>
                      <button
                        className="mini-btn"
                        onClick={() => handleResetPassword(u.id)}
                      >
                        Cambiar clave
                      </button>
                      <button
                        className="mini-btn secondary"
                        onClick={() => handleToggleActive(u)}
                      >
                        {u.active ? "Desactivar" : "Activar"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}