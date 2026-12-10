import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        color: 'var(--fg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'calc(var(--nav-h) + 40px) 24px 60px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <h1 style={{ fontFamily: "'Cote Lumiere', serif", fontWeight: 'normal', fontSize: 'clamp(2.5rem, 8vw, 4.5rem)', lineHeight: 1.1, marginBottom: '20px' }}>
          Page not found
        </h1>
        <p style={{ fontFamily: "'EB Garamond', serif", fontSize: '1.35rem', color: 'var(--fg-dim)', maxWidth: '28rem', margin: '0 auto 36px' }}>
          This page isn't part of the story. The rest of it is just a click away.
        </p>
        <Link
          to="/"
          style={{ fontSize: '0.8rem', letterSpacing: '0.15em', color: 'var(--fg)', textDecoration: 'none', borderBottom: '1px solid var(--fg)', paddingBottom: '2px' }}
        >
          RETURN TO GALLERY
        </Link>
      </motion.div>
    </main>
  );
}
