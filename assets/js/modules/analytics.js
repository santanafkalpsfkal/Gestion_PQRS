/**
 * Módulo Analítica de Casos — tendencias, SLA, tiempos y carga operativa.
 */
const AnalyticsModule = (function ($) {
  'use strict';

  const ANALYTICS_CONTENT = {
    pagina: 'Analítica de Casos',
    descripcion: 'Tendencias, cumplimiento SLA, carga operativa y tiempos de resolución',
    filtros: {
      rangos_dias: ['7 días', '15 días', '30 días', '90 días'],
      fecha_inicio: '2026-04-07',
      fecha_fin: '2026-05-07',
      boton_aplicar: 'Aplicar',
      rango_activo: '30 días'
    },
    metricas_superiores: [
      {
        key: 'total',
        titulo: 'Total Casos',
        valor: '35',
        color_principal: '#3B82F6',
        border_color: '#E2E8F0',
        icono: 'bi-bar-chart-line'
      },
      {
        key: 'sla',
        titulo: 'Cumplimiento SLA',
        valor: '57%',
        color_principal: '#22C55E',
        border_color: '#BBF7D0',
        icono: 'bi-check-circle'
      },
      {
        key: 'tiempo',
        titulo: 'Tiempo Prom. Resolución',
        valor: '55h',
        color_principal: '#2563EB',
        border_color: '#BFDBFE',
        icono: 'bi-clock'
      },
      {
        key: 'vencidos',
        titulo: 'Casos Vencidos',
        valor: '14',
        color_principal: '#EF4444',
        border_color: '#FECACA',
        icono: 'bi-exclamation-triangle'
      },
      {
        key: 'operadores',
        titulo: 'Operadores Activos',
        valor: '17',
        color_principal: '#8B5CF6',
        border_color: '#E9D5FF',
        icono: 'bi-person'
      }
    ],
    graficos: {
      tendencia_volumen: {
        titulo: 'Tendencia de Volumen de Casos',
        subtitulo: 'Casos radicados vs. cerrados por período',
        fechas: ['07/04', '13/04', '19/04', '25/04', '01/05', '07/05', '13/05', '19/05', '25/05', '04/06'],
        radicados: [2, 4, 3, 5, 4, 6, 3, 4, 2, 2],
        cerrados: [1, 2, 2, 3, 2, 4, 2, 3, 1, 1],
        series: [
          { nombre: 'Radicados', color: '#3B82F6' },
          { nombre: 'Cerrados', color: '#22C55E' }
        ]
      },
      cumplimiento_sla_tiempo: {
        titulo: 'Cumplimiento SLA en el Tiempo',
        subtitulo: '% de casos cerrados dentro del SLA por período',
        fechas: ['07/04', '13/04', '19/04', '25/04', '01/05', '07/05', '13/05', '19/05', '25/05', '04/06'],
        cumplimiento: [45, 52, 58, 55, 60, 57, 54, 62, 58, 57],
        incumplimiento: [55, 48, 42, 45, 40, 43, 46, 38, 42, 43],
        series: [
          { nombre: 'Cumplimiento %', color: '#22C55E', tipo: 'linea' },
          { nombre: 'Incumplimiento %', color: '#EF4444', tipo: 'linea_discontinua' }
        ]
      },
      tiempos_resolucion: {
        titulo: 'Analítica de Tiempos de Resolución',
        subtitulo: 'Tiempo promedio, mínimo y máximo de resolución (horas)',
        fechas: ['07/04', '13/04', '19/04', '25/04', '01/05', '07/05', '13/05', '19/05', '25/05', '04/06'],
        promedio: [42, 48, 55, 52, 58, 55, 50, 60, 54, 55],
        minimo: [8, 12, 10, 15, 12, 18, 10, 20, 14, 12],
        maximo: [72, 68, 75, 70, 78, 80, 65, 76, 70, 68],
        series: [
          { nombre: 'Promedio (h)', color: '#1D4ED8' },
          { nombre: 'Mínimo (h)', color: '#3B82F6' },
          { nombre: 'Máximo (h)', color: '#93C5FD' }
        ]
      }
    },
    tabla_operadores: {
      titulo: 'Mapa de Carga por Operador',
      subtitulo: 'Distribución de casos radicados, cerrados y vencidos por operador',
      columnas: ['Operador', 'Radicados', 'Cerrados', 'En Gestión', 'Vencidos'],
      filas: [
        { operador: 'Carlos Andrés', radicados: 5, cerrados: 0, en_gestion: 5, vencidos: 2 },
        { operador: 'Marcela Suárez', radicados: 4, cerrados: 1, en_gestion: 3, vencidos: 2 },
        { operador: 'Jorge Iván', radicados: 3, cerrados: 0, en_gestion: 3, vencidos: 2 },
        { operador: 'Iván Darío', radicados: 3, cerrados: 0, en_gestion: 3, vencidos: 0 },
        { operador: 'Valentina Ospina', radicados: 3, cerrados: 3, en_gestion: 0, vencidos: 0 },
        { operador: 'Rodrigo Esteban', radicados: 2, cerrados: 0, en_gestion: 2, vencidos: 2 },
        { operador: 'Hernando José', radicados: 2, cerrados: 1, en_gestion: 1, vencidos: 0 },
        { operador: 'Diana Carolina', radicados: 2, cerrados: 0, en_gestion: 2, vencidos: 1 },
        { operador: 'Patricia Inés', radicados: 2, cerrados: 1, en_gestion: 1, vencidos: 0 },
        { operador: 'Camilo Ernesto', radicados: 2, cerrados: 0, en_gestion: 2, vencidos: 0 },
        { operador: 'Luisa Fernanda', radicados: 1, cerrados: 0, en_gestion: 1, vencidos: 1 },
        { operador: 'Claudia Esperanza', radicados: 1, cerrados: 0, en_gestion: 1, vencidos: 1 }
      ],
      intensidad_radicados: {
        descripcion: 'Bajo → Alto',
        colores: ['#BFDBFE', '#93C5FD', '#60A5FA', '#3B82F6', '#1D4ED8']
      },
      colores_celdas: {
        radicados: '#3B82F6',
        cerrados: '#22C55E',
        en_gestion: '#FACC15',
        vencidos: '#EF4444'
      }
    }
  };

  let activeRange = ANALYTICS_CONTENT.filtros.rango_activo;
  let volumeChart = null;
  let slaChart = null;
  let resolutionChart = null;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getTooltipConfig(customConfig) {
    const config = customConfig || {};
    return Object.assign({
      enabled: true,
      mode: config.mode || 'nearest',
      intersect: typeof config.intersect === 'boolean' ? config.intersect : false,
      backgroundColor: '#0F172A',
      titleColor: '#F8FAFC',
      bodyColor: '#E2E8F0',
      borderColor: '#334155',
      borderWidth: 1,
      titleFont: { family: 'Inter, sans-serif', size: 13, weight: '600' },
      bodyFont: { family: 'Inter, sans-serif', size: 12 },
      padding: 12,
      cornerRadius: 8,
      displayColors: true,
      caretPadding: 8
    }, config);
  }

  function getIntensityColor(value, maxValue, colors) {
    if (!maxValue || value <= 0) {
      return colors[0];
    }
    const ratio = value / maxValue;
    const index = Math.min(colors.length - 1, Math.max(0, Math.ceil(ratio * colors.length) - 1));
    return colors[index];
  }

  function renderRangeToggle() {
    const rangos = ANALYTICS_CONTENT.filtros.rangos_dias;
    const html = rangos.map(function (rango) {
      const isActive = activeRange === rango;
      return (
        '<button type="button" class="analytics-range-btn' + (isActive ? ' is-active' : '') + '" ' +
          'data-analytics-range="' + escapeHtml(rango) + '" aria-pressed="' + String(isActive) + '">' +
          escapeHtml(rango) +
        '</button>'
      );
    }).join('');

    $('#analytics-range-toggle').html(html);
  }

  function renderDateFilters() {
    $('#analytics-date-start').val(ANALYTICS_CONTENT.filtros.fecha_inicio);
    $('#analytics-date-end').val(ANALYTICS_CONTENT.filtros.fecha_fin);
    $('#analytics-apply-btn').text(ANALYTICS_CONTENT.filtros.boton_aplicar);
  }

  function renderKpiCards() {
    const cardsHtml = ANALYTICS_CONTENT.metricas_superiores.map(function (card) {
      return (
        '<article class="analytics-kpi-card" style="border-color:' + escapeHtml(card.border_color) + ';">' +
          '<div class="analytics-kpi-card__top">' +
            '<i class="bi ' + escapeHtml(card.icono) + ' analytics-kpi-card__icon" ' +
              'style="color:' + escapeHtml(card.color_principal) + ';" aria-hidden="true"></i>' +
          '</div>' +
          '<p class="analytics-kpi-card__value" style="color:' + escapeHtml(card.color_principal) + ';">' +
            escapeHtml(card.valor) +
          '</p>' +
          '<p class="analytics-kpi-card__label">' + escapeHtml(card.titulo) + '</p>' +
        '</article>'
      );
    }).join('');

    $('#analytics-kpi-row').html(cardsHtml);
  }

  function getVolumeChartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: {
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 },
            boxWidth: 12,
            padding: 16
          }
        },
        tooltip: getTooltipConfig({
          mode: 'index',
          intersect: false,
          callbacks: {
            label: function (context) {
              return context.dataset.label + ': ' + context.parsed.y + ' casos';
            }
          }
        })
      },
      scales: {
        x: {
          ticks: {
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: { color: '#E2E8F0' }
        },
        y: {
          beginAtZero: true,
          max: 12,
          ticks: {
            stepSize: 3,
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: { color: '#E2E8F0' }
        }
      }
    };
  }

  function getSlaChartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: {
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 },
            boxWidth: 12,
            padding: 16
          }
        },
        tooltip: getTooltipConfig({
          mode: 'index',
          intersect: false,
          callbacks: {
            label: function (context) {
              return context.dataset.label + ': ' + context.parsed.y + '%';
            }
          }
        })
      },
      scales: {
        x: {
          ticks: {
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: { color: '#E2E8F0' }
        },
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            stepSize: 25,
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 },
            callback: function (value) {
              return value + '%';
            }
          },
          grid: { color: '#E2E8F0' }
        }
      }
    };
  }

  function getResolutionChartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'bottom',
          align: 'center',
          labels: {
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 13 },
            boxWidth: 12,
            padding: 12
          }
        },
        tooltip: getTooltipConfig({
          mode: 'index',
          intersect: false,
          callbacks: {
            label: function (context) {
              return context.dataset.label + ': ' + context.parsed.y + ' h';
            }
          }
        })
      },
      scales: {
        x: {
          ticks: {
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          max: 80,
          ticks: {
            stepSize: 20,
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 },
            callback: function (value) {
              return value + 'h';
            }
          },
          grid: { color: '#E2E8F0' }
        }
      }
    };
  }

  function destroyCharts() {
    if (volumeChart) {
      volumeChart.destroy();
      volumeChart = null;
    }
    if (slaChart) {
      slaChart.destroy();
      slaChart = null;
    }
    if (resolutionChart) {
      resolutionChart.destroy();
      resolutionChart = null;
    }
  }

  function renderVolumeChart() {
    const meta = ANALYTICS_CONTENT.graficos.tendencia_volumen;
    $('#analytics-volume-title').text(meta.titulo);
    $('#analytics-volume-subtitle').text(meta.subtitulo);

    const canvas = document.getElementById('chart-analytics-volume');
    if (!canvas) {
      return;
    }

    if (volumeChart) {
      volumeChart.destroy();
    }

    volumeChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: meta.fechas,
        datasets: [
          {
            label: meta.series[0].nombre,
            data: meta.radicados,
            borderColor: meta.series[0].color,
            backgroundColor: meta.series[0].color,
            borderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
            tension: 0.3
          },
          {
            label: meta.series[1].nombre,
            data: meta.cerrados,
            borderColor: meta.series[1].color,
            backgroundColor: meta.series[1].color,
            borderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
            tension: 0.3
          }
        ]
      },
      options: getVolumeChartOptions()
    });
  }

  function renderSlaChart() {
    const meta = ANALYTICS_CONTENT.graficos.cumplimiento_sla_tiempo;
    $('#analytics-sla-title').text(meta.titulo);
    $('#analytics-sla-subtitle').text(meta.subtitulo);

    const canvas = document.getElementById('chart-analytics-sla');
    if (!canvas) {
      return;
    }

    if (slaChart) {
      slaChart.destroy();
    }

    slaChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: meta.fechas,
        datasets: [
          {
            label: meta.series[0].nombre,
            data: meta.cumplimiento,
            borderColor: meta.series[0].color,
            backgroundColor: meta.series[0].color,
            borderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
            tension: 0.3
          },
          {
            label: meta.series[1].nombre,
            data: meta.incumplimiento,
            borderColor: meta.series[1].color,
            backgroundColor: meta.series[1].color,
            borderWidth: 2,
            borderDash: [6, 4],
            pointRadius: 4,
            pointHoverRadius: 6,
            tension: 0.3
          }
        ]
      },
      options: getSlaChartOptions()
    });
  }

  function renderResolutionChart() {
    const meta = ANALYTICS_CONTENT.graficos.tiempos_resolucion;
    $('#analytics-resolution-title').text(meta.titulo);
    $('#analytics-resolution-subtitle').text(meta.subtitulo);

    const canvas = document.getElementById('chart-analytics-resolution');
    if (!canvas) {
      return;
    }

    if (resolutionChart) {
      resolutionChart.destroy();
    }

    resolutionChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: meta.fechas,
        datasets: [
          {
            label: meta.series[0].nombre,
            data: meta.promedio,
            backgroundColor: meta.series[0].color,
            hoverBackgroundColor: meta.series[0].color,
            borderRadius: 6,
            barThickness: 14,
            maxBarThickness: 14
          },
          {
            label: meta.series[1].nombre,
            data: meta.minimo,
            backgroundColor: meta.series[1].color,
            hoverBackgroundColor: meta.series[1].color,
            borderRadius: 6,
            barThickness: 14,
            maxBarThickness: 14
          },
          {
            label: meta.series[2].nombre,
            data: meta.maximo,
            backgroundColor: meta.series[2].color,
            hoverBackgroundColor: meta.series[2].color,
            borderRadius: 6,
            barThickness: 14,
            maxBarThickness: 14
          }
        ]
      },
      options: getResolutionChartOptions()
    });
  }

  function renderIntensityLegend() {
    const intensidad = ANALYTICS_CONTENT.tabla_operadores.intensidad_radicados;
    const dotsHtml = intensidad.colores.map(function (color) {
      return '<span class="analytics-intensity-legend__dot" style="background-color:' + escapeHtml(color) + ';"></span>';
    }).join('');

    $('#analytics-intensity-legend').html(
      '<span class="analytics-intensity-legend__label">Intensidad radicados:</span>' +
      '<span class="analytics-intensity-legend__scale" aria-hidden="true">' + dotsHtml + '</span>' +
      '<span class="analytics-intensity-legend__text">' + escapeHtml(intensidad.descripcion) + '</span>'
    );
  }

  function renderOperatorTable() {
    const meta = ANALYTICS_CONTENT.tabla_operadores;
    const intensidad = meta.intensidad_radicados;
    const colores = meta.colores_celdas;

    $('#analytics-operator-title').text(meta.titulo);
    $('#analytics-operator-subtitle').text(meta.subtitulo);
    renderIntensityLegend();

    const maxRadicados = meta.filas.reduce(function (max, fila) {
      return Math.max(max, fila.radicados);
    }, 0);

    const headHtml = '<tr>' + meta.columnas.map(function (col) {
      return '<th scope="col" class="analytics-operator-table__th">' + escapeHtml(col) + '</th>';
    }).join('') + '</tr>';

    const bodyHtml = meta.filas.map(function (fila) {
      const intensityColor = getIntensityColor(fila.radicados, maxRadicados, intensidad.colores);

      return (
        '<tr>' +
          '<td>' + escapeHtml(fila.operador) + '</td>' +
          '<td class="analytics-operator-table__metric">' +
            '<span class="analytics-intensity-cell">' +
              '<span class="analytics-intensity-cell__dot" style="background-color:' + escapeHtml(intensityColor) + ';"></span>' +
              '<span style="color:' + escapeHtml(colores.radicados) + ';">' + escapeHtml(fila.radicados) + '</span>' +
            '</span>' +
          '</td>' +
          '<td class="analytics-operator-table__metric" style="color:' + escapeHtml(colores.cerrados) + ';">' +
            escapeHtml(fila.cerrados) +
          '</td>' +
          '<td class="analytics-operator-table__metric" style="color:' + escapeHtml(colores.en_gestion) + ';">' +
            escapeHtml(fila.en_gestion) +
          '</td>' +
          '<td class="analytics-operator-table__metric" style="color:' + escapeHtml(colores.vencidos) + ';">' +
            escapeHtml(fila.vencidos) +
          '</td>' +
        '</tr>'
      );
    }).join('');

    $('#analytics-operator-thead').html(headHtml);
    $('#analytics-operator-tbody').html(bodyHtml);
  }

  function renderCharts() {
    destroyCharts();
    renderVolumeChart();
    renderSlaChart();
    renderResolutionChart();
  }

  function applyDateRangeFromDays(days) {
    const endDate = new Date(ANALYTICS_CONTENT.filtros.fecha_fin + 'T12:00:00');
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - days);

    const formatDate = function (date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return year + '-' + month + '-' + day;
    };

    $('#analytics-date-start').val(formatDate(startDate));
    $('#analytics-date-end').val(formatDate(endDate));
  }

  function bindEvents() {
    $(document).on('click', '.analytics-range-btn', function () {
      const range = $(this).data('analytics-range');
      if (!range || range === activeRange) {
        return;
      }

      activeRange = range;
      renderRangeToggle();

      const daysMap = {
        '7 días': 7,
        '15 días': 15,
        '30 días': 30,
        '90 días': 90
      };

      if (daysMap[range]) {
        applyDateRangeFromDays(daysMap[range]);
      }
    });

    $('#analytics-apply-btn').on('click', function () {
      const start = $('#analytics-date-start').val();
      const end = $('#analytics-date-end').val();

      if (start && end && start > end) {
        App.showToast('La fecha de inicio no puede ser posterior a la fecha fin.', 'warning');
        return;
      }

      renderCharts();
      renderOperatorTable();
      App.showToast('Filtros aplicados correctamente.', 'success');
    });
  }

  function init() {
    App.requireAuth();
    Sidebar.mount('#sidebar-container', 'analytics');
    Navbar.mount('#navbar-container');

    renderRangeToggle();
    renderDateFilters();
    renderKpiCards();
    renderCharts();
    renderOperatorTable();
    bindEvents();
  }

  $(document).ready(init);

  return { init: init };
})(jQuery);
