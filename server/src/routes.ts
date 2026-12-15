import { Router } from "express";
import {
    CreateAgendamentosController,
    ListAgendamentosController,
    AgendamentosStatsController,
    GetAgendamentoController,
    UpdateAgendamentoController,
    MarcarVisitadoController,
    DesmarcarAgendamentoController,
    AtualizarStatusAgendamentoController,
    DeleteAgendamentoController,
    PurgeAgendamentosController
} from "./controllers/agendamentosController";
import { ListTurnosController } from "./controllers/turnosController";
import { AuthUserController, CreateUserController, DetailUserController, ForgotPasswordController, ResetPasswordController, ListUsersController, GetUserController, UpdateUserController, DeleteUserController } from "./controllers/usersController";
import { CreateTipoMedicamentoController, ListTiposMedicamentosController, GetTipoMedicamentoController, UpdateTipoMedicamentoController, DeleteTipoMedicamentoController } from "./controllers/tiposMedicamentosController";
import { CreateFormaFarmaceuticaController, ListFormasFarmaceuticasController, GetFormaFarmaceuticaController, UpdateFormaFarmaceuticaController, DeleteFormaFarmaceuticaController } from "./controllers/formasFarmaceuticasController";
import { CreateMedicamentoController, ListMedicamentosController, GetMedicamentoController, UpdateMedicamentoController, DeleteMedicamentoController } from "./controllers/medicamentosController";
import { CreateLoteController, ListLotesController, ListLotesDisponiveisController, LotesStatsController, GetLoteController, GetLoteByRastreioController, UpdateLoteController, DeleteLoteController, ListLotesByAgendamentoController } from "./controllers/lotesController";
import { CreatePacienteController, ListPacientesController, GetPacienteController, GetPacienteByCPFController, UpdatePacienteController, DeletePacienteController } from "./controllers/pacientesController";
import { CreateRetiradaController, ListRetiradasController, GetRetiradaController, UpdateRetiradaController, DeleteRetiradaController } from "./controllers/retiradasController";
import { CreateSolicitacaoController, ListSolicitacoesController, GetSolicitacaoController, ConfirmarSolicitacaoController, ConcluirDoacaoController, RecusarSolicitacaoController, DeleteSolicitacaoController, ListSolicitacoesByPacienteController } from "./controllers/solicitacoesController";
import { CreatePermissaoController, ListPermissoesController, GetPermissaoController, UpdatePermissaoController, DeletePermissaoController } from "./controllers/permissoesController";
import { CreateRoleController, ListRolesController, GetRoleController, UpdateRoleController, DeleteRoleController, UpdateRolePermissoesController, GetUserPermissoesController } from "./controllers/rolesController";
import { UpdateUserGruposController } from "./controllers/userGruposController";
import { WhatsAppController } from "./controllers/whatsappController";
import { isAuthenticated } from "./middlewares/isAutenticated";
import { hasPermission } from "./middlewares/hasPermission";
import { isAdmin } from "./middlewares/isAdmin";
import { requirePacienteContextQuery } from "./middlewares/pacienteContext";
import { loginLimiter, passwordResetLimiter, publicDataLimiter } from "./middlewares/rateLimits";

const router = Router();

router.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
});

//Rotas de agendamentos
router.post("/agendamento", new CreateAgendamentosController().handle); // Rota pública para criação de agendamentos
router.get("/agendamentos/stats", isAuthenticated, hasPermission("agendamentos.ver"), new AgendamentosStatsController().handle);
router.post("/agendamentos/purgar", isAuthenticated, isAdmin, new PurgeAgendamentosController().handle);
router.get("/agendamentos", isAuthenticated, hasPermission("agendamentos.ver"), new ListAgendamentosController().handle);
router.get("/agendamento/:id/lotes", isAuthenticated, hasPermission("agendamentos.ver"), new ListLotesByAgendamentoController().handle);
router.get("/agendamento/:id", isAuthenticated, hasPermission("agendamentos.ver"), new GetAgendamentoController().handle);
router.put("/agendamento/:id", isAuthenticated, hasPermission("agendamentos.editar"), new UpdateAgendamentoController().handle);
router.patch("/agendamento/:id/status", isAuthenticated, hasPermission("agendamentos.visitar"), new AtualizarStatusAgendamentoController().handle);
router.patch("/agendamento/:id/visitar", isAuthenticated, hasPermission("agendamentos.visitar"), new MarcarVisitadoController().handle);
router.patch("/agendamento/:id/desmarcar", isAuthenticated, hasPermission("agendamentos.visitar"), new DesmarcarAgendamentoController().handle);
router.delete("/agendamento/:id", isAuthenticated, hasPermission("agendamentos.excluir"), new DeleteAgendamentoController().handle);

