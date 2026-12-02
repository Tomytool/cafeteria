import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { MenuSection } from "./components/MenuSection";
import { RoastingSection } from "./components/RoastingSection";
import { Footer } from "./components/Footer";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Barra de navegación */}
      <Navbar />

      {/* Contenido principal */}
      <main className="flex-1">
        {/* Sección Hero */}
        <Hero />

        {/* Catálogo de menú con filtros */}
        <MenuSection />

        {/* Tueste, métodos y filosofía */}
        <RoastingSection />
      </main>

      {/* Pie de página */}
      <Footer />
    </div>
  );
}
