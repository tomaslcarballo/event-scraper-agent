# Quick Start - 5 Minutos para Deploy

## 🚀 El Plan (Super Simple)

```
1. Agrega Environment Variables (30 seg)
2. Deploy a Vercel (1 min)
3. Abre dashboard y ejecuta scraper (1 min)
4. Verifica que los datos lleguen a GitHub (1 min)
5. ¡Listo! El agente se ejecuta automáticamente todos los días
```

## 1️⃣ Obtén tu Clave de GitHub

**¡NO necesitas OpenAI API Key!** Usamos el **Vercel AI Gateway** que proporciona acceso automático.

### GitHub (para subir eventos)
1. Ve a https://github.com/settings/tokens
2. "Generate new token (classic)"
3. Marca: ✅ `repo`
4. Copia: `ghp_...`

## 2️⃣ Deploy a Vercel

```bash
# A. Si quieres usar Git (recomendado)
git push origin main
# Vercel automáticamente va a deployar

# B. Si quieres usar CLI
vercel --prod
```

## 3️⃣ Agrega Variables de Entorno

En el dashboard de Vercel, ve a **Settings → Environment Variables** y agrega:

```
GITHUB_TOKEN = ghp-tu-token
GITHUB_REPO = tuusuario/tu-repo
GITHUB_PATH = data/events.json
```

**Nota:** No necesitas OPENAI_API_KEY. El AI Gateway está automáticamente disponible en Vercel.

Después de agregar, redeploy automáticamente hace git push.

## 4️⃣ Abre tu App

Tu app debería estar en:
```
https://zero-to-agent-xxxx.vercel.app
```

Ve al dashboard:
```
https://zero-to-agent-xxxx.vercel.app/dashboard
```

## 5️⃣ Ejecuta el Scraper Manualmente

1. Click en "▶ Ejecutar Scraper Ahora"
2. Espera 2-3 minutos
3. Deberías ver estadísticas de éxito

## 6️⃣ Verifica GitHub

1. Ve a tu repo en GitHub
2. Abre carpeta `data/`
3. Abre `events.json`
4. ¡Deberías ver un array de eventos!

## 🎉 ¡Listo!

El agente ahora:
✅ Se ejecuta automáticamente cada día a las 2 AM
✅ Puedes disparlo manualmente desde el dashboard
✅ Sube eventos a GitHub automáticamente
✅ Almacena imágenes en Vercel Blob

## 📊 Comandos Útiles

```bash
# Ver logs en Vercel
vercel logs https://tu-app.vercel.app/api/scrape-events

# Trigger manualmente (sin UI)
curl -X POST https://tu-app.vercel.app/api/scrape-events

# Check environment variables locales
cat .env.local

# Rebuild local
pnpm build

# Dev local
pnpm dev
```

## 🔧 Troubleshooting Rápido

**Error: "OPENAI_API_KEY is not set"**
```
→ Ve a Vercel Settings → Environment Variables
→ Agrega OPENAI_API_KEY
→ Redeploy (git push)
```

**Error: "GitHub token invalid"**
```
→ Genera nuevo token en github.com/settings/tokens
→ Verifica que tenga scope 'repo'
→ Actualiza GITHUB_TOKEN en Vercel
```

**No aparecen eventos en GitHub**
```
→ Abre el dashboard y ejecuta manualmente
→ Revisa si hay errores en los logs
→ Verifica que GITHUB_REPO está en formato owner/repo
```

**Las imágenes no se ven**
```
→ Son normales las URLs de Blob (blob.vercel-storage.com)
→ Si no cargan, verifica BLOB_READ_WRITE_TOKEN en Vercel
```

## 📚 Documentación Completa

- **AGENT_README.md** - Documentación técnica completa
- **SETUP_GUIDE.md** - Guía paso a paso detallada
- **PROJECT_SUMMARY.md** - Resumen del proyecto
- **HACKATHON_CHECKLIST.md** - Cómo presentar en hackathon

## 💬 Preguntas Frecuentes

**P: ¿Cuánto cuesta?**
R: Casi nada. OpenAI ~$0.10/día, el resto es free tier.

**P: ¿Qué tan rápido es?**
R: 2-3 minutos por ejecución completa.

**P: ¿Puede manejar 1000 eventos?**
R: Sí, fácilmente. El límite es OpenAI API rate limits.

**P: ¿Se ejecuta automáticamente?**
R: Sí, diariamente a las 2 AM UTC (configurable en vercel.json).

**P: ¿Necesito servidor?**
R: No, es completamente serverless en Vercel.

---

## 🎯 Próximas Palabras

Ahora que tienes el agente funcionando:

1. **Para hackathon:**
   - Ve a HACKATHON_CHECKLIST.md
   - Prepara tu demo

2. **Para mejorar:**
   - Agrega más fuentes en `/lib/scrapers/scraper.ts`
   - Cambia la categorización en `/lib/agents/event-transformer.ts`
   - Ajusta la frecuencia en `vercel.json`

3. **Para producción:**
   - Agrega caché con Upstash Redis
   - Implementa búsqueda full-text
   - Crea un frontend para los usuarios

---

**¡Felicidades! 🎉 Tu agente AI está listo para el hackathon.**
