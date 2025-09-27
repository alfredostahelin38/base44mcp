import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- "Banco" em memória só para demo ---
const db = {
  projetos: [
    { id: "p-001", nome: "Site Base44", status: "ativo" },
    { id: "p-002", nome: "MCP Demo", status: "em_deploy" }
  ],
  deploys: {
    "p-001": { ambiente: "prod", url: "https://example.com", versao: "1.0.0", atualizadoEm: new Date().toISOString() },
    "p-002": { ambiente: "staging", url: "https://staging.example.com", versao: "0.9.0", atualizadoEm: new Date().toISOString() }
  }
};

// --- Healthcheck ---
app.get("/health", (_req, res) => res.json({ ok: true }));

// --- Manifest MCP ---
const manifest = {
  schema_version: "v1",
  name_for_human: "Base44 MCP",
  name_for_model: "base44_mcp",
  description_for_human: "Ferramentas para projetos Base44 (listar, criar, ver status de deploy).",
  description_for_model: "Expose ferramentas para listar e criar projetos e consultar status de deploy na Base44.",
  auth: { type: "none" },
  tools: [
    {
      name: "listar_projetos",
      description: "Lista projetos da Base44. Opcional: filtrar por status (ativo, em_deploy, pausado).",
      input_schema: {
        type: "object",
        properties: { status: { type: "string", enum: ["ativo", "em_deploy", "pausado"] } },
        additionalProperties: false
      }
    },
    {
      name: "criar_projeto",
      description: "Cria um novo projeto com um nome.",
      input_schema: {
        type: "object",
        properties: { nome: { type: "string", minLength: 1 } },
        required: ["nome"],
        additionalProperties: false
      }
    },
    {
      name: "status_deploy",
      description: "Retorna status de deploy de um projeto pelo id.",
      input_schema: {
        type: "object",
        properties: { id: { type: "string", minLength: 1 } },
        required: ["id"],
        additionalProperties: false
      }
    }
  ]
};

app.get("/manifest", (_req, res) => res.json(manifest));

// --- Execução de ferramentas ---
app.post("/tool/:name", (req, res) => {
  const { name } = req.params;
  const args = req.body?.arguments ?? req.body ?? {};

  try {
    let result;

    if (name === "listar_projetos") {
      const { status } = args;
      let list = db.projetos;
      if (status) list = list.filter((p) => p.status === status);
      result = { projetos: list };

    } else if (name === "criar_projeto") {
      const { nome } = args;
      if (!nome || typeof nome !== "string") throw new Error("nome é obrigatório");
      const id = "p-" + String(db.projetos.length + 1).padStart(3, "0");
      const novo = { id, nome, status: "em_deploy" };
      db.projetos.push(novo);
      db.deploys[id] = {
        ambiente: "staging",
        url: `https://staging.base44.example/${id}`,
        versao: "0.1.0",
        atualizadoEm: new Date().toISOString()
      };
      result = { ok: true, projeto: novo };

    } else if (name === "status_deploy") {
      const { id } = args;
      const proj = db.projetos.find((p) => p.id === id);
      if (!proj) throw new Error("projeto não encontrado");
      result = { id, status: proj.status, deploy: db.deploys[id] || null };

    } else {
      return res.status(404).json({ error: "tool não encontrada" });
    }

    // Resposta padronizada para clientes MCP/HTTP tools
    res.json({ content: JSON.stringify(result), data: result });
  } catch (err) {
    res.status(400).json({ error: String(err.message || err) });
  }
});

app.listen(PORT, () => {
  console.log(`Base44 MCP listening on :${PORT}`);
});
