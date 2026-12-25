(function () {
    const STORAGE_KEY = "wlab_saas_admin_token";
    const API_BASE =
        window.location.port === "8080"
            ? "http://localhost:3001/api/saas"
            : `${window.location.origin}/api/saas`;

    let token = localStorage.getItem(STORAGE_KEY) || "";
    let labsCache = [];

    const loginScreen = document.getElementById("login-screen");
    const adminShell = document.getElementById("admin-shell");
    const loginForm = document.getElementById("saas-login-form");
    const loginError = document.getElementById("login-error");

    // Formato numérico venezolano obligatorio (coma decimal ",")
    function fmtNum(val, dec = 2) {
        const n = Number(val || 0);
        return n.toLocaleString("es-VE", {
            minimumFractionDigits: dec,
            maximumFractionDigits: dec
        });
    }

    // Formato de fecha dd-mm-aaaa
    function fmtDate(iso) {
        if (!iso) return "-";
        const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
        return m ? `${m[3]}-${m[2]}-${m[1]}` : iso;
    }

    function esc(s) {
        return String(s ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    async function api(path, opts = {}) {
        const headers = Object.assign(
            { "Content-Type": "application/json" },
            opts.headers || {}
        );
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`${API_BASE}${path}`, Object.assign({}, opts, { headers }));
        const text = await res.text();
        let data = {};
        try {
            data = text ? JSON.parse(text) : {};
        } catch (_) {
            data = { message: text };
        }
        if (res.status === 401 && path !== "/auth/login") {
            cerrarSesion();
            throw new Error("Sesión expirada. Ingrese nuevamente.");
        }
        if (!res.ok) {
            throw new Error(data.message || data.error || `Error HTTP ${res.status}`);
        }
        return data;
    }

    function openModal(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.add("is-open");
        el.setAttribute("aria-hidden", "false");
    }

    function closeAllModals() {
        document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => {
            m.classList.remove("is-open");
            m.setAttribute("aria-hidden", "true");
        });
    }

    function showInfo(title, htmlContent) {
        document.getElementById("modal-info-title").textContent = title;
        document.getElementById("modal-info-body").innerHTML = htmlContent;
        openModal("modal-info");
    }

    document.querySelectorAll("[data-close-modal]").forEach((b) =>
        b.addEventListener("click", closeAllModals)
    );
    document.querySelectorAll(".modal-backdrop").forEach((bg) =>
        bg.addEventListener("click", (e) => {
            if (e.target === bg) closeAllModals();
        })
    );
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeAllModals();
    });

    // Navegación entre vistas
    const VIEW_META = {
        dashboard: ["Resumen general", "Estado operativo de clientes, ingresos y base de datos."],
        laboratorios: ["Laboratorios clientes", "Alta, edición, emisión de licencias, suspensión y baja."],
        pagos: ["Pagos e ingresos", "Control bimonetario de suscripciones y renovación automática."],
        solicitudes: ["Solicitudes landing", "Prospectos registrados desde jaroroja.github.io/wlabapp-landing listos para activar."],
        actividad: ["Actividad de BD", "Volumen operativo y salud de tablas en MySQL."],
        usuarios: ["Usuarios y soporte", "Gestión de accesos locales y generador Challenge-Response."]
    };

    function switchView(viewId) {
        document.querySelectorAll(".side-link").forEach((b) =>
            b.classList.toggle("is-active", b.dataset.view === viewId)
        );
        document.querySelectorAll(".view-panel").forEach((p) => {
            const active = p.id === `view-${viewId}`;
            p.classList.toggle("is-active", active);
            p.hidden = !active;
        });
        const meta = VIEW_META[viewId] || VIEW_META.dashboard;
        document.getElementById("view-title").textContent = meta[0];
        document.getElementById("view-subtitle").textContent = meta[1];
    }

    document.querySelectorAll(".side-link").forEach((btn) =>
        btn.addEventListener("click", () => switchView(btn.dataset.view))
    );
    document.querySelectorAll("[data-goto]").forEach((btn) =>
        btn.addEventListener("click", () => switchView(btn.dataset.goto))
    );

    function cerrarSesion() {
        token = "";
        localStorage.removeItem(STORAGE_KEY);
        adminShell.hidden = true;
        loginScreen.hidden = false;
    }

    document.getElementById("btn-logout").addEventListener("click", cerrarSesion);

    // Login
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        loginError.hidden = true;
        const username = document.getElementById("login-user").value.trim();
        const password = document.getElementById("login-pass").value;

        try {
            const resp = await api("/auth/login", {
                method: "POST",
                body: JSON.stringify({ username, password })
            });
            token = resp.token;
            localStorage.setItem(STORAGE_KEY, token);
            loginForm.reset();
            await entrarAlPanel();
        } catch (err) {
            loginError.textContent = err.message || "Error al iniciar sesión.";
            loginError.hidden = false;
        }
    });

    async function entrarAlPanel() {
        loginScreen.hidden = true;
        adminShell.hidden = false;
        await cargarTodo();
    }

    async function cargarTodo() {
        try {
            const [dash, labs, pagos, sols, bd, users] = await Promise.all([
                api("/dashboard"),
                api("/laboratorios"),
                api("/pagos"),
                api("/solicitudes"),
                api("/actividad-bd"),
                api("/usuarios")
            ]);

            renderDashboard(dash, labs);
            labsCache = labs || [];
            renderLaboratorios();
            renderPagos(pagos || []);
            renderSolicitudes(sols || []);
            renderActividadBD(bd);
            renderUsuarios(users || []);
        } catch (err) {
            showInfo("Error de carga", `<p>${esc(err.message)}</p>`);
        }
    }

    document.getElementById("btn-refresh-all").addEventListener("click", cargarTodo);

    function renderDashboard(dash, labs) {
        if (dash.admin) {
            document.getElementById("admin-user-label").textContent = `${dash.admin.nombre} (${dash.admin.username})`;
        }
        const k = dash.kpis || {};
        document.getElementById("kpi-activos").textContent = String(k.activos || 0);
        document.getElementById("kpi-total-labs").textContent = `de ${k.total_labs || 0} registrados`;
        document.getElementById("kpi-ingresos-mes").textContent = `$${fmtNum(k.ingresos_mes_usd)}`;
        document.getElementById("kpi-ingresos-mes-bs").textContent = `Bs. ${fmtNum(k.ingresos_mes_bs)}`;
        document.getElementById("kpi-mrr").textContent = `$${fmtNum(k.mrr_estimado_usd)}`;
        document.getElementById("kpi-ingresos-total").textContent = `Acumulado: $${fmtNum(k.ingresos_total_usd)}`;
        document.getElementById("kpi-por-vencer").textContent = String(k.por_vencer || 0);
        document.getElementById("kpi-suspendidos").textContent = `Suspendidos / vencidos: ${k.suspendidos || 0}`;
        document.getElementById("kpi-leads").textContent = String(k.leads_pendientes || 0);
        document.getElementById("kpi-usuarios").textContent = String(k.usuarios_activos_sistema || 0);

        const badge = document.getElementById("nav-leads-count");
        if (k.leads_pendientes > 0) {
            badge.textContent = String(k.leads_pendientes);
            badge.hidden = false;
        } else {
            badge.hidden = true;
        }

        const tbody = document.getElementById("dash-labs-tbody");
        tbody.innerHTML = (labs || [])
            .slice(0, 8)
            .map(
                (l) => `
            <tr>
                <td class="num"><strong>#${l.numero_lab}</strong></td>
                <td>${esc(l.nombre)}</td>
                <td>${esc(l.plan)} ($${fmtNum(l.monto_plan_usd)})</td>
                <td class="num">${fmtDate(l.fecha_vencimiento)}</td>
                <td class="num">${l.dias_restantes} d</td>
                <td><span class="st st-${esc(l.estado)}">${esc(l.estado)}</span></td>
            </tr>`
            )
            .join("") || `<tr><td colspan="6">Sin laboratorios registrados.</td></tr>`;
    }

    function renderLaboratorios() {
        const q = (document.getElementById("filter-labs-search").value || "").toLowerCase().trim();
        const est = document.getElementById("filter-labs-estado").value;

        const filtered = labsCache.filter((l) => {
            if (est && l.estado !== est) return false;
            if (!q) return true;
            return (
                String(l.numero_lab).includes(q) ||
                (l.nombre || "").toLowerCase().includes(q) ||
                (l.rif || "").toLowerCase().includes(q) ||
                (l.ciudad || "").toLowerCase().includes(q)
            );
        });

        const tbody = document.getElementById("labs-tbody");
        tbody.innerHTML = filtered
            .map(
                (l) => `
            <tr>
                <td class="num"><strong>#${l.numero_lab}</strong></td>
                <td>
                    <strong>${esc(l.nombre)}</strong><br>
                    <small style="color:var(--muted)">${esc(l.rif || "")} ${esc(l.ciudad ? "· " + l.ciudad : "")} ${esc(l.telefono ? "· " + l.telefono : "")}</small>
                </td>
                <td>${esc(l.plan)}<br><small class="num">$${fmtNum(l.monto_plan_usd)}</small></td>
                <td class="num">${fmtDate(l.fecha_vencimiento)}<br><small>${l.dias_restantes} días</small></td>
                <td><span class="st st-${esc(l.estado)}">${esc(l.estado)}</span></td>
                <td class="num">${esc(l.ultimo_ping || "Sin ping")}</td>
                <td>
                    <div class="actions-cell">
                        <button type="button" class="btn btn-outline btn-xs" data-edit-lab="${l.id}">Editar</button>
                        <button type="button" class="btn btn-outline btn-xs" data-lic-lab="${l.id}">Licencia</button>
                        ${
                            l.estado === "activo" || l.estado === "prueba"
                                ? `<button type="button" class="btn btn-danger-outline btn-xs" data-baja-lab="${l.id}">Dar de baja</button>`
                                : `<button type="button" class="btn btn-primary btn-xs" data-activar-lab="${l.id}">Reactivar</button>`
                        }
                    </div>
                </td>
            </tr>`
            )
            .join("") || `<tr><td colspan="7">No hay laboratorios con este filtro.</td></tr>`;

        // Poblar select de pagos
        const selPagoLab = document.getElementById("pago-lab");
        if (selPagoLab) {
            selPagoLab.innerHTML = labsCache
                .map((l) => `<option value="${l.id}">#${l.numero_lab} - ${esc(l.nombre)} (${esc(l.plan)})</option>`)
                .join("");
        }

        tbody.querySelectorAll("[data-edit-lab]").forEach((b) =>
            b.addEventListener("click", () => abrirEditarLab(Number(b.dataset.editLab)))
        );
        tbody.querySelectorAll("[data-lic-lab]").forEach((b) =>
            b.addEventListener("click", () => emitirLicencia(Number(b.dataset.licLab)))
        );
        tbody.querySelectorAll("[data-baja-lab]").forEach((b) =>
            b.addEventListener("click", () => cambiarEstadoLab(Number(b.dataset.bajaLab), "baja"))
        );
        tbody.querySelectorAll("[data-activar-lab]").forEach((b) =>
            b.addEventListener("click", () => cambiarEstadoLab(Number(b.dataset.activarLab), "activo"))
        );
    }

    document.getElementById("filter-labs-search").addEventListener("input", renderLaboratorios);
    document.getElementById("filter-labs-estado").addEventListener("change", renderLaboratorios);

    function abrirNuevoLab() {
        document.getElementById("modal-lab-title").textContent = "Nuevo laboratorio cliente";
        document.getElementById("form-lab").reset();
        document.getElementById("lab-id").value = "";
        document.getElementById("lab-numero").disabled = false;
        document.getElementById("lab-monto").value = "20";
        openModal("modal-lab");
    }

    function abrirEditarLab(id) {
        const l = labsCache.find((x) => x.id === id);
        if (!l) return;
        document.getElementById("modal-lab-title").textContent = `Editar Laboratorio #${l.numero_lab}`;
        document.getElementById("lab-id").value = String(l.id);
        document.getElementById("lab-numero").value = String(l.numero_lab);
        document.getElementById("lab-numero").disabled = true;
        document.getElementById("lab-rif").value = l.rif || "";
        document.getElementById("lab-nombre").value = l.nombre || "";
        document.getElementById("lab-ciudad").value = l.ciudad || "";
        document.getElementById("lab-contacto").value = l.contacto_nombre || "";
        document.getElementById("lab-telefono").value = l.telefono || "";
        document.getElementById("lab-email").value = l.email || "";
        document.getElementById("lab-plan").value = l.plan || "mensual";
        document.getElementById("lab-monto").value = String(l.monto_plan_usd || 20);
        document.getElementById("lab-vencimiento").value = l.fecha_vencimiento || "";
        document.getElementById("lab-notas").value = l.notas || "";
        openModal("modal-lab");
    }

    document.getElementById("btn-quick-new-lab").addEventListener("click", abrirNuevoLab);
    document.getElementById("btn-open-new-lab").addEventListener("click", abrirNuevoLab);

    document.getElementById("lab-plan").addEventListener("change", (e) => {
        const p = e.target.value;
        const m = document.getElementById("lab-monto");
        if (p === "anual") m.value = "200";
        else if (p === "mensual") m.value = "20";
        else if (p === "prueba") m.value = "0";
    });

    document.getElementById("form-lab").addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = document.getElementById("lab-id").value;
        const numVal = document.getElementById("lab-numero").value;
        const body = {
            numero_lab: numVal ? Number(numVal) : null,
            nombre: document.getElementById("lab-nombre").value.trim(),
            rif: document.getElementById("lab-rif").value.trim(),
            ciudad: document.getElementById("lab-ciudad").value.trim(),
            contacto_nombre: document.getElementById("lab-contacto").value.trim(),
            telefono: document.getElementById("lab-telefono").value.trim(),
            email: document.getElementById("lab-email").value.trim(),
            plan: document.getElementById("lab-plan").value,
            monto_plan_usd: Number(document.getElementById("lab-monto").value || 0),
            fecha_vencimiento: document.getElementById("lab-vencimiento").value || null,
            notas: document.getElementById("lab-notas").value.trim()
        };

        try {
            if (id) {
                await api(`/laboratorios/${id}`, { method: "PUT", body: JSON.stringify(body) });
            } else {
                await api("/laboratorios", { method: "POST", body: JSON.stringify(body) });
            }
            closeAllModals();
            await cargarTodo();
        } catch (err) {
            showInfo("No se pudo guardar", `<p>${esc(err.message)}</p>`);
        }
    });

    async function cambiarEstadoLab(id, estado) {
        try {
            await api(`/laboratorios/${id}/estado`, {
                method: "PATCH",
                body: JSON.stringify({ estado })
            });
            await cargarTodo();
        } catch (err) {
            showInfo("Error", `<p>${esc(err.message)}</p>`);
        }
    }

    async function emitirLicencia(id) {
        try {
            const resp = await api(`/laboratorios/${id}/licencia`, { method: "POST" });
            showInfo(
                `Licencia emitida — Lab #${resp.numero_lab}`,
                `<p><strong>${esc(resp.laboratorio)}</strong> · Vigente hasta <strong>${fmtDate(resp.fecha_vencimiento)}</strong>.</p>
                 <div class="token-box">${esc(resp.token_licencia)}</div>
                 <p style="font-size:0.82rem;color:var(--muted)">Haz clic sobre el recuadro para seleccionarlo y copiarlo.</p>`
            );
            await cargarTodo();
        } catch (err) {
            showInfo("Error al emitir licencia", `<p>${esc(err.message)}</p>`);
        }
    }

    function renderPagos(pagos) {
        const tbody = document.getElementById("pagos-tbody");
        tbody.innerHTML = pagos
            .map(
                (p) => `
            <tr>
                <td class="num">${fmtDate(p.fecha_pago)}</td>
                <td><strong>#${p.numero_lab}</strong> ${esc(p.nombre_lab)}</td>
                <td>${esc(p.metodo_pago)}</td>
                <td class="num">${esc(p.referencia || "-")}</td>
                <td class="num"><strong>$${fmtNum(p.monto_usd)}</strong></td>
                <td class="num">Bs. ${fmtNum(p.monto_bs)}</td>
                <td class="num">+${p.dias_abonados} d</td>
                <td>${esc(p.registrado_por || "-")}</td>
            </tr>`
            )
            .join("") || `<tr><td colspan="8">Aún no hay pagos registrados.</td></tr>`;
    }

    document.getElementById("btn-open-new-pago").addEventListener("click", () => {
        document.getElementById("form-pago").reset();
        document.getElementById("pago-fecha").value = new Date().toISOString().slice(0, 10);
        document.getElementById("pago-usd").value = "20";
        document.getElementById("pago-dias").value = "30";
        openModal("modal-pago");
    });

    document.getElementById("form-pago").addEventListener("submit", async (e) => {
        e.preventDefault();
        const body = {
            id_saas_lab: Number(document.getElementById("pago-lab").value),
            fecha_pago: document.getElementById("pago-fecha").value || null,
            metodo_pago: document.getElementById("pago-metodo").value,
            referencia: document.getElementById("pago-ref").value.trim(),
            monto_usd: Number(document.getElementById("pago-usd").value || 0),
            tasa_bcv: Number(document.getElementById("pago-tasa").value || 0),
            dias_abonados: Number(document.getElementById("pago-dias").value || 30),
            renovar_licencia: document.getElementById("pago-renovar").checked,
            observacion: document.getElementById("pago-obs").value.trim()
        };
        try {
            await api("/pagos", { method: "POST", body: JSON.stringify(body) });
            closeAllModals();
            await cargarTodo();
            showInfo("Pago registrado", "<p>El pago quedó confirmado y la vigencia del laboratorio fue actualizada.</p>");
        } catch (err) {
            showInfo("Error al registrar pago", `<p>${esc(err.message)}</p>`);
        }
    });

    function renderSolicitudes(sols) {
        const tbody = document.getElementById("solicitudes-tbody");
        tbody.innerHTML = sols
            .map(
                (s) => `
            <tr>
                <td class="num">${esc(s.fecha_solicitud)}</td>
                <td><strong>${esc(s.laboratorio)}</strong></td>
                <td>${esc(s.nombre)}<br><small style="color:var(--muted)">${esc(s.ciudad || "")}</small></td>
                <td>${esc(s.plan || "-")}<br><small>${esc(s.pago || "")}</small></td>
                <td>${esc(s.situacion_actual || "-")}</td>
                <td><span class="st st-${esc(s.estado)}">${esc(s.estado)}</span></td>
                <td>
                    ${
                        s.estado === "pendiente"
                            ? `<button type="button" class="btn btn-primary btn-xs" data-convert-sol="${s.id}">Convertir en cliente</button>`
                            : "-"
                    }
                </td>
            </tr>`
            )
            .join("") || `<tr><td colspan="7">Sin solicitudes registradas todavía.</td></tr>`;

        tbody.querySelectorAll("[data-convert-sol]").forEach((b) =>
            b.addEventListener("click", async () => {
                try {
                    const r = await api(`/solicitudes/${b.dataset.convertSol}/convertir`, { method: "POST" });
                    await cargarTodo();
                    showInfo("Cliente creado", `<p>Solicitud convertida al <strong>Laboratorio #${r.numero_lab}</strong>.</p>`);
                } catch (err) {
                    showInfo("Error", `<p>${esc(err.message)}</p>`);
                }
            })
        );
    }

    function renderActividadBD(bd) {
        const r = bd.resumen || {};
        document.getElementById("db-historias").textContent = fmtNum(r.historias, 0);
        document.getElementById("db-ordenes").textContent = fmtNum(r.ordenes_total, 0);
        document.getElementById("db-ordenes-hoy").textContent = `Hoy: ${fmtNum(r.ordenes_hoy, 0)}`;
        document.getElementById("db-size").textContent = `${fmtNum(r.db_size_mb)} MB`;
        document.getElementById("db-facturas").textContent = `Facturas: ${fmtNum(r.facturas_total, 0)} · Exámenes: ${fmtNum(r.examenes_catalogo, 0)}`;

        const tbody = document.getElementById("db-tablas-tbody");
        tbody.innerHTML = (bd.top_tablas || [])
            .map(
                (t) => `
            <tr>
                <td><strong>${esc(t.tabla)}</strong></td>
                <td class="num">${fmtNum(t.filas, 0)}</td>
                <td class="num">${fmtNum(t.tamano_mb)} MB</td>
            </tr>`
            )
            .join("");
    }

    function renderUsuarios(users) {
        const tbody = document.getElementById("users-tbody");
        tbody.innerHTML = users
            .map(
                (u) => `
            <tr>
                <td><strong>${esc(u.login)}</strong></td>
                <td>${esc(u.nombre)}</td>
                <td class="num">Nivel ${u.status}</td>
                <td class="num">#${u.numero_lab}</td>
                <td><span class="st ${u.activo === "S" ? "st-activo" : "st-baja"}">${u.activo === "S" ? "Activo" : "Inactivo"}</span></td>
                <td>
                    <div class="actions-cell">
                        <button type="button" class="btn btn-outline btn-xs" data-toggle-user="${u.id_usuario}" data-next="${u.activo === "S" ? "N" : "S"}">
                            ${u.activo === "S" ? "Desactivar" : "Activar"}
                        </button>
                    </div>
                </td>
            </tr>`
            )
            .join("");

        tbody.querySelectorAll("[data-toggle-user]").forEach((b) =>
            b.addEventListener("click", async () => {
                try {
                    await api(`/usuarios/${b.dataset.toggleUser}/estado`, {
                        method: "PATCH",
                        body: JSON.stringify({ activo: b.dataset.next })
                    });
                    await cargarTodo();
                } catch (err) {
                    showInfo("Error", `<p>${esc(err.message)}</p>`);
                }
            })
        );
    }

    document.getElementById("btn-open-new-user").addEventListener("click", () => {
        document.getElementById("form-user").reset();
        openModal("modal-user");
    });

    document.getElementById("form-user").addEventListener("submit", async (e) => {
        e.preventDefault();
        const body = {
            login: document.getElementById("user-login").value.trim(),
            nombre: document.getElementById("user-nombre").value.trim(),
            password: document.getElementById("user-pass").value,
            status: Number(document.getElementById("user-status").value),
            numero_lab: Number(document.getElementById("user-lab").value || 1)
        };
        try {
            await api("/usuarios", { method: "POST", body: JSON.stringify(body) });
            closeAllModals();
            await cargarTodo();
            showInfo("Usuario creado", `<p>El usuario <strong>${esc(body.login)}</strong> ya puede ingresar al sistema.</p>`);
        } catch (err) {
            showInfo("Error", `<p>${esc(err.message)}</p>`);
        }
    });

    // Generador Challenge-Response integrado
    document.getElementById("form-soporte-code").addEventListener("submit", async (e) => {
        e.preventDefault();
        const challenge = document.getElementById("soporte-challenge").value.trim();
        try {
            const resp = await api("/soporte/generar-respuesta", {
                method: "POST",
                body: JSON.stringify({ challenge })
            });
            document.getElementById("soporte-code-val").textContent = resp.codigo_autorizacion;
            document.getElementById("soporte-output").hidden = false;
        } catch (err) {
            showInfo("Error", `<p>${esc(err.message)}</p>`);
        }
    });

    // Cambio de contraseña propia del SuperAdmin
    document.getElementById("form-mi-clave").addEventListener("submit", async (e) => {
        e.preventDefault();
        const password_actual = document.getElementById("clave-actual").value;
        const password_nueva = document.getElementById("clave-nueva").value;
        try {
            await api("/mi-clave", {
                method: "POST",
                body: JSON.stringify({ password_actual, password_nueva })
            });
            e.target.reset();
            showInfo("Contraseña actualizada", "<p>Tu clave de gerencia fue actualizada correctamente.</p>");
        } catch (err) {
            showInfo("Error", `<p>${esc(err.message)}</p>`);
        }
    });

    // Arranque automático si ya hay token guardado
    if (token) {
        entrarAlPanel().catch(() => cerrarSesion());
    }
})();
