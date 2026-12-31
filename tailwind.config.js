import forms from '@tailwindcss/forms';

/** @param {string} variable */
function token(variable) {
    return `rgb(var(${variable}) / <alpha-value>)`;
}

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',

    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.js',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            colors: {
                navy: {
                    DEFAULT: '#003366',
                    50: '#f2f5f9',
                    100: '#e1e7ef',
                    200: '#c5cfdf',
                    300: '#a7b8d1',
                    400: '#8ba0c0',
                    500: '#6f88aa',
                    600: '#557197',
                    700: '#3d5d85',
                    800: '#264a73',
                    900: '#003366',
                    950: '#00264d',
                },
                gold: {
                    DEFAULT: '#b8975a',
                    50: '#fbf8f2',
                    100: '#f4ead6',
                    200: '#e7d4ad',
                    300: '#d4b87d',
                    400: '#c4a56c',
                    500: '#b8975a',
                    600: '#9c7d45',
                    700: '#7d6437',
                    800: '#5f4c2b',
                    900: '#40331d',
                },
                bg: token('--bg'),
                surface: token('--surface'),
                text: token('--text'),
                muted: token('--muted'),
                border: token('--border'),
                primary: token('--primary'),
                'primary-hover': token('--primary-hover'),
                'on-primary': token('--on-primary'),
                accent: token('--accent'),
                focus: token('--focus'),
                'surface-muted': token('--surface-muted'),
                sidebar: token('--sidebar'),
                'sidebar-muted': token('--sidebar-muted'),
                success: token('--success'),
                warning: token('--warning'),
                danger: token('--danger'),
                'danger-hover': token('--danger-hover'),
                info: token('--info'),
            },
            fontSize: {
                'heading-1': ['1.5rem', { lineHeight: '2rem', letterSpacing: '-0.02em' }],
                'heading-2': ['1rem', { lineHeight: '1.5rem', letterSpacing: '-0.011em' }],
                body: ['0.875rem', { lineHeight: '1.375rem' }],
                label: ['0.875rem', { lineHeight: '1.25rem' }],
                caption: ['0.75rem', { lineHeight: '1rem' }],
                table: ['0.875rem', { lineHeight: '1.25rem' }],
                helper: ['0.75rem', { lineHeight: '1.125rem' }],
            },
            borderRadius: {
                control: 'var(--radius-control)',
                card: 'var(--radius-card)',
                pill: 'var(--radius-pill)',
            },
            boxShadow: {
                card: 'var(--shadow-card)',
                popover: 'var(--shadow-popover)',
                overlay: 'var(--shadow-overlay)',
            },
            transitionDuration: {
                fast: 'var(--duration-fast)',
                base: 'var(--duration-base)',
                slow: 'var(--duration-slow)',
            },
            transitionTimingFunction: {
                standard: 'var(--ease-standard)',
                enter: 'var(--ease-enter)',
                exit: 'var(--ease-exit)',
            },
            fontFamily: {
                sans: 'var(--font-sans)',
                display: 'var(--font-display)',
                myanmar: 'var(--font-myanmar)',
                sc: 'var(--font-sc)',
            },
            maxWidth: {
                content: '1440px',
            },
            keyframes: {
                marquee: {
                    '0%': { transform: 'translateX(0)' },
                    '100%': { transform: 'translateX(-50%)' },
                },
            },
            animation: {
                marquee: 'marquee 40s linear infinite',
            },
        },
    },

    plugins: [forms],
};
