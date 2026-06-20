import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Container, Typography, Button, LinearProgress, alpha } from '@mui/material';
import { motion } from 'framer-motion';
import { FireBackground } from '../components/FireBackground';

const MotionBox = motion(Box);

const milestones = [
  { label: 'Fetching your repo', emoji: '🔍' },
  { label: 'Reading every file', emoji: '📂' },
  { label: 'Warming up the roaster', emoji: '🔥' },
  { label: 'Generating savage feedback', emoji: '🤖' },
  { label: 'Sending to your inbox', emoji: '📧' },
];

export function SuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const repoName = (location.state as { repoName?: string })?.repoName ?? 'your repo';
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (step < milestones.length - 1) {
      const t = setTimeout(() => setStep((s) => s + 1), 900 + Math.random() * 400);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => setDone(true), 800);
      return () => clearTimeout(t);
    }
  }, [step]);

  const progress = ((step + 1) / milestones.length) * 100;

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative', display: 'flex', alignItems: 'center' }}>
      <FireBackground />
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1, py: 6 }}>
        <MotionBox
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          sx={{
            p: { xs: 4, sm: 5 },
            borderRadius: '28px',
            background: alpha('#0F1923', 0.9),
            backdropFilter: 'blur(24px)',
            border: `1.5px solid ${alpha(done ? '#22C55E' : '#FF6B35', 0.3)}`,
            boxShadow: `0 0 0 1px ${alpha(done ? '#22C55E' : '#FF6B35', 0.06)}, 0 32px 80px ${alpha('#000', 0.6)}`,
            transition: 'border-color 0.5s ease, box-shadow 0.5s ease',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0, left: 0, right: 0, height: '1px',
              background: `linear-gradient(90deg, transparent, ${alpha(done ? '#22C55E' : '#FF6B35', 0.6)}, transparent)`,
              transition: 'background 0.5s ease',
            },
          }}
        >
          {/* Icon */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <motion.div
              animate={done
                ? { scale: [1, 1.3, 1], rotate: [0, -10, 10, 0] }
                : { scale: [1, 1.05, 1] }
              }
              transition={{ repeat: done ? 0 : Infinity, duration: done ? 0.5 : 1.5, ease: 'easeInOut' }}
              style={{ display: 'inline-block', fontSize: '4rem' }}
            >
              {done ? '📬' : milestones[step].emoji}
            </motion.div>
          </Box>

          {/* Title */}
          <Typography
            variant="h4"
            sx={{ textAlign: 'center', fontWeight: 800, mb: 1, color: done ? '#22C55E' : '#F0F4F8' }}
          >
            {done ? 'Roast delivered! 🎉' : 'Roasting in progress...'}
          </Typography>

          <Typography sx={{ textAlign: 'center', color: 'text.secondary', mb: 3.5, fontSize: '0.95rem' }}>
            {done ? (
              <>
                Check your inbox for{' '}
                <Box component="span" sx={{ color: '#FF6B35', fontWeight: 700 }}>
                  {repoName}
                </Box>
                's roast. It's going to sting. 🔥
              </>
            ) : (
              <>
                Analyzing{' '}
                <Box component="span" sx={{ color: '#FF6B35', fontWeight: 700 }}>
                  {repoName}
                </Box>
              </>
            )}
          </Typography>

          {/* Progress */}
          {!done && (
            <Box sx={{ mb: 3.5 }}>
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  background: alpha('#FF6B35', 0.1),
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(90deg, #FF4500, #FF6B35, #FFD700)',
                    borderRadius: 3,
                  },
                }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block', textAlign: 'center' }}>
                {Math.round(progress)}% complete
              </Typography>
            </Box>
          )}

          {/* Milestone list */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: done ? 4 : 2 }}>
            {milestones.map((m, i) => {
              const isComplete = i < step || done;
              const isCurrent = i === step && !done;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: i <= step || done ? 1 : 0.25, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      p: '10px 14px',
                      borderRadius: 2.5,
                      background: isCurrent ? alpha('#FF6B35', 0.08) : 'transparent',
                      border: isCurrent ? `1px solid ${alpha('#FF6B35', 0.2)}` : '1px solid transparent',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <Typography sx={{ fontSize: '1rem', width: 24, textAlign: 'center' }}>
                      {isComplete ? '✅' : isCurrent ? m.emoji : '⏳'}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: isComplete ? '#22C55E' : isCurrent ? '#F0F4F8' : 'text.secondary',
                        fontWeight: isCurrent ? 600 : 400,
                        transition: 'color 0.3s ease',
                        fontSize: '0.875rem',
                      }}
                    >
                      {m.label}
                    </Typography>
                    {isCurrent && (
                      <motion.div
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ repeat: Infinity, duration: 1.2 }}
                        style={{ marginLeft: 'auto' }}
                      >
                        <Box sx={{
                          width: 8, height: 8, borderRadius: '50%',
                          background: '#FF6B35', boxShadow: `0 0 8px #FF6B35`,
                        }} />
                      </motion.div>
                    )}
                  </Box>
                </motion.div>
              );
            })}
          </Box>

          {/* CTA */}
          {done && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate('/')}
                sx={{
                  borderColor: alpha('#FF6B35', 0.4),
                  color: '#FF6B35',
                  borderRadius: 3,
                  py: 1.5,
                  '&:hover': {
                    borderColor: '#FF6B35',
                    background: alpha('#FF6B35', 0.08),
                    boxShadow: `0 0 20px ${alpha('#FF6B35', 0.2)}`,
                  },
                }}
              >
                🔥 Roast another repo
              </Button>
            </motion.div>
          )}
        </MotionBox>
      </Container>
    </Box>
  );
}
