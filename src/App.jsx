import { Navigate, Route, Routes } from "react-router-dom";
import { StoreProvider } from "./context/StoreContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Plants from "./pages/Plants";
import Care from "./pages/Care";
import Account from "./pages/Account";

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="plants" element={<Plants />} />
          <Route path="care" element={<Care />} />
          <Route path="account" element={<Account />} />
          {/* Old static-site URLs keep working */}
          <Route path="index.html" element={<Navigate to="/" replace />} />
          <Route path="about.html" element={<Navigate to="/about" replace />} />
          <Route path="plants.html" element={<Navigate to="/plants" replace />} />
          <Route path="care.html" element={<Navigate to="/care" replace />} />
          <Route path="account.html" element={<Navigate to="/account" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </StoreProvider>
  );
}
