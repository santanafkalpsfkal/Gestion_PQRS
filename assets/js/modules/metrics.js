/**
 * Módulo Métricas y Rendimiento — KPIs y gráficos operativos.
 */
const MetricsModule = (function ($) {
  'use strict';

  const METRICS_CONTENT = {
    titulo: 'Métricas y Rendimiento',
    subtitulo: 'Indicadores operativos del sistema FPQRS',
    periodos: ['Diario', 'Semanal'],
    datasets: {
      diario: {
        tendenciaPeriodo: 'Últimos 7 días',
        tendenciaLabels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
        radicados: [1, 2, 1, 3, 2, 4, 5],
        cerrados: [0, 1, 0, 1, 0, 0, 0],
        sla: [90, 76, 52, 14],
        tarjetas: [
          {
            key: 'volumen',
            titulo: 'Volumen de Casos',
            valor: '5',
            variacion: '+25%',
            variacionTipo: 'up',
            descripcion: 'Casos radicados hoy',
            icon: 'bi-folder',
            iconColor: '#334155',
            valueColor: '#0F172A',
            borderColor: '#E2E8F0'
          },
          {
            key: 'sla',
            titulo: 'Cumplimiento SLA',
            valor: '72%',
            variacion: '+4%',
            variacionTipo: 'neutral',
            descripcion: 'Casos cerrados dentro del SLA',
            icon: 'bi-check-circle',
            iconColor: '#22C55E',
            valueColor: '#16A34A',
            borderColor: '#BBF7D0'
          },
          {
            key: 'tiempo',
            titulo: 'Tiempo Promedio Resolución',
            valor: '1.2h',
            variacion: '-12%',
            variacionTipo: 'warning',
            descripcion: 'Horas promedio hasta cierre',
            icon: 'bi-clock',
            iconColor: '#F59E0B',
            valueColor: '#F59E0B',
            borderColor: '#FDE68A'
          },
          {
            key: 'productividad',
            titulo: 'Productividad Operadores',
            valor: '3',
            variacion: '+50%',
            variacionTipo: 'neutral',
            descripcion: 'Casos cerrados por operador',
            icon: 'bi-person',
            iconColor: '#3B82F6',
            valueColor: '#3B82F6',
            borderColor: '#BFDBFE'
          }
        ]
      },
      semanal: {
        tendenciaPeriodo: 'Últimas 7 semanas',
        tendenciaLabels: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'],
        radicados: [2, 3, 2, 4, 3, 6, 18],
        cerrados: [1, 1, 2, 2, 1, 3, 0],
        sla: [92, 78, 55, 18],
        tarjetas: [
          {
            key: 'volumen',
            titulo: 'Volumen de Casos',
            valor: '18',
            variacion: '+350%',
            variacionTipo: 'up',
            descripcion: 'Casos radicados esta semana',
            icon: 'bi-folder',
            iconColor: '#334155',
            valueColor: '#0F172A',
            borderColor: '#E2E8F0'
          },
          {
            key: 'sla',
            titulo: 'Cumplimiento SLA',
            valor: '0%',
            variacion: '—',
            variacionTipo: 'neutral',
            descripcion: 'Casos cerrados dentro del SLA',
            icon: 'bi-check-circle',
            iconColor: '#22C55E',
            valueColor: '#16A34A',
            borderColor: '#BBF7D0'
          },
          {
            key: 'tiempo',
            titulo: 'Tiempo Promedio Resolución',
            valor: '0h',
            variacion: '-100%',
            variacionTipo: 'warning',
            descripcion: 'Horas promedio hasta cierre',
            icon: 'bi-clock',
            iconColor: '#F59E0B',
            valueColor: '#F59E0B',
            borderColor: '#FDE68A'
          },
          {
            key: 'productividad',
            titulo: 'Productividad Operadores',
            valor: '0',
            variacion: '-100%',
            variacionTipo: 'down',
            descripcion: 'Casos cerrados por operador',
            icon: 'bi-person',
            iconColor: '#3B82F6',
            valueColor: '#3B82F6',
            borderColor: '#BFDBFE'
          }
        ]
      }
    },
    graficos: {
      tendencia_volumen: {
        titulo: 'Tendencia de Volumen',
        subtitulo: 'Casos radicados vs cerrados',
        series: ['Radicados', 'Cerrados']
      },
      cumplimiento_sla_prioridad: {
        titulo: 'Cumplimiento SLA por Prioridad',
        subtitulo: '% de casos cerrados dentro del SLA',
        categorias: ['Baja', 'Normal', 'Alta', 'Crítica'],
        colores: ['#22C55E', '#3B82F6', '#F59E0B', '#CBD5E1']
      }
    },
    distribucion_estado: {
      titulo: 'Distribución por Estado',
      subtitulo: 'Casos activos por estado actual',
      estados: [
        { nombre: 'Radicado', cantidad: 12, porcentaje: '6%' },
        { nombre: 'Asignado', cantidad: 1, porcentaje: '0%' },
        { nombre: 'En Gestión', cantidad: 55, porcentaje: '27%' },
        { nombre: 'Pendiente de Información', cantidad: 3, porcentaje: '1%' },
        { nombre: 'Respondido', cantidad: 50, porcentaje: '24%' },
        { nombre: 'Cerrado', cantidad: 79, porcentaje: '39%' },
        { nombre: 'Reabierto', cantidad: 4, porcentaje: '2%' },
        { nombre: 'Anulado', cantidad: 1, porcentaje: '0%' }
      ]
    },
    tiempo_resolucion: {
      titulo: 'Tiempo de Resolución',
      subtitulo: 'Horas promedio por período',
      periodos: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'],
      valores: [0, 0.75, 0.75, 0.75, 3, 0.75, 0.75]
    },
    resumen_operador: {
      titulo: 'Resumen por Operador',
      subtitulo: 'Detalle de gestión por responsable',
      columnas: ['Operador', 'Área', 'Total Asignados', 'Cerrados', 'En Gestión', '% Cierre'],
      filas: [
        { operador: 'Valentina Ospina', area: 'Servicio al Asociado', asignados: 11, cerrados: 11, gestion: 0, cierre: '100%' },
        { operador: 'Marcela Suárez', area: 'Captación y Ahorro', asignados: 23, cerrados: 11, gestion: 12, cierre: '48%' },
        { operador: 'Carlos Andrés', area: 'Cartera y Crédito', asignados: 23, cerrados: 7, gestion: 16, cierre: '30%' },
        { operador: 'Hernando José', area: 'Red de Oficinas', asignados: 8, cerrados: 7, gestion: 1, cierre: '88%' },
        { operador: 'Patricia Inés', area: 'Servicio al Asociado', asignados: 9, cerrados: 7, gestion: 2, cierre: '78%' },
        { operador: 'Beatriz Elena', area: 'Canales Digitales', asignados: 6, cerrados: 6, gestion: 0, cierre: '100%' },
        { operador: 'Esperanza del Socorro', area: 'Operaciones', asignados: 12, cerrados: 5, gestion: 7, cierre: '42%' },
        { operador: 'Rodrigo Esteban', area: 'Gestión de Casos', asignados: 14, cerrados: 4, gestion: 10, cierre: '29%' }
      ]
    },
    productividad_operador: {
      titulo: 'Productividad por Operador',
      subtitulo: 'Casos cerrados y en gestión por responsable',
      operadores: [
        { nombre: 'Valentina Ospina', cerrados: 11, en_gestion: 0 },
        { nombre: 'Marcela Suárez', cerrados: 11, en_gestion: 12 },
        { nombre: 'Carlos Andrés', cerrados: 7, en_gestion: 16 },
        { nombre: 'Hernando José', cerrados: 7, en_gestion: 1 },
        { nombre: 'Patricia Inés', cerrados: 7, en_gestion: 2 },
        { nombre: 'Beatriz Elena', cerrados: 5, en_gestion: 0 },
        { nombre: 'Esperanza del', cerrados: 5, en_gestion: 7 },
        { nombre: 'Rodrigo Esteban', cerrados: 4, en_gestion: 10 }
      ],
      colores: {
        cerrados: '#1D4ED8',
        en_gestion: '#93C5FD'
      }
    },
    distribucion_tipo: {
      titulo: 'Distribución por Tipo',
      subtitulo: 'Total de casos por tipo FPQRS',
      categorias: [
        { nombre: 'Felicitación', valor: 11, color: '#065F46' },
        { nombre: 'Petición', valor: 24, color: '#10B981' },
        { nombre: 'Queja', valor: 22, color: '#34D399' },
        { nombre: 'Reclamo', valor: 135, color: '#22C55E' },
        { nombre: 'Sugerencia', valor: 13, color: '#86EFAC' }
      ]
    }
  };

  let activePeriod = 'Semanal';
  let volumeChart = null;
  let slaChart = null;
  let resolutionChart = null;
  let productivityChart = null;
  let typeChart = null;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getPeriodKey() {
    return activePeriod === 'Diario' ? 'diario' : 'semanal';
  }

  function parsePercent(value) {
    return parseInt(String(value).replace('%', ''), 10) || 0;
  }

  function getClosureBarColor(percent) {
    if (percent >= 80) {
      return '#22C55E';
    }
    if (percent >= 40) {
      return '#F59E0B';
    }
    return '#EF4444';
  }

  function getStateBarOpacity(percent) {
    if (percent <= 0) {
      return 0.25;
    }
    return Math.min(1, 0.35 + (percent / 100) * 0.65);
  }

  function renderStateDistribution() {
    const meta = METRICS_CONTENT.distribucion_estado;
    $('#metrics-state-title').text(meta.titulo);
    $('#metrics-state-subtitle').text(meta.subtitulo);

    const rowsHtml = meta.estados.map(function (estado) {
      const percent = parsePercent(estado.porcentaje);
      const opacity = getStateBarOpacity(percent);

      return (
        '<div class="metrics-state-row" role="listitem">' +
          '<span class="metrics-state-row__name">' + escapeHtml(estado.nombre) + '</span>' +
          '<div class="metrics-state-row__bar-wrap" aria-hidden="true">' +
            '<span class="metrics-state-row__bar" style="width:' + percent + '%;opacity:' + opacity + ';"></span>' +
          '</div>' +
          '<span class="metrics-state-row__meta">' +
            escapeHtml(estado.cantidad) + ' · ' + escapeHtml(estado.porcentaje) +
          '</span>' +
        '</div>'
      );
    }).join('');

    $('#metrics-state-list').html(rowsHtml);
  }

  function renderOperatorTable() {
    const meta = METRICS_CONTENT.resumen_operador;
    $('#metrics-operator-title').text(meta.titulo);
    $('#metrics-operator-subtitle').text(meta.subtitulo);

    const headHtml = '<tr>' + meta.columnas.map(function (col) {
      const alignClass = col === '% Cierre' ? ' metrics-operator-table__th--right' : '';
      return '<th scope="col" class="metrics-operator-table__th' + alignClass + '">' + escapeHtml(col) + '</th>';
    }).join('') + '</tr>';

    const bodyHtml = meta.filas.map(function (fila) {
      const percent = parsePercent(fila.cierre);
      const barColor = getClosureBarColor(percent);

      return (
        '<tr>' +
          '<td>' + escapeHtml(fila.operador) + '</td>' +
          '<td>' + escapeHtml(fila.area) + '</td>' +
          '<td>' + escapeHtml(fila.asignados) + '</td>' +
          '<td>' + escapeHtml(fila.cerrados) + '</td>' +
          '<td>' + escapeHtml(fila.gestion) + '</td>' +
          '<td class="metrics-operator-table__closure">' +
            '<div class="metrics-closure-cell">' +
              '<span class="metrics-closure-cell__value">' + escapeHtml(fila.cierre) + '</span>' +
              '<div class="metrics-closure-cell__bar-wrap" aria-hidden="true">' +
                '<span class="metrics-closure-cell__bar" style="width:' + percent + '%;background-color:' + barColor + ';"></span>' +
              '</div>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    $('#metrics-operator-thead').html(headHtml);
    $('#metrics-operator-tbody').html(bodyHtml);
  }

  function renderResolutionChart() {
    const meta = METRICS_CONTENT.tiempo_resolucion;
    $('#metrics-resolution-title').text(meta.titulo);
    $('#metrics-resolution-subtitle').text(meta.subtitulo);

    if (resolutionChart) {
      resolutionChart.destroy();
      resolutionChart = null;
    }

    const canvas = document.getElementById('chart-resolution-time');
    if (!canvas) {
      return;
    }

    resolutionChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: meta.periodos,
        datasets: [
          {
            label: 'Horas promedio',
            data: meta.valores,
            backgroundColor: '#2563EB',
            hoverBackgroundColor: '#1D4ED8',
            borderRadius: 6,
            barThickness: 24,
            maxBarThickness: 24
          }
        ]
      },
      options: getResolutionChartOptions()
    });
  }

  function renderBottomSection() {
    renderStateDistribution();
    renderResolutionChart();
    renderOperatorTable();
  }

  function getProductivityChartOptions(meta) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      interaction: {
        mode: 'index',
        intersect: false,
        axis: 'y'
      },
      plugins: {
        legend: {
          position: 'bottom',
          align: 'center',
          labels: {
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 13 },
            boxWidth: 12,
            boxHeight: 12,
            padding: 12,
            useBorderRadius: true,
            borderRadius: 2
          }
        },
        tooltip: getTooltipConfig({
          mode: 'index',
          intersect: false,
          callbacks: {
            title: function (items) {
              return items.length ? items[0].label : '';
            },
            label: function (context) {
              return context.dataset.label + ': ' + context.parsed.x + ' casos';
            }
          }
        })
      },
      scales: {
        x: {
          beginAtZero: true,
          max: 24,
          ticks: {
            stepSize: 4,
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: {
            color: '#94A3B8',
            lineWidth: 1
          },
          border: {
            color: '#94A3B8',
            width: 1
          }
        },
        y: {
          ticks: {
            color: '#334155',
            font: { family: 'Inter, sans-serif', size: 13 },
            padding: 8
          },
          grid: { display: false },
          border: { display: false }
        }
      }
    };
  }

  function getTypeDistributionChartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: true,
      cutout: '60%',
      spacing: 2,
      plugins: {
        legend: { display: false },
        tooltip: getTooltipConfig({
          callbacks: {
            title: function (items) {
              return items.length ? items[0].label : '';
            },
            label: function (context) {
              const total = context.dataset.data.reduce(function (sum, value) {
                return sum + value;
              }, 0);
              const percent = total ? Math.round((context.parsed / total) * 100) : 0;
              return context.parsed + ' casos (' + percent + '%)';
            }
          }
        })
      }
    };
  }

  function renderTypeLegend() {
    const meta = METRICS_CONTENT.distribucion_tipo;
    const legendHtml = meta.categorias.map(function (categoria) {
      return (
        '<li class="metrics-type-legend__item" role="listitem">' +
          '<span class="metrics-type-legend__dot" style="background-color:' + escapeHtml(categoria.color) + ';"></span>' +
          '<span class="metrics-type-legend__name">' + escapeHtml(categoria.nombre) + '</span>' +
          '<span class="metrics-type-legend__value">' + escapeHtml(categoria.valor) + '</span>' +
        '</li>'
      );
    }).join('');

    $('#metrics-type-legend').html(legendHtml);
  }

  function renderProductivityChart() {
    const meta = METRICS_CONTENT.productividad_operador;
    $('#metrics-productivity-title').text(meta.titulo);
    $('#metrics-productivity-subtitle').text(meta.subtitulo);

    if (productivityChart) {
      productivityChart.destroy();
      productivityChart = null;
    }

    const canvas = document.getElementById('chart-operator-productivity');
    if (!canvas) {
      return;
    }

    const labels = meta.operadores.map(function (op) {
      return op.nombre;
    });

    productivityChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Cerrados',
            data: meta.operadores.map(function (op) {
              return op.cerrados;
            }),
            backgroundColor: meta.colores.cerrados,
            hoverBackgroundColor: meta.colores.cerrados,
            borderRadius: 6,
            barThickness: 12,
            maxBarThickness: 12
          },
          {
            label: 'En Gestión',
            data: meta.operadores.map(function (op) {
              return op.en_gestion;
            }),
            backgroundColor: meta.colores.en_gestion,
            hoverBackgroundColor: meta.colores.en_gestion,
            borderRadius: 6,
            barThickness: 12,
            maxBarThickness: 12
          }
        ]
      },
      options: getProductivityChartOptions(meta)
    });
  }

  function renderTypeDistributionChart() {
    const meta = METRICS_CONTENT.distribucion_tipo;
    $('#metrics-type-title').text(meta.titulo);
    $('#metrics-type-subtitle').text(meta.subtitulo);
    renderTypeLegend();

    if (typeChart) {
      typeChart.destroy();
      typeChart = null;
    }

    const canvas = document.getElementById('chart-type-distribution');
    if (!canvas) {
      return;
    }

    typeChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: meta.categorias.map(function (cat) {
          return cat.nombre;
        }),
        datasets: [
          {
            data: meta.categorias.map(function (cat) {
              return cat.valor;
            }),
            backgroundColor: meta.categorias.map(function (cat) {
              return cat.color;
            }),
            hoverBackgroundColor: meta.categorias.map(function (cat) {
              return cat.color;
            }),
            borderWidth: 0,
            spacing: 2
          }
        ]
      },
      options: getTypeDistributionChartOptions()
    });
  }

  function renderMiddleSection() {
    renderProductivityChart();
    renderTypeDistributionChart();
  }

  function renderDeltaBadge(variacion, tipo) {
    return (
      '<span class="metrics-kpi-card__delta metrics-kpi-card__delta--' + tipo + '">' +
        escapeHtml(variacion) +
      '</span>'
    );
  }

  function renderKpiCards() {
    const dataset = METRICS_CONTENT.datasets[getPeriodKey()];
    const tarjetas = dataset.tarjetas || [];

    const cardsHtml = tarjetas.map(function (card) {
      return (
        '<article class="metrics-kpi-card metrics-kpi-card--' + card.key + '" ' +
          'style="border-color:' + card.borderColor + ';">' +
          '<div class="metrics-kpi-card__top">' +
            '<div class="metrics-kpi-card__icon" style="color:' + card.iconColor + ';">' +
              '<i class="bi ' + card.icon + '" aria-hidden="true"></i>' +
            '</div>' +
            renderDeltaBadge(card.variacion, card.variacionTipo) +
          '</div>' +
          '<p class="metrics-kpi-card__value" style="color:' + card.valueColor + ';">' +
            escapeHtml(card.valor) +
          '</p>' +
          '<p class="metrics-kpi-card__label">' + escapeHtml(card.titulo) + '</p>' +
          '<p class="metrics-kpi-card__desc">' + escapeHtml(card.descripcion) + '</p>' +
        '</article>'
      );
    }).join('');

    $('#metrics-kpi-grid').html(cardsHtml);
  }

  function renderPeriodToggle() {
    const $toggle = $('#metrics-period-toggle');
    $toggle.empty();

    METRICS_CONTENT.periodos.forEach(function (periodo) {
      const isActive = activePeriod === periodo;
      $toggle.append(
        '<button type="button" class="metrics-period-btn' + (isActive ? ' is-active' : '') + '" ' +
          'data-metrics-period="' + periodo + '" aria-pressed="' + String(isActive) + '">' +
          '<i class="bi bi-calendar3 metrics-period-btn__icon" aria-hidden="true"></i>' +
          '<span>' + escapeHtml(periodo) + '</span>' +
        '</button>'
      );
    });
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

  function getLineChartOptions(trendMeta) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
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
            title: function (items) {
              return items.length ? items[0].label : '';
            },
            label: function (context) {
              return context.dataset.label + ': ' + context.parsed.y + ' casos';
            }
          }
        })
      },
      scales: {
        x: {
          ticks: {
            color: '#94A3B8',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: { color: 'rgba(148, 163, 184, 0.15)' }
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: '#94A3B8',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: { color: 'rgba(148, 163, 184, 0.15)' }
        }
      }
    };
  }

  function getSlaChartOptions(slaMeta) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'nearest',
        intersect: false,
        axis: 'x'
      },
      plugins: {
        legend: { display: false },
        tooltip: getTooltipConfig({
          mode: 'nearest',
          intersect: false,
          callbacks: {
            title: function (items) {
              return items.length ? 'Prioridad ' + items[0].label : '';
            },
            label: function (context) {
              return 'Cumplimiento SLA: ' + context.parsed.y + '%';
            },
            afterLabel: function (context) {
              return 'Casos cerrados dentro del plazo';
            }
          }
        })
      },
      scales: {
        x: {
          ticks: {
            color: '#94A3B8',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            color: '#94A3B8',
            font: { family: 'Inter, sans-serif', size: 12 },
            callback: function (value) {
              return value + '%';
            }
          },
          grid: { color: 'rgba(148, 163, 184, 0.15)' }
        }
      }
    };
  }

  function getResolutionChartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'nearest',
        intersect: false,
        axis: 'x'
      },
      plugins: {
        legend: { display: false },
        tooltip: getTooltipConfig({
          mode: 'nearest',
          intersect: false,
          callbacks: {
            title: function (items) {
              return items.length ? 'Período ' + items[0].label : '';
            },
            label: function (context) {
              return 'Promedio: ' + context.parsed.y + ' h';
            },
            afterLabel: function () {
              return 'Tiempo hasta cierre del caso';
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
          grid: {
            color: '#94A3B8',
            lineWidth: 1,
            drawBorder: true
          }
        },
        y: {
          beginAtZero: true,
          max: 3,
          ticks: {
            stepSize: 0.75,
            color: '#64748B',
            font: { family: 'Inter, sans-serif', size: 12 }
          },
          grid: {
            color: 'rgba(148, 163, 184, 0.35)',
            lineWidth: 1
          }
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
  }

  function renderCharts() {
    const periodKey = getPeriodKey();
    const dataset = METRICS_CONTENT.datasets[periodKey];
    const slaMeta = METRICS_CONTENT.graficos.cumplimiento_sla_prioridad;
    const trendMeta = METRICS_CONTENT.graficos.tendencia_volumen;

    $('#volume-chart-title').text(trendMeta.titulo);
    $('#volume-chart-subtitle').text(trendMeta.subtitulo);
    $('#volume-chart-period').text(dataset.tendenciaPeriodo);

    destroyCharts();

    const volumeCanvas = document.getElementById('chart-volume-trend');
    if (volumeCanvas) {
      volumeChart = new Chart(volumeCanvas, {
        type: 'line',
        data: {
          labels: dataset.tendenciaLabels,
          datasets: [
            {
              label: trendMeta.series[0],
              data: dataset.radicados,
              borderColor: '#3B82F6',
              backgroundColor: '#3B82F6',
              borderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 7,
              pointHitRadius: 12,
              tension: 0.3
            },
            {
              label: trendMeta.series[1],
              data: dataset.cerrados,
              borderColor: '#22C55E',
              backgroundColor: '#22C55E',
              borderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 7,
              pointHitRadius: 12,
              tension: 0.3
            }
          ]
        },
        options: getLineChartOptions(trendMeta)
      });
    }

    const slaCanvas = document.getElementById('chart-sla-priority');
    if (slaCanvas) {
      slaChart = new Chart(slaCanvas, {
        type: 'bar',
        data: {
          labels: slaMeta.categorias,
          datasets: [
            {
              label: '% cumplimiento SLA',
              data: dataset.sla,
              backgroundColor: slaMeta.colores,
              hoverBackgroundColor: slaMeta.colores,
              borderRadius: 6,
              barThickness: 36,
              maxBarThickness: 48
            }
          ]
        },
        options: getSlaChartOptions(slaMeta)
      });
    }
  }

  function bindEvents() {
    $(document).on('click', '.metrics-period-btn', function () {
      const period = $(this).data('metrics-period');
      if (!period || period === activePeriod) {
        return;
      }
      activePeriod = period;
      renderPeriodToggle();
      renderKpiCards();
      renderCharts();
    });
  }

  function init() {
    App.requireAuth();
    Sidebar.mount('#sidebar-container', 'metrics');
    Navbar.mount('#navbar-container');

    renderPeriodToggle();
    renderKpiCards();
    renderCharts();
    renderMiddleSection();
    renderBottomSection();
    bindEvents();
  }

  $(document).ready(init);

  return { init: init };
})(jQuery);
