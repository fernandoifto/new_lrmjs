'use client';

import { FaChartBar, FaMapMarkerAlt, FaClock, FaCalendarDay, FaCheckCircle } from 'react-icons/fa';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';
import styles from './page.module.css';

export type StatusChartPoint = {
    key: string;
    label: string;
    total: number;
    color: string;
    href: string;
};

export type SetorChartPoint = {
    setor: string;
    total: number;
};

type DashboardChartsProps = {
    statusData: StatusChartPoint[];
    setorData: SetorChartPoint[];
};

const SETOR_COLORS = [
    '#059669',
    '#2563eb',
    '#d97706',
    '#7c3aed',
    '#0891b2',
    '#db2777',
    '#65a30d',
    '#ea580c'
];

const STATUS_ICONS: Record<string, typeof FaClock> = {
    aguardando: FaClock,
    hoje: FaCalendarDay,
    visitado: FaCheckCircle
};

const tooltipStyle = {
    borderRadius: 8,
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
    fontSize: 12
};

function truncateLabel(value: string, max = 16) {
    if (value.length <= max) return value;
    return `${value.slice(0, max - 1)}…`;
}

export default function DashboardCharts({ statusData, setorData }: DashboardChartsProps) {
    const hasStatus = statusData.some((item) => item.total > 0);
    const topSetores = setorData.slice(0, 8);
    const hasSetores = topSetores.length > 0;

    if (!hasStatus && !hasSetores) {
        return null;
    }

    return (
        <div className={styles.chartsGrid}>
            {hasStatus && (
                <section className={styles.chartCard}>
                    <div className={styles.chartHeader}>
                        <div className={styles.chartTitleRow}>
                            <FaChartBar size={16} className={styles.chartTitleIcon} aria-hidden />
                            <h2>Agendamentos por status</h2>
                        </div>
                        <p>Distribuição atual do funil de coletas</p>
                    </div>
                    <div className={styles.chartBody}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart
                                data={statusData}
                                margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={32}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
                                    contentStyle={tooltipStyle}
                                    formatter={(value) => [value ?? 0, 'Total']}
                                    labelFormatter={(label) => String(label)}
                                />
                                <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={56}>
                                    {statusData.map((entry) => (
                                        <Cell key={entry.key} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className={styles.chartLegend}>
                        {statusData.map((entry) => {
                            const Icon = STATUS_ICONS[entry.key] || FaChartBar;
                            return (
                                <a
                                    key={entry.key}
                                    href={entry.href}
                                    className={styles.chartLegendItem}
                                >
                                    <span
                                        className={styles.chartLegendSwatch}
                                        style={{ background: entry.color }}
                                    />
                                    <Icon size={11} style={{ color: entry.color }} aria-hidden />
                                    <span>
                                        {entry.label}: <strong>{entry.total}</strong>
                                    </span>
                                </a>
                            );
                        })}
                    </div>
                </section>
            )}

            {hasSetores && (
                <section className={styles.chartCard}>
                    <div className={styles.chartHeader}>
                        <div className={styles.chartTitleRow}>
                            <FaMapMarkerAlt size={16} className={styles.chartTitleIcon} aria-hidden />
                            <h2>Agendamentos por setor</h2>
                        </div>
                        <p>Top {topSetores.length} bairros com mais solicitações</p>
                    </div>
                    <div className={styles.chartBody}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart
                                layout="vertical"
                                data={topSetores}
                                margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    horizontal={false}
                                    stroke="#e2e8f0"
                                />
                                <XAxis
                                    type="number"
                                    allowDecimals={false}
                                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="setor"
                                    width={108}
                                    tickFormatter={(value) => truncateLabel(String(value))}
                                    tick={{ fill: '#64748b', fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
                                    contentStyle={tooltipStyle}
                                    formatter={(value) => [value ?? 0, 'Agendamentos']}
                                    labelFormatter={(label) => String(label)}
                                />
                                <Bar dataKey="total" radius={[0, 6, 6, 0]} maxBarSize={22}>
                                    {topSetores.map((entry, index) => (
                                        <Cell
                                            key={entry.setor}
                                            fill={SETOR_COLORS[index % SETOR_COLORS.length]}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </section>
            )}
        </div>
    );
}
