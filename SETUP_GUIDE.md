# Guía de Setup - Agente de Scraping de Eventos BA

Sigue estos pasos para tener el agente funcionando en Vercel en 10 minutos.

## 📋 Prerrequisitos

- [ ] Cuenta en Vercel (vercel.com)
- [ ] GitHub token personal (github.com/settings/tokens)
- [ ] OpenAI API key (platform.openai.com/api-keys)
- [ ] Tu repositorio en GitHub donde guardar los eventos

## 🚀 Paso 1: Preparar tu Repositorio en GitHub

```bash
# En tu repo de eventos, crea la carpeta para los eventos
mkdir -p data

# Sube un commit inicial
git add .
git commit -m "Initial commit"
git push origin main
```

## 🔑 Paso 2: Obtener las Claves de API

### A. OpenAI API Key
1. Ve a https://platform.openai.com/api-keys
2. Click en "Create new secret key"
3. Copia la clave (la verás una sola vez)
4. Guárdala en un lugar seguro: `sk-...`

### B. GitHub Personal Access Token
1. Ve a https://github.com/settings/tokens
2. Click en "Generate new token (classic)"
3. Dale estos permisos:
   - ☑️ `repo` (acceso completo a repositorios)
4. Copia el token: `ghp_...`

### C. Vercel Blob Token
- Este se genera automáticamente cuando depliegas en Vercel
- No necesitas hacer nada ahora

## 📦 Paso 3: Deploy en Vercel

### Opción A: Desde Vercel Dashboard (Recomendado)

1. Ve a https://vercel.com/new
2. Selecciona "Import Git Repository"
3. Pega la URL de tu repo GitHub
4. En "Environment Variables", agrega:
   ```
   OPENAI_API_KEY=sk-your-key-here
   GITHUB_TOKEN=ghp_your-token-here
   GITHUB_REPO=tuusuario/tu-repo
   GITHUB_PATH=data/events.json
   ```
5. Click en "Deploy"
6. Espera a que termine (~2 min)

### Opción B: Desde CLI

```bash
# Instala Vercel CLI si no lo tienes
npm i -g vercel

# Autentica
vercel login

# Deploy con variables de entorno
vercel --env OPENAI_API_KEY=sk-... --env GITHUB_TOKEN=ghp_...
```

## ✅ Paso 4: Verificar la Instalación

1. Ve a tu app en Vercel (ej: `https://zero-to-agent.vercel.app`)
2. Deberías ver la página de inicio
3. Click en "Go to Dashboard"
4. Click en "▶ Ejecutar Scraper Ahora"
5. Espera a que complete (puede tomar 2-3 minutos)
6. Deberías ver estadísticas de éxito

## 🔄 Paso 5: Verificar que se Guardó en GitHub

1. Ve a tu repositorio en GitHub
2. Abre la carpeta `data/`
3. Deberías ver un archivo `events.json`
4. Click en el archivo para ver el contenido
5. Deberías ver un array de eventos con formato correcto

## 📅 Paso 6: Configurar Ejecución Automática Diaria

Los Crons de Vercel se activan automáticamente cuando depliegas.

El agente se ejecutará:
- **Hora**: 2 AM UTC (normalmente 10 PM o 11 PM en Argentina, dependiendo del horario de verano)
- **Frecuencia**: Diariamente
- **Qué hace**: Scrape automático, transforma con AI, sube a GitHub

Para cambiar la hora, edita `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/scrape-events",
      "schedule": "0 2 * * *"  // Cambiar aquí
    }
  ]
}
```

Ejemplos:
- `0 2 * * *` → 2 AM UTC todos los días
- `0 18 * * *` → 6 PM UTC todos los días
- `0 23 * * *` → 11 PM UTC todos los días
- `*/30 * * * *` → Cada 30 minutos

Luego haz push y Vercel actualiza automáticamente.

## 🎯 Paso 7: Monitorear el Agente

### Dashboard Manual
Accede a `https://tu-app.vercel.app/dashboard` en cualquier momento para:
- Ver la última ejecución
- Ejecutar manualmente el scraper
- Ver estadísticas

### Logs en Vercel
```bash
# Ver logs en tiempo real
vercel logs https://tu-app.vercel.app/api/scrape-events

# O desde el dashboard: Settings → Deployments → Logs
```

## 🐛 Resolución de Problemas

### Error: "OPENAI_API_KEY is not set"
```
✗ Solución: Ve a Vercel Settings → Environment Variables
            y agrega OPENAI_API_KEY
```

### Error: "GitHub token invalid"
```
✗ Solución: Verifica que el token sea válido y no haya expirado
            Regenera uno nuevo en github.com/settings/tokens
```

### Error: "No events found"
```
✗ Posible: Los sitios web cambiaron su HTML
✓ Solución: Los selectores en /lib/scrapers/scraper.ts
            pueden necesitar actualizarse manualmente
```

### Error: "Blob token not found"
```
✗ Solución: Asegúrate de que Vercel Blob esté habilitado
            en el proyecto
```

## 📊 Entendiendo el Output

El archivo `events.json` en GitHub tendrá este formato:

```json
[
  {
    "titulo": "Noche Electrónica Niceto Club",
    "fechaInicio": "2026-04-26",
    "fechaFin": "2026-04-26",
    "categoria": "Música",
    "lugar": "Niceto Club, Almagro",
    "horario": "23:00 - 05:00",
    "precio": "Entrada: $500",
    "imagen": "https://blob.vercel-storage.com/event-1234-abcd.jpg",
    "url": "https://nicetoclub.com/evento/123",
    "fuente": "nicetoclub.com"
  }
]
```

Las imágenes están en Vercel Blob (URLs permanentes, no expiran).

## 🎓 Aprendizaje & Mejoras

Si quieres mejorar el agente:

1. **Cambiar modelo AI**: Edit `lib/agents/event-transformer.ts`
   ```typescript
   model: openai('gpt-3.5-turbo')  // O otro modelo
   ```

2. **Ajustar categorías**: Edit la categorización en el prompt
   ```typescript
   const prompt = `...`  // Modifica las categorías aquí
   ```

3. **Agregar más fuentes**: Edit `lib/scrapers/scraper.ts`
   ```typescript
   // Agrega una nueva función scraperNuevoSitio()
   ```

4. **Cambiar frecuencia**: Edit `vercel.json`
   ```json
   "schedule": "0 12 * * *"  // Nueva hora
   ```

## 💡 Tips Finales

- **Seguridad**: Nunca commitees las API keys al repo. Úsalas solo en Vercel Environment Variables.
- **Testing**: El endpoint `/api/scrape-events` acepta GET y POST, puedes testearlo directamente.
- **Costo**: OpenAI cobra por tokens usados (~$0.01-0.05 por ejecución con GPT-4).
- **Imágenes**: Todas se guardan en Vercel Blob automáticamente (10 GB gratis/mes).

## 🎉 ¡Listo!

Tu agente está configurado y listo. 

- Visita el dashboard: `https://tu-app.vercel.app/dashboard`
- Ejecuta manualmente el primer scrape
- Verifica que los eventos aparezcan en GitHub
- Listo para competir en el hackathon 🚀

---

¿Preguntas? Revisa `AGENT_README.md` para documentación técnica completa.
