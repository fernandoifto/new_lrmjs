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
    FaEye,
    FaPlus,
    FaRedo,
    FaInbox,
    FaBan
} from 'react-icons/fa';
import styles from './page.module.css';
import { formatDataVisita } from '@/lib/dataVisita';
import { formatValidadeBr } from '@/lib/loteRastreio';
import {
    AgendamentoStatus,
    statusBadgeClass,
    statusLabel
} from '../agendamentos/lib/status';
import DashboardCharts from './DashboardCharts';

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

interface SetorStat {
    setor: string;
    total: number;
}

interface AgendamentoStats {
    total: number;
    aguardando_agendamento: number;
    visita_marcada_hoje: number;
    visitado: number;
    por_setor?: SetorStat[];
}

interface LotesStats {
    total_estoque: number;
    vencidos: number;
    vencimento_proximo: number;
    baixo_estoque: number;
    alertas_total: number;
    alertas: Lote[];
}

function formatHeaderDate(date: Date) {
    const formatted = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    }).format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function greetingForHour(hour: number) {
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
}

function DashboardContent() {
    const { isAdmin, permissoes, loading: permsLoading, hasPermission } = usePermissions();

    const [userName, setUserName] = useState<string>('');
    const [stats, setStats] = useState<AgendamentoStats>({
        total: 0,
        aguardando_agendamento: 0,
        visita_marcada_hoje: 0,
        visitado: 0,
        por_setor: []
    });
    const [agendamentosProximos, setAgendamentosProximos] = useState<Agendamento[]>([]);
    const [lotesStats, setLotesStats] = useState<LotesStats>({
        total_estoque: 0,
        vencidos: 0,
        vencimento_proximo: 0,
        baixo_estoque: 0,
        alertas_total: 0,
        alertas: []
    });
    const [dataLoading, setDataLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadToken, setReloadToken] = useState(0);

    const canAgendamentos = hasPermission('agendamentos.ver');
    const canLotes = hasPermission('lotes.ver');
    const canCriarAgendamento = hasPermission('agendamentos.criar');

    useEffect(() => {
        if (permsLoading) return;

        let cancelled = false;

        const loadDashboard = async () => {
            setDataLoading(true);
            setLoadError(false);

            const canSeeAgendamentos = isAdmin || permissoes.includes('agendamentos.ver');
            const canSeeLotes = isAdmin || permissoes.includes('lotes.ver');

            try {
                const results = await Promise.allSettled([
                    api.get('/detail'),
                    canSeeAgendamentos
                        ? api.get('/agendamentos/stats')
                        : Promise.resolve(null),
                    canSeeAgendamentos
                        ? api.get('/agendamentos', {
                            params: {
                                page: 1,
                                pageSize: 12,
                                sortBy: 'datavisita',
                                sortOrder: 'asc'
                            }
                        })
                        : Promise.resolve(null),
                    canSeeLotes ? api.get('/lotes/stats') : Promise.resolve(null)
                ]);

                if (cancelled) return;

                const [detailRes, statsRes, agendamentosRes, lotesStatsRes] = results;

                const anyRequiredFailed =
                    (canSeeAgendamentos &&
                        (statsRes.status === 'rejected' || agendamentosRes.status === 'rejected')) ||
                    (canSeeLotes && lotesStatsRes.status === 'rejected');

                if (anyRequiredFailed) {
                    setLoadError(true);
                    return;
                }

                if (detailRes.status === 'fulfilled' && detailRes.value?.data?.username) {
                    setUserName(detailRes.value.data.username);
                }

                if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
                    setStats(statsRes.value.data);
                }

                if (agendamentosRes.status === 'fulfilled' && agendamentosRes.value?.data?.data) {
                    const list: Agendamento[] = agendamentosRes.value.data.data;
                    setAgendamentosProximos(
                        list.filter((ag) => ag.status !== 'VISITADO').slice(0, 5)
                    );
                } else {
                    setAgendamentosProximos([]);
                }

                if (lotesStatsRes.status === 'fulfilled' && lotesStatsRes.value?.data) {
                    setLotesStats(lotesStatsRes.value.data);
                }
            } catch (error) {
                if (!cancelled) {
                    console.error('Erro ao carregar dados do dashboard:', error);
                    setLoadError(true);
                }
            } finally {
                if (!cancelled) {
                    setDataLoading(false);
                }
            }
        };

        loadDashboard();

        return () => {
            cancelled = true;
        };
    }, [permsLoading, isAdmin, permissoes, reloadToken]);

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const em30Dias = new Date(hoje);
    em30Dias.setDate(em30Dias.getDate() + 30);

    const isVencimentoProximo = (datavencimento: string) => {
        const d = new Date(datavencimento);
        return d >= hoje && d <= em30Dias;
    };

    const isVencido = (datavencimento: string) => {
        const d = new Date(datavencimento);
        return d < hoje;
    };

    const now = new Date();
    const greeting = greetingForHour(now.getHours());
    const headerDate = formatHeaderDate(now);
    const hasAlerts =
        lotesStats.vencimento_proximo > 0 ||
        lotesStats.baixo_estoque > 0 ||
        lotesStats.vencidos > 0;

    const statusChartData = [
        {
            key: 'aguardando',
            label: 'Pendentes',
            total: stats.aguardando_agendamento,
            color: '#d97706',
            href: '/agendamentos?filtro=aguardando_agendamento'
        },
        {
            key: 'hoje',
            label: 'Hoje',
            total: stats.visita_marcada_hoje,
            color: '#2563eb',
            href: '/agendamentos?filtro=visita_marcada_hoje'
        },
        {
            key: 'visitado',
            label: 'Concluídos',
            total: stats.visitado,
            color: '#059669',
            href: '/agendamentos?filtro=visitado'
        }
    ];

    return (
        <>
            <Header />
            <Menu />
            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.contentWrapper}>
                        <div className={styles.pageHeader}>
                            <div className={styles.headerContent}>
                                <div className={styles.headerIcon} aria-hidden>
                                    <FaChartLine size={22} />
                                </div>
                                <div>
                                    <p className={styles.greeting}>
                                        {greeting}
                                        {userName ? `, ${userName}` : ''}
                                        <span className={styles.greetingDate}> · {headerDate}</span>
                                    </p>
                                    <h1>Dashboard</h1>
                                    <p className={styles.headerSubtitle}>
                                        Visão operacional de coletas, estoque e alertas
                                    </p>
                                </div>
                            </div>

                            <div className={styles.quickActions}>
                                {canCriarAgendamento && (
                                    <Link href="/agendamentos/novo" className={styles.btnPrimary}>
                                        <FaPlus size={12} />
                                        Novo agendamento
                                    </Link>
                                )}
                                {canAgendamentos && (
                                    <Link href="/agendamentos" className={styles.btnSecondary}>
                                        Agendamentos
                                    </Link>
                                )}
                                {canLotes && (
                                    <Link href="/lotes" className={styles.btnSecondary}>
                                        Lotes
                                    </Link>
                                )}
                            </div>
                        </div>

                        {dataLoading ? (
                            <DashboardSkeleton showAgendamentos={canAgendamentos} showLotes={canLotes} />
                        ) : loadError ? (
                            <div className={styles.errorState} role="alert">
                                <FaExclamationCircle size={28} />
                                <div>
                                    <strong>Não foi possível carregar o dashboard</strong>
                                    <p>Verifique a conexão e tente novamente.</p>
                                </div>
                                <button
                                    type="button"
                                    className={styles.btnRetry}
                                    onClick={() => setReloadToken((n) => n + 1)}
                                >
                                    <FaRedo size={12} />
                                    Tentar novamente
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className={styles.kpiGrid}>
                                    {canAgendamentos && (
                                        <Link
                                            href="/agendamentos?filtro=visita_marcada_hoje"
                                            className={styles.kpiCard}
                                        >
                                            <div className={styles.kpiHeader}>
                                                <span className={styles.kpiCount}>
                                                    {stats.visita_marcada_hoje}
                                                </span>
                                                <div className={`${styles.kpiIcon} ${styles.kpiIconHoje}`}>
                                                    <FaCalendarDay size={18} />
                                                </div>
                                            </div>
                                            <span className={styles.kpiLabel}>Agendados para hoje</span>
                                            <span className={styles.kpiHint}>Visitas marcadas neste dia</span>
                                        </Link>
                                    )}

                                    {canAgendamentos && (
                                        <Link
                                            href="/agendamentos?filtro=aguardando_agendamento"
                                            className={styles.kpiCard}
                                        >
                                            <div className={styles.kpiHeader}>
                                                <span className={styles.kpiCount}>
                                                    {stats.aguardando_agendamento}
                                                </span>
                                                <div
                                                    className={`${styles.kpiIcon} ${styles.kpiIconAguardando}`}
                                                >
                                                    <FaClock size={18} />
                                                </div>
                                            </div>
                                            <span className={styles.kpiLabel}>Pendentes</span>
                                            <span className={styles.kpiHint}>Aguardando definição de visita</span>
                                        </Link>
                                    )}

                                    {canLotes && (
                                        <Link href="/lotes" className={styles.kpiCard}>
                                            <div className={styles.kpiHeader}>
                                                <span className={styles.kpiCount}>
                                                    {lotesStats.total_estoque}
                                                </span>
                                                <div
                                                    className={`${styles.kpiIcon} ${styles.kpiIconEstoque}`}
                                                >
                                                    <FaBoxes size={18} />
                                                </div>
                                            </div>
                                            <span className={styles.kpiLabel}>Unidades em estoque</span>
                                            <span className={styles.kpiHint}>Soma das quantidades dos lotes</span>
                                        </Link>
                                    )}

                                    {canLotes && (
                                        <a href="#alertas" className={styles.kpiCard}>
                                            <div className={styles.kpiHeader}>
                                                <span className={styles.kpiCount}>
                                                    {lotesStats.alertas_total}
                                                </span>
                                                <div
                                                    className={`${styles.kpiIcon} ${styles.kpiIconAlerta}`}
                                                >
                                                    <FaExclamationTriangle size={18} />
                                                </div>
                                            </div>
                                            <span className={styles.kpiLabel}>Alertas de lotes</span>
                                            <span className={styles.kpiHint}>
                                                Vencimento, vencidos ou estoque baixo
                                            </span>
                                        </a>
                                    )}
                                </div>

                                {canLotes && hasAlerts && (
                                    <div id="alertas" className={styles.alertsBanner}>
                                        <div className={styles.alertsHeader}>
                                            <FaExclamationCircle size={16} />
                                            <strong>Alertas de atenção</strong>
                                        </div>
                                        <div className={styles.alertsList}>
                                            {lotesStats.vencidos > 0 && (
                                                <Link href="/lotes" className={styles.alertTagVencido}>
                                                    <FaBan size={12} aria-hidden />
                                                    {lotesStats.vencidos} lote(s) vencido(s)
                                                </Link>
                                            )}
                                            {lotesStats.vencimento_proximo > 0 && (
                                                <Link
                                                    href="/lotes"
                                                    className={styles.alertTagVencimento}
                                                >
                                                    <FaExclamationTriangle size={12} aria-hidden />
                                                    {lotesStats.vencimento_proximo} lote(s) vencem em
                                                    até 30 dias
                                                </Link>
                                            )}
                                            {lotesStats.baixo_estoque > 0 && (
                                                <Link href="/lotes" className={styles.alertTagEstoque}>
                                                    <FaBoxes size={12} aria-hidden />
                                                    {lotesStats.baixo_estoque} lote(s) com baixo
                                                    estoque (≤ 5 un.)
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className={styles.panelsGrid}>
                                    {canAgendamentos && (
                                        <section className={styles.panelCard}>
                                            <div className={styles.panelHeader}>
                                                <div className={styles.panelTitle}>
                                                    <FaCalendarAlt
                                                        size={16}
                                                        className={styles.panelTitleIcon}
                                                    />
                                                    <h2>Próximos agendamentos</h2>
                                                </div>
                                                <Link href="/agendamentos" className={styles.btnLink}>
                                                    Ver todos <FaArrowRight size={11} />
                                                </Link>
                                            </div>

                                            {agendamentosProximos.length === 0 ? (
                                                <div className={styles.emptyPanel}>
                                                    <FaInbox size={28} className={styles.emptyIcon} />
                                                    <p>Nenhum agendamento em aberto.</p>
                                                    {canCriarAgendamento && (
                                                        <Link
                                                            href="/agendamentos/novo"
                                                            className={styles.emptyCta}
                                                        >
                                                            Criar agendamento
                                                        </Link>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className={styles.tableWrap}>
                                                    <table className={styles.table}>
                                                        <thead>
                                                            <tr>
                                                                <th>Nome</th>
                                                                <th>Setor</th>
                                                                <th>Melhor data</th>
                                                                <th>Status</th>
                                                                <th className={styles.actionsCol}>
                                                                    Ação
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {agendamentosProximos.map((ag) => (
                                                                <tr key={ag.id} className={styles.row}>
                                                                    <td>
                                                                        <Link
                                                                            href={`/agendamentos/${ag.id}`}
                                                                            className={styles.rowLink}
                                                                        >
                                                                            <strong
                                                                                className={styles.nomeText}
                                                                            >
                                                                                {ag.nome}
                                                                            </strong>
                                                                        </Link>
                                                                    </td>
                                                                    <td>{ag.setor}</td>
                                                                    <td>
                                                                        {formatDataVisita(ag.datavisita) ||
                                                                            '—'}
                                                                    </td>
                                                                    <td>
                                                                        <span
                                                                            className={`${styles.badge} ${styles[statusBadgeClass(ag.status)]}`}
                                                                        >
                                                                            {statusLabel[ag.status] ||
                                                                                ag.status}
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
                                        </section>
                                    )}

                                    {canLotes && (
                                        <section className={styles.panelCard}>
                                            <div className={styles.panelHeader}>
                                                <div className={styles.panelTitle}>
                                                    <FaPills
                                                        size={16}
                                                        className={styles.panelTitleIcon}
                                                    />
                                                    <h2>Lotes que precisam de atenção</h2>
                                                </div>
                                                <Link href="/lotes" className={styles.btnLink}>
                                                    Gerenciar lotes <FaArrowRight size={11} />
                                                </Link>
                                            </div>

                                            {lotesStats.alertas.length === 0 ? (
                                                <div className={styles.emptyPanel}>
                                                    <FaPills size={28} className={styles.emptyIcon} />
                                                    <p>Nenhum lote em alerta no momento.</p>
                                                    <Link href="/lotes" className={styles.emptyCta}>
                                                        Ver estoque
                                                    </Link>
                                                </div>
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
                                                            {lotesStats.alertas.map((lote) => {
                                                                const vencendo = isVencimentoProximo(
                                                                    lote.datavencimento
                                                                );
                                                                const vencido = isVencido(
                                                                    lote.datavencimento
                                                                );
                                                                const baixoEstoque =
                                                                    lote.qtde > 0 && lote.qtde <= 5;

                                                                return (
                                                                    <tr
                                                                        key={lote.id}
                                                                        className={styles.row}
                                                                    >
                                                                        <td>
                                                                            <Link
                                                                                href={`/lotes/${lote.id}`}
                                                                                className={styles.rowLink}
                                                                            >
                                                                                <strong
                                                                                    className={
                                                                                        styles.nomeText
                                                                                    }
                                                                                >
                                                                                    {lote.medicamento
                                                                                        ?.descricao ||
                                                                                        '—'}
                                                                                </strong>
                                                                                <span
                                                                                    className={
                                                                                        styles.subText
                                                                                    }
                                                                                >
                                                                                    {lote
                                                                                        .formaFarmaceutica
                                                                                        ?.descricao ||
                                                                                        ''}
                                                                                </span>
                                                                            </Link>
                                                                        </td>
                                                                        <td>{lote.numero}</td>
                                                                        <td>
                                                                            <span
                                                                                className={
                                                                                    baixoEstoque
                                                                                        ? styles.badgeBaixoEstoque
                                                                                        : ''
                                                                                }
                                                                            >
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
                                                                                {formatValidadeBr(
                                                                                    lote.datavencimento
                                                                                )}
                                                                                {vencido && (
                                                                                    <FaBan
                                                                                        size={11}
                                                                                        className={
                                                                                            styles.inlineIcon
                                                                                        }
                                                                                        aria-label="Vencido"
                                                                                    />
                                                                                )}
                                                                                {vencendo && !vencido && (
                                                                                    <FaExclamationTriangle
                                                                                        size={11}
                                                                                        className={
                                                                                            styles.inlineIcon
                                                                                        }
                                                                                        aria-label="Vencimento próximo"
                                                                                    />
                                                                                )}
                                                                            </span>
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </section>
                                    )}
                                </div>

                                {canAgendamentos && (
                                    <DashboardCharts
                                        statusData={statusChartData}
                                        setorData={stats.por_setor || []}
                                    />
                                )}
                            </>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}

function DashboardSkeleton({
    showAgendamentos,
    showLotes
}: {
    showAgendamentos: boolean;
    showLotes: boolean;
}) {
    const kpiCount = (showAgendamentos ? 2 : 0) + (showLotes ? 2 : 0) || 4;

    return (
        <div className={styles.skeletonWrap} aria-busy="true" aria-label="Carregando dashboard">
            <div className={styles.kpiGrid}>
                {Array.from({ length: kpiCount }).map((_, i) => (
                    <div key={i} className={`${styles.kpiCard} ${styles.skeletonCard}`}>
                        <div className={styles.skeletonLineLg} />
                        <div className={styles.skeletonLineSm} />
                        <div className={styles.skeletonLineXs} />
                    </div>
                ))}
            </div>
            <div className={styles.panelsGrid}>
                {(showAgendamentos || (!showAgendamentos && !showLotes)) && (
                    <div className={`${styles.panelCard} ${styles.skeletonCard}`}>
                        <div className={styles.skeletonLineMd} />
                        <div className={styles.skeletonTable}>
                            <div className={styles.skeletonLineFull} />
                            <div className={styles.skeletonLineFull} />
                            <div className={styles.skeletonLineFull} />
                            <div className={styles.skeletonLineFull} />
                        </div>
                    </div>
                )}
                {(showLotes || (!showAgendamentos && !showLotes)) && (
                    <div className={`${styles.panelCard} ${styles.skeletonCard}`}>
                        <div className={styles.skeletonLineMd} />
                        <div className={styles.skeletonTable}>
                            <div className={styles.skeletonLineFull} />
                            <div className={styles.skeletonLineFull} />
                            <div className={styles.skeletonLineFull} />
                            <div className={styles.skeletonLineFull} />
                        </div>
                    </div>
                )}
            </div>
            {showAgendamentos && (
                <div className={styles.chartsGrid}>
                    <div className={`${styles.chartCard} ${styles.skeletonCard}`}>
                        <div className={styles.skeletonLineMd} />
                        <div className={styles.skeletonChart} />
                    </div>
                    <div className={`${styles.chartCard} ${styles.skeletonCard}`}>
                        <div className={styles.skeletonLineMd} />
                        <div className={styles.skeletonChart} />
                    </div>
                </div>
            )}
        </div>
    );
}

export default function DashboardPage() {
    return (
        <WithPermission requiredPermission="agendamentos.ver">
            <DashboardContent />
        </WithPermission>
    );
}
