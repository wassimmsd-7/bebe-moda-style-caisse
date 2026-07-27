import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { RouteProtegee } from "./components/RouteProtegee";
import { Header } from "./components/Header";
import { Login } from "./pages/Login";
import { Pos } from "./pages/Pos";
import { Historique } from "./pages/Historique";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/connexion" element={<Login />} />
          <Route
            path="/"
            element={
              <RouteProtegee>
                <>
                  <Header />
                  <Pos />
                </>
              </RouteProtegee>
            }
          />
          <Route
            path="/historique"
            element={
              <RouteProtegee>
                <>
                  <Header />
                  <Historique />
                </>
              </RouteProtegee>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
