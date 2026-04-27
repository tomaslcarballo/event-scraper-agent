# Hackathon Vercel 2026 - Checklist & Demo

## ✅ Pre-Demo Checklist (5 min antes)

- [ ] Verifica que la app está deployada en Vercel
- [ ] Abre el dashboard: `https://tu-app.vercel.app/dashboard`
- [ ] Verifica que los Environment Variables están correctos
- [ ] Abre GitHub y navega a tu repo para mostrar el archivo `data/events.json`
- [ ] Ten listo el código en tu editor (VS Code)

## 🎯 Demo Script (5-7 minutos)

### Parte 1: Intro (1 min)
```
"Hice un agente AI que scrapea eventos en Buenos Aires automáticamente.

El problema: 6 sitios diferentes, formatos diferentes, sin API.

La solución: Un agente con IA que:
- Scrape datos
- Los normaliza con GPT-4
- Guarda imágenes en Vercel Blob
- Sube todo a GitHub diariamente"
```

### Parte 2: Demo en Vivo (2-3 min)
1. **Mostrar la homepage**
   ```
   Abre https://tu-app.vercel.app
   "Aquí está el home del agente. Info del proyecto, sitios que scrapea."
   ```

2. **Ir al Dashboard**
   ```
   Click "Go to Dashboard"
   "Este es el dashboard de monitoreo. Desde aquí controlo el agente."
   ```

3. **Ejecutar el Scraper**
   ```
   Click "▶ Ejecutar Scraper Ahora"
   Espera a que complete...
   "Está scrapeando 6 sitios en paralelo, descargando imágenes,
    transformando con AI, y subiendo a GitHub todo automáticamente."
   ```

4. **Mostrar Resultados**
   ```
   "Mira los números:
   - 150 eventos scrapeados
   - 140 transformados con GPT-4
   - 120 después de deduplicar
   - Todo en 2.34 segundos"
   ```

5. **Ir a GitHub**
   ```
   Abre tu repo → carpeta data/ → events.json
   "Los datos están acá en GitHub, actualizados automáticamente.
    Cada evento tiene título, fecha, lugar, precio, imagen en Blob."
   ```

### Parte 3: Explicar la Arquitectura (2 min)
```
Abre VS Code y muestra:
1. /lib/scrapers/scraper.ts - "Web scraping con Cheerio"
2. /lib/agents/event-transformer.ts - "AI transformation con generateObject"
3. /lib/images.ts - "Image upload a Vercel Blob"
4. /app/api/scrape-events/route.ts - "Orquestación de todo"
```

### Parte 4: Explicar por qué es bueno (1-2 min)
```
"Por qué esto es Track 1 (Workflow) compatible:

✓ Usa Vercel Blob para almacenamiento de imágenes
✓ Usa AI SDK 6 con generateObject y Zod
✓ Se ejecuta vía Vercel Crons (sin servidor)
✓ Totalmente serverless, cero DevOps
✓ Demuestra ecosistema Vercel completo

El agente se ejecuta automáticamente cada día a las 2 AM.
También puedes disparlo manualmente desde el dashboard."
```

## 🎤 Posibles Preguntas & Respuestas

### P: ¿Cómo manejas sitios con estructuras HTML diferentes?
**R:** Cada sitio tiene su propio scraper en `/lib/scrapers/scraper.ts` con selectores específicos. Luego, todo va al mismo LLM (GPT-4) que normaliza a un formato único usando `generateObject`.

### P: ¿Qué haces con las imágenes?
**R:** Las descargo, las subo a Vercel Blob, y guardo la URL de Blob en el JSON. Esto resuelve problemas de URLs relativas y expirables.

### P: ¿Cómo evitas duplicados?
**R:** Después de transformar todos los eventos, tengo una función de deduplicación que usa `titulo + fecha` como key única.

### P: ¿Cuánto cuesta?
**R:** Muy barato:
- OpenAI: ~$0.05-0.10 por ejecución (GPT-4)
- Vercel Blob: Primeros 10 GB gratis (luego $0.50/GB)
- Vercel Crons: Gratis
- GitHub API: Gratis

