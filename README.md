# 📊 Shopify Account Order Statistics & Analytics

[![Instalar con Violentmonkey](https://img.shields.io/badge/Instalar_con-Violentmonkey-00A88F?style=for-the-badge&logo=violentmonkey&logoColor=white)](https://raw.githubusercontent.com/danielrozocom/shopify-account-statistics/main/shopify-account-statistics.user.js)
[![Versión](https://img.shields.io/badge/versión-2026.12.27.2-purple?style=for-the-badge)](shopify-account-statistics.user.js)
[![Licencia](https://img.shields.io/badge/licencia-MIT-blue?style=for-the-badge)](LICENSE)

Un Userscript avanzado para **Violentmonkey** que añade un panel completo de estadísticas, análisis financiero, fechas exactas, desglose de descuentos y filtros a la sección de historial de pedidos de cualquier cuenta de **Shopify** (`/account/orders`).

---

## ⚡ Instalación Rápida

1. Asegúrate de tener instalada la extensión **Violentmonkey** en tu navegador:
   - [Violentmonkey para Chrome / Edge / Brave / Opera](https://violentmonkey.github.io/get-it/)
   - [Violentmonkey para Firefox](https://addons.mozilla.org/es/firefox/addon/violentmonkey/)

2. Haz clic en el siguiente botón para instalar el script:

[![Instalar Userscript](https://img.shields.io/badge/🚀_Hacer_clic_aquí_para_Instalar-Userscript-00A88F?style=for-the-badge&logo=violentmonkey&logoColor=white)](https://raw.githubusercontent.com/danielrozocom/shopify-account-statistics/main/shopify-account-statistics.user.js)

3. Violentmonkey abrirá una pestaña de confirmación. Haz clic en **Confirmar instalación** (o **Instalar**).
4. ¡Listo! Abre la sección de pedidos de tu cuenta Shopify (`/account/orders`) y verás el panel de analíticas cargado automáticamente.

---

## 🔥 Características Principales

### 📈 Panel de Estadísticas & Analíticas
- **Órdenes Totales**: Conteo global y filtrado de pedidos.
- **Total Gastado**: Suma neta acumulada efectivamente pagada en la plataforma.
- **Sin Descuento**: Subtotal original bruto que se habría pagado sin promociones.
- **Total Ahorrado 🎉**: Dinero ahorrado gracias a cupones y códigos promocionales.
- **Promedio por Orden**: Valor promedio gastado por cada compra.

### 🛍️ Enlaces a Productos y Resumen en Detalle del Pedido
- En la página de detalle individual del pedido (`/account/orders/:id`), al hacer clic sobre el nombre del producto (si tiene URL online disponible), este se abre directamente en una **nueva pestaña** (`target="_blank"`), con soporte para visualización de variantes e icono identificador.
- Muestra directamente el **Total sin descuento** (lo que habrías pagado sin cupones) junto al ahorro total de la orden, además de la fecha con día de la semana, medio de pago y nota.

### 📅 Fechas Inline en Cada Tarjeta
- Muestra el día de la semana, fecha y hora exacta de cada pedido (`Sábado 15/AGO/2026 - 12:26 p.m.`) directamente en el subtítulo del pedido (`#CJ937357 · $ 24.800,00 COP · Sábado 15/AGO/2026 - 12:26 p.m.`), sin emojis redundantes ni columnas laterales que desfasen el diseño. El día de la semana también aparece en la fecha de confirmación del detalle y en el historial del reporte completo.

### 🏷️ Captura Automática de Descuentos en Segundo Plano
- **Intercepción de GraphQL API**: El script consulta en segundo plano las peticiones de GraphQL (`LineItems` / `OrderDetails`) para extraer los códigos de descuento aplicados (ej: `Cooperativa ELSP`) y los montos ahorrados en cada ítem.
- **Sin Clics Manuales**: La sincronización procesa las órdenes en segundo plano automáticamente.

### 🔍 Filtros Combinados de Fecha y Descuentos
- **Filtros de Fecha**:
  - `Todas las fechas`
  - `Este mes`
  - `Este año`
  - `Rango personalizado` (selectores de fecha inicio/fin)
- **Filtros de Descuento**:
  - `Todos los pedidos`
  - `Con cualquier descuento`
  - `Sin descuento`
  - **Desplegable Dinámico por Código**: Opciones automáticas con cada código promocional detectado en tus compras.

### ⬆️⬇️ Navegación Inteligente
- **`⬆️ Pedido más reciente`**: Desplaza la pantalla suavemente hacia la orden más reciente (arriba).
- **`⬇️ Pedido más antiguo`**: Carga automáticamente las páginas restantes en segundo plano si existen pedidos sin mostrar y se desplaza suavemente hasta la última orden de la cuenta.

### 🔄 Actualizar & 🗑️ Borrar Memoria
- **`🔄 Actualizar`**: Resincroniza en segundo plano las consultas GraphQL de detalles para refrescar cupones y montos ahorrados.
- **`🗑️ Borrar memoria`**: Limpia el almacenamiento local (`localStorage`), resetea los registros y ejecuta un nuevo escaneo completo desde cero.

---

## 🛠️ Desarrollo e Integración

### Requisitos
- Violentmonkey (última versión recomendada).
- Compatible con páginas de Cuentas de Cliente Remix/GraphQL de Shopify (`https://shopify.com/*/account/orders*`).

### Versionado (CalVer)
El userscript usa **CalVer** con sufijo secuencial (`AAAA.MM.DD.N`, por ejemplo `2026.12.27.1`): la fecha indica el día y `N` se incrementa en **cada cambio**, incluso si ocurre el mismo día, para que Violentmonkey detecte siempre la actualización. El `@namespace` es `https://violentmonkey.github.io/`.

### Arquitectura
El script está organizado en módulos con responsabilidades separadas (SOLID): estado encapsulado (`AppState`), repositorio inyectado (`LocalStorageOrderRepository`), pasarela HTTP (`BrowserHttpGateway`), servicio de autenticación, extractor puro de pedidos, estrategias registradas de filtros y ordenamiento, cadena de proveedores de detalles, vistas por sección y escapado central de HTML (`SafeHtml`).

### Repositorio Git
```bash
git clone https://github.com/danielrozocom/shopify-account-statistics.git
```

---

## 📄 Licencia

Este proyecto está bajo la Licencia [MIT](LICENSE). Creado por **Daniel Josue Rozo Vargas**.
