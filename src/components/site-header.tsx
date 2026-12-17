import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";

export function SiteHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <img src="/logo.png" alt="TRUSTGRID.AI" className="h-9 w-auto max-h-10 object-contain" />
          <span className="label-mono hidden text-foreground sm:inline">Hackathon Platform</span>
        </Link>
        
        <nav className="flex items-center gap-3 sm:gap-6 text-xs">
          <Link to="/" className="label-mono hover:text-foreground hidden md:inline">
            Home
          </Link>
          <Link to="/hackathons" className="label-mono hover:text-foreground">
            Hackathons
          </Link>

          {user ? (
            user.role === "admin" ? (
              <>
                <Link
                  to="/admin"
                  className="label-mono rounded-sm border border-primary/50 bg-primary/20 px-3 py-1.5 font-bold text-primary hover:bg-primary/30"
                >
                  Admin Portal ⚙️
                </Link>

                <button
                  onClick={handleLogout}
                  className="label-mono rounded-sm border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-destructive hover:bg-destructive/20 font-bold"
                >
                  Logout (Admin)
                </button>
              </>
            ) : (
              <>
                <Link to="/dashboard" className="label-mono hover:text-foreground">
                  Dashboard
                </Link>
                <Link to="/profile" className="label-mono hover:text-foreground hidden lg:inline">
                  My Profile
                </Link>
                <Link to="/team" className="label-mono hover:text-foreground hidden lg:inline">
                  My Team
                </Link>
                <Link
                  to="/submit"
                  className="label-mono rounded-sm border border-primary/50 bg-primary/10 px-3 py-1.5 text-primary hover:bg-primary/20 font-semibold"
                >
                  Submit Project
                </Link>

                <button
                  onClick={handleLogout}
                  className="label-mono rounded-sm border border-border px-2.5 py-1.5 hover:bg-secondary"
                >
                  Logout
                </button>
              </>
            )
          ) : (
            <>
              <Link to="/register" className="label-mono hover:text-foreground">
                Register
              </Link>
              <Link
                to="/login"
                className="label-mono rounded-sm border border-primary/50 bg-primary/10 px-3.5 py-1.5 text-primary hover:bg-primary/20 font-semibold"
              >
                Login
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="TRUSTGRID.AI" className="h-6 w-auto object-contain" />
          <span className="label-mono">© 2026 TRUSTGRID.AI — Public Safety Initiative</span>
        </div>
        <span className="label-mono">Decision support only · Privacy-first by design</span>
      </div>
    </footer>
  );
}
