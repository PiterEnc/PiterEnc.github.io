# Control de Gastos 💰

Aplicación web progresiva (PWA) para el control de gastos personales. Funciona 100% offline y se puede instalar como una app nativa en tu móvil.

## Características

- 📊 **Dashboard Visual**: Gráfico de barras (últimos 6 meses) y donut de categorías.
- 📱 **PWA & Offline**: Instálala en tu móvil y úsala sin internet.
- 🎬 **Categorías Dinámicas**:
  - **Plataforma**: Desplegable para Netflix, Amazon, HBO, etc.
  - **Bizum**: Campo para el nombre del destinatario.
  - **Compras**: Campo para detalles.
- 🔒 **Privacidad Total**: Los datos se guardan en tu dispositivo (LocalStorage).
- 🌑 **Modo Oscuro**: Soporte automático según tu sistema.

## Archivos del Proyecto

El proyecto consta de los siguientes archivos esenciales para subir a tu repositorio:

- `index.html`: Estructura y Vistas.
- `styles.css`: Estilos y Tema.
- `app.js`: Lógica, Gráficos y Base de Datos local.
- `manifest.json`: Configuración PWA.
- `sw.js`: Service Worker (Offline).
- `icon-192.png` & `icon-512.png`: Iconos de la app.

## Cómo Instalar (Móvil)

1. Sube estos archivos a un host web (ej. GitHub Pages).
2. Abre la URL en tu navegador móvil (Chrome/Safari).
3. Selecciona "Añadir a pantalla de inicio".
4. ¡Listo! La app aparecerá en tu menú y funcionará sin conexión.

## Despliegue en GitHub Pages

1. Crea un repositorio en GitHub.
2. Sube todos los archivos listados arriba.
3. Ve a **Settings > Pages**.
4. En **Source**, selecciona `main` branch.
5. Guarda y espera a que te den el link de tu app.
