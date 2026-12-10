import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AdminLogin from "./AdminLogin";
import Dashboard from "./Dashboard";
import ProposalEditor from "./ProposalEditor";
import { isAuthed, logout } from "./storage";

export default function AdminRoutes() {
  const [authed, setAuthed] = useState(isAuthed);

  useEffect(() => {
    document.title = "Admin | Xtoic Studio";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />;

  return (
    <Routes>
      <Route
        path="/admin"
        element={
          <Dashboard
            onLogout={() => {
              logout();
              setAuthed(false);
            }}
          />
        }
      />
      <Route path="/admin/proposal/:id" element={<ProposalEditor />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
