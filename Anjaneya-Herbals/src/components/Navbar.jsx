import React, { useState, useEffect } from 'react';
import { Search, ShoppingBag, Menu, X, User, Leaf, ChevronDown, LogOut } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { LeafMark, LeafSprig } from './Apothecary';

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isShopOpen, setIsShopOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { cartCount } = useCart();
    const { user, logout, isAuthenticated } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const reduceMotion = useReducedMotion();

    useEffect(() => { setIsMenuOpen(false); setIsShopOpen(false); setIsProfileOpen(false); }, [location.pathname]);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const menuItems = [
        { label: 'HOME', href: '/' },
        {
            label: 'SHOP',
            href: '/products',
            dropdown: [
                { label: 'Health & Wellness', href: '/category/health-wellness' },
                { label: 'Hair Care', href: '/category/hair-care' },
                { label: 'Face Care', href: '/category/face-care' },
                { label: 'Body Care', href: '/category/body-care' },
                { label: 'Spices', href: '/category/spices' },
                { label: 'Dry Fruits', href: '/category/dry-fruits' },
                { label: 'All Products', href: '/products' }
            ]
        },
        { label: 'HEALTH', href: '/category/health-wellness' },
        { label: 'HAIR CARE', href: '/category/hair-care' },
        { label: 'ABOUT', href: '/about' },
        { label: 'CONTACT', href: '/contact' },
    ];

    const handleLogout = () => {
        logout();
        setIsProfileOpen(false);
    };

    const handleProductClick = (e, href) => {
        if (href.includes('#')) {
            // Handle hash navigation
            const [path, hash] = href.split('#');
            if (location.pathname === path && hash) {
                // If we're already on the same page, scroll to section
                e.preventDefault();
                const element = document.getElementById(hash);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                }
            }
        }
    };

    return (
        <nav className={`fixed top-0 w-full z-50 border-b transition-all duration-300 ${scrolled ? 'bg-brand-cream/95 backdrop-blur-xl border-brand-yellow/40 shadow-[0_16px_40px_-24px_rgba(23,56,43,0.45)] py-1.5' : 'bg-brand-cream/85 backdrop-blur-md border-brand-sage/20 py-2 sm:py-2.5'}`}>
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link
                        to="/"
                        className="flex items-center space-x-3 group cursor-pointer"
                        onClick={() => setIsMenuOpen(false)}
                    >
                        <motion.div
                            initial={{ x: -50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            className="flex items-center space-x-3"
                        >
                            <div className="relative flex-shrink-0">
                                <div className="flex h-10 w-14 items-center justify-center sm:h-12 sm:w-16">
                                    <img
                                        src="/logo-transparent.png"
                                        alt="Anjaneya Herbals Logo"
                                        className="h-full w-full object-contain drop-shadow-sm"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://via.placeholder.com/48x48/5C7A59/FFFFFF?text=AH";
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col min-w-0">
                                <h1 className="text-base sm:text-xl font-serif font-semibold text-brand-moss group-hover:text-brand-terracotta transition-colors whitespace-nowrap">
                                    Anjaneya Herbals
                                </h1>
                                <span className="hidden min-[380px]:block text-[9px] sm:text-xs text-brand-terracotta font-bold tracking-[0.22em] uppercase whitespace-nowrap">
                                    Ayurvedic Apothecary
                                </span>
                            </div>
                        </motion.div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center space-x-1">
                        {menuItems.map((item) => (
                            <div key={item.label} className="relative group" onMouseEnter={() => item.dropdown && setIsShopOpen(true)}
                                onMouseLeave={() => item.dropdown && setIsShopOpen(false)}>
                                <Link
                                    to={item.href}
                                    onClick={(e) => handleProductClick(e, item.href)}
                                    className="px-3.5 py-2.5 text-[13px] font-extrabold tracking-[0.14em] text-brand-moss hover:text-brand-terracotta transition-colors flex items-center"
                                >
                                    {item.label}
                                    {item.dropdown && (
                                        <ChevronDown size={16} className={`ml-1 transition-transform duration-300 ${isShopOpen ? 'rotate-180' : ''}`} />
                                    )}
                                </Link>

                                {item.dropdown && (
                                    <AnimatePresence>
                                        {isShopOpen && (
                                            <motion.div
                                                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                                                transition={{ duration: reduceMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                                                className="absolute left-0 top-full w-72 origin-top-left pt-2"
                                            >
                                                <div className="overflow-hidden rounded-2xl border border-brand-sage/30 bg-brand-cream/95 shadow-[0_28px_50px_-24px_rgb(23_56_43/0.55)] backdrop-blur-xl">
                                                    <div className="flex items-center justify-between px-4 pb-2 pt-3.5">
                                                        <span className="label-caption text-[11px]">Six shelves</span>
                                                        <LeafSprig className="h-5 w-5 text-brand-sage" />
                                                    </div>
                                                    <div className="mx-4 border-t border-dashed border-brand-sage/50" aria-hidden="true" />
                                                    <div className="p-2">
                                                        {item.dropdown.map((subItem) => {
                                                            const isActive = location.pathname === subItem.href;
                                                            const isAll = subItem.href === '/products';
                                                            return (
                                                                <Link
                                                                    key={subItem.label}
                                                                    to={subItem.href}
                                                                    aria-current={isActive ? 'page' : undefined}
                                                                    className={`group/item flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] transition-all duration-200 motion-safe:hover:translate-x-0.5 ${isAll ? 'mt-1 border-t border-dashed border-brand-sage/40 pt-3 font-serif text-base' : ''} ${isActive
                                                                        ? 'bg-brand-moss font-bold text-brand-cream shadow-[0_12px_24px_-14px_rgb(23_56_43/0.7)]'
                                                                        : 'font-semibold text-brand-moss hover:bg-brand-sand hover:text-brand-terracotta'}`}
                                                                    onClick={() => setIsShopOpen(false)}
                                                                >
                                                                    <LeafMark className={`h-3.5 w-3.5 shrink-0 transition-colors ${isActive ? 'text-brand-cream' : 'text-brand-sage group-hover/item:text-brand-terracotta'}`} />
                                                                    {subItem.label}
                                                                </Link>
                                                            );
                                                        })}
                                                    </div>
                                                    <div className="border-t border-dashed border-brand-sage/50 bg-brand-sand/60 px-4 py-2.5">
                                                        <p className="hand-note flex items-start gap-2 text-sm leading-snug">
                                                            <LeafMark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-terracotta" />
                                                            <span>Since 2003 · Raw herbs from our factory, delivered across India</span>
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                )}

                                <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-brand-terracotta to-brand-sage transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
                            </div>
                        ))}
                    </div>

                    {/* Action Icons */}
                    <div className="flex items-center space-x-1 sm:space-x-2">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            className="hidden sm:grid h-11 w-11 place-items-center rounded-full hover:bg-brand-sand transition-colors" aria-label="Search products"
                            onClick={() => {
                                // Implement search functionality
                                navigate('/products');
                            }}
                        >
                            <Search size={20} className="text-brand-earth" />
                        </motion.button>

                        {/* User Authentication */}
                        <div className="relative hidden sm:block">
                            {isAuthenticated ? (
                                <div className="relative group">
                                    <button
                                        className="grid h-11 w-11 place-items-center rounded-full hover:bg-brand-sand transition-colors" aria-label="Your account" aria-haspopup="menu"
                                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                                    >
                                        <User size={20} className="text-brand-earth" />
                                    </button>

                                    <AnimatePresence>
                                        {isProfileOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 10 }}
                                                className="absolute right-0 top-full mt-2 w-48 glass-effect rounded-xl shadow-2xl border border-white/20 overflow-hidden"
                                                onMouseLeave={() => setIsProfileOpen(false)}
                                            >
                                                <div className="p-2">
                                                    <div className="px-4 py-3 border-b border-white/10">
                                                        <p className="font-medium text-brand-earth">Hi, {user?.name?.split(' ')[0] || 'User'}</p>
                                                        <p className="text-xs text-brand-sage">{user?.email}</p>
                                                    </div>
                                                    <Link
                                                        to="/profile"
                                                        className="block px-4 py-3 hover:bg-brand-sand transition-colors"
                                                        onClick={() => setIsProfileOpen(false)}
                                                    >
                                                        My Profile
                                                    </Link>
                                                    <Link
                                                        to="/orders"
                                                        className="block px-4 py-3 hover:bg-brand-sand transition-colors"
                                                        onClick={() => setIsProfileOpen(false)}
                                                    >
                                                        My Orders
                                                    </Link>
                                                    <Link
                                                        to="/wishlist"
                                                        className="block px-4 py-3 hover:bg-brand-sand transition-colors"
                                                        onClick={() => setIsProfileOpen(false)}
                                                    >
                                                        Wishlist
                                                    </Link>
                                                    <button
                                                        onClick={handleLogout}
                                                        className="w-full text-left px-4 py-3 hover:bg-brand-sand transition-colors text-red-600 flex items-center"
                                                    >
                                                        <LogOut size={16} className="mr-2" />
                                                        Logout
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <Link
                                    to="/login"
                                    className="grid h-11 w-11 place-items-center rounded-full hover:bg-brand-sand transition-colors text-brand-earth" aria-label="Sign in"
                                >
                                    <User size={20} />
                                </Link>
                            )}
                        </div>

                        {/* Cart */}
                        <Link to="/cart" className="relative" aria-label={cartCount > 0 ? `Cart, ${cartCount} items` : 'Cart'}>
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                className="grid h-11 w-11 place-items-center rounded-full hover:bg-brand-sand transition-colors"
                            >
                                <ShoppingBag size={20} className="text-brand-earth" />
                            </motion.button>
                            {cartCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="absolute -top-0.5 -right-0.5 bg-brand-terracotta text-white text-[11px] font-extrabold min-w-5 h-5 px-1 rounded-full flex items-center justify-center ring-2 ring-brand-cream"
                                >
                                    {cartCount > 99 ? '99+' : cartCount}
                                </motion.span>
                            )}
                        </Link>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="lg:hidden grid h-11 w-11 place-items-center rounded-full hover:bg-brand-sand transition-colors" aria-label={isMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={isMenuOpen}
                        >
                            {isMenuOpen ? (
                                <X size={24} className="text-brand-earth" />
                            ) : (
                                <Menu size={24} className="text-brand-earth" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -20 }}
                        transition={{ duration: reduceMotion ? 0.01 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="lg:hidden absolute left-0 right-0 top-full h-[calc(100dvh-68px)] bg-brand-cream z-40 shadow-[0_30px_50px_-30px_rgba(23,56,43,0.5)]"
                    >
                        <div className="h-full overflow-y-auto">
                            {/* User Info in Mobile Menu */}
                            <div className="p-4 border-b border-brand-sage/25 bg-brand-sand/60">
                                {isAuthenticated ? (
                                    <div>
                                        <p className="font-bold text-brand-earth">Welcome, {user?.name}</p>
                                        <p className="text-sm text-brand-sage">{user?.email}</p>
                                    </div>
                                ) : (
                                    <div className="flex space-x-3">
                                        <Link
                                            to="/login"
                                            className="flex-1 inline-flex min-h-11 items-center justify-center border border-brand-moss text-brand-moss font-bold rounded-full hover:bg-brand-moss hover:text-brand-cream transition-colors"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            to="/register"
                                            className="flex-1 inline-flex min-h-11 items-center justify-center bg-brand-moss text-brand-cream font-bold rounded-full hover:bg-brand-terracotta transition-colors"
                                            onClick={() => setIsMenuOpen(false)}
                                        >
                                            Register
                                        </Link>
                                    </div>
                                )}
                            </div>

                            {/* Mobile Menu Items */}
                            <div className="p-4 space-y-2">
                                {menuItems.map((item) => (
                                    <div key={item.label}>
                                        <Link
                                            to={item.href}
                                            onClick={() => {
                                                setIsMenuOpen(false);
                                                handleProductClick({ preventDefault: () => { } }, item.href);
                                            }}
                                            className="block py-3 px-4 rounded-2xl font-serif text-2xl font-semibold text-brand-moss hover:bg-brand-sand hover:text-brand-terracotta transition-colors"
                                        >
                                            {item.label}
                                        </Link>

                                        {/* Mobile Dropdown */}
                                        {item.dropdown && (
                                            <div className="ml-4 mt-1 border-l-2 border-dashed border-brand-sage/40 pl-3">
                                                <p className="label-caption flex items-center gap-1.5 px-3 pb-1 pt-2 text-[11px]">
                                                    <LeafSprig className="h-4 w-4 text-brand-sage" /> Six shelves
                                                </p>
                                                <div className="space-y-1">
                                                    {item.dropdown.map((subItem) => {
                                                        const isActive = location.pathname === subItem.href;
                                                        const isAll = subItem.href === '/products';
                                                        return (
                                                            <Link
                                                                key={subItem.label}
                                                                to={subItem.href}
                                                                onClick={() => setIsMenuOpen(false)}
                                                                aria-current={isActive ? 'page' : undefined}
                                                                className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] transition-all duration-200 active:scale-[0.99] ${isAll ? 'mt-1 border-t border-dashed border-brand-sage/40 pt-3 font-serif text-base' : ''} ${isActive
                                                                    ? 'bg-brand-moss font-bold text-brand-cream'
                                                                    : 'font-semibold text-brand-earth/80 hover:bg-brand-sand hover:text-brand-terracotta'}`}
                                                            >
                                                                <LeafMark className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-brand-cream' : 'text-brand-sage'}`} />
                                                                {subItem.label}
                                                            </Link>
                                                        );
                                                    })}
                                                </div>
                                                <p className="hand-note px-3 pb-2 pt-2.5 text-[15px] leading-snug">
                                                    Since 2003 · Raw herbs from our factory, delivered across India.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Authenticated User Links in Mobile */}
                                {isAuthenticated && (
                                    <>
                                        <div className="border-t border-brand-sand my-4 pt-4">
                                            <Link
                                                to="/profile"
                                                onClick={() => setIsMenuOpen(false)}
                                                className="block py-3 px-4 rounded-xl text-brand-black hover:bg-brand-sand hover:text-brand-terracotta transition-colors font-medium"
                                            >
                                                My Profile
                                            </Link>
                                            <Link
                                                to="/orders"
                                                onClick={() => setIsMenuOpen(false)}
                                                className="block py-3 px-4 rounded-xl text-brand-black hover:bg-brand-sand hover:text-brand-terracotta transition-colors font-medium"
                                            >
                                                My Orders
                                            </Link>
                                            <Link
                                                to="/wishlist"
                                                onClick={() => setIsMenuOpen(false)}
                                                className="block py-3 px-4 rounded-xl text-brand-black hover:bg-brand-sand hover:text-brand-terracotta transition-colors font-medium"
                                            >
                                                Wishlist
                                            </Link>
                                            <button
                                                onClick={() => {
                                                    handleLogout();
                                                    setIsMenuOpen(false);
                                                }}
                                                className="w-full text-left py-3 px-4 rounded-xl text-red-600 hover:bg-red-50 transition-colors font-medium"
                                            >
                                                Logout
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Mobile Cart Button */}
                            <div className="p-4 border-t">
                                <Link
                                    to="/cart"
                                    className="flex min-h-12 items-center justify-between py-3 px-5 rounded-full bg-brand-moss text-brand-cream hover:bg-brand-terracotta transition-colors"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    <span className="font-medium">View Cart</span>
                                    <div className="flex items-center">
                                        <ShoppingBag size={20} className="mr-2" />
                                        {cartCount > 0 && (
                                            <span className="bg-brand-terracotta text-white text-xs font-bold px-2.5 py-1 rounded-full">
                                                {cartCount} items
                                            </span>
                                        )}
                                    </div>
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
