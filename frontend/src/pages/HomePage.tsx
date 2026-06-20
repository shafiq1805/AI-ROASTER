import { useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Chip, alpha } from '@mui/material';
import { motion } from 'framer-motion';
import { SubmissionForm } from '../components/SubmissionForm';
import { FireBackground } from '../components/FireBackground';

const steps = [
  { icon: '🔗', label: 'Paste your GitHub URL' },
  { icon: '🤖', label: 'AI reads every file' },
  { icon: '🔥', label: 'Roast gets generated' },
  { icon: '📧', label: 'Hits your inbox' },
];

const badges = [
  { emoji: '⚡', text: 'Instant results' },
  { emoji: '🎯', text: 'Real feedback' },
  { emoji: '🔒', text: 'No account needed' },
];

export function HomePage() {
  const navigate = useNavigate();

  const handleSuccess = (repoName: string) => {
    navigate('/success', { state: { repoName } });
  };

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative', overflowX: 'hidden' }}>
      <FireBackground />

      <Container
        maxWidth="md"
        sx={{
          position: 'relative',
          zIndex: 1,
          pt: { xs: 8, sm: 10, md: 12 },
          pb: 10,
          px: { xs: 2, sm: 3 },
        }}
      >
        {/* Badge row */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}
        >
          {badges.map((b) => (
            <Chip
              key={b.text}
              label={`${b.emoji} ${b.text}`}
              size="small"
              sx={{
                background: alpha('#FF6B35', 0.1),
                border: `1px solid ${alpha('#FF6B35', 0.2)}`,
                color: alpha('#FF6B35', 0.9),
                fontWeight: 600,
                fontSize: '0.75rem',
                letterSpacing: '0.02em',
              }}
            />
          ))}
        </motion.div>

        {/* Hero headline */}
        <Box sx={{ textAlign: 'center', mb: 5 }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: '2.6rem', sm: '3.6rem', md: '4.5rem' },
                fontWeight: 900,
                letterSpacing: '-0.04em',
                lineHeight: 1.05,
                mb: 1,
                background: 'linear-gradient(135deg, #FFFFFF 0%, #FFD080 40%, #FF6B35 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              AI Assignment
              <br />
              Roaster 🔥
            </Typography>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.6 }}
          >
            <Typography
              variant="h6"
              sx={{
                color: 'text.secondary',
                fontWeight: 400,
                maxWidth: 500,
                mx: 'auto',
                lineHeight: 1.6,
                fontSize: { xs: '1rem', sm: '1.1rem' },
              }}
            >
              Paste your GitHub assignment link. Get a{' '}
              <Box component="span" sx={{ color: '#FF6B35', fontWeight: 600 }}>
                brutally honest, AI-powered roast
              </Box>{' '}
              delivered straight to your inbox.
            </Typography>
          </motion.div>
        </Box>

        {/* Form */}
        <SubmissionForm onSuccess={handleSuccess} />

        {/* Divider */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 6, maxWidth: 400, mx: 'auto' }}>
          <Box sx={{ flex: 1, height: 1, background: alpha('#FF6B35', 0.15) }} />
          <Typography variant="caption" sx={{ color: 'text.secondary', opacity: 0.5, whiteSpace: 'nowrap', letterSpacing: 3, textTransform: 'uppercase', fontSize: '0.65rem' }}>
            How it works
          </Typography>
          <Box sx={{ flex: 1, height: 1, background: alpha('#FF6B35', 0.15) }} />
        </Box>

        {/* Steps */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
            gap: 2,
            maxWidth: 680,
            mx: 'auto',
          }}
        >
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.08, duration: 0.5 }}
            >
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  textAlign: 'center',
                  background: alpha('#0F1923', 0.7),
                  border: `1px solid ${alpha('#FF6B35', 0.12)}`,
                  backdropFilter: 'blur(12px)',
                  cursor: 'default',
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    border: `1px solid ${alpha('#FF6B35', 0.35)}`,
                    transform: 'translateY(-3px)',
                    background: alpha('#FF6B35', 0.06),
                    boxShadow: `0 8px 24px ${alpha('#FF6B35', 0.12)}`,
                  },
                }}
              >
                <Typography sx={{ fontSize: '1.8rem', mb: 1, display: 'block' }}>{step.icon}</Typography>
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: alpha('#FF6B35', 0.15),
                    border: `1px solid ${alpha('#FF6B35', 0.3)}`,
                    mb: 1,
                  }}
                >
                  <Typography sx={{ fontSize: '0.65rem', fontWeight: 800, color: '#FF6B35' }}>
                    {i + 1}
                  </Typography>
                </Box>
                <Typography
                  variant="caption"
                  sx={{ display: 'block', color: 'text.secondary', fontWeight: 600, lineHeight: 1.4, fontSize: '0.78rem' }}
                >
                  {step.label}
                </Typography>
              </Box>
            </motion.div>
          ))}
        </Box>

        {/* Footer note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <Typography
            variant="caption"
            sx={{ display: 'block', textAlign: 'center', mt: 6, color: 'text.secondary', opacity: 0.35 }}
          >
            Powered by GPT-4o · Works on any public GitHub repo · No signup required
          </Typography>
        </motion.div>
      </Container>
    </Box>
  );
}
