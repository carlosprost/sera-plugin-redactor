/**
 * Redactor de Datos PII 🛡️
 * Plugin Oficial de SERA v4
 *
 * Máscara interactiva para columnas de datos sensibles (DNI, Teléfono, Correo, Dirección).
 * Oculta la información de pantalla para evitar filtraciones y permite revelarla en un click.
 */

(function () {
  'use strict';

  if (typeof window.SeraAPI === 'undefined') {
    console.error('[Redactor PII] window.SeraAPI no está disponible.');
    return;
  }

  const api = window.SeraAPI;
  const PLUGIN_ID = 'sera-plugin-redactor';

  // Función global para manejar el toggle de visibilidad del dato en caliente
  window.SeraAPI_redactor_toggle = function (element, rawValue) {
    const isMasked = element.getAttribute('data-masked') === 'true';
    if (isMasked) {
      element.innerHTML = `<span style="font-size:12px;margin-right:4px">👁️‍🗨️</span> ${rawValue}`;
      element.setAttribute('data-masked', 'false');
      element.style.background = 'rgba(255, 255, 255, 0.04)';
      element.style.color = '#f8fafc';
      element.style.borderColor = 'rgba(255, 255, 255, 0.12)';
    } else {
      element.innerHTML = `<span style="font-size:12px;margin-right:4px">👁️</span> [PROTEGIDO]`;
      element.setAttribute('data-masked', 'true');
      element.style.background = 'rgba(239, 68, 68, 0.06)';
      element.style.color = '#fca5a5';
      element.style.borderColor = 'rgba(239, 68, 68, 0.22)';
    }
  };

  // 1. REGISTRAR CELL RENDERERS PARA MÚLTIPLES CAMPOS SENCIBLES COMUNES
  const columnasSensibles = ['dni', 'telefono', 'tel', 'mail', 'correo', 'direccion', 'documento', 'celular', 'domicilio', 'pass', 'password'];

  columnasSensibles.forEach((colName) => {
    api.ui.registerCellRenderer(colName, (value) => {
      if (!value) return '<span style="opacity:0.3">—</span>';
      
      // Sanitizar el valor raw para evitar inyecciones XSS en el atributo onclick
      const cleanValue = String(value).replace(/'/g, "\\'").replace(/"/g, '&quot;');
      
      // Retornar un badge con candado y click listener en caliente
      return `
        <span 
          class="badge-pii-masked" 
          data-masked="true"
          data-value="${cleanValue}"
          onclick="window.SeraAPI_redactor_toggle(this, '${cleanValue}')"
          title="Dato sensible. Click para revelar."
        >
          <span style="font-size:12px;margin-right:4px">👁️</span> [PROTEGIDO]
        </span>
      `;
    });
  });

  // 2. BOTÓN EN EL RIBBON (CENSURA TOTAL TEMPORAL)
  api.ui.registerRibbonButton({
    id: `${PLUGIN_ID}-toggle-btn`,
    label: 'Censurar Pantalla',
    icon: 'visibility_off',
    tooltip: 'Oculta todos los datos sensibles visibles actualmente en la tabla',
    action: () => {
      const badges = document.querySelectorAll('.badge-pii-masked[data-masked="false"]');
      badges.forEach((b) => {
        // Simular click para volver a censurar
        if (typeof b.onclick === 'function') {
          b.click();
        }
      });
      api.env.showNotification('Todos los campos sensibles han sido censurados nuevamente.', 'success');
    }
  });

  // Notificación de carga
  api.env.showNotification('🧩 Redactor de Datos PII 🛡️ cargado correctamente', 'info');
  console.log('[Redactor PII] Plugin inicializado correctamente ✅');

})();
