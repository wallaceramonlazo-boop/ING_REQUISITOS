/* =========================================================================
   SISTEMA DE CONTROL DE MOROSIDAD — app.js
   Prototipo MVP para registrar y consultar estado de pagos de inquilinos.
   100% JavaScript puro (ES6+), sin frameworks ni librerías externas.

   Estructura de este archivo (módulos internos dentro del mismo file):
   1. DATA        -> Base de datos inicial (Inquilinos de ejemplo)
   2. STORE       -> Capa de persistencia (LocalStorage)
   3. ICONS       -> Iconos SVG propios (en línea)
   4. STATE       -> Estado de la aplicación en memoria
   5. RENDER      -> Funciones que dibujan cada pantalla dentro de #app
   6. FEATURES    -> Registro de estados, subida de recibos/fotos, validaciones
   7. INIT        -> Arranque de la aplicación
   ========================================================================= */

/* =========================================================================
   1. DATA
   ========================================================================= */

// Lista inicial de inquilinos cargados por defecto (o simulados de una base de datos)
const INQUILINOS_PREDEFINIDOS = [
  {
    id: "inquilino-01",
    nombre: "Juan Carlos Pérez",
    propiedad: "Dpto 402 - Av. Larco 542",
    tieneDeudas: true,
    tieneRetraso: true,
    montoDeuda: 1500.00,
    estrellas: 2,
    contacto: "987654321",
    correo: "juan.perez@email.com"
  },
  {
    id: "inquilino-02",
    nombre: "María Alejandra Torres",
    propiedad: "Dpto 101 - Calle Las Flores 123",
    tieneDeudas: false,
    tieneRetraso: false,
    montoDeuda: 0.00,
    estrellas: 5,
    contacto: "912345678",
    correo: "maria.torres@email.com"
  },
  {
    id: "inquilino-03",
    nombre: "Ricardo Mendoza Castro",
    propiedad: "Casa de Campo - Mza B Lote 4",
    tieneDeudas: true,
    tieneRetraso: false,
    montoDeuda: 650.00,
    estrellas: 4,
    contacto: "955667788",
    correo: "ricardo.m@email.com"
  }
];

// Inicializar LocalStorage con los inquilinos predefinidos si está vacío
if (!localStorage.getItem("rent_inquilinos")) {
  localStorage.setItem("rent_inquilinos", JSON.stringify(INQUILINOS_PREDEFINIDOS));
}

function getInquilinos() {
  return JSON.parse(localStorage.getItem("rent_inquilinos")) || [];
}

function getInquilinoById(id) {
  return getInquilinos().find((x) => x.id === id);
}

function renderEstrellas(count) {
  let starsHtml = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= count) {
      starsHtml += `<span style="color: #f1c40f; font-size: 1.2rem;">★</span>`;
    } else {
      starsHtml += `<span style="color: #bdc3c7; font-size: 1.2rem;">★</span>`;
    }
  }
  return starsHtml;
}

/* =========================================================================
   2. STORE — Capa de persistencia (LocalStorage)
   ========================================================================= */
const STORE = {
  KEYS: { USER: "rent_user", REPORTS: "rent_historial_reportes", SEQ: "rent_seq" },

  getUser() {
    try { return JSON.parse(localStorage.getItem(this.KEYS.USER)); }
    catch { return null; }
  },
  setUser(user) {
    localStorage.setItem(this.KEYS.USER, JSON.stringify(user));
  },
  clearUser() {
    localStorage.removeItem(this.KEYS.USER);
  },

  getReports() {
    try { return JSON.parse(localStorage.getItem(this.KEYS.REPORTS)) || []; }
    catch { return []; }
  },
  saveReport(report) {
    const reports = this.getReports();
    reports.unshift(report);
    localStorage.setItem(this.KEYS.REPORTS, JSON.stringify(reports));
  },
  nextCode() {
    let seq = parseInt(localStorage.getItem(this.KEYS.SEQ) || "0", 10) + 1;
    localStorage.setItem(this.KEYS.SEQ, String(seq));
    return "REG-" + String(seq).padStart(5, "0");
  },
};

/* =========================================================================
   3. ICONS — Iconos SVG en línea
   ========================================================================= */
