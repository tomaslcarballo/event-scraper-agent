# Vercel AI Gateway - Documentación

Este proyecto usa el **Vercel AI Gateway** para acceso cero-configuración a modelos de AI.

## ¿Qué es el AI Gateway?

El Vercel AI Gateway proporciona:
- **Zero-config access** a múltiples proveedores de AI
- **Una sola URL endpoint** para todos los modelos
- **Fallbacks automáticos** si un proveedor no responde
- **Rate limiting y observability** incorporados
- **Sin gestión de API keys** individuales

## Modelos Disponibles

Con el AI Gateway puedes usar:

- **OpenAI**: `openai/gpt-4-turbo`, `openai/gpt-4-mini`, `openai/gpt-3.5-turbo`
- **Anthropic**: `anthropic/claude-opus-4.6`, `anthropic/claude-sonnet-4-6`
- **Google**: `google/gemini-3-flash`, `google/gemini-3-pro`
- **Fireworks**: `fireworks/llama-v3-70b`

## Cambiar de Modelo

Para cambiar a otro modelo, edita `lib/agents/event-transformer.ts`:

```typescript
// Cambiar de línea:
model: 'openai/gpt-4-turbo',

// A uno de estos:
model: 'anthropic/claude-sonnet-4-6',      // Claude más rápido
model: 'google/gemini-3-flash',             // Google Gemini
model: 'anthropic/claude-opus-4.6',         // Claude más potente
```

**Recomendación:** Para este hackathon usamos `openai/gpt-4-turbo` porque es muy bueno con datos estructurados en español.

## ¿Dónde se Configura?

**Buena noticia:** ¡No se configura nada! El AI Gateway es automáticamente disponible en:
- Desarrollo local (con `pnpm dev`)
- Vercel production (sin env vars especiales)
- Otros hosts (si tienen soporte para Vercel AI Gateway)

## Costos

El AI Gateway usa el plan de **Vercel** y los costos se cobran según uso:
- Aproximadamente **$0.01 - $0.03 por llamada** dependiendo del modelo
- Este proyecto hace ~1 llamada AI por evento scrapeado
- ~150 eventos = ~$1.50 - $4.50 por ejecución

## Ventajas vs Géstionar API Keys Propias

| Aspecto | API Key Propia | AI Gateway |
|--------|---|---|
| Gestión de claves | ❌ Complejo | ✅ Automático |
| Fallbacks | ❌ Debes implementar | ✅ Automático |
| Rate limiting | ❌ Debes manejar | ✅ Automático |
| Observability | ❌ Necesitas herramientas | ✅ Incorporado |
| Soportar múltiples modelos | ❌ Complicado | ✅ Trivial |
| Seguridad | ❌ Riesgo de exposure | ✅ Seguro |

## Documentación Oficial

- [Vercel AI Gateway Docs](https://sdk.vercel.ai)
- [AI SDK v6 Docs](https://sdk.vercel.ai)
- [Providers Disponibles](https://sdk.vercel.ai/providers)

## Debugging

Si necesitas ver qué modelo se está usando:

```typescript
// En event-transformer.ts
console.log('[v0] Usando modelo:', 'openai/gpt-4-turbo');
```

## Cambiar en Producción

Para cambiar el modelo en producción:
1. Edita `lib/agents/event-transformer.ts`
2. Haz git push
3. Vercel redeploy automático
4. ¡Listo! El nuevo modelo se usa en la siguiente ejecución

Sin cambios en environment variables.

---

**Resumen:** El AI Gateway te quita toda la complejidad de gestionar APIs individuales. Perfecto para hackathons.
