import { useState } from 'react';
import { Box, TextField, Button, Alert, CircularProgress, Typography, alpha } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { submitRepo } from '../services/api';
import type { SubmissionRequest } from '../types';

const MotionBox = motion(Box);
const MotionButton = motion(Button);

interface Props {
  onSuccess: (repoName: string) => void;
}

const GITHUB_PATTERN = /^https:\/\/github\.com\/[^/\s]+\/[^/\s]+\/?$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SubmissionForm({ onSuccess }: Props) {
  const [form, setForm] = useState<SubmissionRequest>({ github_url: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState({ github_url: '', email: '' });

  const validate = () => {
    const errs = { github_url: '', email: '' };
    if (!GITHUB_PATTERN.test(form.github_url.trim()))
      errs.github_url = 'Enter a valid public GitHub URL (e.g. https://github.com/user/repo)';
    if (!EMAIL_PATTERN.test(form.email.trim()))
      errs.email = 'Enter a valid email address';
    setFieldErrors(errs);
    return !errs.github_url && !errs.email;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await submitRepo({
        github_url: form.github_url.trim().replace(/\/$/, ''),
        email: form.email.trim(),
      });
      const parts = form.github_url.trim().split('/');
      onSuccess(parts[parts.length - 1] || 'your repo');
    } catch (err: unknown) {
      type E = { response?: { data?: { detail?: string } } };
      setError((err as E)?.response?.data?.detail ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionBox
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      component="form"
      onSubmit={handleSubmit}
      sx={{
        width: '100%',
        maxWidth: 540,
        mx: 'auto',
        p: { xs: 3, sm: '36px 40px' },
        borderRadius: '24px',
        background: alpha('#0F1923', 0.85),
        backdropFilter: 'blur(20px)',
        border: `1.5px solid ${alpha('#FF6B35', 0.25)}`,
        boxShadow: `0 0 0 1px ${alpha('#FF6B35', 0.06)}, 0 24px 80px ${alpha('#000', 0.5)}, inset 0 1px 0 ${alpha('#fff', 0.05)}`,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0, left: 0, right: 0, height: '1px',
          background: `linear-gradient(90deg, transparent, ${alpha('#FF6B35', 0.5)}, transparent)`,
        },
      }}
    >
      {/* Card inner glow */}
      <Box sx={{
        position: 'absolute', top: -60, left: '50%', transform: 'translateX(-50%)',
        width: '80%', height: 120,
        background: `radial-gradient(ellipse, ${alpha('#FF6B35', 0.12)} 0%, transparent 70%)`,
        pointerEvents: 'none',
      }} />

      <Box sx={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TextField
          label="GitHub Repository URL"
          placeholder="https://github.com/username/repo"
          value={form.github_url}
          onChange={(e) => {
            setForm((p) => ({ ...p, github_url: e.target.value }));
            if (fieldErrors.github_url) setFieldErrors((p) => ({ ...p, github_url: '' }));
          }}
          disabled={loading}
          fullWidth
          error={!!fieldErrors.github_url}
          helperText={fieldErrors.github_url}
          InputProps={{
            startAdornment: (
              <Typography sx={{ mr: 1, fontSize: '1.1rem', opacity: 0.7 }}>🔗</Typography>
            ),
          }}
        />

        <TextField
          label="Your Email Address"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => {
            setForm((p) => ({ ...p, email: e.target.value }));
            if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
          }}
          disabled={loading}
          fullWidth
          error={!!fieldErrors.email}
          helperText={fieldErrors.email}
          InputProps={{
            startAdornment: (
              <Typography sx={{ mr: 1, fontSize: '1.1rem', opacity: 0.7 }}>📧</Typography>
            ),
          }}
        />

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <Alert severity="error" sx={{ borderRadius: 3 }}>{error}</Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <MotionButton
          type="submit"
          variant="contained"
          fullWidth
          disabled={loading}
          whileHover={loading ? {} : { scale: 1.02, y: -1 }}
          whileTap={loading ? {} : { scale: 0.98 }}
          sx={{
            mt: 0.5,
            py: 1.9,
            fontSize: '1.05rem',
            fontWeight: 800,
            letterSpacing: '0.03em',
            background: loading
              ? alpha('#FF6B35', 0.5)
              : 'linear-gradient(135deg, #FF6B35 0%, #FF4500 50%, #FF6B35 100%)',
            backgroundSize: '200% 100%',
            boxShadow: loading ? 'none' : `0 4px 24px ${alpha('#FF6B35', 0.4)}, 0 1px 0 ${alpha('#fff', 0.1)} inset`,
            transition: 'all 0.25s ease',
            '&:hover': {
              backgroundPosition: '100% 0',
              boxShadow: `0 8px 32px ${alpha('#FF6B35', 0.55)}`,
            },
            '&.Mui-disabled': { background: alpha('#FF6B35', 0.3), color: alpha('#fff', 0.5) },
          }}
        >
          {loading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <motion.span
                animate={{ rotate: [0, 10, -10, 10, 0] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                style={{ fontSize: '1.2rem' }}
              >
                🔥
              </motion.span>
              <span>Analyzing your code...</span>
              <CircularProgress size={18} sx={{ color: 'rgba(255,255,255,0.8)' }} />
            </Box>
          ) : (
            '🔥 Roast My Code'
          )}
        </MotionButton>

        <Typography variant="caption" sx={{ textAlign: 'center', color: 'text.secondary', opacity: 0.6 }}>
          Public repos only · Results delivered to your inbox in ~60 seconds
        </Typography>
      </Box>
    </MotionBox>
  );
}
