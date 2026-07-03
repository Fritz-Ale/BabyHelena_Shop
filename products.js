(() => {
    const categories = [
        { id: "ropa", label: "Ropa" },
        { id: "alimentacion", label: "Alimentación" },
        { id: "abrigo", label: "Abrigo" },
        { id: "juego", label: "Juego y desarrollo" },
        { id: "descanso", label: "Descanso" },
        { id: "higiene", label: "Higiene" }
    ];

    const regions = [
        { id: "AP", label: "Arica y Parinacota", shippingZone: "regional" },
        { id: "TA", label: "Tarapacá", shippingZone: "regional" },
        { id: "AN", label: "Antofagasta", shippingZone: "regional" },
        { id: "AT", label: "Atacama", shippingZone: "regional" },
        { id: "CO", label: "Coquimbo", shippingZone: "regional" },
        { id: "VS", label: "Valparaíso", shippingZone: "regional" },
        { id: "RM", label: "Región Metropolitana", shippingZone: "rm" },
        { id: "LI", label: "Libertador General Bernardo O'Higgins", shippingZone: "regional" },
        { id: "ML", label: "Maule", shippingZone: "regional" },
        { id: "NB", label: "Ñuble", shippingZone: "regional" },
        { id: "BI", label: "Biobío", shippingZone: "regional" },
        { id: "AR", label: "La Araucanía", shippingZone: "regional" },
        { id: "LR", label: "Los Ríos", shippingZone: "regional" },
        { id: "LL", label: "Los Lagos", shippingZone: "regional" },
        { id: "AI", label: "Aysén del General Carlos Ibáñez del Campo", shippingZone: "regional" },
        { id: "MA", label: "Magallanes y de la Antártica Chilena", shippingZone: "regional" }
    ];

    const shipping = {
        rmCost: 3990,
        regionalCost: 5990,
        pickupCost: 0,
        note: "Tarifa demo. En producción debe calcularse y confirmarse desde el backend."
    };

    const site = {
        heroEyebrow: "Catálogo estático de demostración",
        heroTitle: "Baby Helena Shop",
        heroText: "Explora productos referenciales para bebé, arma un carrito y prueba un checkout demo sin cargos reales.",
        heroImage: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1600&q=80",
        heroImageAlt: "Productos de bebé organizados sobre una superficie clara",
        aboutIntro: "Esta versión es una tienda estática de demostración para validar catálogo, carrito, accesibilidad y experiencia de compra.",
        aboutDetail: "No afirma certificaciones, pagos reales ni stock operativo. Para producción faltan datos comerciales oficiales, inventario real y backend de pagos.",
        contactLocation: "Santiago, Chile. Cobertura final por configurar.",
        contactEmail: "Correo oficial no configurado para esta demo.",
        contactPhone: "Teléfono oficial no configurado para esta demo.",
        footerText: "Catálogo demo para una tienda de productos de bebé."
    };

    const products = [
        {
            id: 1,
            name: "Body cruzado de algodón",
            description: "Body manga larga para recién nacidos, suave y fácil de cambiar.",
            price: 12990,
            category: "ropa",
            stock: 8,
            delivery: "rm",
            policy: "Cambio sujeto a etiqueta y estado original.",
            image: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=900&q=80",
            imageAlt: "Prendas de bebé dobladas en tonos claros"
        },
        {
            id: 2,
            name: "Chupete de silicona",
            description: "Chupete ortodóncico de silicona para uso diario supervisado.",
            price: 8990,
            category: "alimentacion",
            stock: 12,
            delivery: "pickup",
            policy: "Por higiene, confirma condiciones de cambio antes de publicar.",
            image: "https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?auto=format&fit=crop&w=900&q=80",
            imageAlt: "Accesorios de alimentación para bebé sobre una superficie clara"
        },
        {
            id: 3,
            name: "Manta tejida para bebé",
            description: "Manta abrigada para coche o cuna, pensada para media estación.",
            price: 24990,
            category: "abrigo",
            stock: 5,
            delivery: "regional",
            policy: "Lavar según instrucciones del fabricante.",
            image: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80",
            imageAlt: "Manta suave para bebé en una habitación luminosa"
        },
        {
            id: 4,
            name: "Set primera muda",
            description: "Conjunto de cinco piezas referenciales para armar una primera muda.",
            price: 19990,
            category: "ropa",
            stock: 7,
            delivery: "rm",
            policy: "Revisar guía de tallas y disponibilidad real.",
            image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
            imageAlt: "Ropa de bebé colgada y ordenada"
        },
        {
            id: 5,
            name: "Juguete sensorial",
            description: "Juguete de texturas y colores para estimulación temprana supervisada.",
            price: 15990,
            category: "juego",
            stock: 9,
            delivery: "regional",
            policy: "Indicar edad recomendada real antes de venta.",
            image: "https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=900&q=80",
            imageAlt: "Juguetes infantiles de madera en una repisa"
        },
        {
            id: 6,
            name: "Cuna portátil plegable",
            description: "Cuna liviana de viaje para descanso temporal bajo supervisión.",
            price: 59990,
            category: "descanso",
            stock: 3,
            delivery: "regional",
            policy: "Confirmar dimensiones, peso máximo y manual antes de publicar.",
            image: "https://images.unsplash.com/photo-1565538810643-b5bdb714032a?auto=format&fit=crop&w=900&q=80",
            imageAlt: "Cuna de bebé en una habitación preparada"
        },
        {
            id: 7,
            name: "Pack pañales talla M",
            description: "Pack referencial de 50 pañales ultra absorbentes para uso diario.",
            price: 14990,
            category: "higiene",
            stock: 0,
            delivery: "pickup",
            policy: "Sin stock demo. Reponer inventario antes de activar venta.",
            image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&q=80",
            imageAlt: "Productos de higiene para bebé junto a pañales"
        },
        {
            id: 8,
            name: "Toalla con capucha",
            description: "Toalla de baño con capucha para secado cómodo después del baño.",
            price: 11990,
            category: "higiene",
            stock: 6,
            delivery: "rm",
            policy: "Lavar antes del primer uso.",
            image: "https://images.unsplash.com/photo-1604917621956-10dfa7cce2e7?auto=format&fit=crop&w=900&q=80",
            imageAlt: "Textiles suaves para baño de bebé"
        }
    ];

    window.BHShopData = Object.freeze({
        categories,
        regions,
        shipping,
        site,
        products,
        checkout: {
            mode: "demo",
            backendEndpoint: "",
            backendHint: "Configura backendEndpoint y cambia mode a 'backend' para enviar pedidos reales al servidor."
        }
    });
})();
