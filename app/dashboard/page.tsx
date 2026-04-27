'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';

interface ScrapeStats {
  success: boolean;
  message?: string;
  error?: string;
  stats?: {
    scraped: number;
    transformed: number;
    deduplicated: number;
    duration: string;
  };
}

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<ScrapeStats | null>(null);
  const [lastRun, setLastRun] = useState<string | null>(null);

  async function handleTriggerScrape() {
    setIsLoading(true);
    setLastRun(new Date().toLocaleString('es-AR'));

    try {
      const response = await fetch('/api/scrape-events', {
        method: 'POST',
      });

      const data = (await response.json()) as ScrapeStats;
      setLastResult(data);

      if (data.success) {
        alert('✓ Scraping completado exitosamente');
      } else {
        alert('✗ Error: ' + data.error);
      }
    } catch (error) {
      setLastResult({
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
      });
      alert('✗ Error al ejecutar el scraper');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Agente de Scraping de Eventos
          </h1>
          <p className="text-muted-foreground mt-2">
            Buenos Aires Event Scraper - Track 1: Vercel Workflow
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Control Manual</CardTitle>
            <CardDescription>
              Ejecuta el scraper bajo demanda. El scraper se ejecuta automáticamente diariamente a las 2 AM (UTC).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleTriggerScrape}
              disabled={isLoading}
              size="lg"
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Spinner className="mr-2" />
                  Ejecutando...
                </>
              ) : (
                '▶ Ejecutar Scraper Ahora'
              )}
            </Button>
          </CardContent>
        </Card>

        {lastRun && (
          <Card>
            <CardHeader>
              <CardTitle>Última Ejecución</CardTitle>
              <CardDescription>{lastRun}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {lastResult?.success ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                    <span className="text-sm font-medium">Estado</span>
                    <span className="text-green-700">✓ Exitoso</span>
                  </div>
                  {lastResult.stats && (
                    <>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm">Eventos scrapeados</span>
                        <span className="font-semibold">{lastResult.stats.scraped}</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm">Eventos transformados</span>
                        <span className="font-semibold">{lastResult.stats.transformed}</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm">Eventos finales (deduplicados)</span>
                        <span className="font-semibold">{lastResult.stats.deduplicated}</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm">Duración</span>
                        <span className="font-semibold">{lastResult.stats.duration}</span>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                  <span className="text-sm font-medium">Estado</span>
                  <span className="text-red-700">✗ Error: {lastResult?.error}</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Arquitectura</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <h4 className="font-semibold mb-1">Flujo de Ejecución:</h4>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                <li>Scrape de 6 sitios web simultáneamente (Cheerio)</li>
                <li>Descarga de imágenes desde cada evento</li>
                <li>Subida de imágenes a Vercel Blob</li>
                <li>Transformación con AI (GPT-4) a JSON estructurado</li>
                <li>Deduplicación de eventos</li>
                <li>Subida a GitHub (Octokit)</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Tecnologías:</h4>
              <div className="text-muted-foreground space-y-1">
                <div>✓ Vercel Blob - Almacenamiento de imágenes</div>
                <div>✓ AI SDK 6 - Transformación inteligente</div>
                <div>✓ Cheerio - Web scraping</div>
                <div>✓ Octokit - GitHub integration</div>
                <div>✓ Zod - Validación de esquemas</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sitios Scrapeados</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• nicetoclub.com/agenda/</li>
              <li>• luma.com/discover</li>
              <li>• turismo.buenosaires.gob.ar</li>
              <li>• feverup.com/es/buenos-aires</li>
              <li>• bairessecreta.com</li>
              <li>• tickets.latangente.com.ar</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
