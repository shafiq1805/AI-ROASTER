import { createTheme, alpha } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#FF6B35' },
    secondary: { main: '#FFD700' },
    error: { main: '#FF4444' },
    background: { default: '#080C10', paper: '#0F1923' },
    text: { primary: '#F0F4F8', secondary: '#8899AA' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
    h1: { fontWeight: 900, letterSpacing: '-0.03em' },
    h2: { fontWeight: 800, letterSpacing: '-0.02em' },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700 },
    button: { fontWeight: 700, textTransform: 'none', letterSpacing: '0.01em' },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: '#080C10',
          scrollbarWidth: 'thin',
          scrollbarColor: '#FF6B35 #0F1923',
        },
        '*::-webkit-scrollbar': { width: '6px' },
        '*::-webkit-scrollbar-track': { background: '#0F1923' },
        '*::-webkit-scrollbar-thumb': { background: '#FF6B35', borderRadius: '3px' },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 14,
            background: alpha('#FF6B35', 0.04),
            fontSize: '0.95rem',
            transition: 'all 0.2s ease',
            '& fieldset': { borderColor: alpha('#FF6B35', 0.2), borderWidth: 1.5 },
            '&:hover fieldset': { borderColor: alpha('#FF6B35', 0.5) },
            '&.Mui-focused': {
              background: alpha('#FF6B35', 0.07),
              boxShadow: `0 0 0 3px ${alpha('#FF6B35', 0.15)}`,
            },
            '&.Mui-focused fieldset': { borderColor: '#FF6B35', borderWidth: 1.5 },
          },
          '& .MuiInputLabel-root': { fontSize: '0.9rem' },
          '& .MuiInputLabel-root.Mui-focused': { color: '#FF6B35' },
          '& input': { padding: '14px 16px' },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          padding: '14px 28px',
          fontSize: '1rem',
          fontWeight: 800,
          letterSpacing: '0.02em',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 12, fontSize: '0.875rem' },
      },
    },
  },
});

export default theme;
