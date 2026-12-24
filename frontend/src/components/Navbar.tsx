import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, User, Shield, LogOut } from "lucide-react";
import RaiseLogo from "./RaiseLogo";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "@/i18n";
import { useAuth } from "@/hooks/useAuth";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { t, localePath } = useLanguage();
  const { user, isAdmin, signOut, loading } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { label: t.nav.home, href: localePath("/") },
    { label: t.nav.about, href: localePath("/about") },
    { label: t.nav.experience, href: localePath("/experience") },
    { label: t.nav.program, href: localePath("/program") },
    { label: t.nav.speakers, href: localePath("/speakers") },
    { label: t.nav.tickets, href: localePath("/tickets") },
    { label: t.nav.contact, href: localePath("/contact") },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div className="glass-card border-b border-b-[hsla(0,0%,100%,0.06)]">
        <div className="container mx-auto flex items-center justify-between h-16 px-4 lg:px-8">
          <Link to={localePath("/")} className="flex items-center">
            <RaiseLogo className="h-6 w-auto" light />
          </Link>

          {/* Desktop */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="text-sm font-medium text-offwhite/70 hover:text-offwhite transition-colors duration-300 relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-coral transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <LanguageSwitcher />
            {!loading && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-offwhite/5 transition-colors">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="" />
                      <AvatarFallback className="text-xs bg-coral/20 text-coral">
                        {user.email?.charAt(0)?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <User className="mr-2 h-4 w-4" /> Profile
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem onClick={() => navigate("/admin")}>
                      <Shield className="mr-2 h-4 w-4" /> Admin Dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut}>
                    <LogOut className="mr-2 h-4 w-4" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/auth">
                <Button variant="ghost" className="text-offwhite/70 hover:text-offwhite hover:bg-offwhite/5 text-sm">
                  {t.nav.signIn}
                </Button>
              </Link>
            )}
            <Link to={localePath("/tickets")}>
              <Button variant="coral" size="sm">
                {t.nav.getTickets}
              </Button>
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden text-offwhite/80 hover:text-offwhite p-2"
            aria-label="Toggle menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden glass-card border-b border-b-[hsla(0,0%,100%,0.06)]"
          >
            <div className="container mx-auto px-4 py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setOpen(false)}
                  className="text-offwhite/80 hover:text-coral transition-colors text-lg font-medium py-2"
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex flex-col gap-3 pt-4 border-t border-t-[hsla(0,0%,100%,0.08)]">
                <LanguageSwitcher />
                {!loading && user ? (
                  <>
                    <Link to="/profile" onClick={() => setOpen(false)}>
                      <Button variant="ghost" className="text-offwhite/70 hover:text-offwhite hover:bg-offwhite/5 justify-start w-full">
                        <User className="mr-2 h-4 w-4" /> Profile
                      </Button>
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setOpen(false)}>
                        <Button variant="ghost" className="text-offwhite/70 hover:text-offwhite hover:bg-offwhite/5 justify-start w-full">
                          <Shield className="mr-2 h-4 w-4" /> Admin
                        </Button>
                      </Link>
                    )}
                    <Button variant="ghost" className="text-offwhite/70 hover:text-offwhite hover:bg-offwhite/5 justify-start" onClick={signOut}>
                      <LogOut className="mr-2 h-4 w-4" /> Sign Out
                    </Button>
                  </>
                ) : (
                  <Link to="/auth" onClick={() => setOpen(false)}>
                    <Button variant="ghost" className="text-offwhite/70 hover:text-offwhite hover:bg-offwhite/5 justify-start w-full">
                      {t.nav.signIn}
                    </Button>
                  </Link>
                )}
                <Link to={localePath("/tickets")} onClick={() => setOpen(false)}>
                  <Button variant="coral" className="w-full">
                    {t.nav.getTickets}
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