const ICONS = {
  inquilinos: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  alertar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  historial: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>`,
  perfil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>`,
  camara: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/></svg>`,
  galeria: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-4 4-3-3-5 5"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>`,
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>`,
};

/* =========================================================================
   4. STATE
   ========================================================================= */
const state = {
  view: "splash",
  user: null,
  selectedInquilino: null,
  reportPhoto: null,
};

/* =========================================================================
   5. RENDER
   ========================================================================= */
const app = document.getElementById("app");

function render() {
  window.scrollTo(0, 0);
  switch (state.view) {
    case "splash": return renderSplash();
    case "login": return renderLogin();
    case "menu": return renderMenu();
    case "inquilinos": return renderInquilinosList();
    case "inquilino-detalle": return renderInquilinoDetalle();
    case "reportar": return renderReportarMorosidad();
    case "historial": return renderHistorialAlertas();
    case "perfil": return renderPerfil();
  }
}

function navBar(active) {
  const items = [
    { id: "inquilinos", label: "Inquilinos", icon: ICONS.inquilinos },
    { id: "reportar", label: "Alertar", icon: ICONS.alertar },
    { id: "historial", label: "Historial", icon: ICONS.historial },
    { id: "perfil", label: "Administrador", icon: ICONS.perfil },
  ];
  return `
    <nav class="tabbar">
      ${items.map(it => `
        <button class="tab ${active === it.id ? "tab--active" : ""} ${it.id === "reportar" ? "tab--reportar" : ""}" data-nav="${it.id}">
          <span class="tab__icon">${it.icon}</span>
          <span class="tab__label">${it.label}</span>
        </button>`).join("")}
    </nav>`;
}

function renderSplash() {
  app.innerHTML = `
    <div class="screen screen--splash">
      <div class="splash__mark">
        <svg viewBox="0 0 100 100" class="splash__logo">
          <path d="M20 20 H80 V80 H20 Z" fill="none" stroke="#2c3e50" stroke-width="4"/>
          <path d="M40 80 V50 H60 V80" fill="#e74c3c"/>
          <path d="M20 50 L50 15 L80 50" fill="none" stroke="#2c3e50" stroke-width="4"/>
        </svg>
        <h1 class="splash__title">SafeRent</h1>
        <p class="splash__slogan">Control de Morosidad y Calificación de Inquilinos</p>
      </div>
      <div class="splash__loader"><span></span><span></span><span></span></div>
    </div>`;
  setTimeout(() => {
    state.view = STORE.getUser() ? "menu" : "login";
    render();
  }, 1500);
}

function renderLogin() {
  app.innerHTML = `
    <div class="screen screen--auth">
      <div class="auth__brand">
        <h1>Acceso Propietario / Gestor</h1>
        <p>Inicia sesión para auditar estados financieros de tus arrendatarios.</p>
      </div>
      <form id="login-form" class="form" novalidate>
        <label class="field">
          <span>Código de Administrador</span>
          <input type="text" name="dni" placeholder="Ej. ADM-123" autocomplete="off">
          <small class="field__error" data-error="dni"></small>
        </label>
        <label class="field">
          <span>Clave de Acceso</span>
          <input type="password" name="password" placeholder="••••••••" autocomplete="off">
          <small class="field__error" data-error="password"></small>
        </label>
        <button type="submit" class="btn btn--primary btn--block">Entrar al Sistema</button>
        <p class="auth__hint">Diseñador y programador : Carlos Wallace.</p>
      </form>
    </div>`;

  const form = document.getElementById("login-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const dni = form.dni.value.trim();
    const password = form.password.value;
    let ok = true;
    if (!dni) { setError("dni", "Ingrese un código identificador."); ok = false; }
    if (!password) { setError("password", "La contraseña es obligatoria."); ok = false; }
    if (!ok) return;

    const user = { dni, nombre: "Gestor Inmobiliario Principal", loginAt: new Date().toISOString() };
    STORE.setUser(user);
    state.user = user;
    state.view = "menu";
    render();
  });

  function setError(field, msg) {
    const el = form.querySelector(`[data-error="${field}"]`);
    if (el) el.textContent = msg;
  }
}

function renderMenu() {
  const user = state.user || STORE.getUser();
  app.innerHTML = `
    <div class="screen screen--menu">
      <header class="topbar">
        <span class="topbar__title">Panel de Control: ${user ? user.dni : ""}</span>
      </header>
      <div class="menu">
        <button class="menu__card menu__card--blue" data-nav="inquilinos">
          <span class="menu__icon">${ICONS.inquilinos}</span>
          <span class="menu__label">LISTA DE INQUILINOS</span>
          <span class="menu__desc">Ver estados de cuenta, retrasos, deudas y calificaciones.</span>
        </button>
        <button class="menu__card menu__card--red" data-nav="reportar">
          <span class="menu__icon">${ICONS.alertar}</span>
          <span class="menu__label">REGISTRAR ALERTA / DEUDA</span>
          <span class="menu__desc">Reportar retrasos en los pagos o modificar morosidad.</span>
        </button>
      </div>
      ${navBar("menu")}
    </div>`;
}

function renderInquilinosList() {
  const lista = getInquilinos();
  app.innerHTML = `
    <div class="screen screen--list">
      <header class="topbar">
        <button class="iconbtn" data-nav="menu">${ICONS.back}</button>
        <span class="topbar__title">Monitoreo General</span>
      </header>
      <div class="list-scroll">
        <p class="list__hint">Arrendatarios registrados en tus propiedades:</p>
        <div class="muni-grid" style="display: flex; flex-direction: column; gap: 12px; padding: 10px;">
          ${lista.map((inquilino) => {
    const hasAlert = inquilino.tieneDeudas || inquilino.tieneRetraso;
    return `
            <button class="muni-card" data-open-inquilino="${inquilino.id}" style="display: flex; align-items: center; justify-content: space-between; width: 100%; text-align: left; padding: 15px; border-radius: 8px; border: 1px solid #ddd; background: #fff;">
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <span style="font-weight: bold; font-size: 1.1rem; color: #2c3e50;">${inquilino.nombre}</span>
                <span style="font-size: 0.85rem; color: #7f8c8d;">${inquilino.propiedad}</span>
                <div style="margin-top: 4px;">${renderEstrellas(inquilino.estrellas)}</div>
              </div>
              <div style="text-align: right; display: flex; flex-direction: column; gap: 6px;">
                <span style="font-size: 1.1rem; font-weight: bold; color: ${inquilino.montoDeuda > 0 ? '#c0392b' : '#27ae60'}">
                  S/. ${inquilino.montoDeuda.toFixed(2)}
                </span>
                <div>
                  ${inquilino.tieneDeudas ? '<span class="badge" style="background:#c0392b; color:#fff; padding: 2px 6px; font-size:0.75rem; border-radius:4px; margin-right:4px;">Deuda</span>' : ''}
                  ${inquilino.tieneRetraso ? '<span class="badge" style="background:#e67e22; color:#fff; padding: 2px 6px; font-size:0.75rem; border-radius:4px;">Retraso</span>' : ''}
                  ${!hasAlert ? '<span class="badge" style="background:#27ae60; color:#fff; padding: 2px 6px; font-size:0.75rem; border-radius:4px;">Al día</span>' : ''}
                </div>
              </div>
            </button>`;
  }).join("")}
        </div>
      </div>
      ${navBar("inquilinos")}
    </div>`;

  app.querySelectorAll("[data-open-inquilino]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedInquilino = btn.getAttribute("data-open-inquilino");
      state.view = "inquilino-detalle";
      render();
    });
  });
}

function renderInquilinoDetalle() {
  const inquilino = getInquilinoById(state.selectedInquilino);
  if (!inquilino) return;

  app.innerHTML = `
    <div class="screen screen--detail">
      <header class="topbar">
        <button class="iconbtn" data-nav="inquilinos">${ICONS.back}</button>
        <span class="topbar__title">Ficha de Inquilino</span>
      </header>
      <div class="list-scroll" style="padding: 20px;">
        <div style="background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h2 style="margin: 0 0 5px 0; color: #2c3e50;">${inquilino.nombre}</h2>
          <div style="margin-bottom: 15px;">${renderEstrellas(inquilino.estrellas)} (Calificación del comportamiento)</div>
          
          <hr style="border: 0; border-top: 1px solid #eee; margin: 15px 0;">

          <h3 style="color: #7f8c8d; font-size: 0.9rem; text-transform: uppercase; margin-bottom: 10px;">Estado Financiero Actual</h3>
          <div style="display: flex; gap: 10px; margin-bottom: 20px;">
            <div style="flex: 1; padding: 10px; background: #fdf2f2; border-left: 4px solid #dc3545; border-radius: 4px;">
              <span style="display:block; font-size: 0.8rem; color:#a94442;">Deudas Pendientes</span>
              <strong style="font-size: 1.2rem; color: #b94a48;">${inquilino.tieneDeudas ? "SÍ" : "NO"}</strong>
            </div>
            <div style="flex: 1; padding: 10px; background: #fef5ed; border-left: 4px solid #e67e22; border-radius: 4px;">
              <span style="display:block; font-size: 0.8rem; color:#b06f35;">Retraso en Días</span>
              <strong style="font-size: 1.2rem; color: #d35400;">${inquilino.tieneRetraso ? "SÍ (Advertido)" : "NINGUNO"}</strong>
            </div>
          </div>

          <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; text-align: center; margin-bottom: 20px;">
            <span style="font-size: 0.9rem; color: #7f8c8d; display: block;">Monto Total Debido</span>
            <span style="font-size: 2rem; font-weight: bold; color: ${inquilino.montoDeuda > 0 ? '#c0392b' : '#27ae60'}">
              S/. ${inquilino.montoDeuda.toFixed(2)}
            </span>
          </div>

          <h3 style="color: #7f8c8d; font-size: 0.9rem; text-transform: uppercase; margin-bottom: 10px;">Datos de Contrato</h3>
          <dl class="detail__list" style="margin: 0; padding: 0;">
            <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f1f1;"><dt style="color: #7f8c8d;">Inmueble:</dt><dd style="font-weight: bold; margin:0;">${inquilino.propiedad}</dd></div>
            <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f1f1;"><dt style="color: #7f8c8d;">Teléfono:</dt><dd style="margin:0;">${inquilino.contacto}</dd></div>
            <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f1f1;"><dt style="color: #7f8c8d;">Email:</dt><dd style="margin:0;">${inquilino.correo}</dd></div>
          </dl>
        </div>
        
        <button class="btn btn--primary btn--block" style="margin-top: 20px;" data-nav="reportar">Actualizar Estado / Reportar Incidencia</button>
      </div>
      ${navBar("inquilinos")}
    </div>`;
}

function renderReportarMorosidad() {
  const now = new Date();
  const fecha = now.toLocaleDateString("es-PE");
  const listaInquilinos = getInquilinos();

  app.innerHTML = `
    <div class="screen screen--reportar">
      <header class="topbar topbar--red" style="background:#c0392b;">
        <button class="iconbtn" data-nav="menu">${ICONS.back}</button>
        <span class="topbar__title">Registrar Morosidad / Calificación</span>
      </header>
      <div class="list-scroll">
        <form id="report-form" class="form" novalidate style="padding: 20px;">
          
          <label class="field">
            <span>Seleccionar Inquilino</span>
            <select name="inquilinoId">
              <option value="">Seleccione al arrendatario</option>
              ${listaInquilinos.map((i) => `<option value="${i.id}">${i.nombre} (${i.propiedad})</option>`).join("")}
            </select>
            <small class="field__error" data-error="inquilinoId"></small>
          </label>

          <div style="display: flex; gap: 20px; margin: 15px 0;">
            <label style="display: flex; align-items: center; gap: 8px; font-weight: 500;">
              <input type="checkbox" name="tieneDeudas" value="true"> ¿Registra Deuda?
            </label>
            <label style="display: flex; align-items: center; gap: 8px; font-weight: 500;">
              <input type="checkbox" name="tieneRetraso" value="true"> ¿Tiene Retraso en Pago?
            </label>
          </div>

          <label class="field">
            <span>Monto de la Deuda Actual (S/.)</span>
            <input type="number" name="montoDeuda" min="0" step="0.01" placeholder="0.00">
            <small class="field__error" data-error="montoDeuda"></small>
          </label>

          <label class="field">
            <span>Calificación del Inquilino (1 a 5 Estrellas)</span>
            <select name="estrellas">
              <option value="5">★★★★★ (Excelente pagador)</option>
              <option value="4">★★★★☆ (Bueno)</option>
              <option value="3">★★★☆☆ (Regular / A veces se retrasa)</option>
              <option value="2">★★☆☆☆ (Mal pagador recurrente)</option>
              <option value="1">★☆☆☆☆ (Moroso Crítico)</option>
            </select>
          </label>

          <label class="field">
            <span>Observaciones / Glosa del Estado</span>
            <textarea name="descripcion" rows="3" placeholder="Detalles de meses adeudados o justificaciones brindadas por el inquilino..."></textarea>
            <small class="field__error" data-error="descripcion"></small>
          </label>

          <div class="field">
            <span>Adjuntar Evidencia de Recibo / Notificación</span>
            <div class="photo-actions">
              <label class="btn btn--outline" style="flex:1; text-align:center;">
                ${ICONS.camara} Capturar
                <input type="file" accept="image/*" capture="environment" id="input-camera" hidden>
              </label>
              <label class="btn btn--outline" style="flex:1; text-align:center;">
                ${ICONS.galeria} Galería
                <input type="file" accept="image/*" id="input-gallery" hidden>
              </label>
            </div>
            <div id="photo-preview" class="photo-preview" style="margin-top:10px;"></div>
          </div>

          <button type="submit" class="btn btn--danger btn--block" style="background:#c0392b;">Guardar Cambios y Alertar</button>
        </form>
        <div id="report-success" class="success hidden" style="padding:20px;"></div>
      </div>
      ${navBar("reportar")}
    </div>`;

  state.reportPhoto = null;
  wireReportForm();
}

function renderHistorialAlertas() {
  const reports = STORE.getReports();
  app.innerHTML = `
    <div class="screen screen--historial">
      <header class="topbar">
        <button class="iconbtn" data-nav="menu">${ICONS.back}</button>
        <span class="topbar__title">Historial de Reportes</span>
      </header>
      <div class="list-scroll" style="padding: 15px;">
        ${reports.length === 0 ? `
          <div class="empty" style="text-align:center; padding: 40px 20px;">
            <p style="color:#7f8c8d;">Ningún cambio financiero reportado en este ciclo.</p>
            <button class="btn btn--danger" data-nav="reportar">Generar reporte ahora</button>
          </div>` : reports.map((r) => `
          <article class="report-card" style="background:#fff; border:1px solid #eee; padding:15px; border-radius:8px; margin-bottom:12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
              <span style="font-weight:bold; color:#7f8c8d; font-size:0.85rem;">${r.codigo}</span>
              <span style="background:#c0392b; color:#fff; font-size:0.75rem; padding: 2px 8px; border-radius:10px;">Auditado</span>
            </div>
            <div style="display:flex; gap:12px;">
              ${r.foto ? `<img src="${r.foto}" style="width:70px; height:70px; object-fit:cover; border-radius:4px;" alt="Evidencia">` : ""}
              <div style="flex:1;">
                <strong style="display:block; font-size:1.05rem; color:#2c3e50;">${r.inquilinoNombre}</strong>
                <span style="display:block; font-size:0.9rem; color:#e74c3c; font-weight:bold; margin: 2px 0;">Monto: S/. ${parseFloat(r.montoDeuda).toFixed(2)}</span>
                <p style="margin:5px 0; font-size:0.9rem; color:#555;">${r.descripcion}</p>
                <div style="margin-bottom: 5px;">Calificación asignada: ${renderEstrellas(r.estrellas)}</div>
                <small style="color:#999;">${r.fecha} · Modificado por Admin</small>
              </div>
            </div>
          </article>`).join("")}
      </div>
      ${navBar("historial")}
    </div>`;
}

function renderPerfil() {
  const user = state.user || STORE.getUser();
  const totalLogs = STORE.getReports().length;
  app.innerHTML = `
    <div class="screen screen--perfil">
      <header class="topbar">
        <span class="topbar__title">Mi Configuración</span>
      </header>
      <div class="list-scroll" style="padding:20px;">
        <div class="profile-card" style="background:#fff; padding:20px; border-radius:8px; text-align:center; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <div class="profile-avatar" style="width:60px; height:60px; background:#f4f6f7; border-radius:50%; margin:0 auto 10px; display:flex; align-items:center; justify-content:center;">${ICONS.perfil}</div>
          <h2 style="margin:5px 0; color:#2c3e50;">${user ? user.nombre : "Administrador"}</h2>
          <p style="color:#7f8c8d; font-size:0.9rem; margin-top:0;">Gestor de Cobranzas Activo</p>
          
          <dl class="detail__list" style="margin: 20px 0; border-top:1px solid #eee; padding-top:10px; text-align:left;">
            <div style="display:flex; justify-content:space-between; padding:8px 0;"><dt style="color:#666;">ID Operador:</dt><dd style="margin:0; font-weight:bold;">${user ? user.dni : "-"}</dd></div>
            <div style="display:flex; justify-content:space-between; padding:8px 0;"><dt style="color:#666;">Reportes de cobro emitidos:</dt><dd style="margin:0; font-weight:bold;">${totalLogs}</dd></div>
          </dl>
          
          <button id="btn-logout" class="btn btn--outline btn--block" style="margin-top:20px;">${ICONS.logout} Cerrar sesión</button>
        </div>
      </div>
      ${navBar("perfil")}
    </div>`;

  document.getElementById("btn-logout").addEventListener("click", () => {
    STORE.clearUser();
    state.user = null;
    state.view = "login";
    render();
  });
}

/* =========================================================================
   6. FEATURES — Lógica del Formulario y manipulación de archivos
   ========================================================================= */
function wireReportForm() {
  const form = document.getElementById("report-form");

  // ---- Manejo de imágenes (Cámara/Galería) ----
  ["input-camera", "input-gallery"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          state.reportPhoto = reader.result;
          renderPhotoPreview();
        };
        reader.readAsDataURL(file);
      });
    }
  });

  function renderPhotoPreview() {
    const box = document.getElementById("photo-preview");
    if (!box) return;
    if (!state.reportPhoto) { box.innerHTML = ""; return; }
    box.innerHTML = `
      <div class="photo-preview__item" style="position:relative; display:inline-block;">
        <img src="${state.reportPhoto}" style="max-width:100%; max-height:150px; border-radius:4px; border:1px solid #ddd;" alt="Evidencia">
        <button type="button" class="photo-preview__remove" style="position:absolute; top:5px; right:5px; background:rgba(0,0,0,0.7); color:#fff; border:0; border-radius:50%; width:30px; height:30px; cursor:pointer; display:flex; align-items:center; justify-content:center;">${ICONS.trash}</button>
      </div>`;
    box.querySelector(".photo-preview__remove").addEventListener("click", () => {
      state.reportPhoto = null;
      renderPhotoPreview();
    });
  }

  // ---- Envío y Actualización de Estados ----
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    ["inquilinoId", "montoDeuda", "descripcion"].forEach((f) => setError(f, ""));

    const inquilinoId = form.inquilinoId.value;
    const tieneDeudas = form.tieneDeudas.checked;
    const tieneRetraso = form.tieneRetraso.checked;
    const montoDeudaRaw = form.montoDeuda.value;
    const estrellas = parseInt(form.estrellas.value, 10);
    const descripcion = form.descripcion.value.trim();

    if (!inquilinoId) { setError("inquilinoId", "Debe seleccionar un inquilino."); ok = false; }
    if (montoDeudaRaw === "" || parseFloat(montoDeudaRaw) < 0) { setError("montoDeuda", "Ingrese un monto válido mayor o igual a 0."); ok = false; }
    if (!descripcion) { setError("descripcion", "Agregue comentarios sobre el estado del inquilino."); ok = false; }
    if (!ok) return;

    const montoDeuda = parseFloat(montoDeudaRaw);

    // 1. Actualizar al inquilino en la "Base de Datos" local
    const listaInquilinos = getInquilinos();
    const idx = listaInquilinos.findIndex(i => i.id === inquilinoId);
    if (idx !== -1) {
      listaInquilinos[idx].tieneDeudas = tieneDeudas;
      listaInquilinos[idx].tieneRetraso = tieneRetraso;
      listaInquilinos[idx].montoDeuda = montoDeuda;
      listaInquilinos[idx].estrellas = estrellas;
      localStorage.setItem("rent_inquilinos", JSON.stringify(listaInquilinos));
    }

    // 2. Guardar el registro en el historial de auditoría
    const inquilinoObj = listaInquilinos[idx];
    const now = new Date();
    const report = {
      codigo: STORE.nextCode(),
      fecha: now.toLocaleDateString("es-PE"),
      inquilinoId,
      inquilinoNombre: inquilinoObj ? inquilinoObj.nombre : "Desconocido",
      tieneDeudas,
      tieneRetraso,
      montoDeuda,
      estrellas,
      descripcion,
      foto: state.reportPhoto
    };
    STORE.saveReport(report);

    // Mostrar UI de Éxito
    form.classList.add("hidden");
    const success = document.getElementById("report-success");
    success.classList.remove("hidden");
    success.innerHTML = `
      <div style="background:#d4edda; border:1px solid #c3e6cb; color:#155724; padding:20px; border-radius:6px; text-align:center;">
        <h3 style="margin-top:0;">¡Estado Actualizado Exitosamente!</h3>
        <p>Los parámetros financieros del inquilino han sido modificados.</p>
        <p>Código de Operación: <strong>${report.codigo}</strong></p>
        <button class="btn btn--primary btn--block" style="margin-top:15px; background:#155724;" data-nav="inquilinos">Regresar al Monitoreo</button>
      </div>`;
  });

  function setError(field, msg) {
    const el = form.querySelector(`[data-error="${field}"]`);
    if (el) el.textContent = msg;
  }
}

/* =========================================================================
   7. INIT
   ========================================================================= */
document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-nav]");
  if (navBtn) {
    state.view = navBtn.getAttribute("data-nav");
    render();
  }
});

state.user = STORE.getUser();
render();