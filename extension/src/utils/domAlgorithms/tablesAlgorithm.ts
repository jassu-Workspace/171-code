/**
 * tablesAlgorithm.ts — Virtualized Grid Header Projection & Kanban Swimlane Resolver.
 *
 * Specializes in enterprise dashboards, tables, and workflow boards:
 * 1. Projects table/grid column headers (<th>) onto individual cell inputs and buttons.
 * 2. Groups Kanban task cards under their respective status columns ("To Do", "In Progress", "Done").
 */

export interface TableCellContext {
  columnHeader?: string;
  rowIndex?: number;
  tableName?: string;
}

export function extractTableCellContext(el: Element): TableCellContext | null {
  if (!el || typeof el.closest !== 'function') return null;

  const cell = el.closest('td, th, [role="gridcell"], .ag-cell, .slick-cell');
  if (!cell) return null;

  const row = cell.closest('tr, [role="row"], .ag-row, .slick-row');
  const table = cell.closest('table, [role="grid"], .ag-root, .slick-viewport');

  let columnHeader: string | undefined;
  let rowIndex: number | undefined;
  let tableName: string | undefined;

  if (table) {
    const caption = table.querySelector('caption, h2, h3, .table-title');
    if (caption) {
      tableName = (caption.textContent || '').trim().slice(0, 40);
    }
  }

  if (row) {
    if (typeof (row as HTMLTableRowElement).rowIndex === 'number') {
      rowIndex = (row as HTMLTableRowElement).rowIndex;
    }
  }

  // Column Header Resolution
  if (cell && table) {
    const colId = cell.getAttribute('col-id') || cell.getAttribute('data-col');
    if (colId) {
      const headerEl = table.querySelector(`[col-id="${colId}"], th[data-col="${colId}"]`);
      if (headerEl) {
        columnHeader = (headerEl.textContent || '').trim().slice(0, 30);
      }
    }

    if (!columnHeader && cell.parentElement) {
      const cellIdx = Array.from(cell.parentElement.children).indexOf(cell);
      if (cellIdx >= 0) {
        const headerTh = table.querySelector(`tr th:nth-child(${cellIdx + 1}), [role="columnheader"]:nth-child(${cellIdx + 1})`);
        if (headerTh) {
          columnHeader = (headerTh.textContent || '').trim().slice(0, 30);
        }
      }
    }
  }

  return {
    columnHeader,
    rowIndex,
    tableName,
  };
}

export function extractKanbanContext(el: Element): { columnStatus?: string; taskTitle?: string } | null {
  if (!el || typeof el.closest !== 'function') return null;

  const column = el.closest('.kanban-column, [data-testid="column"], .swimlane, [class*="board-column" i]');
  if (!column) return null;

  const colTitleEl = column.querySelector('.column-header, h2, h3, [class*="column-title" i]');
  const columnStatus = (colTitleEl?.textContent || '').trim().slice(0, 30);

  const card = el.closest('.kanban-card, [data-testid="card"], .issue-card, [class*="board-card" i]');
  let taskTitle: string | undefined;
  if (card) {
    const titleEl = card.querySelector('.card-title, h4, h5, [class*="summary" i]');
    taskTitle = (titleEl?.textContent || card.textContent || '').trim().slice(0, 50);
  }

  return {
    columnStatus: columnStatus || undefined,
    taskTitle: taskTitle || undefined,
  };
}
