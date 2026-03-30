/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Organic green theme
                primary: {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    300: '#86efac',
                    400: '#4ade80',
                    500: '#22c55e',
                    600: '#16a34a',
                    700: '#15803d',
                    800: '#166534',
                    900: '#14532d',
                },
                // Earth tones
                earth: {
                    50: '#faf7f2',
                    100: '#f5efe2',
                    200: '#e9dcc4',
                    300: '#d9c49e',
                    400: '#c7a875',
                    500: '#b89255',
                    600: '#a57b47',
                    700: '#8a633c',
                    800: '#715136',
                    900: '#5e442f',
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                display: ['Playfair Display', 'serif'],
            },
            backgroundImage: {
                'hero-pattern': "url('/images/hero-bg.jpg')",
                'leaf-pattern': "url('/images/leaf-pattern.svg')",
            }
        },
    },
    plugins: [],
}
