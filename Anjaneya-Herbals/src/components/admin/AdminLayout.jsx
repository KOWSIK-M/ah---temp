import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authApi } from "../../services/api";
import {
  LayoutDashboard, Package, ShoppingCart, Users, LogOut,
  Menu, ChevronDown, ChevronRight,
  PlusCircle, Settings, Tag, X, Store,
} from "lucide-react";
import { LeafSprig } from "../Apothecary";

/* ── inactivity timeout ─────────────────────────────────── */
const INACTIVITY_TIMEOUT = import.meta.env.DEV
  ? 24 * 60 * 60 * 1000
  : 15 * 60 * 1000;

/* ── nav structure (only routes that actually exist) ─────── */
const NAV_ITEMS = [
  {
    id: "dashboard",
    path: "/admin/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    id: "products",
    path: "/admin/products",
    label: "Products",
    icon: Package,
    children: [
      { path: "/admin/products", label: "All Products" },
      { path: "/admin/products/new", label: "Add New Product", icon: PlusCircle },
    ],
  },
  {
    id: "orders",
    path: "/admin/orders",
    label: "Orders",
    icon: ShoppingCart,
  },
  {
    id: "customers",
    path: "/admin/customers",
    label: "Customers",
    icon: Users,
  },
  {
    id: "coupons",
    path: "/admin/coupons",
    label: "Coupons",
    icon: Tag,
  },
];

