'use client';
import { useEffect, useState } from 'react';
import { api } from '@/api/api';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'react-toastify';
import Header from '../../home/components/header';
import Menu from '../../components/menu';
import WithPermission from '@/components/withPermission';
import { usePermissions } from '@/hooks/usePermissions';
import { FaHandHoldingMedical, FaClipboardCheck, FaEdit, FaTrash, FaUserCircle, FaArrowLeft, FaCamera, FaTimes, FaChevronLeft, FaChevronRight, FaUndo, FaWhatsapp } from 'react-icons/fa';
import styles from './page.module.css';
import Link from 'next/link';
import { statusLabel } from '../lib/status';
import { formatPhone, whatsappUrl } from '../lib/phone';
import { formatDataVisita } from '@/lib/dataVisita';
import LotesDoadosSection from './LotesDoadosSection';
import type { LoteDoado } from './LotesDoadosSection';
import { temMedicamentoColetado } from './LotesDoadosSection';

interface Agendamento {
    id: number;
    nome: string;
    endereco: string;
    numero: string;
    setor: string;
    cep: string;
    telefone: string;
    datavisita: string | null;
    fotos: string | null;
    google_maps_url: string | null;
    created: string;
    modified: string;
    turno: {
        id: number;
        descricao: string;
    };
    user: {
        id: number;
        username: string;
        email: string;
    } | null;
    userMarcado: {
        id: number;
        username: string;
        email: string;
    } | null;
    status: 'AGUARDANDO_AGENDAMENTO' | 'VISITA_MARCADA_PARA_HOJE' | 'VISITADO';
    lotes?: LoteDoado[];
}

