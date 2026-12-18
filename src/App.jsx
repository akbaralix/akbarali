import { useEffect } from "react";
import Lenis from "lenis";
import AppRoutes from "./routes";
import Navbar from "./pages/navbar/navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import GlobalPlayer from "./components/GlobalPlayer";
import VisitorTracker from "./components/VisitorTracker";
import "./App.css";

function App() {
  useEffect(() => {
    // Harakatni kamaytirishni so'ragan foydalanuvchilar uchun smooth-scroll o'chiriladi
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ autoRaf: true });
    window.__lenis = lenis;

    return () => {
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return (
    <div className="app-shell">
      <VisitorTracker />
      <ScrollToTop />
      <Navbar />
      <main className="App">
        <AppRoutes />
      </main>
      <Footer />
      <GlobalPlayer />
    </div>
  );
}

export default App;
