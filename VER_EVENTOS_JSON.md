# Dónde Ver Tu JSON de Eventos

## 3 Formas de Ver los Eventos Scrapeados

### 1️⃣ En GitHub (Oficial - Lo que cuenta)

Una vez que el agente se ejecuta en Vercel, actualiza tu repositorio:

```
https://github.com/tomaslcarballo/quesehace/blob/main/data/eventos.json
```

Este es el archivo que tu página web `quesehace` consume.

---

### 2️⃣ Localmente Mientras Desarrollas

Cuando ejecutas el scraper, además de subir a GitHub, también guarda copias locales:

```
/public/data/eventos-latest.json     ← Última ejecución
/public/data/eventos-TIMESTAMP.json  ← Historiales
```

**Para verlas:**

Durante desarrollo:
```bash
pnpm dev
```

Luego abre en navegador:
```
http://localhost:3000/data/eventos-latest.json
```

Verás el JSON completo con todos los eventos.

---

### 3️⃣ En el Dashboard de Vercel

Abre tu dashboard después de deployar:

```
https://tu-proyecto-xxx.vercel.app/dashboard
```

Click "Ejecutar Scraper Ahora" y verás:
- Cantidad de eventos scrapeados
- Cantidad transformados
- Cantidad finales (después de deduplicación)
- Link al JSON: `/data/eventos-latest.json`

---

## El Flujo Completo

```
Ejecutas el scraper
        ↓
    Step 1: Scraping (6 webs)
        ↓
    Step 2: AI Transformation
        ↓
    Step 3: Image Processing
        ↓
    Step 4: Deduplicación
        ↓
    Step 5: Sube a GitHub (tomaslcarballo/quesehace/data/eventos.json)
        ↓
    Step 6: Guarda localmente (/public/data/eventos-latest.json)
        ↓
    ✅ Listo para consumir en tu web
```

---

## Qué Verás en el JSON

Cada evento tiene este formato (exactamente como lo especificaste):

```json
[
  {
    "titulo": "Evento name",
    "fechaInicio": "2026-04-25",
    "fechaFin": "2026-04-25",
    "categoria": "Musica",
    "lugar": "San Telmo, Buenos Aires",
    "horario": "22:00",
    "precio": "500",
    "imagen": "https://blob.vercel-storage.com/xxxxx", // De Vercel Blob
    "url": "https://original-website.com/evento"
  },
  { ... más eventos }
]
```

---

## Cómo tu Web lo Consume

En tu código de `quesehace`, puedes hacer:

```javascript
// Opción 1: Fetch directo desde GitHub
const response = await fetch(
  'https://raw.githubusercontent.com/tomaslcarballo/quesehace/main/data/eventos.json'
);
const eventos = await response.json();

// Opción 2: Si lo alojas localmente
const response = await fetch('/data/eventos.json');
const eventos = await response.json();

// Luego renderizar
eventos.forEach(evento => {
  console.log(evento.titulo, evento.fecha);
});
```

---

## Resumen

| Ubicación | Cuándo | Para qué |
|-----------|--------|---------|
| `/public/data/eventos-latest.json` | Durante desarrollo | Debug local |
| `https://github.com/tomaslcarballo/quesehace/data/eventos.json` | Siempre | Fuente oficial |
| Dashboard de Vercel | Monitoring | Ver estadísticas |

---

**El flujo es automático. Solo deployea, agrega variables de entorno, y listo.**
