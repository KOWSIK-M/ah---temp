import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LeafSprig, PacketLabelHead, SpiceScatter } from '../../components/Apothecary';

const AdminLoginPage = () => {
    const navigate = useNavigate();
    const { login, logout } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await login(email, password);
            
            if (!response) {
                return;
            }

            if (response.user?.role !== 'ADMIN') {
                await logout({ notify: false, redirect: false });
                setError('Access denied. Admin privileges required.');
                return;
            }

            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="grain relative flex min-h-dvh items-center justify-center overflow-hidden bg-brand-moss px-4 py-10">
            <SpiceScatter opacity="opacity-[0.22]" />
            <LeafSprig className="pointer-events-none absolute -bottom-14 -right-8 h-72 w-72 -rotate-[140deg] text-brand-yellow/10" strokeWidth={0.7} />
            <div className="relative w-full max-w-md">
                <div className="letter-paper relative rounded-[1.6rem] px-6 py-8 sm:px-9 sm:py-10">
                    <span className="stamp stamp-terracotta stamp-in absolute -right-2 top-6 bg-[#FDFAF1] sm:right-5">Keeper only</span>
                    <PacketLabelHead />
                    <div className="label-rule mt-4 pt-6 text-center">
                        <p className="eyebrow">The apothecary's ledger</p>
                        <h1 className="mt-2 font-serif text-4xl font-semibold text-brand-moss">Open the ledger</h1>
                        <p className="hand-note mt-2 text-[15px]">Raw herbs, packed by hand since 2003 —<br />the register book is yours, keeper.</p>
                    </div>

                    {error && (
                        <div className="alert-letter mt-6" role="alert">
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                        <div>
                            <label htmlFor="admin-email" className="ledger-label">Email</label>
                            <input
                                id="admin-email"
                                type="email"
                                autoComplete="username"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field"
                                placeholder="admin@anjaneyaherbals.com"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="admin-password" className="ledger-label">Password</label>
                            <input
                                id="admin-password"
                                type="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full text-base">
                            {loading ? 'Opening…' : 'Sign in to the ledger'}
                        </button>
                    </form>
                    <p className="label-caption mt-8 text-center">Vijayawada · Delivered across India</p>
                </div>
            </div>
        </div>
    );
};

export default AdminLoginPage;
