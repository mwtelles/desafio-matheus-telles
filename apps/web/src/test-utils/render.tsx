import React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme as appTheme } from '../styles/theme';

let NotifyProvider: React.ComponentType<{ children: React.ReactNode }> | null = null;
try {
  NotifyProvider = require('@/contexts/Notify').NotifyProvider;
} catch {
}

type Options = RenderOptions & {
  withNotify?: boolean;
  themeOverride?: typeof appTheme;
};

export function renderWithProviders(
  ui: React.ReactElement,
  { withNotify = false, themeOverride, ...options }: Options = {}
) {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const tree = (
      <ThemeProvider theme={themeOverride ?? appTheme}>
        {children}
      </ThemeProvider>
    );
    if (withNotify && NotifyProvider) return <NotifyProvider>{tree}</NotifyProvider>;
    return tree;
  };

  return render(ui, { wrapper: Wrapper, ...options });
}
