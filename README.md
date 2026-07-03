# Baby Helena Shop - Catálogo demo estático

Tienda estática de demostración para productos de bebé. Permite navegar un catálogo referencial, filtrar productos, usar carrito persistente y simular un checkout sin cargos reales.

## Características

- Catálogo separado en `products.js` con categorías, stock demo, despacho referencial e imágenes remotas.
- Carrito accesible con controles de cantidad, persistencia en `localStorage` y manejo de errores si el navegador bloquea almacenamiento.
- Checkout demo con aviso visible de que no procesa pagos reales.
- Cuentas demo para clientes nuevos e inicio de sesión para revisar pedidos asociados al email.
- Acceso demo de dueño/administrador para editar banner, textos, fotos, productos, precios, stock y estados de pedidos.
- Base preparada para enviar pedidos a un backend propio mediante `checkout.mode = "backend"` y `checkout.backendEndpoint`.
- CSP más estricta, sin `unsafe-inline`, sin handlers inline y sin scripts externos de pago cargados en el frontend.
- Render dinámico con DOM APIs para reducir uso innecesario de `innerHTML`.

## Cuentas y panel administrador

Todo el sistema de cuentas es demostrativo y guarda datos en `localStorage` del navegador.

- Los clientes pueden crear cuenta e iniciar sesión para ver el estado de pedidos demo hechos con su email.
- El dueño puede iniciar sesión con el acceso demo:
  - Email: `admin@babyhelena.cl`
  - Contraseña: `AdminDemo2026!`
- El panel administrador permite modificar contenido visible de la página, agregar/eliminar productos, cambiar precios, stock, categorías, fotos y estados de pedidos.

Para producción, reemplaza este flujo por autenticación real con backend, base de datos, roles, sesiones seguras y auditoría de cambios. No uses credenciales ni contraseñas reales en este frontend estático.

## Estado de pagos

Esta versión no integra Webpay ni procesa tarjetas. Un sitio estático no debe manejar credenciales de Transbank ni confirmar pagos por sí solo.

Para una integración real:

1. Crea un backend seguro con credenciales de Transbank en variables de entorno del servidor.
2. Genera transacciones Webpay desde el backend.
3. Redirige al usuario al flujo oficial de pago.
4. Confirma la transacción desde el backend.
5. Guarda pedidos y estados de pago en una base de datos.
6. Ajusta la CSP, `connect-src` y `form-action` según los dominios reales usados.

## Archivos

```text
BabyHelena_Shop/
├── index.html      # Estructura accesible y CSP
├── styles.css      # Diseño responsive y estados visuales
├── products.js     # Datos del catálogo, regiones y configuración demo
├── script.js       # Carrito, filtros, cuentas demo, admin, checkout y accesibilidad
└── README.md
```

## Uso local

Abre `index.html` directamente en el navegador o sirve la carpeta con cualquier servidor estático. El sitio funciona sin build step.

## Personalización

Edita `products.js` para cambiar productos, imágenes, stock, categorías, regiones y costos demo de despacho.

Para conectar un backend:

```javascript
checkout: {
    mode: "backend",
    backendEndpoint: "/api/orders"
}
```

El endpoint debe recibir JSON con cliente, items y totales. Nunca agregues claves de Webpay ni credenciales de pago al frontend.

## Antes de publicar

- Reemplazar imágenes referenciales por fotos propias o licenciadas del inventario real.
- Configurar datos oficiales de contacto, políticas de cambio/devolución y cobertura de despacho.
- Validar stock desde backend antes de confirmar compras.
- Publicar solo sobre HTTPS.
- Agregar pruebas de accesibilidad, validación HTML y revisión de CSP en el entorno final.
