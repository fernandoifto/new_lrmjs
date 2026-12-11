import type { Metadata } from "next";
import Header from "../home/components/header";
import HeaderRight from "../home/components/headerRight";
import Footer from "../home/components/footer";

export const metadata: Metadata = {
    title: "Política de Privacidade — GiftMed",
    description:
        "Como a GiftMed trata dados pessoais, em conformidade com a LGPD (Lei nº 13.709/2018).",
};

const RAZAO_SOCIAL = "[RAZÃO SOCIAL DA INSTITUIÇÃO]";
const CNPJ = "[CNPJ]";
const EMAIL_CONTATO = "contato@giftmed.org";
const EMAIL_ENCARREGADO = "[e-mail do encarregado]";
const NOME_ENCARREGADO = "[nome do encarregado de dados]";
const PRAZO_RETENCAO = "[prazo de retenção, por exemplo 2 anos após a coleta]";
const ATUALIZADO_EM = "11 de dezembro de 2026";

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
    return (
        <section className="mt-8">
            <h2 className="mb-3 text-lg font-semibold text-[#1e3a5f] sm:text-xl">{titulo}</h2>
            <div className="space-y-3 text-sm leading-relaxed text-slate-600 sm:text-base">{children}</div>
        </section>
    );
}

export default function PrivacidadePage() {
    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <Header>
                <HeaderRight />
            </Header>
            <main className="flex-1">
                <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
                    <h1 className="text-2xl font-bold text-[#1e3a5f] sm:text-3xl">Política de Privacidade</h1>
                    <p className="mt-2 text-sm text-slate-500">Última atualização: {ATUALIZADO_EM}</p>
                    <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                            Esta política descreve como a GiftMed trata dados pessoais na plataforma, conforme a Lei nº 13.709/2018 (LGPD).
                        </p>
                        <Secao titulo="1. Controlador">
                            <p>
                                O controlador é {RAZAO_SOCIAL}, CNPJ {CNPJ}, responsável pela plataforma GiftMed, em Araguaína — TO.
                            </p>
                            <p>
                                Encarregado pelo tratamento de dados: {NOME_ENCARREGADO}. Contato: {EMAIL_ENCARREGADO}.
                            </p>
                        </Secao>
                        <Secao titulo="2. Dados coletados">
                            <ul className="list-disc space-y-1 pl-5">
                                <li>Agendamento de coleta: nome, telefone, endereço, número, bairro, CEP, localização (quando você autoriza o GPS) e fotos dos medicamentos.</li>
                                <li>Solicitação de doação: nome, CPF, data de nascimento, telefone, cartão SUS e, quando houver, foto da receita.</li>
                                <li>Usuários da equipe: nome de usuário, e-mail e senha armazenada de forma criptografada.</li>
                            </ul>
                            <p>
                                Receita médica, cartão SUS e informações de medicamentos ligadas a uma pessoa são dados de saúde. Eles recebem proteção reforçada e só são tratados com consentimento específico.
                            </p>
                        </Secao>
                        <Secao titulo="3. Finalidade">
                            <ul className="list-disc space-y-1 pl-5">
                                <li>Agendar e realizar a coleta de medicamentos no endereço informado.</li>
                                <li>Viabilizar a doação de medicamentos a pacientes cadastrados.</li>
                                <li>Entrar em contato, inclusive por WhatsApp, para confirmar visita ou doação.</li>
                                <li>Cumprir obrigação legal ou sanitária.</li>
                            </ul>
                        </Secao>
                        <Secao titulo="4. Base legal">
                            <p>
                                Dados comuns são tratados com base no consentimento e na execução do serviço pedido. Dados de saúde são tratados com consentimento específico e destacado, nos termos do art. 11 da LGPD.
                            </p>
                        </Secao>
                        <Secao titulo="5. Compartilhamento">
                            <p>
                                Os dados não são vendidos. Podem ser acessados pela equipe autorizada da GiftMed, por prestador de mensagem (WhatsApp) quando a visita é confirmada, e por autoridade pública quando a lei exigir.
                            </p>
                        </Secao>
                        <Secao titulo="6. Retenção">
                            <p>
                                Os dados ficam guardados pelo prazo de {PRAZO_RETENCAO}. Depois disso são eliminados ou anonimizados, salvo dever legal de guarda. Agendamento que já originou lote de medicamento tem os dados pessoais removidos e o registro de estoque preservado.
                            </p>
                        </Secao>
                        <Secao titulo="7. Direitos do titular">
                            <p>Você pode pedir confirmação e acesso, correção, eliminação, informação sobre compartilhamento e revogação do consentimento.</p>
                            <p>
                                Envie o pedido para{" "}
                                <a className="text-emerald-700 underline" href={`mailto:${EMAIL_ENCARREGADO}`}>{EMAIL_ENCARREGADO}</a>
                                {" "}ou{" "}
                                <a className="text-emerald-700 underline" href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a>.
                            </p>
                        </Secao>
                        <Secao titulo="8. Segurança">
                            <p>
                                O acesso interno é por perfil, senhas ficam criptografadas e fotos e receitas não ficam em endereço público.
                            </p>
                        </Secao>
                        <Secao titulo="9. Atualizações e contato">
                            <p>A versão vigente desta política fica nesta página.</p>
                            <p>
                                Dúvidas: <a className="text-emerald-700 underline" href={`mailto:${EMAIL_CONTATO}`}>{EMAIL_CONTATO}</a>.
                            </p>
                        </Secao>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
