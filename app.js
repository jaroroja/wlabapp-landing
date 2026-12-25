(function () {
    const cfg = window.WLAB_LANDING_CONFIG || {
        brandName: "WLab",
        domain: "jaroroja.github.io/wlabapp-landing",
        whatsappNumber: "584244105378",
        email: "wdatosca@gmail.com",
        demoUrl: "https://demo.wlabapp.run",
        demoLive: false,
        apiRegistroUrl: null
    };

    function buildWhatsAppUrl(texto) {
        return `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(texto)}`;
    }

    // Año actual en footer
    const yearEl = document.getElementById("year-now");
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    // Configurar enlaces directos de WhatsApp
    const waGeneral = buildWhatsAppUrl(
        "Hola, visité jaroroja.github.io/wlabapp-landing y me interesa conocer más sobre WLab para mi laboratorio clínico."
    );
    const waDemo = buildWhatsAppUrl(
        "Hola, visité jaroroja.github.io/wlabapp-landing y me gustaría coordinar una demostración en vivo de WLab."
    );

    ["hero-whatsapp-btn", "footer-whatsapp-link", "float-whatsapp-btn"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = waGeneral;
    });

    ["demo-whatsapp-btn", "btn-pedir-demo-wa", "video-whatsapp-btn"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.href = waDemo;
    });

    // Navbar con separación limpia al hacer scroll
    const navbar = document.getElementById("navbar");
    if (navbar) {
        const updateNavbarScroll = () => {
            navbar.classList.toggle("is-scrolled", window.scrollY > 24);
        };
        updateNavbarScroll();
        window.addEventListener("scroll", updateNavbarScroll, { passive: true });
    }

    // Menú móvil
    const navToggle = document.getElementById("nav-toggle");
    const navLinks = document.getElementById("nav-links");
    if (navToggle && navLinks) {
        navToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("is-open");
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });
        navLinks.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navLinks.classList.remove("is-open");
                navToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // Escenario interactivo del Hero (pestañas + video + grilla VFP)
    const stageTabs = document.querySelectorAll("[data-stage-tab]");
    const stagePanels = document.querySelectorAll("[data-stage-panel]");
    const heroVideo = document.getElementById("hero-preview-video");

    stageTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const target = tab.getAttribute("data-stage-tab");
            stageTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle("is-active", active);
                t.setAttribute("aria-selected", String(active));
            });
            stagePanels.forEach((panel) => {
                const active = panel.getAttribute("data-stage-panel") === target;
                panel.classList.toggle("is-active", active);
                panel.hidden = !active;
            });
            if (heroVideo) {
                if (target === "video") {
                    heroVideo.play().catch(() => {});
                } else {
                    heroVideo.pause();
                }
            }
        });
    });

    const vfpDemoTable = document.getElementById("vfp-demo-table");
    if (vfpDemoTable) {
        const rows = Array.from(vfpDemoTable.querySelectorAll("[data-vfp-row]"));
        let selectedIndex = 0;

        const selectRow = (idx) => {
            if (!rows.length) return;
            selectedIndex = Math.max(0, Math.min(idx, rows.length - 1));
            rows.forEach((row, i) => row.classList.toggle("is-selected", i === selectedIndex));
        };

        rows.forEach((row, i) => {
            row.addEventListener("click", () => {
                selectRow(i);
                vfpDemoTable.focus();
            });
        });

        vfpDemoTable.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                selectRow(selectedIndex + 1);
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                selectRow(selectedIndex - 1);
            } else if (e.key === "Home") {
                e.preventDefault();
                selectRow(0);
            } else if (e.key === "End") {
                e.preventDefault();
                selectRow(rows.length - 1);
            }
        });
    }

    // Gestión de modales
    const modalRegistro = document.getElementById("modal-registro");
    const modalDemo = document.getElementById("modal-demo");
    const modalVideo = document.getElementById("modal-video");
    const videoPlayerStage = document.getElementById("video-player-stage");
    const selectPlan = document.getElementById("reg-plan");

    function openModal(modalEl) {
        if (!modalEl) return;
        modalEl.classList.add("is-open");
        modalEl.setAttribute("aria-hidden", "false");
    }

    function closeAllModals() {
        [modalRegistro, modalDemo, modalVideo].forEach((m) => {
            if (!m) return;
            m.classList.remove("is-open");
            m.setAttribute("aria-hidden", "true");
        });
        if (videoPlayerStage) {
            videoPlayerStage.innerHTML = "";
        }
    }

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", closeAllModals);
    });

    [modalRegistro, modalDemo, modalVideo].forEach((backdrop) => {
        if (!backdrop) return;
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) closeAllModals();
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeAllModals();
    });

    // Botones "Probar Demo"
    const demoUrlLabel = document.getElementById("demo-url-label");
    const btnIrDemo = document.getElementById("btn-ir-demo");
    const demoStatusNote = document.getElementById("demo-status-note");

    // Si la landing se sirve integrada en el mismo servidor WLab (/landing/),
    // apuntamos el demo automáticamente al mismo origen (ideal para 1 solo túnel Cloudflare).
    const isHostedInWlab = window.location.pathname.startsWith("/landing");
    const urlParams = new URLSearchParams(window.location.search);
    const queryDemoUrl = (urlParams.get("demoUrl") || "").trim();

    let effectiveDemoUrl = queryDemoUrl || (isHostedInWlab ? `${window.location.origin}/?demo=1` : cfg.demoUrl);
    let demoSource = queryDemoUrl
        ? "query"
        : isHostedInWlab
            ? "wlab-origin"
            : "config";

    function aplicarDemoUrlUI() {
        if (demoUrlLabel) demoUrlLabel.textContent = effectiveDemoUrl;
        if (btnIrDemo) btnIrDemo.href = effectiveDemoUrl;
        if (demoStatusNote) {
            if (demoSource === "wlab-origin" || demoSource === "tunnel" || demoSource === "local-3001" || demoSource === "query") {
                demoStatusNote.textContent =
                    "Entorno demo activo en la sesión actual. Al abrirlo, las credenciales de prueba (demo / demo123) se prellenarán automáticamente en el inicio de sesión.";
            } else {
                demoStatusNote.textContent =
                    "Puedes abrir el entorno demo si está activo en este momento, o pedirnos una demostración en vivo de 15 minutos por WhatsApp.";
            }
        }
    }

    aplicarDemoUrlUI();

    // Si la landing corre fuera de /landing/ (por ejemplo en localhost:8080 o en un túnel separado),
    // intentamos detectar automáticamente la sesión activa de Cloudflare del backend WLab.
    async function detectarTunelDemoActivo() {
        if (queryDemoUrl || isHostedInWlab) return;

        try {
            const resp = await fetch(`active_tunnel.json?t=${Date.now()}`, { cache: "no-store" });
            if (resp.ok) {
                const data = await resp.json();
                const detected = (data && (data.demoUrl || data.tunnelUrl) || "").trim();
                if (/^https?:\/\//i.test(detected)) {
                    effectiveDemoUrl = detected.includes("demo=1")
                        ? detected
                        : `${detected.replace(/\/+$/, "")}/?demo=1`;
                    demoSource = "tunnel";
                    aplicarDemoUrlUI();
                    return;
                }
            }
        } catch (_) {
            // Sin archivo active_tunnel.json disponible
        }

        // En pruebas locales en la misma PC (localhost:8080), usar http://localhost:3001/?demo=1 si el backend responde
        const host = window.location.hostname;
        if (host === "localhost" || host === "127.0.0.1") {
            try {
                const health = await fetch("http://localhost:3001/api/health", { cache: "no-store" });
                if (health.ok) {
                    effectiveDemoUrl = "http://localhost:3001/?demo=1";
                    demoSource = "local-3001";
                    aplicarDemoUrlUI();
                }
            } catch (_) {
                // Backend local no activo
            }
        }
    }

    detectarTunelDemoActivo();

    document.querySelectorAll('[data-action="open-demo"]').forEach((btn) => {
        btn.addEventListener("click", () => {
            closeAllModals();
            aplicarDemoUrlUI();
            if (cfg.demoLive && effectiveDemoUrl) {
                window.open(effectiveDemoUrl, "_blank", "noopener");
                return;
            }
            openModal(modalDemo);
        });
    });

    // Galería y Reproductor de Videos Promocionales
    const videosGrid = document.getElementById("videos-grid");
    const modalVideoTitle = document.getElementById("modal-video-title");
    const modalVideoDesc = document.getElementById("modal-video-desc");

    function extraerYouTubeEmbed(url) {
        if (!url) return "";
        const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
        return m ? `https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0` : "";
    }

    function mostrarFallbackVideo(item) {
        if (!videoPlayerStage) return;
        videoPlayerStage.innerHTML = `
            <div class="video-fallback-box">
                <h4>Clip en preparación</h4>
                <p>Este video demostrativo está siendo finalizado. Mientras tanto, puedes probar <strong>${item.titulo}</strong> directamente en nuestro entorno demo en vivo o pedirnos un recorrido guiado de 10 minutos por WhatsApp.</p>
            </div>
        `;
    }

    function abrirVideoModal(item) {
        if (!modalVideo || !videoPlayerStage) return;
        if (modalVideoTitle) modalVideoTitle.textContent = item.titulo || "Demostración en Video";
        if (modalVideoDesc) modalVideoDesc.textContent = item.descripcion || "";
        videoPlayerStage.innerHTML = "";

        const ytEmbed = extraerYouTubeEmbed((item.youtubeUrl || "").trim());
        if (ytEmbed) {
            const iframe = document.createElement("iframe");
            iframe.src = ytEmbed;
            iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
            iframe.allowFullscreen = true;
            videoPlayerStage.appendChild(iframe);
        } else if (item.src) {
            const video = document.createElement("video");
            video.controls = true;
            video.autoplay = true;
            video.playsInline = true;
            video.preload = "metadata";
            video.src = item.src;
            video.addEventListener("error", () => mostrarFallbackVideo(item));
            videoPlayerStage.appendChild(video);
        } else {
            mostrarFallbackVideo(item);
        }

        openModal(modalVideo);
    }

    function renderVideosGallery() {
        if (!videosGrid || !Array.isArray(cfg.videos)) return;
        videosGrid.innerHTML = "";
        cfg.videos.forEach((item) => {
            const accent = item.accent || "blue";
            const card = document.createElement("article");
            card.className = "video-card";
            card.tabIndex = 0;
            card.setAttribute("role", "button");
            card.setAttribute("aria-label", `Ver video: ${item.titulo}`);
            card.innerHTML = `
                <div class="video-thumb video-thumb--${accent}">
                    <div class="video-thumb-top">
                        <span>${item.badge || "Demostración"}</span>
                        <span class="video-duration">${item.duracion || "0:45"}</span>
                    </div>
                    <div class="video-play-btn" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5.5v13l11-6.5-11-6.5z"/>
                        </svg>
                    </div>
                    <div class="video-thumb-foot">Reproducir demostración</div>
                </div>
                <div class="video-card-body">
                    <h3>${item.titulo}</h3>
                    <p>${item.descripcion}</p>
                </div>
            `;
            card.addEventListener("click", () => abrirVideoModal(item));
            card.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    abrirVideoModal(item);
                }
            });
            videosGrid.appendChild(card);
        });
    }

    renderVideosGallery();

    const heroOpenFullVideo = document.getElementById("hero-open-full-video");
    if (heroOpenFullVideo && Array.isArray(cfg.videos) && cfg.videos.length > 0) {
        heroOpenFullVideo.addEventListener("click", () => {
            abrirVideoModal(cfg.videos[0]);
        });
    }

    // Botones "Registrar Laboratorio" / "Elegir Plan"
    document.querySelectorAll('[data-action="open-registro"]').forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const plan = btn.getAttribute("data-plan");
            if (selectPlan) {
                if (plan === "mensual") {
                    selectPlan.value = "Plan Mensual ($20/mes)";
                } else {
                    selectPlan.value = "Plan Anual ($200/año - Ahorra $40)";
                }
            }
            openModal(modalRegistro);
            const firstInput = document.getElementById("reg-lab");
            if (firstInput) setTimeout(() => firstInput.focus(), 60);
        });
    });

    // Recolectar datos del formulario de registro
    function obtenerDatosFormulario() {
        return {
            laboratorio: (document.getElementById("reg-lab")?.value || "").trim(),
            nombre: (document.getElementById("reg-nombre")?.value || "").trim(),
            ciudad: (document.getElementById("reg-ciudad")?.value || "").trim(),
            plan: document.getElementById("reg-plan")?.value || "",
            pago: document.getElementById("reg-pago")?.value || "",
            situacionActual: document.getElementById("reg-situacion")?.value || ""
        };
    }

    function armarMensajeSolicitud(d) {
        return [
            "Hola, quiero registrar mi laboratorio en WLab (jaroroja.github.io/wlabapp-landing):",
            `• Laboratorio: ${d.laboratorio}`,
            `• Contacto: ${d.nombre}`,
            `• Ciudad: ${d.ciudad}`,
            `• Plan: ${d.plan}`,
            `• Método de pago: ${d.pago}`,
            `• Situación actual: ${d.situacionActual}`
        ].join("\n");
    }

    function resolverRegistroEndpoint() {
        if (cfg.apiRegistroUrl) return cfg.apiRegistroUrl;
        if (isHostedInWlab) return `${window.location.origin}/api/saas/solicitudes`;
        if ((demoSource === "tunnel" || demoSource === "local-3001") && effectiveDemoUrl) {
            try {
                const origin = new URL(effectiveDemoUrl).origin;
                return `${origin}/api/saas/solicitudes`;
            } catch (_) {
                return null;
            }
        }
        return null;
    }

    const formRegistro = document.getElementById("form-registro");
    if (formRegistro) {
        formRegistro.addEventListener("submit", async (e) => {
            e.preventDefault();
            const datos = obtenerDatosFormulario();
            if (!datos.laboratorio || !datos.nombre || !datos.ciudad) return;

            const submitBtn = formRegistro.querySelector('button[type="submit"]');
            const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Registrando solicitud...";
            }

            // Enviar solicitud al Panel de Gerencia SaaS (/api/saas/solicitudes) con timeout seguro
            const registroEndpoint = resolverRegistroEndpoint();
            let registradoEnCrm = false;
            if (registroEndpoint) {
                try {
                    const controller = new AbortController();
                    const timer = setTimeout(() => controller.abort(), 4500);
                    const resp = await fetch(registroEndpoint, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(datos),
                        signal: controller.signal
                    });
                    clearTimeout(timer);
                    if (resp.ok) registradoEnCrm = true;
                } catch (_) {
                    // Fallback silencioso a WhatsApp si el backend no responde
                }
            }

            if (submitBtn) {
                submitBtn.textContent = registradoEnCrm
                    ? "✓ Solicitud registrada — Abriendo WhatsApp..."
                    : "Abriendo WhatsApp...";
            }

            const url = buildWhatsAppUrl(armarMensajeSolicitud(datos));
            window.open(url, "_blank", "noopener");

            setTimeout(() => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnHtml;
                }
                formRegistro.reset();
                closeAllModals();
            }, 650);
        });
    }

    const btnCorreo = document.getElementById("btn-enviar-correo");
    if (btnCorreo) {
        btnCorreo.addEventListener("click", () => {
            const datos = obtenerDatosFormulario();
            if (!datos.laboratorio || !datos.nombre) {
                formRegistro?.reportValidity();
                return;
            }
            const asunto = `Solicitud WLab - ${datos.laboratorio}`;
            const cuerpo = armarMensajeSolicitud(datos);
            window.location.href = `mailto:${cfg.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
        });
    }
})();
