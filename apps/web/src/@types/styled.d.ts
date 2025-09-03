import 'styled-components'


declare module 'styled-components' {
    export interface DefaultTheme {
        colors: {
            bg: string
            card: string
            text: string
            subtle: string
            primary: string
            danger: string
            border: string
            input: string
        }
        spaces: {
            xs: string; sm: string; md: string; lg: string; xl: string
        }
        radius: {
            sm: string; md: string; lg: string
        }
    }
}