# AegisCloud

Plataforma em nuvem para monitoramento climático, alerta de desastres e despacho de recuperação/tratamento de bens em bairros nobres.

## Arquitetura de Containers

Orquestrada via [docker-compose.yml](file:///home/veloso/.gemini/antigravity/scratch/aegis-cloud/docker-compose.yml) na rede `aegis_net`:

| Serviço | Container | Imagem / Stack | Porta | Função |
| :--- | :--- | :--- | :--- | :--- |
| `postgres` | `aegis_postgres` | `postgres:17-alpine` | `5432` | Banco relacional principal (EF Core 10 + Npgsql) |
| `redis` | `aegis_redis` | `redis:7-alpine` | `6379` | Cache distribuído por bairro (`AegisCloud_`) |
| `api` | `aegis_api` | `.NET 10` (`net10.0`) | `8080` | API REST, Identity, BCrypt, JWT e regras de negócio |
| `web` | `aegis_web` | `Next.js 15` + `React 19` | `3000` | Interface web desacoplada em `pt-BR` |

## Segurança e Autenticação

- **ASP.NET Core Identity** com `ApplicationUser` customizado (`FullName`, `District`, `MembershipTier`).
- **BCrypt** (`BCrypt.Net-Next`, `workFactor: 12`) via `BCryptPasswordHasher` substituindo o hasher padrão.
- **JWT Bearer** para autenticação stateless nos endpoints protegidos (`POST /api/v1/incidents`).

## Escalabilidade e Agilidade

- **Cache Distribuído (Redis):** `GET /api/v1/incidents?district=...` armazena respostas por 30s e invalida a chave ao criar novos alertas.
- **AsNoTracking:** Consultas de leitura no EF Core utilizam `AsNoTracking()` para menor consumo de memória.
- **Healthchecks:** `api` só inicia após `postgres` e `redis` responderem saudáveis.

## Variáveis de Ambiente

Definidas no `docker-compose.yml` com valores padrão para desenvolvimento:
- `POSTGRES_PASSWORD` (padrão: `Aegis@2026!`)
- `JWT_KEY` (padrão: `AegisCloudSuperSecretKeyForJwtTokenGeneration2026!`)
- `NEXT_PUBLIC_API_URL` (`http://localhost:8080/api/v1`)
- `INTERNAL_API_URL` (`http://api:8080/api/v1`)

## Montagem e Execução

```bash
cd /home/veloso/.gemini/antigravity/scratch/aegis-cloud
docker compose up -d --build
```

### Observação sobre Porta `5432`
Se houver outro PostgreSQL rodando no host na porta `5432`, altere o mapeamento em `docker-compose.yml` para `"5433:5432"` (a comunicação interna entre `api` e `postgres` continua na porta `5432` da rede `aegis_net`).

### Verificação
- Healthcheck da API: `GET http://localhost:8080/health`
- Frontend: `http://localhost:3000`
