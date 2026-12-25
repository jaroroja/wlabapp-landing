# DESIGN.md — WLab Landing Page

Sistema de diseño oficial para la landing page comercial de **WLab** (`jaroroja.github.io/wlabapp-landing`), construido bajo los lineamientos estrictos de la skill `diseno-app`.

---

## 1. Sistema Base Elegido

- **Tipo de proyecto:** Sitio web comercial / Landing page de producto.
- **Par oficial seleccionado:** **Apple Human Interface Guidelines (HIG) + Material Design 3 (M3)**.
- **Principios rectores:**
  - Espacio en blanco generoso y ritmo editorial claro.
  - Jerarquía tipográfica inequívoca con alto contraste (WCAG AA mínimo `4.5:1`).
  - Superficies tonales diferenciadas (Material 3) con profundidad sutil y controles táctiles cómodos (objetivo mínimo `44px`–`48px` según Apple HIG).
  - Adaptación fluida entre móvil, tablet y escritorio sin desbordes horizontales ni columnas críticas ocultas.
  - **Cero mezcla** con patrones de alta densidad de tablas empresariales tipo IBM Carbon (no se utiliza micro-espaciado de `2px`).

---

## 2. Tokens de Color (WCAG AA Verificado)

### Superficies y Neutros
| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#f5f7f6` | Lienzo principal claro |
| `--surface` | `#ffffff` | Tarjetas elevadas, tabla, modales, header con scroll |
| `--surface-subtle` | `#eaf0ef` | Contenedores tonales secundarios (M3 Surface Container) |
| `--surface-tint` | `#e3f2f0` | Énfasis tonal clínico (columna WLab, chips activos) |
| `--dark` | `#071417` | Escenarios oscuros editoriales (Stage, Videos, Plan Anual, CTA final) |
| `--dark-surface` | `#0e2025` | Tarjetas elevadas sobre fondo oscuro |
| `--dark-surface-high` | `#142c33` | Estados hover e interactivos sobre fondo oscuro |
| `--border` | `#d4e0de` | Divisores y contornos sutiles sobre claro |
| `--border-strong` | `#b4c7c4` | Contornos en hover o controles interactivos |
| `--dark-border` | `rgba(255, 255, 255, 0.12)` | Divisores sobre superficies oscuras |

### Texto
| Token | Valor | Contraste mínimo |
|---|---|---|
| `--text` | `#0b1a1d` | `> 15:1` sobre `--bg` y `--surface` |
| `--text-muted` | `#42585c` | `~6.8:1` sobre `--bg` y `--surface` (WCAG AA/AAA) |
| `--text-on-dark` | `#f2f7f6` | `> 15:1` sobre `--dark` |
| `--text-muted-on-dark` | `#a9c1c5` | `~8.4:1` sobre `--dark` y `--dark-surface` |

### Acción Primaria y Acento
| Token | Valor | Uso |
|---|---|---|
| `--primary` | `#0a6868` | CTA principal sobre claro (contraste `6.4:1` con `#ffffff`) |
| `--primary-hover` | `#074f4f` | Estado hover del botón primario |
| `--primary-soft` | `rgba(10, 104, 104, 0.10)` | Fondos suaves de iconos y estados seleccionados |
| `--accent` | `#2dd4bf` | CTA y acento de alta visibilidad sobre oscuro (contraste `11.1:1` con `--dark`) |
| `--accent-hover` | `#5eead4` | Estado hover de acento sobre oscuro |

### Colores Semánticos
| Token | Valor | Uso |
|---|---|---|
| `--success` / `--success-bg` / `--success-text` | `#15803d` / `#dcfce7` / `#14532d` | Estados validados, checks positivos |
| `--warning` / `--warning-bg` / `--warning-text` | `#b45309` / `#fef3c7` / `#78350f` | Alertas Westgard `1-2s`, órdenes parciales |
| `--error` / `--error-bg` / `--error-text` | `#b91c1c` / `#fee2e2` / `#7f1d1d` | Limitaciones críticas en comparativa, límites `±3s` |
| `--info` / `--info-bg` / `--info-text` | `#1d4ed8` / `#dbeafe` / `#1e3a8a` | Estado en edición, indicador activo de grilla VFP |
| `--vfp-selected-bg` | `#fff3cd` | Fila activa en la vista demostrativa de Grilla VFP |

---

## 3. Tipografía y Escala

Máximo **2 familias tipográficas**:
- `--font-display`: `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (títulos, marca, cifras clave)
- `--font-body`: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (cuerpo, controles, tablas, formularios)

| Nivel | Token | Tamaño | `line-height` | Peso |
|---|---|---|---|---|
| **H1** | `--text-h1` | `clamp(2.25rem, 4.5vw, 3.75rem)` | `1.2` | `800` |
| **H2** | `--text-h2` | `clamp(1.75rem, 3vw, 2.25rem)` | `1.2` | `700` |
| **H3** | `--text-h3` | `1.25rem` (`20px`) | `1.2` | `700` |
| **Body Lead** | `--text-lead` | `1.125rem` (`18px`) | `1.5` | `400` |
| **Body** | `--text-body` | `1rem` (`16px`) | `1.5` | `400` / `500` |
| **Caption** | `--text-caption` | `0.875rem` (`14px`) | `1.5` | `500` / `600` |

- Cifras numéricas, precios, tasas y métricas utilizan `font-variant-numeric: tabular-nums`.

---

## 4. Escala Estricta de Espaciado (Base 4 px / 8 px)

Únicos valores permitidos para `padding`, `margin` y `gap`:

| Token | Valor | Uso típico |
|---|---|---|
| `--space-1` | `4px` | Separaciones mínimas entre elementos relacionados |
| `--space-2` | `8px` | Gaps internos de botones, badges, etiqueta-campo |
| `--space-3` | `12px` | Padding vertical de controles, items de listas |
| `--space-4` | `16px` | Padding base móvil, gaps de formularios y acciones |
| `--space-6` | `24px` | Padding de tarjetas y contenedor horizontal |
| `--space-8` | `32px` | Separación entre bloques internos y tarjetas grandes |
| `--space-12` | `48px` | Margen de encabezados de sección, gaps de cuadrículas |
| `--space-16` | `64px` | Padding vertical de secciones principales y altura de barra de navegación |

---

## 5. Radios de Esquina Unificados

| Token | Valor | Aplicación |
|---|---|---|
| `--radius-sm` | `4px` | Inputs, selects, badges, etiquetas, código inline |
| `--radius-md` | `8px` | Botones, tabs, tarjetas internas, controles de ventana |
| `--radius-lg` | `16px` | Contenedores principales (escenario hero, tarjetas de precios, modales, tabla) |
| `--radius-full` | `9999px` | Botones circulares de reproducción y botón flotante tipo píldora |

---

## 6. Cuadrícula, Breakpoints y Movimiento

- **Contenedor principal:** `max-width: 1200px` con `padding-inline: var(--space-6)` en escritorio y `var(--space-4)` en móvil.
- **Breakpoints estándar:**
  - Móvil (`sm`): `< 640px`
  - Tablet (`md`): `768px`
  - Escritorio (`lg`): `1024px`
  - Escritorio amplio (`xl`): `1280px`
- **Objetivos táctiles (HIG / M3):** mínimo `44px × 44px` en controles móviles y botones de cierre (`48px` en CTAs primarios).
- **Transiciones:** `150ms`–`280ms` con curva `cubic-bezier(0.2, 0, 0, 1)` (`--ease`), desactivadas automáticamente con `prefers-reduced-motion: reduce`.