export default function AgendamentoViewPage() {
    const router = useRouter();
    const params = useParams();
    const { hasPermission } = usePermissions();
    const [agendamento, setAgendamento] = useState<Agendamento | null>(null);
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);
    const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);

    useEffect(() => {
        setMounted(true);
        if (params.id) {
            loadAgendamento(Number(params.id));
        }
    }, [params.id]);

    const loadAgendamento = async (id: number) => {
        try {
            setLoading(true);

            const response = await api.get(`/agendamento/${id}`, {});

            setAgendamento(response.data);
        } catch (error: any) {
            console.error('Erro ao carregar agendamento:', error);
            if (error.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.');
                router.push('/login');
            } else if (error.response?.status === 404) {
                toast.error('Agendamento não encontrado');
                router.push('/agendamentos');
            } else {
                toast.error('Erro ao carregar agendamento');
            }
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCEP = (cep: string) => {
        const cleaned = cep.replace(/\D/g, '');
        if (cleaned.length === 8) {
            return cleaned.replace(/(\d{5})(\d{3})/, '$1-$2');
        }
        return cep;
    };

    const parseFotos = (fotos: string | null): string[] => {
        if (!fotos) return [];
        try {
            const parsed = JSON.parse(fotos);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    };

    const getImageUrl = (path: string): string => {
        if (path.startsWith('http')) return path;
        return `http://localhost:3333${path}`;
    };

    const openPhotoModal = (index: number) => {
        setSelectedPhotoIndex(index);
    };

    const closePhotoModal = () => {
        setSelectedPhotoIndex(null);
    };

    const navigatePhoto = (direction: 'prev' | 'next') => {
        if (selectedPhotoIndex === null || !agendamento) return;
        
        const fotos = parseFotos(agendamento.fotos);
        if (fotos.length === 0) return;

        if (direction === 'prev') {
            setSelectedPhotoIndex(selectedPhotoIndex > 0 ? selectedPhotoIndex - 1 : fotos.length - 1);
        } else {
            setSelectedPhotoIndex(selectedPhotoIndex < fotos.length - 1 ? selectedPhotoIndex + 1 : 0);
        }
    };

    // Fechar modal com ESC
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && selectedPhotoIndex !== null) {
                closePhotoModal();
            }
        };

        if (selectedPhotoIndex !== null) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden'; // Prevenir scroll do body
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [selectedPhotoIndex]);


    const handleVisitar = async (id: number) => {
        try {

            // Obter o ID do usuário atual — removido: sessão no backend
            await api.patch(`/agendamento/${id}/visitar`, {}, {});

            toast.success('Agendamento marcado como visitado!');
            loadAgendamento(id); // Recarrega a lista
        } catch (error: unknown) {
            console.error('Erro ao marcar como visitado:', error);
            const err = error as { response?: { status?: number; data?: { error?: string } } };
            if (err.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.');
                router.push('/login');
            } else {
                toast.error(err.response?.data?.error || 'Erro ao marcar como visitado');
            }
        }
    };

    const handleMarcarHoje = async (id: number) => {
        try {
            await api.patch(`/agendamento/${id}/status`, { status: 'VISITA_MARCADA_PARA_HOJE' }, {});
            toast.success('Visita marcada para hoje! Agora só você (e a supervisão) vê este agendamento.');
            loadAgendamento(id);
        } catch (error: any) {
            console.error('Erro ao marcar visita para hoje:', error);
            toast.error(error.response?.data?.error || 'Erro ao atualizar status');
        }
    };

    const handleDesmarcar = async (id: number) => {
        if (!confirm('Desmarcar coleta? O agendamento voltará para Aguardando e ficará visível para todos os agentes.')) {
            return;
        }

        try {
            await api.patch(`/agendamento/${id}/desmarcar`, {}, {});
            toast.success('Agendamento desmarcado. Status: Aguardando.');
            loadAgendamento(id);
        } catch (error: any) {
            console.error('Erro ao desmarcar agendamento:', error);
            if (error.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.');
                router.push('/login');
            } else {
                toast.error(error.response?.data?.error || 'Erro ao desmarcar agendamento');
            }
        }
    };

    const handleDelete = async (id: number) => {
        if (temMedicamentoColetado(agendamento?.lotes)) {
            toast.error('Não é possível excluir: o medicamento deste agendamento já foi coletado');
            return;
        }
        if (!confirm('Tem certeza que deseja excluir este agendamento? Esta ação não pode ser desfeita.')) {
            return;
        }

        try {

            await api.delete(`/agendamento/${id}`, {});

            toast.success('Agendamento excluído com sucesso!');
            router.push('/agendamentos');
        } catch (error: any) {
            console.error('Erro ao excluir agendamento:', error);
            if (error.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.');
                router.push('/login');
            } else {
                toast.error(error.response?.data?.error || 'Erro ao excluir agendamento');
            }
        }
    };

    if (!mounted) {
        return null;
    }

    const waHref = agendamento ? whatsappUrl(agendamento.telefone) : null;

    return (
        <WithPermission requiredPermission="agendamentos.ver">
            <Header />
            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.contentWrapper}>
                        <div className={styles.header}>
                            <Link href="/agendamentos" className={styles.btnBack}>
                                <FaArrowLeft size={16} /> Voltar
                            </Link>
                            <div className={styles.headerActions}>
                                {agendamento && agendamento.status === 'AGUARDANDO_AGENDAMENTO' && hasPermission('agendamentos.visitar') && (
                                    <button
                                        onClick={() => handleMarcarHoje(agendamento.id)}
                                        className={styles.btnVisitar}
                                        title="Marcar para hoje"
                                    >
                                        <FaHandHoldingMedical size={18} />
                                        Marcar para hoje
                                    </button>
                                )}
                                {agendamento && agendamento.status === 'VISITA_MARCADA_PARA_HOJE' && hasPermission('agendamentos.visitar') && (
                                    <>
                                        <button
                                            onClick={() => handleDesmarcar(agendamento.id)}
                                            className={styles.btnDesmarcar}
                                            title="Desmarcar coleta"
                                        >
                                            <FaUndo size={16} />
                                            Desmarcar coleta
                                        </button>
                                        <button
                                            onClick={() => handleVisitar(agendamento.id)}
                                            className={styles.btnVisitar}
                                            title="Concluir"
                                        >
                                            <FaClipboardCheck size={18} />
                                            Concluir
                                        </button>
                                    </>
                                )}
                                {agendamento && agendamento.status === 'VISITADO' && (
                                    <span className={styles.visitadoBadge}>
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
                                            <path fill="none" d="M0 0h24v24H0z" />
                                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="currentColor" />
                                        </svg>
                                        {statusLabel[agendamento.status]}
                                    </span>
                                )}
                                {agendamento && hasPermission('agendamentos.editar') && (
                                    <Link
                                        href={`/agendamentos/${agendamento.id}/editar`}
                                        className={styles.btnEdit}
                                    >
                                        <FaEdit size={16} />
                                        Editar
                                    </Link>
                                )}
                                {agendamento && hasPermission('agendamentos.excluir') && (() => {
                                    const bloqueado = temMedicamentoColetado(agendamento.lotes);
                                    return (
                                        <button
                                            onClick={() => handleDelete(agendamento.id)}
                                            className={styles.btnDelete}
                                            title={bloqueado ? "Medicamento já coletado — exclusão bloqueada" : "Excluir agendamento"}
                                            disabled={bloqueado}
                                        >
                                            <FaTrash size={18} />
                                            Excluir
                                        </button>
                                    );
                                })()}
                            </div>
                        </div>

                        {loading ? (
                            <div className={styles.loadingContainer}>
                                <p>Carregando agendamento...</p>
                            </div>
                        ) : !agendamento ? (
                            <div className={styles.errorContainer}>
                                <p>Agendamento não encontrado</p>
                                <Link href="/agendamentos" className={styles.btnBack}>
                                    Voltar para lista
                                </Link>
                            </div>
                        ) : (
                            <div className={styles.card}>
                        <div className={styles.cardHeader}>
                            <div className={styles.cardIcon}>
                                <FaUserCircle size={24} />
                            </div>
                            <h1>{agendamento.nome}</h1>
                        </div>

                        <div className={styles.cardBody}>
                            <div className={styles.section}>
                                <h3>Informações de Contato</h3>
                                <div className={styles.infoGrid}>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>Telefone/WhatsApp</span>
                                        {waHref ? (
                                            <a
                                                href={waHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={styles.whatsappLink}
                                                title="Abrir no WhatsApp"
                                            >
                                                <FaWhatsapp size={18} aria-hidden />
                                                {formatPhone(agendamento.telefone)}
                                            </a>
                                        ) : (
                                            <span className={styles.value}>{formatPhone(agendamento.telefone)}</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className={styles.section}>
                                <h3>Endereço</h3>
                                <div className={styles.infoGrid}>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>Endereço</span>
                                        <span className={styles.value}>{agendamento.endereco}</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>Número</span>
                                        <span className={styles.value}>{agendamento.numero}</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>Bairro/Setor</span>
                                        <span className={styles.value}>{agendamento.setor}</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>CEP</span>
                                        <span className={styles.value}>{formatCEP(agendamento.cep)}</span>
                                    </div>
                                </div>
                                {agendamento.google_maps_url && (
                                    <div className={styles.mapContainer}>
                                        <a 
                                            href={agendamento.google_maps_url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className={styles.mapLink}
                                        >
                                            Abrir no Google Maps
                                        </a>
                                    </div>
                                )}
                            </div>

                            <div className={styles.section}>
                                <h3>Detalhes da Coleta</h3>
                                <div className={styles.infoGrid}>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>Turno</span>
                                        <span className={styles.value}>{agendamento.turno.descricao}</span>
                                    </div>
                                    {agendamento.datavisita && (
                                        <div className={styles.infoItem}>
                                            <span className={styles.label}>Melhor Data</span>
                                            <span className={styles.value}>{formatDataVisita(agendamento.datavisita)}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {agendamento.fotos && parseFotos(agendamento.fotos).length > 0 && (
                                <div className={styles.section}>
                                    <h3>
                                        <FaCamera size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                                        Fotos dos Medicamentos
                                    </h3>
                                    <div className={styles.photosGrid}>
                                        {parseFotos(agendamento.fotos).map((foto, index) => (
                                            <div 
                                                key={index} 
                                                className={styles.photoItem}
                                                onClick={() => openPhotoModal(index)}
                                            >
                                                <img 
                                                    src={getImageUrl(foto)} 
                                                    alt={`Foto do medicamento ${index + 1}`}
                                                    className={styles.photoImage}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {agendamento.status === 'VISITADO' && (
                                <LotesDoadosSection
                                    agendamentoId={agendamento.id}
                                    lotes={agendamento.lotes ?? []}
                                />
                            )}

                            <div className={styles.section}>
                                <h3>Informações do Sistema</h3>
                                <div className={styles.infoGrid}>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>Status do agendamento:</span>
                                        <span
                                            className={
                                                agendamento.status === 'VISITADO'
                                                    ? `${styles.value} ${styles.statusConcluidaValue}`
                                                    : agendamento.status === 'AGUARDANDO_AGENDAMENTO'
                                                        ? `${styles.value} ${styles.statusAguardandoVermelhaValue}`
                                                    : agendamento.status === 'VISITA_MARCADA_PARA_HOJE'
                                                        ? `${styles.value} ${styles.statusVisitaMarcadaAzulValue}`
                                                        : styles.value
                                            }
                                        >
                                            {statusLabel[agendamento.status]}
                                        </span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>Criado em</span>
                                        <span className={styles.value}>{formatDate(agendamento.created)}</span>
                                    </div>
                                    <div className={styles.infoItem}>
                                        <span className={styles.label}>Última atualização</span>
                                        <span className={styles.value}>{formatDate(agendamento.modified)}</span>
                                    </div>
                                    {agendamento.status === 'VISITA_MARCADA_PARA_HOJE' && agendamento.userMarcado && hasPermission('agendamentos.editar') && (
                                        <div className={styles.infoItem}>
                                            <span className={styles.label}>Marcado para hoje por</span>
                                            <span className={styles.value}>{agendamento.userMarcado.username}</span>
                                        </div>
                                    )}
                                    {agendamento.status === 'VISITADO' && agendamento.user && (
                                        <div className={styles.infoItem}>
                                            <span className={styles.label}>Visitado por</span>
                                            <span className={styles.value}>{agendamento.user.username}</span>
                                        </div>
                                    )}
                                    {agendamento.status === 'VISITADO' && agendamento.userMarcado && hasPermission('agendamentos.editar') && (
                                        <div className={styles.infoItem}>
                                            <span className={styles.label}>Marcado para hoje por</span>
                                            <span className={styles.value}>{agendamento.userMarcado.username}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Modal para visualizar foto em tamanho original */}
            {selectedPhotoIndex !== null && agendamento && (
                <div className={styles.photoModal} onClick={closePhotoModal}>
                    <div className={styles.photoModalContent} onClick={(e) => e.stopPropagation()}>
                        <button 
                            className={styles.photoModalClose}
                            onClick={closePhotoModal}
                            aria-label="Fechar"
                        >
                            <FaTimes size={24} />
                        </button>
                        
                        {parseFotos(agendamento.fotos).length > 1 && (
                            <>
                                <button 
                                    className={styles.photoModalPrev}
                                    onClick={() => navigatePhoto('prev')}
                                    aria-label="Foto anterior"
                                >
                                    <FaChevronLeft size={24} />
                                </button>
                                <button 
                                    className={styles.photoModalNext}
                                    onClick={() => navigatePhoto('next')}
                                    aria-label="Próxima foto"
                                >
                                    <FaChevronRight size={24} />
                                </button>
                            </>
                        )}
                        
                        <img 
                            src={getImageUrl(parseFotos(agendamento.fotos)[selectedPhotoIndex])}
                            alt={`Foto do medicamento ${selectedPhotoIndex + 1}`}
                            className={styles.photoModalImage}
                        />
                        
                        <div className={styles.photoModalCounter}>
                            {selectedPhotoIndex + 1} / {parseFotos(agendamento.fotos).length}
                        </div>
                    </div>
                </div>
            )}
        </WithPermission>
    );
}

