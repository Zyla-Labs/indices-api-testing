# Reporte Mochawesome + Vercel (GitHub Actions)

## Variables de entorno (un solo archivo)

Todas las API keys y opciones viven en **`cypress.env.json`** (no se sube a Git).

```bash
cp cypress.env.example.json cypress.env.json
# Editar cypress.env.json con las keys reales
```

Plantilla: `cypress.env.example.json`

## Secrets en GitHub (solo 2 obligatorios + 1 opcional)

| Secret | Contenido |
|--------|-----------|
| **`CYPRESS_ENV_JSON`** | El JSON **completo** de `cypress.env.json` (keys + rate limit). Copiar/pegar el archivo entero. |
| **`VERCEL_TOKEN`** | Token de Vercel para el deploy del reporte |
| `SLACK_WEBHOOK_URL` | Opcional — notificación al terminar |

No hace falta crear un secret por plan (`API_KEY_PRO`, etc.).

### Crear `CYPRESS_ENV_JSON`

1. Completá `cypress.env.json` en local.
2. Copiá todo el contenido del archivo.
3. GitHub → repo → **Settings → Secrets and variables → Actions → New repository secret**
4. Name: `CYPRESS_ENV_JSON`, Value: pegar el JSON (una sola línea o formateado, ambos valen).

## CI

Workflow: `.github/workflows/api-tests-report.yml`

- Escribe `cypress.env.json` desde `CYPRESS_ENV_JSON`
- **Cron:** lun–vie 9:00 ARG (`0 12 * * 1-5` UTC)
- **Reporte:** https://indices-api-tests.vercel.app/index.html

## Local

```bash
npm install
cp cypress.env.example.json cypress.env.json   # primera vez
npm run test:report
npm run report:publish
```

Sin rate limit en local:

```bash
npx cypress run --env SKIP_RATE_LIMIT=true
```

## Rate limiting

240 req/min por `access_key` (~250 ms entre calls). Ver `cypress.env.example.json`.

## URL en fallos

Los tests fallidos incluyen `Request URL: ...` con `access_key=REDACTED`.