//Rotas de turnos
router.get("/turnos", new ListTurnosController().handle);

//Rotas de users
router.post("/auth", loginLimiter, new AuthUserController().handle);
router.post("/user", isAuthenticated, isAdmin, new CreateUserController().handle);
router.get("/detail", isAuthenticated, new DetailUserController().handle);
router.post("/forgot-password", passwordResetLimiter, new ForgotPasswordController().handle);
router.post("/reset-password", passwordResetLimiter, new ResetPasswordController().handle);
router.get("/users", isAuthenticated, isAdmin, new ListUsersController().handle);
router.get("/user/:id", isAuthenticated, isAdmin, new GetUserController().handle);
router.put("/user/:id", isAuthenticated, isAdmin, new UpdateUserController().handle);
router.delete("/user/:id", isAuthenticated, isAdmin, new DeleteUserController().handle);
router.put("/user/:id/grupos", isAuthenticated, isAdmin, new UpdateUserGruposController().handle);

//Rotas de tipos de medicamentos
router.post("/tipo-medicamento", isAuthenticated, hasPermission("tipos_medicamentos.criar"), new CreateTipoMedicamentoController().handle);
router.get("/tipos-medicamentos", isAuthenticated, hasPermission("tipos_medicamentos.ver"), new ListTiposMedicamentosController().handle);
router.get("/tipo-medicamento/:id", isAuthenticated, hasPermission("tipos_medicamentos.ver"), new GetTipoMedicamentoController().handle);
router.put("/tipo-medicamento/:id", isAuthenticated, hasPermission("tipos_medicamentos.editar"), new UpdateTipoMedicamentoController().handle);
router.delete("/tipo-medicamento/:id", isAuthenticated, hasPermission("tipos_medicamentos.excluir"), new DeleteTipoMedicamentoController().handle);

//Rotas de formas farmacêuticas
router.post("/forma-farmaceutica", isAuthenticated, hasPermission("formas_farmaceuticas.criar"), new CreateFormaFarmaceuticaController().handle);
router.get("/formas-farmaceuticas", isAuthenticated, hasPermission("formas_farmaceuticas.ver"), new ListFormasFarmaceuticasController().handle);
router.get("/forma-farmaceutica/:id", isAuthenticated, hasPermission("formas_farmaceuticas.ver"), new GetFormaFarmaceuticaController().handle);
router.put("/forma-farmaceutica/:id", isAuthenticated, hasPermission("formas_farmaceuticas.editar"), new UpdateFormaFarmaceuticaController().handle);
router.delete("/forma-farmaceutica/:id", isAuthenticated, hasPermission("formas_farmaceuticas.excluir"), new DeleteFormaFarmaceuticaController().handle);

//Rotas de medicamentos
router.post("/medicamento", isAuthenticated, hasPermission("medicamentos.criar"), new CreateMedicamentoController().handle);
router.get("/medicamentos", isAuthenticated, hasPermission("medicamentos.ver"), new ListMedicamentosController().handle);
router.get("/medicamento/:id", isAuthenticated, hasPermission("medicamentos.ver"), new GetMedicamentoController().handle);
router.put("/medicamento/:id", isAuthenticated, hasPermission("medicamentos.editar"), new UpdateMedicamentoController().handle);
router.delete("/medicamento/:id", isAuthenticated, hasPermission("medicamentos.excluir"), new DeleteMedicamentoController().handle);

//Rotas de lotes
router.post("/lote", isAuthenticated, hasPermission("lotes.criar"), new CreateLoteController().handle);
router.get("/lotes", isAuthenticated, hasPermission("lotes.ver"), new ListLotesController().handle);
router.get("/lotes/stats", isAuthenticated, hasPermission("lotes.ver"), new LotesStatsController().handle);
router.get("/lotes-disponiveis", new ListLotesDisponiveisController().handle); // Rota pública para lotes disponíveis
router.get("/lotes/rastreio", isAuthenticated, hasPermission("lotes.ver"), new GetLoteByRastreioController().handle);
router.get("/lote/:id", isAuthenticated, hasPermission("lotes.ver"), new GetLoteController().handle);
router.put("/lote/:id", isAuthenticated, hasPermission("lotes.editar"), new UpdateLoteController().handle);
router.delete("/lote/:id", isAuthenticated, hasPermission("lotes.excluir"), new DeleteLoteController().handle);

