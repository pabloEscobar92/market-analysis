# Bitcoin Daily Intelligence

Web estática con frontend separado, procesamiento Python y datos JSON. No necesita servidor permanente.

## Instalación en GitHub
1. Copia el contenido a un repositorio con rama principal `main` (adapta deploy.yml si usas otra).
2. Crea una clave en https://platform.openai.com/api-keys y activa la facturación de API (independiente de Plus).
3. En Settings > Secrets and variables > Actions añade OPENAI_API_KEY.
4. En Settings > Pages selecciona GitHub Actions como fuente.
5. En Actions ejecuta Bitcoin daily update > Run workflow. El workflow guarda el JSON, hace commit y despliega explícitamente. La rama debe permitir commits del token de Actions.
6. Deploy frontend permite publicar sin consumir API.

La tarea diaria se programa a las 07:00 UTC (08:00 invierno, 09:00 verano en España peninsular). GitHub puede retrasar ejecuciones programadas. El histórico usa fechas UTC.

## Prueba local (desde la raíz)
```sh
mkdir -p dist
cp -r frontend/. dist/
cp -r data dist/data
python -m http.server 8000 --directory dist
```
Abre http://localhost:8000. Para generar datos instala `pip install -r backend/requirements.txt`, exporta OPENAI_API_KEY en tu terminal y ejecuta `python backend/main.py`. OPENAI_MODEL es opcional; .env.example es una referencia, no se carga automáticamente. Vuelve a copiar data a dist tras actualizar.

## Límites
La búsqueda web no garantiza cobertura de X. Los tweets no accesibles se omiten; no hay API de X integrada. La validación comprueba formato, fechas y dominio de tweets, no verifica independientemente el contenido ni la existencia de cada URL. Revisa las fuentes antes de confiar en los informes. No se incluyen noticias inventadas: el estado inicial está vacío. El histórico se guarda pero la interfaz inicial solo muestra el último informe. La API tiene coste variable. Nunca publiques claves. Los archivos del repositorio son visibles si este es público.