/* ─────────────────────────────────────────────────────────── */
const AdminLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  /* sidebar visibility */
  const [collapsed, setCollapsed]     = useState(false); // desktop icon-only mode
  const [drawerOpen, setDrawerOpen]   = useState(false); // mobile drawer
  const [isMobile, setIsMobile]       = useState(() => window.innerWidth < 1024);

  /* sub-menu expand state */
  const [expanded, setExpanded] = useState({});

  /* user-menu dropdown */
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  /* inactivity */
  const [lastActivity, setLastActivity] = useState(Date.now());
  const resetActivity = useCallback(() => setLastActivity(Date.now()), []);

  /* ── effects ──────────────────────────────────────────── */

  /* responsive */
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setDrawerOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* close mobile drawer on route change */
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  /* close user-menu on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target))
        setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* inactivity tracking */
  useEffect(() => {
    const events = ["mousedown", "keydown", "scroll", "touchstart"];
    events.forEach(e => window.addEventListener(e, resetActivity));
    return () => events.forEach(e => window.removeEventListener(e, resetActivity));
  }, [resetActivity]);

  useEffect(() => {
    const t = setInterval(() => {
      if (Date.now() - lastActivity > INACTIVITY_TIMEOUT) handleLogout();
    }, 60_000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastActivity]);

  /* auto-expand parent if a child route is active */
  useEffect(() => {
    const updates = {};
    NAV_ITEMS.forEach(item => {
      if (
        item.children &&
        item.children.some(c => location.pathname.startsWith(c.path))
      ) {
        updates[item.id] = true;
      }
    });
    if (Object.keys(updates).length) {
      setExpanded(prev => ({ ...prev, ...updates }));
    }
  }, [location.pathname]);

  /* ── handlers ─────────────────────────────────────────── */
  const handleLogout = async () => {
    try { await authApi.logout(); } catch (_) {}
    navigate("/admin/login");
  };

  const toggleExpanded = (id) =>
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const isActivePath = (path, exact) =>
    exact ? location.pathname === path : location.pathname.startsWith(path);

  /* ── sidebar content (render function, NOT a component) ── */
  /*  Using a render-function avoids the "new component type on
      every render" problem that caused React to unmount/remount
      the sidebar (and break Link clicks) on every state change. */
  const renderSidebarContent = (mobile = false) => {
    const showLabels = mobile || !collapsed;

    return (
      <div className="grain flex flex-col h-full bg-brand-moss text-brand-cream">

        {/* ── Logo ── */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-dashed border-brand-cream/25 shrink-0">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-brand-yellow/60 bg-brand-black/30 text-brand-yellow">
            <LeafSprig className="h-6 w-6" />
          </div>
          {showLabels && (
            <div className="overflow-hidden">
              <p className="font-serif text-lg font-semibold leading-tight truncate">Anjaneya Herbals</p>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-yellow/90 truncate">The apothecary's ledger</p>
              <p className="text-[11px] text-brand-cream/55 truncate">Since 2003 · Vijayawada</p>
            </div>
          )}
        </div>

        {/* ── Navigation ── */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {showLabels && (
            <p className="px-3 mb-2 mt-1 text-[10px] font-extrabold uppercase tracking-[0.24em] text-brand-cream/45">
              Ledger pages
            </p>
          )}

          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active     = isActivePath(item.path, item.exact);
            const hasKids    = !!item.children;
            const kidActive  = hasKids && item.children.some(c => location.pathname.startsWith(c.path));
            const open       = expanded[item.id];

            if (hasKids) {
              return (
                <div key={item.id}>
                  {/* parent toggle button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (!showLabels) setCollapsed(false);
                      toggleExpanded(item.id);
                    }}
                    className={[
                      "w-full flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] font-semibold",
                      "transition-colors group",
                      active || kidActive
                        ? "bg-brand-cream/12 text-brand-cream shadow-[inset_2px_0_0_#C9A227]"
                        : "text-brand-cream/65 hover:bg-brand-cream/8 hover:text-brand-cream",
                    ].join(" ")}
                  >
                    <Icon
                      size={18}
                      className={[
                        "shrink-0",
                        active || kidActive ? "text-brand-yellow" : "group-hover:text-brand-yellow",
                      ].join(" ")}
                    />
                    {showLabels && (
                      <>
                        <span className="flex-1 text-left truncate">{item.label}</span>
                        <ChevronDown
                          size={14}
                          className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                        />
                      </>
                    )}
                  </button>

                  {/* children */}
                  {open && showLabels && (
                    <div className="mt-0.5 ml-3 pl-6 border-l border-dashed border-brand-cream/25 space-y-0.5 pb-1">
                      {item.children.map(child => (
                        <Link
                          key={child.path}
                          to={child.path}
                          className={[
                            "flex min-h-11 items-center gap-2 px-3 py-2 rounded-xl text-[15px] transition-colors",
                            location.pathname === child.path
                              ? "bg-brand-yellow/15 text-brand-yellow font-bold"
                              : "text-brand-cream/65 hover:text-brand-cream hover:bg-brand-cream/8",
                          ].join(" ")}
                        >
                          {child.icon && <child.icon size={14} className="shrink-0" />}
                          <span className="truncate">{child.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            /* leaf item */
            return (
              <Link
                key={item.id}
                to={item.path}
                title={!showLabels ? item.label : undefined}
                className={[
                  "flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-xl text-[15px] font-semibold",
                  "transition-colors group",
                  active
                    ? "bg-brand-cream text-brand-moss shadow-[0_12px_26px_-14px_rgb(0_0_0/0.6)]"
                    : "text-brand-cream/65 hover:bg-brand-cream/8 hover:text-brand-cream",
                ].join(" ")}
              >
                <Icon
                  size={18}
                  className={`shrink-0 ${active ? "text-brand-terracotta" : "group-hover:text-brand-yellow"}`}
                />
                {showLabels && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* ── Footer ── */}
        <div className="shrink-0 border-t border-dashed border-brand-cream/25 p-3">
          {showLabels && (
            <div className="flex items-center gap-3 px-2 py-2 mb-2">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-brand-yellow/60 bg-brand-black/30 font-serif text-base font-semibold text-brand-yellow">
                A
              </div>
              <div className="overflow-hidden flex-1">
                <p className="font-serif text-base font-semibold truncate">The Keeper</p>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-brand-yellow rounded-full" />
                  <span className="text-xs text-brand-cream/55">Ledger open</span>
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            title={!showLabels ? "Logout" : undefined}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold text-brand-cream/65 transition-colors hover:bg-brand-terracotta/20 hover:text-brand-cream group"
          >
            <LogOut size={18} className="shrink-0 group-hover:text-brand-yellow" />
            {showLabels && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  /* ── current page label for breadcrumb ────────────────── */
  const currentPageLabel = NAV_ITEMS.find(n =>
    n.exact
      ? location.pathname === n.path
      : location.pathname.startsWith(n.path)
  )?.label ?? "Dashboard";

  /* ── sidebar widths ───────────────────────────────────── */
  const sidebarWidth = collapsed ? "w-[72px]" : "w-64";

  /* ──────────────────────────────────────────────────────── */
  return (
    <div className="flex h-dvh bg-brand-cream overflow-hidden">

      {/* ─── Desktop sidebar (always in flow) ─────────────── */}
      <aside
        className={[
          "hidden lg:flex flex-col shrink-0 overflow-hidden",
          "transition-all duration-300 ease-in-out",
          sidebarWidth,
        ].join(" ")}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* ─── Mobile: overlay ──────────────────────────────── */}
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-brand-black/55 backdrop-blur-[2px] z-40 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* ─── Mobile: drawer ───────────────────────────────── */}
      <aside
        className={[
          "fixed left-0 top-0 h-full w-72 z-50 lg:hidden",
          "transition-transform duration-300 ease-in-out",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        {/* close button inside drawer */}
        <div className="absolute top-4 right-4 z-10">
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="grid h-11 w-11 place-items-center rounded-full bg-brand-cream/10 text-brand-cream transition-colors hover:bg-brand-terracotta" aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>
        {renderSidebarContent(true)}
      </aside>

      {/* ─── Main area ────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top header */}
        <header className="z-30 flex h-16 shrink-0 items-center gap-2 border-b-2 border-brand-earth/40 bg-brand-cream/95 px-3 backdrop-blur-md sm:px-4">

          {/* Burger button */}
          <button
            type="button"
            onClick={() => isMobile ? setDrawerOpen(d => !d) : setCollapsed(c => !c)}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-brand-sage/40 bg-white/70 text-brand-moss transition-colors hover:bg-brand-moss hover:text-brand-cream"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>

          {/* Breadcrumb */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 text-[15px] text-brand-earth/65">
            <Link
              to="/admin/dashboard"
              className="shrink-0 font-serif font-semibold text-brand-moss transition-colors hover:text-brand-terracotta"
            >
              Admin
            </Link>
            <ChevronRight size={14} className="shrink-0 text-brand-sage" />
            <span className="truncate font-serif text-lg font-semibold text-brand-moss">
              {currentPageLabel}
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1 shrink-0">
            {/* View storefront */}
            <Link to="/" className="hidden min-h-11 items-center gap-2 rounded-full border border-brand-sage/40 bg-white/70 px-4 text-sm font-bold text-brand-moss transition-colors hover:bg-brand-moss hover:text-brand-cream sm:inline-flex">
              <Store size={16} /> View shop
            </Link>

            {/* User menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(o => !o)}
                className="flex min-h-11 items-center gap-2 rounded-full px-2 py-1 transition-colors hover:bg-brand-sand" aria-label="Account menu" aria-expanded={userMenuOpen}
              >
                <div className="grid h-10 w-10 place-items-center rounded-full bg-brand-moss font-serif text-base font-semibold text-brand-yellow">
                  A
                </div>
                <ChevronDown
                  size={14}
                  className={`text-brand-earth/65 transition-transform hidden sm:block ${userMenuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {userMenuOpen && (
                <div className="ledger-card absolute right-0 z-50 mt-2 w-60 overflow-hidden py-1.5">
                  <div className="px-4 py-3 border-b border-brand-sage/30">
                    <p className="font-serif text-base font-semibold text-brand-moss">The Keeper</p>
                    <p className="label-caption mt-0.5">Anjaneya Herbals · Since 2003</p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => { navigate("/admin/settings"); setUserMenuOpen(false); }}
                      className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] font-semibold text-brand-earth transition-colors hover:bg-brand-sand/70"
                    >
                      <Settings size={15} />
                      Settings
                    </button>
                  </div>
                  <div className="border-t border-brand-sage/30 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] font-semibold text-red-800 transition-colors hover:bg-red-50"
                    >
                      <LogOut size={15} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="grain flex-1 overflow-y-auto px-4 pb-28 pt-5 lg:p-7 lg:pb-10">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>

        {/* Mobile bottom tab bar — the ledger, thumb-first */}
        <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-brand-earth/40 bg-brand-moss/97 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
          <div className="grid grid-cols-5">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const active = isActivePath(item.path, item.exact) ||
                (item.children && item.children.some(c => location.pathname.startsWith(c.path)));
              return (
                <Link key={item.id} to={item.path} aria-current={active ? "page" : undefined}
                  className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-bold transition-colors ${active ? "bg-brand-cream/12 text-brand-yellow shadow-[inset_0_2px_0_#C9A227]" : "text-brand-cream/65"}`}>
                  <Icon size={21} />
                  <span className="leading-none">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default AdminLayout;
