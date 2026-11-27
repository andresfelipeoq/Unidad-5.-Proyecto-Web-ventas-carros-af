# 🚗 Ventas de carros AF

Página web dinámica de venta de vehículos. Hecha con **HTML, CSS, JavaScript y Bootstrap 5**.

## Funciones
- Catálogo dinámico generado desde `js/data.js`
- Búsqueda, filtros (marca, tipo, estado, precio) y ordenamiento
- Detalle del vehículo en ventana modal
- Favoritos guardados en el navegador (localStorage)
- Calculadora de financiación
- Formulario de contacto por WhatsApp
- Modo claro / oscuro y diseño responsive

## Estructura
```
ventas-carros-af/
├── index.html
├── css/styles.css
├── js/data.js   ← aquí editas los carros
├── js/app.js
└── README.md
```

## Probar en local
1. Abre la carpeta en Visual Studio Code.
2. Instala la extensión **Live Server** y haz clic en *Go Live* (o abre `index.html` en el navegador).

## Personalizar
- Carros: edita el arreglo `CARROS` en `js/data.js`.
- WhatsApp: cambia `WHATSAPP` en `js/app.js` (con indicativo, sin +).
- Teléfono, correo y dirección: en la sección `#contacto` de `index.html`.

## Publicar en GitHub
```bash
git init
git add .
git commit -m "Primer commit: Ventas de carros AF"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/ventas-carros-af.git
git push -u origin main
```
Luego en GitHub: **Settings → Pages → Deploy from a branch → main / (root) → Save**.
Tu sitio quedará en `https://TU_USUARIO.github.io/ventas-carros-af/`.

## Licencia
MIT
