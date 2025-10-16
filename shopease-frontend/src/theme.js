export const palette = {
gradient: '#2563EB',
background: '#FFFFFF',
text: '#0F172A',
hover: '#3B82F6',
button: '#FFC107'
};

export const theme = {
colors: palette,
// simple helpers for inline styles
page: {
color: palette.text,
backgroundColor: palette.background,
fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif'
},
link: {
color: palette.gradient
},
button: {
backgroundColor: palette.button,
color: '#111',
border: 'none',
padding: '8px 14px',
borderRadius: 6,
cursor: 'pointer'
}
};
