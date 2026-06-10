export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gold/20 bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <p className="font-display text-lg">
          Club Biliard <span className="text-gold">Royal</span>
        </p>
        <div className="flex gap-6 text-sm text-muted">
          <a href="#" className="hover:text-gold transition-colors">
            Facebook
          </a>
          <a href="#" className="hover:text-gold transition-colors">
            Instagram
          </a>
          <a href="#" className="hover:text-gold transition-colors">
            TikTok
          </a>
        </div>
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} Club Biliard Royal
        </p>
      </div>
    </footer>
  );
}
