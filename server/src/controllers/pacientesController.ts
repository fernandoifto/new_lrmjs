import { Request, Response } from "express";
import { routeParam } from "../utils/parseId";
import { parsePaginationParams, paginatedResponse } from "../utils/pagination";
import { parseSortField, parseSortOrder } from "../utils/sorting";
import { CreatePacienteModel, ListPacientesModel, GetPacienteModel, GetPacienteByCPFModel, UpdatePacienteModel, DeletePacienteModel } from "../models/pacientesModels";
import { issuePacienteContextToken } from "../services/pacienteContextToken";

class CreatePacienteController {
    async handle(req: Request, res: Response) {
        try {
            const { nome, cpf, datanascimento, telefone, cartaosus } = req.body;

            const createPacienteModel = new CreatePacienteModel();
            const paciente = await createPacienteModel.execute({
                nome,
                cpf,
                datanascimento,
                telefone,
                cartaosus
            });

            const isPublic = req.path === "/paciente/public" || req.originalUrl.split("?")[0].endsWith("/paciente/public");
            if (isPublic) {
                return res.status(201).json({
                    id: paciente.id,
                    pacienteContextToken: issuePacienteContextToken(paciente.id),
                });
            }

            return res.status(201).json(paciente);
        } catch (error: any) {
            return res.status(400).json({ error: error.message });
        }
    }
}

class ListPacientesController {
    async handle(req: Request, res: Response) {
        try {
            const p = parsePaginationParams(req.query);
            const q = req.query.q ? String(req.query.q) : undefined;
            const sortBy = parseSortField(
                req.query.sortBy ? String(req.query.sortBy) : undefined,
                ["nome", "cpf", "datanascimento", "created"] as const,
                "nome"
            );
            const sortOrder = parseSortOrder(req.query.sortOrder ? String(req.query.sortOrder) : undefined);
            const listPacientesModel = new ListPacientesModel();
            const { items, total } = await listPacientesModel.execute(p, { q, sortBy, sortOrder });

            return res.status(200).json(paginatedResponse(items, total, p.page, p.pageSize));
        } catch (error: any) {
            return res.status(400).json({ error: error.message });
        }
    }
}

class GetPacienteController {
    async handle(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const getPacienteModel = new GetPacienteModel();
            const paciente = await getPacienteModel.execute(parseInt(routeParam(id)));
            const { registrarAcessoSensivel } = await import("../utils/acessoSensivel");
            await registrarAcessoSensivel({
                userId: req.user?.id,
                recurso: "paciente",
                recursoId: paciente.id,
            });

            return res.status(200).json(paciente);
        } catch (error: any) {
            return res.status(404).json({ error: error.message });
        }
    }
}

class GetPacienteByCPFController {
    async handle(req: Request, res: Response) {
        try {
            const { cpf } = req.params;

            const getPacienteByCPFModel = new GetPacienteByCPFModel();
            const paciente = await getPacienteByCPFModel.execute(routeParam(cpf));

            return res.status(200).json({
                id: paciente.id,
                pacienteContextToken: issuePacienteContextToken(paciente.id),
            });
        } catch (error: any) {
            return res.status(404).json({ error: error.message });
        }
    }
}

class UpdatePacienteController {
    async handle(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = req.body;

            const updatePacienteModel = new UpdatePacienteModel();
            const paciente = await updatePacienteModel.execute(parseInt(routeParam(id)), data);

            return res.status(200).json(paciente);
        } catch (error: any) {
            return res.status(400).json({ error: error.message });
        }
    }
}

class DeletePacienteController {
    async handle(req: Request, res: Response) {
        try {
            const { id } = req.params;

            const deletePacienteModel = new DeletePacienteModel();
            const result = await deletePacienteModel.execute(parseInt(routeParam(id)));

            return res.status(200).json(result);
        } catch (error: any) {
            return res.status(400).json({ error: error.message });
        }
    }
}

export { CreatePacienteController, ListPacientesController, GetPacienteController, GetPacienteByCPFController, UpdatePacienteController, DeletePacienteController }

