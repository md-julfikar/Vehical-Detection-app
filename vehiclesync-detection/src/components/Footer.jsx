function Footer() {
  return (
    <footer className="py-5 text-center bg-[var(--card-bg)]/50 border-t border-[var(--text-muted)]/10 w-full mt-auto shrink-0">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row justify-between items-center max-w-4xl mx-auto">
          <p className="text-sm text-[var(--text-muted)] mb-2 sm:mb-0">© 2025 VehicleSync Detection. All rights reserved.</p>
          <div className="flex justify-center gap-6 text-sm text-[var(--text-muted)]">
            <a href="#" className="hover:text-[var(--primary)] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[var(--primary)] transition-colors">Terms</a>
            <a href="#" className="hover:text-[var(--primary)] transition-colors">Contact</a>
            <a href="#" className="hover:text-[var(--primary)] transition-colors">About</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;