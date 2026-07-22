import "./globals.css";

export const metadata = {
  title: "UTMACH Quest | Simulador de Ingreso",
  description: "Simulador de práctica para el examen de ingreso a la Universidad Técnica de Machala (UTMACH). Herramienta de entrenamiento, no oficial.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="min-h-screen">
        <div className="max-w-5xl mx-auto px-4 py-6">{children}</div>
      </body>
    </html>
  );
}
