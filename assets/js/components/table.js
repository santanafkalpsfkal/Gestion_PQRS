/**
 * Componente Table reutilizable.
 */
const Table = (function ($) {
  'use strict';

  function renderHeaderLabel(col) {
    if (col.sortable) {
      return col.label + ' <i class="bi bi-chevron-down th-sort-icon" aria-hidden="true"></i>';
    }
    return col.label;
  }

  function render(config) {
    const $table = $('#' + config.tableId);
    const $thead = $table.find('thead tr');
    const $tbody = $table.find('tbody');
    const $empty = config.emptyId ? $('#' + config.emptyId) : $();

    $thead.empty();
    config.columns.forEach(function (col) {
      const finalClass = col.sortable
        ? ' class="th-sortable' + (col.className ? ' ' + col.className : '') + '"'
        : (col.className ? ' class="' + col.className + '"' : '');
      $thead.append('<th scope="col"' + finalClass + '>' + renderHeaderLabel(col) + '</th>');
    });

    if (!config.data || config.data.length === 0) {
      $tbody.empty();
      if ($empty.length) {
        $empty.removeClass('d-none');
      }
      return;
    }

    if ($empty.length) {
      $empty.addClass('d-none');
    }

    const rowsHtml = config.data.map(function (row) {
      const cells = config.columns.map(function (col) {
        const value = typeof col.render === 'function' ? col.render(row) : (row[col.key] || '—');
        const tdClass = col.className ? ' class="' + col.className + '"' : '';
        const dataLabel = ' data-label="' + col.label + '"';
        let titleAttr = '';
        if (typeof col.title === 'function') {
          titleAttr = ' title="' + String(col.title(row) || '').replace(/"/g, '&quot;') + '"';
        } else if (col.titleKey && row[col.titleKey]) {
          titleAttr = ' title="' + String(row[col.titleKey]).replace(/"/g, '&quot;') + '"';
        }
        return '<td' + tdClass + dataLabel + titleAttr + '>' + value + '</td>';
      }).join('');

      return '<tr data-id="' + (row.id || '') + '">' + cells + '</tr>';
    }).join('');

    $tbody.html(rowsHtml);
  }

  return { render: render };
})(jQuery);