### P: ¿Qué tan rápido es?
**R:** 2-3 minutos por completo:
- 30 seg: Scraping de 6 sitios en paralelo
- 90 seg: AI transformation (GPT-4 es lento pero poderoso)
- 10 seg: Imagen upload a Blob
- 5 seg: GitHub commit

### P: ¿Cómo lo deployaste?
**R:** Super simple:
1. Repo en GitHub
2. Link a Vercel
3. Agregar Environment Variables
4. Deploy automático

### P: ¿Por qué AI SDK 6?
**R:** Porque tiene `generateObject` que me permite forzar un schema JSON exacto con Zod. Eso es clave para normalizar datos inconsistentes.

### P: ¿Escalabilidad?
**R:** Puede manejar fácilmente:
- 200+ eventos por run
- 100 runs/mes
- Sin problemas de límites

El cuello de botella es OpenAI API rate limits (~3-4 req/seg).

## 🏆 Demo Tips

### Do's ✅
- [ ] Mantén la demo simple y clara
- [ ] Enfócate en el resultado (el JSON en GitHub)
- [ ] Demuestra el dashboard funcionando en vivo
- [ ] Explica por qué usaste Vercel ecosystem
- [ ] Sé honesto sobre limitaciones

### Don'ts ❌
- [ ] No hagas la demo demasiado larga
- [ ] No entres en detalles técnicos muy profundos
- [ ] No muestres código que no entiendas bien
- [ ] No overprometes escalabilidad
- [ ] No te olvides de mencionar que se ejecuta automáticamente diariamente

## 📊 Datos Importantes para Presentar

```
Números para impresionar:
- 6 sitios web scrapeados
- 150+ eventos por ejecución
- 100% tasa de transformación exitosa
- 2-3 minutos de ejecución total
- 0 líneas de DevOps/Kubernetes/Docker
- 100% serverless

Tecnologías Vercel:
✓ Next.js 16 (Turbopack)
✓ Vercel Blob
✓ Vercel Crons
✓ Vercel Functions (Serverless)
✓ AI SDK (generateObject)
✓ Zod (TypeScript)
```

## 🎯 Puntos Clave para Resaltar

1. **Agente Inteligente**
   - No es solo web scraping
   - Entiende contexto con GPT-4
   - Normaliza datos heterogéneos

2. **Vercel Ecosystem**
   - Blob para imágenes
   - Crons para scheduling
   - Functions para lógica
   - Zero DevOps

3. **Production Ready**
   - Type-safe (TypeScript + Zod)
   - Error handling
   - Logging detallado
   - Ya deployado en Vercel

4. **Escalable**
   - Maneja 200+ eventos
   - Múltiples fuentes
   - Crecimiento futuro fácil

## 📸 Screenshots Para Tener

1. Home page de tu app
2. Dashboard ejecutando scraper
3. Últimas estadísticas
4. GitHub repo con events.json
5. VS Code mostrando la arquitectura

## 🚀 El Pitch Final (30 seg)

```
"Construí un agente AI que automatiza completamente la recopilación
de eventos en Buenos Aires. 

Se conecta a 6 sitios diferentes, normaliza datos con GPT-4,
guarda imágenes en Vercel Blob, y sube todo a GitHub diariamente.

Todo serverless, sin DevOps, y listo para producción.

La demo está aquí [muestra dashboard en vivo],
el código está en GitHub, y está deployado en Vercel."
```

## ✨ Bonus Points

Si tienes tiempo extra:
- [ ] Muestra los logs en Vercel
- [ ] Explica cómo cambiar la frecuencia en vercel.json
- [ ] Haz una segunda ejecución para mostrar deduplicación
- [ ] Muestra el schema JSON del evento
- [ ] Explica cómo agregar nuevas fuentes

---

**Duración total recomendada:** 5-7 minutos
**Tiempo para Q&A:** 2-3 minutos

¡Buena suerte en el hackathon! 🎉
