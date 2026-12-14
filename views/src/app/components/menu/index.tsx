'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { api } from '@/api/api';
import { toast } from 'react-toastify';
import { usePermissions } from '@/hooks/usePermissions';
import { FaUsersCog, FaCalendarAlt, FaPills, FaUserCircle, FaSignOutAlt, FaHandHoldingHeart, FaChartLine } from 'react-icons/fa';
import styles from './styles.module.css';

interface User {
    id: number;
    username: string;
    email: string;
    role: string;
}

export default function Menu() {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);
    const { hasPermission, hasAnyPermission, isAdmin } = usePermissions();

    useEffect(() => {
        setMounted(true);
        loadUser();
    }, [pathname]);

    const loadUser = async () => {
        try {

            const response = await api.get('/detail', {});

            setUser(response.data);
        } catch (error: any) {
            console.error('Erro ao carregar usuário:', error);
            if (error.response?.status === 401) {
                await fetch('/api/auth/session', { method: 'DELETE', credentials: 'include' });
                router.push('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await fetch('/api/auth/session', { method: 'DELETE', credentials: 'include' });
        toast.success('Logout realizado com sucesso!');
        router.push('/login');
    };

    if (!mounted || loading) {
        return null;
    }

    const isActive = (path: string) => {
        if (path === '/dashboard') {
            return pathname === '/dashboard';
        }
        if (path === '/agendamentos') {
            return pathname === '/agendamentos' || pathname.startsWith('/agendamentos/');
        }
        if (path === '/medicamentos') {
            return pathname === '/medicamentos' || pathname.startsWith('/tipos-medicamentos') || pathname.startsWith('/formas-farmaceuticas') || pathname.startsWith('/lotes') || pathname.startsWith('/medicamentos/');
        }
        if (path === '/pacientes-doacoes') {
            return pathname === '/pacientes-doacoes' || pathname.startsWith('/pacientes') || pathname.startsWith('/retiradas');
        }
        if (path === '/permissoes') {
            return pathname === '/permissoes' || pathname.startsWith('/permissoes/') || pathname.startsWith('/users');
        }
        return pathname === path;
    };


    return (
        <nav className={styles.menu}>
            <div className={styles.menuContent}>
                <div className={styles.menuWrapper}>
                    <div className={styles.menuItems}>
                        {(isAdmin || hasAnyPermission(['agendamentos.ver', 'lotes.ver'])) && (
                            <Link 
                                href="/dashboard" 
                                className={`${styles.menuItem} ${isActive('/dashboard') ? styles.active : ''}`}
                            >
                                <FaChartLine size={20} />
                                <span>Dashboard</span>
                            </Link>
                        )}

                        <span className={styles.menuDivider} aria-hidden />

                        {(isAdmin || hasPermission('agendamentos.ver')) && (
                            <Link 
                                href="/agendamentos" 
                                className={`${styles.menuItem} ${isActive('/agendamentos') ? styles.active : ''}`}
                            >
                                <FaCalendarAlt size={20} />
                                <span>Agendamentos</span>
                            </Link>
                        )}

                        {(isAdmin || hasAnyPermission(['medicamentos.ver', 'lotes.ver', 'tipos_medicamentos.ver', 'formas_farmaceuticas.ver'])) && (
                            <Link 
                                href="/medicamentos" 
                                className={`${styles.menuItem} ${isActive('/medicamentos') ? styles.active : ''}`}
                            >
                                <FaPills size={20} />
                                <span>Medicamentos</span>
                            </Link>
                        )}

                        {(isAdmin || hasAnyPermission(['pacientes.ver', 'retiradas.ver'])) && (
                            <Link 
                                href="/pacientes-doacoes" 
                                className={`${styles.menuItem} ${isActive('/pacientes-doacoes') ? styles.active : ''}`}
                            >
                                <FaHandHoldingHeart size={20} />
                                <span>Pacientes e Doações</span>
                            </Link>
                        )}

                        {isAdmin && (
                            <>
                                <span className={styles.menuDivider} aria-hidden />
                                <Link 
                                    href="/permissoes" 
                                    className={`${styles.menuItem} ${isActive('/permissoes') || isActive('/users') ? styles.active : ''}`}
                                >
                                    <FaUsersCog size={20} />
                                    <span>Grupos e Usuários</span>
                                </Link>
                            </>
                        )}
                    </div>

                    {user && (
                        <div className={styles.userSection}>
                            <div className={styles.userInfo}>
                                <div className={styles.userAvatar}>
                                    <FaUserCircle size={20} />
                                </div>
                                <div className={styles.userDetails}>
                                    <span className={styles.userName}>{user.username}</span>
                                    <span className={styles.userEmail}>{user.email}</span>
                                </div>
                            </div>
                            <button 
                                onClick={handleLogout}
                                className={styles.logoutButton}
                                title="Sair"
                            >
                                <FaSignOutAlt size={18} />
                                <span>Sair</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

