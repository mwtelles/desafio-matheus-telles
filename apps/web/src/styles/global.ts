import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
	*, *::before, *::after {
		box-sizing: border-box;
	}

	:root {
		color-scheme: dark;
	}

	html, body, #root {
		height: 100%;
	}

	body {
		margin: 0;
		font-family: system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, 'Helvetica Neue', Arial, 'Noto Sans', 'Apple Color Emoji', 'Segoe UI Emoji';
		background: ${({ theme }) => theme.colors.bg};
		color: ${({ theme }) => theme.colors.text};
	}

	a {
		color: inherit;
		text-decoration: none;
	}

	input, button, select, textarea {
		font: inherit;
	}
`;