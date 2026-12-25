/**
 * Configuración comercial centralizada de WLab Landing (jaroroja.github.io/wlabapp-landing)
 * Cambia estos valores cuando pases de pruebas locales a producción en el VPS.
 */
window.WLAB_LANDING_CONFIG = {
    brandName: "WLab",
    domain: "jaroroja.github.io/wlabapp-landing",
    whatsappNumber: "584244105378",
    whatsappDisplay: "+58 424-4105378",
    email: "wdatosca@gmail.com",
    // En producción apunta a https://demo.wlabapp.run
    // Durante pruebas locales puedes pegar aquí tu URL temporal *.trycloudflare.com del backend
    demoUrl: "https://demo.wlabapp.run",
    // Si true, el botón "Probar Demo" abre demoUrl directamente; si false, abre el modal guiado
    demoLive: false,
    // Endpoint de registro de solicitudes hacia el Panel de Gerencia SaaS (/api/saas/solicitudes).
    // - En producción (GitHub Pages en jaroroja.github.io/wlabapp-landing): colocar "https://api.jaroroja.github.io/wlabapp-landing/api/saas/solicitudes"
    // - Si se deja en null: app.js lo autodetecta automáticamente cuando la landing corre en /landing/,
    //   a través del túnel Cloudflare (active_tunnel.json) o con backend local en localhost:3001.
    apiRegistroUrl: null,
    planes: {
        mensual: {
            id: "mensual",
            nombre: "Plan Mensual",
            precio: "$20",
            periodo: "/ mes",
            nota: "Pago Móvil o Transferencia (Tasa BCV)"
        },
        anual: {
            id: "anual",
            nombre: "Plan Anual",
            precio: "$200",
            periodo: "/ año",
            nota: "Ahorras $40 (2 meses gratis)"
        }
    },
    // Videos cortos promocionales (sección "Mira WLab en acción")
    // Puedes colocar los .mp4 en landing/videos/ o pegar un enlace de YouTube en youtubeUrl
    videos: [
        {
            id: "flujo",
            badge: "Flujo Principal",
            duracion: "0:60",
            titulo: "De recepción a reporte clínico en 60 segundos",
            descripcion: "Ingreso rápido con teclado VFP, transcripción de resultados con cálculo automático de fórmulas (VLDL/LDL) y vista previa del reporte con firma y sello.",
            src: "videos/video1_flujo_completo.mp4",
            youtubeUrl: "",
            accent: "blue"
        },
        {
            id: "caja",
            badge: "Caja y SENIAT",
            duracion: "0:45",
            titulo: "Presupuesto a orden, pagos mixtos y cierre de caja",
            descripcion: "Convierte presupuestos en orden en 1 clic, cobra con pagos mixtos en Bs y USD, imprime Forma Libre SENIAT o POS y cuadra tu cierre diario.",
            src: "videos/video2_facturacion_caja.mp4",
            youtubeUrl: "",
            accent: "emerald"
        },
        {
            id: "calidad",
            badge: "Calidad ISO & IA",
            duracion: "0:45",
            titulo: "Control de Calidad ISO 15189, IA y Google Drive",
            descripcion: "Gráficas Levey-Jennings con alertas de Westgard, consultor y diseñador de reportes con IA (Gemini) y respaldos automáticos comprimidos.",
            src: "videos/video3_calidad_ia_respaldo.mp4",
            youtubeUrl: "",
            accent: "indigo"
        }
    ]
};
