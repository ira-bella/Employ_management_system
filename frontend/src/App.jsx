import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import ProtectedRoutes from "./components/ProtectedRoutes.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Department from "./pages/Department.jsx";
import Report from "./pages/Report.jsx";
import Employees from "./pages/Employees.jsx";
import Salary from "./pages/Salary.jsx";

import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoutes.jsx";

// Layout wrapper (important)
function AppLayout() {
  const location = useLocation();

  // hide navbar on these pages
  const hideNavbar =
    location.pathname === "/login" ||
    location.pathname === "/register";

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={<ProtectedRoutes><Dashboard /></ProtectedRoutes>} />
        <Route path="/department" element={<ProtectedRoutes><Department /></ProtectedRoutes>} />
        <Route path="/employees" element={<ProtectedRoutes><Employees /> </ProtectedRoutes>} />
        <Route path="/salaries" element={<ProtectedRoutes><Salary /> </ProtectedRoutes>} />
        <Route path="/Report" element={<ProtectedRoutes><Report /> </ProtectedRoutes>} />
      </Routes>
    </>
  );
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;