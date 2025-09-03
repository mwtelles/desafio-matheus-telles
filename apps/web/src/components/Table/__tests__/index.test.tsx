import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test-utils/render';
import Table, { type Column } from '../';

type Row = {
  id: number;
  name?: string;
  age: number;
  created: Date;
  note?: string;
};

const COLS: Column<Row>[] = [
  { key: 'name', header: 'Nome', sortable: true },
  { key: 'age', header: 'Idade', sortable: true, align: 'right' },
  {
    key: 'created',
    header: 'Criado em',
    sortable: true,
    accessor: r => r.created,
    render: r => r.created.toISOString(),
  },
  { key: 'note', header: 'Obs', render: r => (r.name ? `@${r.name}` : '-') },
];


const ROWS_BASE: Row[] = [
  { id: 1, name: 'zoe',   age: 32, created: new Date('2023-05-01T10:00:00') },
  { id: 2, name: 'alice', age: 25, created: new Date('2024-01-15T09:00:00') },
  { id: 3, name: 'Bob',   age: 40, created: new Date('2022-12-10T12:00:00') },
  { id: 4, name: 'céu',   age: 30, created: new Date('2023-03-03T08:00:00') },
  { id: 5, name: 'dora',  age: 29, created: new Date('2023-07-20T08:00:00') },
  { id: 6, name: 'EVA',   age: 35, created: new Date('2022-01-02T12:00:00') },
  { id: 7, name: 'léo',   age: 22, created: new Date('2025-01-01T00:00:00') },
  { id: 8, name: 'maria', age: 28, created: new Date('2021-11-11T11:11:00') },
];

const expectPageInfo = (regex: RegExp) => {
  const el = screen.getByText(
    (_, node) => Boolean(node?.textContent && regex.test(node.textContent)),
    { selector: 'span' }
  );
  expect(el).toBeInTheDocument();
};


function getTable() {
  return screen.getByRole('table');
}

function getTBodyRows() {
  const table = getTable();
  const [thead, tbody] = within(table).getAllByRole('rowgroup');
  expect(thead).toBeTruthy();
  return within(tbody).getAllByRole('row');
}

function getCellText(row: HTMLElement, index = 0) {
  const cells = within(row).getAllByRole('cell');
  return cells[index]?.textContent?.trim() ?? '';
}

