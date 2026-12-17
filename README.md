# calculadorascuadra.com

Web estática de calculadoras "Cuadra".

- `src/index.html`: copia de la web (fuente de estilos, motor y calculadoras base).
- `gen.json`: calculadoras generadas incluidas al empezar.
- `calcs.json`: todas las calculadoras publicadas por la Fábrica. Se actualiza con el botón **Descargar para la web** del panel y se sube aquí.
- `gen.js`: genera la web en `out/`.

## Despliegue (GitHub Pages, desde 2026-12-17)
- `.github/workflows/pages.yml` compila con `node gen.js https://calculadorascuadra.com` y publica `out/`.

### Antes
- Configurado en `netlify.toml`. Variable opcional `CF_BEACON_TOKEN` para Cloudflare Web Analytics.

- Comando de compilación: `node gen.js https://calculadorascuadra.com`
- Directorio de salida: `out`
