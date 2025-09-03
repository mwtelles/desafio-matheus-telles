import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../../../test-utils/render';
import DateTimeField from '../';

const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

describe('DateTimeField', () => {
  it('renderiza com placeholder, value vazio e step padrão (60)', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <DateTimeField value={null} onChange={onChange} placeholder="Data/Hora" />
    );

    const input = screen.getByPlaceholderText('Data/Hora') as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.type).toBe('datetime-local');
    expect(input).toHaveAttribute('step', '60');
    expect(input.value).toBe('');
  });

  it('mostra o value formatado quando fornecido', () => {
    const onChange = vi.fn();
    const d = new Date(2025, 0, 2, 12, 34);
    renderWithProviders(
      <DateTimeField value={d} onChange={onChange} placeholder="Data/Hora" />
    );

    const input = screen.getByPlaceholderText('Data/Hora') as HTMLInputElement;
    expect(input.value).toBe(fmt(d));
  });

  it('dispara onChange com Date coerente ao alterar o valor', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <DateTimeField value={null} onChange={onChange} placeholder="Data/Hora" />
    );

    const input = screen.getByPlaceholderText('Data/Hora') as HTMLInputElement;

    const newVal = '2025-01-02T12:34';
    fireEvent.change(input, { target: { value: newVal } });

    expect(onChange).toHaveBeenCalledTimes(1);
    const passed: Date = onChange.mock.calls[0][0];
    expect(passed instanceof Date).toBe(true);
    expect(passed.getFullYear()).toBe(2025);
    expect(passed.getMonth()).toBe(0);
    expect(passed.getDate()).toBe(2);
    expect(passed.getHours()).toBe(12);
    expect(passed.getMinutes()).toBe(34);
  });

  it('aplica min e max formatados', () => {
    const onChange = vi.fn();
    const min = new Date(2024, 5, 10, 9, 0);
    const max = new Date(2024, 5, 20, 18, 30);

    renderWithProviders(
      <DateTimeField
        value={null}
        onChange={onChange}
        min={min}
        max={max}
        placeholder="Data/Hora"
      />
    );

    const input = screen.getByPlaceholderText('Data/Hora') as HTMLInputElement;
    expect(input).toHaveAttribute('min', fmt(min));
    expect(input).toHaveAttribute('max', fmt(max));
  });

  it('aceita stepSeconds custom e disabled', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <DateTimeField
        value={null}
        onChange={onChange}
        stepSeconds={300}
        disabled
        placeholder="Data/Hora"
      />
    );

    const input = screen.getByPlaceholderText('Data/Hora') as HTMLInputElement;
    expect(input).toHaveAttribute('step', '300');
    expect(input).toBeDisabled();
  });
});
