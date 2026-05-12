export default function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background/95 backdrop-blur-sm mt-auto relative z-20">
      <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground text-center md:text-left max-w-2xl leading-relaxed">
          <strong className="text-foreground font-semibold mr-1">Aviso legal:</strong>
          Esta herramienta es orientativa y no sustituye una evaluación profesional.
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-foreground/30 font-medium">
            © {new Date().getFullYear()} Digital Vision
          </span>
        </div>
      </div>
    </footer>
  );
}