//Rotas de pacientes
// Rota pública para cadastro de pacientes (usado em solicitações)
router.post("/paciente/public", publicDataLimiter, new CreatePacienteController().handle);
router.post("/paciente", isAuthenticated, hasPermission("pacientes.criar"), new CreatePacienteController().handle);
router.get("/pacientes", isAuthenticated, hasPermission("pacientes.ver"), new ListPacientesController().handle);
router.get("/paciente/:id", isAuthenticated, hasPermission("pacientes.ver"), new GetPacienteController().handle);
router.get("/paciente/cpf/:cpf", publicDataLimiter, new GetPacienteByCPFController().handle); // Pública: retorna apenas id + token de contexto
router.put("/paciente/:id", isAuthenticated, hasPermission("pacientes.editar"), new UpdatePacienteController().handle);
router.delete("/paciente/:id", isAuthenticated, hasPermission("pacientes.excluir"), new DeletePacienteController().handle);

//Rotas de retiradas
router.post("/retirada", isAuthenticated, hasPermission("retiradas.criar"), new CreateRetiradaController().handle);
router.get("/retiradas", isAuthenticated, hasPermission("retiradas.ver"), new ListRetiradasController().handle);
router.get("/retirada/:id", isAuthenticated, hasPermission("retiradas.ver"), new GetRetiradaController().handle);
router.put("/retirada/:id", isAuthenticated, hasPermission("retiradas.editar"), new UpdateRetiradaController().handle);
router.delete("/retirada/:id", isAuthenticated, hasPermission("retiradas.excluir"), new DeleteRetiradaController().handle);

//Rotas de solicitações (pré-retiradas)
router.post("/solicitacao", publicDataLimiter, new CreateSolicitacaoController().handle); // Pública: exige X-Paciente-Context
router.get(
    "/solicitacoes/paciente",
    publicDataLimiter,
    requirePacienteContextQuery,
    new ListSolicitacoesByPacienteController().handle
);
router.get("/solicitacoes", isAuthenticated, hasPermission("retiradas.ver"), new ListSolicitacoesController().handle);
router.get("/solicitacao/:id", isAuthenticated, hasPermission("retiradas.ver"), new GetSolicitacaoController().handle);
router.post("/solicitacao/:id/confirmar", isAuthenticated, hasPermission("retiradas.criar"), new ConfirmarSolicitacaoController().handle);
router.post("/solicitacao/:id/concluir", isAuthenticated, hasPermission("retiradas.criar"), new ConcluirDoacaoController().handle);
router.post("/solicitacao/:id/recusar", isAuthenticated, hasPermission("retiradas.editar"), new RecusarSolicitacaoController().handle);
router.delete("/solicitacao/:id", isAuthenticated, hasPermission("retiradas.excluir"), new DeleteSolicitacaoController().handle);

//Rotas de permissões (somente admin)
router.post("/permissao", isAuthenticated, isAdmin, new CreatePermissaoController().handle);
router.get("/permissoes", isAuthenticated, isAdmin, new ListPermissoesController().handle);
router.get("/permissao/:id", isAuthenticated, isAdmin, new GetPermissaoController().handle);
router.put("/permissao/:id", isAuthenticated, isAdmin, new UpdatePermissaoController().handle);
router.delete("/permissao/:id", isAuthenticated, isAdmin, new DeletePermissaoController().handle);

//Rotas de roles (somente admin)
router.post("/role", isAuthenticated, isAdmin, new CreateRoleController().handle);
router.get("/roles", isAuthenticated, isAdmin, new ListRolesController().handle);
router.get("/role/:id", isAuthenticated, isAdmin, new GetRoleController().handle);
router.put("/role/:id", isAuthenticated, isAdmin, new UpdateRoleController().handle);
router.delete("/role/:id", isAuthenticated, isAdmin, new DeleteRoleController().handle);
router.put("/role/:id/permissoes", isAuthenticated, isAdmin, new UpdateRolePermissoesController().handle);

//Rotas de permissões do usuário
router.get("/user-permissoes", isAuthenticated, new GetUserPermissoesController().handle);

//Rotas de WhatsApp
const whatsappController = new WhatsAppController();
router.get("/whatsapp/status", isAuthenticated, whatsappController.getStatus.bind(whatsappController));
router.post("/whatsapp/send", isAuthenticated, whatsappController.sendMessage.bind(whatsappController));
router.post("/whatsapp/initialize", isAuthenticated, whatsappController.initialize.bind(whatsappController));
// Webhook do WhatsApp Business API (rotas públicas, validação feita internamente)
router.get("/whatsapp/webhook", whatsappController.verifyWebhook.bind(whatsappController));
router.post("/whatsapp/webhook", whatsappController.receiveWebhook.bind(whatsappController));

export default router;