describe('Table', () => {
  it('renderiza cabeçalhos e linhas da página (pageSize=3)', () => {
    renderWithProviders(
      <Table<Row> columns={COLS} data={ROWS_BASE} pageSize={3} pageSizeOptions={[3, 5, 10]} />
    );

    const table = getTable();
    within(table).getByRole('columnheader', { name: /Nome/i });
    within(table).getByRole('columnheader', { name: /Idade/i });
    within(table).getByRole('columnheader', { name: /Criado em/i });
    within(table).getByRole('columnheader', { name: /Obs/i });

    const rows = getTBodyRows();
    expect(rows).toHaveLength(3);
    expect(getCellText(rows[0], 0)).toBe('zoe');

    expectPageInfo(/Página\s+1\s+de\s+3/i);
  });

  it('mostra skeleton quando isLoading=true (loadingRows=4)', () => {
    renderWithProviders(
      <Table<Row> columns={COLS} data={[]} isLoading loadingRows={4} />
    );

    const table = getTable();
    const rowgroups = within(table).getAllByRole('rowgroup');
    const rows = within(rowgroups[1]).getAllByRole('row');
    expect(rows.length).toBe(4);
    expect(screen.queryByText(/Sem dados/i)).not.toBeInTheDocument();
  });

  it('mostra estado vazio e mensagem customizada', () => {
    renderWithProviders(
      <Table<Row> columns={COLS} data={[]} emptyMessage="Nada encontrado no momento." />
    );
    screen.getByText(/Sem dados/i);
    screen.getByText(/Nada encontrado no momento\./i);
  });

  it('ordena por Nome (asc/desc) e atualiza aria-sort', async () => {
    renderWithProviders(
      <Table<Row> columns={COLS} data={ROWS_BASE} pageSize={10} />
    );

    const table = getTable();
    const thNome = within(table).getByRole('columnheader', { name: /Nome/i });
    const btnSortNome = screen.getByRole('button', { name: /Ordenar por Nome/i });

    await userEvent.click(btnSortNome);
    expect(thNome).toHaveAttribute('aria-sort', 'ascending');
    let rows = getTBodyRows();
    expect(getCellText(rows[0], 0)).toBe('alice');

    await userEvent.click(btnSortNome);
    expect(thNome).toHaveAttribute('aria-sort', 'descending');
    rows = getTBodyRows();
    expect(getCellText(rows[0], 0).toLowerCase()).toBe('zoe');
  });

  it('ordena tratando valores null/undefined: nulos ao final (asc) e no início (desc)', async () => {
    const data: Row[] = [
      { id: 1, name: 'bob',   age: 10, created: new Date() },
      { id: 2, name: undefined, age: 11, created: new Date() },
      { id: 3, name: 'alice', age: 12, created: new Date() },
    ];

    renderWithProviders(
      <Table<Row> columns={COLS} data={data} pageSize={10} />
    );

    const btnSortNome = screen.getByRole('button', { name: /Ordenar por Nome/i });

    await userEvent.click(btnSortNome);
    let rows = getTBodyRows();
    expect(getCellText(rows[0], 0)).toBe('alice');
    expect(getCellText(rows[1], 0)).toBe('bob');
    expect(getCellText(rows[2], 0)).toBe('');

    await userEvent.click(btnSortNome);
    rows = getTBodyRows();
    expect(getCellText(rows[0], 0)).toBe('');
    expect(getCellText(rows[1], 0)).toBe('bob');
    expect(getCellText(rows[2], 0)).toBe('alice');
  });

  it('paginador: próxima/anterior e info de páginas com pageSize=3', async () => {
    renderWithProviders(
      <Table<Row> columns={COLS} data={ROWS_BASE} pageSize={3} pageSizeOptions={[3, 5, 10]} />
    );

    const prev = screen.getByRole('button', { name: /Página anterior/i });
    const next = screen.getByRole('button', { name: /Próxima página/i });

    expect(prev).toBeDisabled();
    expectPageInfo(/Página\s+1\s+de\s+3/i);

    await userEvent.click(next);
    expectPageInfo(/Página\s+2\s+de\s+3/i);
    expect(prev).toBeEnabled();

    await userEvent.click(next);
    expectPageInfo(/Página\s+3\s+de\s+3/i);
    expect(next).toBeDisabled();

    await userEvent.click(prev);
    expectPageInfo(/Página\s+2\s+de\s+3/i);
  });

  it('mudar "Linhas" (select) altera rowsPerPage e reseta para página 1', async () => {
    renderWithProviders(
      <Table<Row> columns={COLS} data={ROWS_BASE} pageSize={3} pageSizeOptions={[3, 5, 10]} />
    );

    await userEvent.click(screen.getByRole('button', { name: /Próxima página/i }));
    expectPageInfo(/Página\s+2\s+de\s+3/i);

    const select = screen.getByLabelText(/Linhas:/i) as HTMLSelectElement;
    await userEvent.selectOptions(select, '5');
    expectPageInfo(/Página\s+1\s+de\s+2/i);

    const rows = getTBodyRows();
    expect(rows).toHaveLength(5);
  });

  it('alinhamento (data-align) e clique na linha disparam onRowClick', async () => {
    const onRowClick = vi.fn();
    renderWithProviders(
      <Table<Row>
        columns={COLS}
        data={ROWS_BASE.slice(0, 2)}
        pageSize={10}
        onRowClick={onRowClick}
      />
    );

    const rows = getTBodyRows();
    expect(rows[0]).toHaveAttribute('data-clickable');

    const firstRowCells = within(rows[0]).getAllByRole('cell');
    expect(firstRowCells[1]).toHaveAttribute('data-align', 'right');

    await userEvent.click(rows[0]);
    expect(onRowClick).toHaveBeenCalledTimes(1);
    const passedRow = onRowClick.mock.calls[0][0] as Row;
    expect(passedRow.id).toBe(1);
  });

  it('trocar a coluna de ordenação reseta para página 1', async () => {
    renderWithProviders(
      <Table<Row> columns={COLS} data={ROWS_BASE} pageSize={3} pageSizeOptions={[3, 5, 10]} />
    );

    await userEvent.click(screen.getByRole('button', { name: /Próxima página/i }));
    expectPageInfo(/Página\s+2\s+de\s+3/i);

    const sortIdade = screen.getByRole('button', { name: /Ordenar por Idade/i });
    await userEvent.click(sortIdade);

    expectPageInfo(/Página\s+1\s+de\s+3/i);
    const table = getTable();
    const thIdade = within(table).getByRole('columnheader', { name: /Idade/i });
    expect(thIdade).toHaveAttribute('aria-sort', 'ascending');
  });
});
