# Base44 MCP (Express)

Servidor HTTP simples no padrão MCP, com endpoints:

- `GET /health` → `{"ok": true}`
- `GET /manifest` → Manifest MCP com ferramentas
- `POST /tool/listar_projetos` → Lista projetos (opcional: `{"status":"ativo|em_deploy|pausado"}`)
- `POST /tool/criar_projeto` → Cria projeto (`{"nome":"..."}`)
- `POST /tool/status_deploy` → Status de deploy (`{"id":"p-001"}`)

## Rodando localmente

```bash
npm install
npm start
# abre http://localhost:3000/health
```

Testes rápidos:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/manifest

curl -X POST http://localhost:3000/tool/listar_projetos   -H "Content-Type: application/json" -d '{}'

curl -X POST http://localhost:3000/tool/criar_projeto   -H "Content-Type: application/json" -d '{"nome":"Projeto X"}'

curl -X POST http://localhost:3000/tool/status_deploy   -H "Content-Type: application/json" -d '{"id":"p-001"}'
```

## Deploy (Railway)

1) Crie um repo no GitHub com estes arquivos.  
2) No Railway, crie um **New Project → Deploy from GitHub Repo** e selecione o repo.  
3) Railway detecta Node e roda `npm install` + `npm start`.  
4) A app precisa escutar `process.env.PORT` (já está implementado).  
5) Quando o deploy ficar verde, use a URL pública: `https://...railway.app/manifest`.

## Usando num cliente MCP

Configure seu cliente (ex.: seu chat anterior) para apontar o **Manifest URL** para `https://SEU_DOMINIO/manifest`.  
A ferramenta vai expor `listar_projetos`, `criar_projeto` e `status_deploy`.

---

*Gerado em 2025-09-27T15:42:58.575902*
