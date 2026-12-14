'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/api/api';
import Header from '../home/components/header';
import Menu from '../components/menu';
import WithPermission from '@/components/withPermission';
import { usePermissions } from '@/hooks/usePermissions';
import {
    FaChartLine,
    FaCalendarAlt,
    FaCalendarDay,
    FaClock,
    FaBoxes,
    FaExclamationTriangle,
    FaExclamationCircle,
    FaArrowRight,
    FaPills,
    FaEye
} from 'react-icons/fa';
import styles from './page.module.css';
import { formatDataVisita } from '@/lib/dataVisita';
import { formatValidadeBr } from '@/lib/loteRastreio';
import {
    AgendamentoStatus,
    statusBadgeClass,
    statusLabel
} from '../agendamentos/lib/status';

interface Agendamento {
    id: number;
    nome: string;
    endereco: string;
    numero: string;
    setor: string;
    telefone: string;
    datavisita: string | null;
    status: AgendamentoStatus;
    turno: { id: number; descricao: string };
    userMarcado: { id: number; username: string } | null;
}

interface Lote {
    id: number;
    numero: string;
    datavencimento: string;
    qtde: number;
    medicamento: {
        id: number;
        descricao: string;
        principioativo: string;
    };
    formaFarmaceutica: {
        id: number;
        descricao: string;
    };
    tipoMedicamento: {
        id: number;
        descricao: string;
    };
}

interface AgendamentoStats {
    total: number;
    aguardando_agendamento: number;
    visita_marcada_hoje: number;
    visitado: number;
}

