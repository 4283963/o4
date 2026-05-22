import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "@/pages/Login";
import TransferList from "@/pages/TransferList";
import TransferDetail from "@/pages/TransferDetail";
import TransferCreate from "@/pages/TransferCreate";
import ImagePreview from "@/pages/ImagePreview";
import { useAuthStore } from "@/store/useAuthStore";

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore();
  const storedToken = localStorage.getItem('token');
  const isAuthenticated = token || storedToken;
  
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/transfers"
          element={
            <PrivateRoute>
              <TransferList />
            </PrivateRoute>
          }
        />
        <Route
          path="/transfers/create"
          element={
            <PrivateRoute>
              <TransferCreate />
            </PrivateRoute>
          }
        />
        <Route
          path="/transfers/:id"
          element={
            <PrivateRoute>
              <TransferDetail />
            </PrivateRoute>
          }
        />
        <Route
          path="/preview/:url"
          element={
            <PrivateRoute>
              <ImagePreview />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/transfers" replace />} />
      </Routes>
    </Router>
  );
}
