# Baby Helena Shop - Tienda Online Segura

Tienda online de productos para bebé con carrito de compras y sistema de pagos para Chile.

## 🛒 Características

- **Catálogo de productos** con 8 productos de ejemplo
- **Carrito de compras** funcional con persistencia en localStorage
- **Sistema de pagos** integrado con Webpay Plus (Transbank)
- **Diseño responsivo** que funciona en móviles y desktop
- **Interfaz moderna** con animaciones y transiciones suaves
- **Seguridad robusta** con validaciones y protección XSS

## 🔒 Medidas de Seguridad Implementadas

### 1. Content Security Policy (CSP)
- Política de seguridad de contenido configurada en el HTML
- Restricción de fuentes de scripts y estilos
- Prevención de ataques XSS

### 2. Validación de Formularios
- Validación de email con regex
- Validación de teléfono chileno (+569XXXXXXXX o 9XXXXXXXX)
- Campos requeridos con validación HTML5
- Sanitización de entradas de usuario

### 3. Protección XSS
- Función `sanitizeHTML()` para escapar caracteres peligrosos
- Función `sanitizeInput()` para limpiar entradas
- Prevención de inyección de código malicioso

### 4. Seguridad en Pagos
- Integración con Webpay Plus (Transbank) - sistema de pagos líder en Chile
- Simulación de procesamiento de pagos seguro
- Generación de números de orden únicos
- IDs de transacción únicos

### 5. Otras Medidas de Seguridad
- Deshabilitación del clic derecho en elementos sensibles
- Cierre de modales con tecla Escape
- Almacenamiento seguro del carrito en localStorage
- Notificaciones de estado de transacciones

## 📋 Requisitos para Producción

### 1. Certificado SSL/HTTPS
**CRÍTICO**: Para aceptar pagos reales, debes:
- Obtener un certificado SSL (Let's Encrypt es gratuito)
- Configurar HTTPS en tu servidor
- Asegurar que todas las conexiones sean seguras

### 2. Integración Real con Webpay Plus
Para procesar pagos reales en Chile:

1. **Crear cuenta en Transbank Developers**
   - Regístrate en: https://www.transbankdevelopers.cl/
   - Obtén tus credenciales de API (Commerce Code, API Key)

2. **Configurar Webpay Plus**
   - Integra el SDK de Webpay Plus para tu backend
   - Configura los webhooks para notificaciones de pago
   - Implementa la lógica de confirmación de transacciones

3. **Backend Requerido**
   - Necesitas un servidor backend (Node.js, PHP, Python, etc.)
   - Nunca proceses pagos solo en el frontend
   - Las credenciales de Webpay deben estar en el servidor

### 3. Servidor Seguro
- Usa un servidor web moderno (Nginx, Apache)
- Configura headers de seguridad adicionales
- Implementa rate limiting para prevenir ataques
- Mantén el servidor actualizado

## 🚀 Instalación y Uso

### Desarrollo Local
1. Clona o descarga los archivos
2. Abre `index.html` en tu navegador
3. La tienda funcionará en modo demostración

### Producción
1. **Configura HTTPS** en tu servidor
2. **Integra Webpay Plus** en tu backend
3. **Reemplaza la función `simulatePayment()`** con la integración real
4. **Configura las credenciales** de Webpay en tu servidor
5. **Implementa webhooks** para confirmaciones de pago
6. **Prueba en ambiente de integración** de Webpay antes de producción

## 📁 Estructura de Archivos

```
BabyHelena_Shop/
├── index.html          # Estructura HTML de la tienda
├── styles.css          # Estilos CSS responsivos
├── script.js           # Lógica JavaScript (carrito, pagos)
└── README.md           # Este archivo
```

## 💳 Métodos de Pago Soportados

- **Webpay Plus**: Sistema de pagos líder en Chile
- **Tarjeta de Crédito**: Visa, Mastercard, etc.
- **Tarjeta de Débito**: Redbanc, etc.

## 🌐 Regiones de Chile Soportadas

Todas las regiones de Chile están disponibles en el formulario:
- Región Metropolitana
- Valparaíso
- Biobío
- Maule
- La Araucanía
- Antofagasta
- Y todas las demás regiones

## 🔧 Personalización

### Agregar Productos
Edita el array `products` en `script.js`:

```javascript
const products = [
    {
        id: 1,
        name: "Nombre del Producto",
        description: "Descripción del producto",
        price: 12990,
        icon: "🎁"
    },
    // Agrega más productos...
];
```

### Cambiar Colores
Edita las variables CSS en `styles.css`:

```css
:root {
    --primary-color: #e91e63;
    --secondary-color: #9c27b0;
    --accent-color: #ff9800;
    /* ... */
}
```

## ⚠️ Advertencias de Seguridad

1. **Nunca almacenes credenciales de pago en el frontend**
2. **Siempre usa HTTPS en producción**
3. **Valida todas las entradas en el backend**
4. **Implementa autenticación para el panel administrativo**
5. **Usa variables de entorno para datos sensibles**
6. **Mantén las dependencias actualizadas**
7. **Implementa logs de seguridad**
8. **Realiza auditorías de seguridad regularmente**

## 📞 Soporte

Para soporte de Webpay Plus:
- Documentación: https://www.transbankdevelopers.cl/documentacion/
- Email: soporte@transbankdevelopers.cl

## 📄 Licencia

Este proyecto es de uso educativo. Para uso comercial, asegúrate de cumplir con las regulaciones de comercio electrónico en Chile.

## 🎯 Próximos Pasos para Producción

1. [ ] Obtener certificado SSL
2. [ ] Crear cuenta en Transbank Developers
3. [ ] Desarrollar backend con integración Webpay
4. [ ] Implementar base de datos para pedidos
5. [ ] Configurar sistema de envíos
6. [ ] Implementar panel administrativo
7. [ ] Agregar sistema de autenticación
8. [ ] Realizar pruebas de seguridad
9. [ ] Desplegar en servidor de producción
10. [ ] Configurar monitoreo y alertas

---

**Recuerda**: La seguridad es un proceso continuo, no un destino. Mantente actualizado con las mejores prácticas de seguridad.