function DashboardContent() {
    const { isAdmin, permissoes, loading: permsLoading } = usePermissions();

    const [stats, setStats] = useState<AgendamentoStats>({
        total: 0,
        aguardando_agendamento: 0,
        visita_marcada_hoje: 0,
        visitado: 0
    });
    const [agendamentosProximos, setAgendamentosProximos] = useState<Agendamento[]>([]);
    const [lotes, setLotes] = useState<Lote[]>([]);
    const [totalEstoque, setTotalEstoque] = useState<number>(0);
    const [dataLoading, setDataLoading] = useState<boolean>(true);

    const hasPerm = (perm: string) => isAdmin || permissoes.includes(perm);

    useEffect(() => {
        if (permsLoading) return;

        let cancelled = false;
        const canAgendamentos = hasPerm('agendamentos.ver');
        const canLotes = hasPerm('lotes.ver');

        setDataLoading(true);

        (async () => {
            try {
                const [statsRes, agendamentosRes, lotesRes] = await Promise.all([
                    canAgendamentos
                        ? api.get('/agendamentos/stats')
                        : Promise.resolve(null),
                    canAgendamentos
                        ? api.get('/agendamentos', {
                            params: { page: 1, pageSize: 5, sortBy: 'created', sortOrder: 'desc' }
                        })
                        : Promise.resolve(null),
                    canLotes
                        ? api.get('/lotes', {
                            params: { page: 1, pageSize: 100, sortBy: 'datavencimento', sortOrder: 'asc' }
                        })
                        : Promise.resolve(null)
                ]);

                if (cancelled) return;

                if (statsRes?.data) {
                    setStats(statsRes.data);
                }

                if (agendamentosRes?.data?.data) {
                    setAgendamentosProximos(agendamentosRes.data.data);
                }

                if (lotesRes?.data?.data) {
                    const list: Lote[] = lotesRes.data.data;
                    setLotes(list);
                    setTotalEstoque(list.reduce((acc, curr) => acc + (curr.qtde || 0), 0));
                }
            } catch (error) {
                if (!cancelled) {
                    console.error('Erro ao carregar dados do dashboard:', error);
                }
            } finally {
                if (!cancelled) {
                    setDataLoading(false);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [permsLoading, isAdmin, permissoes]);

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const em30Dias = new Date(hoje);
    em30Dias.setDate(em30Dias.getDate() + 30);

    const lotesVencimentoProximo = lotes.filter((l) => {
        const d = new Date(l.datavencimento);
        return d >= hoje && d <= em30Dias;
    });

    const lotesBaixoEstoque = lotes.filter((l) => l.qtde > 0 && l.qtde <= 5);

    const isVencimentoProximo = (datavencimento: string) => {
        const d = new Date(datavencimento);
        return d >= hoje && d <= em30Dias;
    };

    const isVencido = (datavencimento: string) => {
        const d = new Date(datavencimento);
        return d < hoje;
    };

    return (
        <>
            <Header />
            <Menu />
            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.contentWrapper}>
                        <div className={styles.pageHeader}>
                            <div className={styles.headerContent}>
                                <div className={styles.headerIcon}>
                                    <FaChartLine size={24} />
                                </div>
                                <div>
                                    <h1>Dashboard</h1>
                                    <p>Visão geral de agendamentos, estoque de lotes e alertas do sistema</p>
                                </div>
                            </div>
                        </div>

                        {dataLoading ? (
                            <div className={styles.loading}>Carregando indicadores...</div>
                        ) : (
                            <>
                                {/* KPIs Cards */}
                                <div className={styles.kpiGrid}>
                                    <Link href="/agendamentos?filtro=visita_marcada_hoje" className={styles.kpiCard}>
                                        <div className={styles.kpiHeader}>
                                            <span className={styles.kpiCount}>{stats.visita_marcada_hoje}</span>
                                            <div className={`${styles.kpiIcon} ${styles.kpiIconHoje}`}>
                                                <FaCalendarDay size={20} />
                                            </div>
                                        </div>
                                        <span className={styles.kpiLabel}>Agendados para Hoje</span>
                                    </Link>

                                    <Link href="/agendamentos?filtro=aguardando_agendamento" className={styles.kpiCard}>
                                        <div className={styles.kpiHeader}>
                                            <span className={styles.kpiCount}>{stats.aguardando_agendamento}</span>
                                            <div className={`${styles.kpiIcon} ${styles.kpiIconAguardando}`}>
                                                <FaClock size={20} />
                                            </div>
                                        </div>
                                        <span className={styles.kpiLabel}>Agendamentos Pendentes</span>
                                    </Link>

                                    <Link href="/medicamentos" className={styles.kpiCard}>
                                        <div className={styles.kpiHeader}>
                                            <span className={styles.kpiCount}>{totalEstoque}</span>
                                            <div className={`${styles.kpiIcon} ${styles.kpiIconEstoque}`}>
                                                <FaBoxes size={20} />
                                            </div>
                                        </div>
                                        <span className={styles.kpiLabel}>Total Medicamentos (Estoque)</span>
                                    </Link>

                                    <div className={styles.kpiCard}>
                                        <div className={styles.kpiHeader}>
                                            <span className={styles.kpiCount}>
                                                {lotesVencimentoProximo.length + lotesBaixoEstoque.length}
                                            </span>
                                            <div className={`${styles.kpiIcon} ${styles.kpiIconAlerta}`}>
                                                <FaExclamationTriangle size={20} />
                                            </div>
                                        </div>
                                        <span className={styles.kpiLabel}>Alertas de Lotes (Vencimento/Estoque)</span>
                                    </div>
                                </div>

                                {/* Banner de Alertas Rápidos se houver alertas */}
                                {(lotesVencimentoProximo.length > 0 || lotesBaixoEstoque.length > 0) && (
                                    <div className={styles.alertsBanner}>
                                        <div className={styles.alertsHeader}>
                                            <FaExclamationCircle size={18} />
                                            <strong>Alertas de Atenção</strong>
                                        </div>
                                        <div className={styles.alertsList}>
                                            {lotesVencimentoProximo.length > 0 && (
                                                <span className={styles.alertTagVencimento}>
                                                    ⚠️ {lotesVencimentoProximo.length} lote(s) vencem nos próximos 30 dias
                                                </span>
                                            )}
                                            {lotesBaixoEstoque.length > 0 && (
                                                <span className={styles.alertTagEstoque}>
                                                    📦 {lotesBaixoEstoque.length} lote(s) com baixo estoque (≤ 5 un.)
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Grid com Painel de Agendamentos e Painel de Lotes */}
                                <div className={styles.panelsGrid}>
                                    {/* Painel de Agendamentos Recentes */}
                                    <div className={styles.panelCard}>
                                        <div className={styles.panelHeader}>
                                            <div className={styles.panelTitle}>
                                                <FaCalendarAlt size={18} className={styles.panelTitleIcon} />
                                                <h2>Próximos Agendamentos</h2>
                                            </div>
                                            <Link href="/agendamentos" className={styles.btnLink}>
                                                Ver Todos <FaArrowRight size={12} />
                                            </Link>
                                        </div>

                                        {agendamentosProximos.length === 0 ? (
                                            <div className={styles.emptyPanel}>Nenhum agendamento cadastrado.</div>
                                        ) : (
                                            <div className={styles.tableWrap}>
                                                <table className={styles.table}>
                                                    <thead>
                                                        <tr>
                                                            <th>Nome</th>
                                                            <th>Setor</th>
                                                            <th>Melhor Data</th>
                                                            <th>Status</th>
                                                            <th className={styles.actionsCol}>Ação</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {agendamentosProximos.map((ag) => (
                                                            <tr key={ag.id} className={styles.row}>
                                                                <td>
                                                                    <strong className={styles.nomeText}>{ag.nome}</strong>
                                                                </td>
                                                                <td>{ag.setor}</td>
                                                                <td>{formatDataVisita(ag.datavisita) || '—'}</td>
                                                                <td>
                                                                    <span className={`${styles.badge} ${styles[statusBadgeClass(ag.status)]}`}>
                                                                        {statusLabel[ag.status] || ag.status}
                                                                    </span>
                                                                </td>
                                                                <td className={styles.actionsCol}>
                                                                    <Link
                                                                        href={`/agendamentos/${ag.id}`}
                                                                        className={styles.btnAction}
                                                                        title="Ver detalhes"
                                                                    >
                                                                        <FaEye size={14} />
                                                                    </Link>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>

                                    {/* Painel de Lotes Disponíveis / Ativos */}
                                    <div className={styles.panelCard}>
                                        <div className={styles.panelHeader}>
                                            <div className={styles.panelTitle}>
                                                <FaPills size={18} className={styles.panelTitleIcon} />
                                                <h2>Lotes em Estoque</h2>
                                            </div>
                                            <Link href="/medicamentos" className={styles.btnLink}>
                                                Gerenciar Lotes <FaArrowRight size={12} />
                                            </Link>
                                        </div>

                                        {lotes.length === 0 ? (
                                            <div className={styles.emptyPanel}>Nenhum lote disponível.</div>
                                        ) : (
                                            <div className={styles.tableWrap}>
                                                <table className={styles.table}>
                                                    <thead>
                                                        <tr>
                                                            <th>Medicamento</th>
                                                            <th>Lote</th>
                                                            <th>Qtd</th>
                                                            <th>Validade</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {lotes.slice(0, 7).map((lote) => {
                                                            const vencendo = isVencimentoProximo(lote.datavencimento);
                                                            const vencido = isVencido(lote.datavencimento);
                                                            const baixoEstoque = lote.qtde <= 5;

                                                            return (
                                                                <tr key={lote.id} className={styles.row}>
                                                                    <td>
                                                                        <strong className={styles.nomeText}>
                                                                            {lote.medicamento?.descricao || '—'}
                                                                        </strong>
                                                                        <span className={styles.subText}>
                                                                            {lote.formaFarmaceutica?.descricao || ''}
                                                                        </span>
                                                                    </td>
                                                                    <td>{lote.numero}</td>
                                                                    <td>
                                                                        <span className={baixoEstoque ? styles.badgeBaixoEstoque : ''}>
                                                                            {lote.qtde} un.
                                                                        </span>
                                                                    </td>
                                                                    <td>
                                                                        <span
                                                                            className={
                                                                                vencido
                                                                                    ? styles.badgeVencido
                                                                                    : vencendo
                                                                                    ? styles.badgeVencendo
                                                                                    : styles.validadeNormal
                                                                            }
                                                                        >
                                                                            {formatValidadeBr(lote.datavencimento)}
                                                                            {vencendo && !vencido && ' ⚠️'}
                                                                            {vencido && ' 🛑'}
                                                                        </span>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}

export default function DashboardPage() {
    return (
        <WithPermission requiredPermission="agendamentos.ver">
            <DashboardContent />
        </WithPermission>
    );
}
