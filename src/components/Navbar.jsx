import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { projects } from '../data/projects';
import { useLondonTransition } from './LondonTransitionOverlay';
import { useDanceTransition } from './DanceTransitionOverlay';
import { useTravelTransition } from './TravelTransitionOverlay';
import { useUniversityTransition } from './UniversityTransitionOverlay';

// ─── Color tokens ─────────────────────────────────────────────────────────────
// Cream bar, dark ink — the nav should sit quietly and let the photos lead.
const INK       = 'var(--fg)';
const INK_DIM   = 'rgba(17, 17, 17, 0.62)';
const INK_FAINT = 'rgba(17, 17, 17, 0.45)';
const SERIF     = "'EB Garamond', serif";

// ─── Pillars ──────────────────────────────────────────────────────────────────
const PILLAR_SLUGS = ['life-in-india', 'dance', 'travel', 'university', 'life-in-london', 'volunteering'];
const pillarLinks = PILLAR_SLUGS.map(slug => projects.find(p => p.slug === slug)).filter(Boolean);

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { triggerTransition: triggerLondonTransition } = useLondonTransition();
  const { triggerTransition: triggerDanceTransition } = useDanceTransition();
  const { triggerTransition: triggerTravelTransition } = useTravelTransition();
  const { triggerTransition: triggerUniversityTransition } = useUniversityTransition();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const diveTransitions = {
    'life-in-london': triggerLondonTransition,
    'dance': triggerDanceTransition,
    'travel': triggerTravelTransition,
    'university': triggerUniversityTransition,
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const diveTo = (path, trigger) => (e) => {
    e.preventDefault();
    setMenuOpen(false);
    trigger(navigate, path);
  };

  const navLinkStyle = (active = false) => ({
    fontFamily:      SERIF,
    fontSize:        '0.95rem',
    letterSpacing:   '0.08em',
    fontWeight:      active ? 500 : 400,
    textTransform:   'uppercase',
    whiteSpace:      'nowrap',
    color:           active ? INK : INK_DIM,
    borderBottom:    active ? '1px solid var(--fg)' : '1px solid transparent',
    padding:         '4px 2px 2px',
  });

  const hover = {
    onMouseEnter: e => { e.currentTarget.style.color = INK; },
    onMouseLeave: e => { e.currentTarget.style.color = e.currentTarget.dataset.active === 'true' ? INK : INK_DIM; },
  };

  return (
    <>
      <nav
        style={{
          position:        'fixed',
          top:             0,
          left:            0,
          right:           0,
          zIndex:          100,
          height:          'var(--nav-h)',
          display:         'flex',
          alignItems:      'center',
          justifyContent:  'space-between',
          padding:         '0 32px',
          backgroundColor: 'oklch(93% 0.025 58 / 0.92)',
          backdropFilter:  'blur(8px)',
          borderBottom:    scrolled ? '1px solid rgba(17, 17, 17, 0.12)' : '1px solid rgba(17, 17, 17, 0.06)',
          boxShadow:       scrolled ? '0 4px 18px rgba(69, 42, 35, 0.08)' : 'none',
          transition:      'box-shadow 0.4s ease, border-color 0.4s ease',
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          aria-label="Shivani — home"
          style={{
            fontFamily:    SERIF,
            fontStyle:     'italic',
            fontSize:      '1.6rem',
            fontWeight:    400,
            letterSpacing: '0.01em',
            color:         INK,
            position:      'relative',
            zIndex:        101,
          }}
        >
          Shivani
        </Link>

        {/* Desktop Links */}
        <div
          style={{ display: 'flex', gap: '26px', alignItems: 'center' }}
          className="desktop-nav"
        >
          {pillarLinks.map(proj => {
            const path = `/work/${proj.slug}`;
            const active = isActive(path);
            const transition = diveTransitions[proj.slug];
            const props = {
              style: navLinkStyle(active),
              'data-active': active,
              'aria-current': active ? 'page' : undefined,
              ...hover,
            };
            return transition ? (
              <a key={proj.id} {...props} href={path} onClick={diveTo(path, transition)}>{proj.title}</a>
            ) : (
              <Link key={proj.id} {...props} to={path}>{proj.title}</Link>
            );
          })}

          <Link
            to="/about"
            style={navLinkStyle(isActive('/about'))}
            data-active={isActive('/about')}
            aria-current={isActive('/about') ? 'page' : undefined}
            {...hover}
          >
            About
          </Link>
        </div>

        {/* Hamburger (mobile) */}
        <button
          onClick={() => setMenuOpen(v => !v)}
          className="mobile-hamburger"
          style={{
            background:    'none',
            border:        'none',
            cursor:        'pointer',
            padding:       '8px 4px',
            display:       'none',
            flexDirection: 'column',
            gap:           '5px',
          }}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span style={{ display: 'block', width: 22, height: 1.5, backgroundColor: INK, transition: 'all 0.3s', transform: menuOpen ? 'rotate(45deg) translate(4px, 4px)'  : 'none' }} />
          <span style={{ display: 'block', width: 22, height: 1.5, backgroundColor: INK, transition: 'all 0.3s', opacity: menuOpen ? 0 : 1 }} />
          <span style={{ display: 'block', width: 22, height: 1.5, backgroundColor: INK, transition: 'all 0.3s', transform: menuOpen ? 'rotate(-45deg) translate(4px, -4px)' : 'none' }} />
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            style={{
              position:        'fixed',
              top:             'var(--nav-h)',
              left:            0,
              right:           0,
              bottom:          0,
              backgroundColor: 'var(--bg)',
              zIndex:          99,
              display:         'flex',
              flexDirection:   'column',
              alignItems:      'center',
              padding:         '24px 32px',
            }}
          >
            <div style={{
              display:       'flex',
              flexDirection: 'column',
              alignItems:    'center',
              gap:           '14px',
              width:         '100%',
              maxHeight:     '90%',
              overflowY:     'auto',
              padding:       '16px 0 40px',
            }}>
              <span style={{
                fontFamily:    "'Inter', sans-serif",
                fontSize:      '0.7rem',
                letterSpacing: '0.25em',
                color:         INK_FAINT,
                textTransform: 'uppercase',
                marginBottom:  '8px',
              }}>
                Stages
              </span>
              {[...pillarLinks.map(proj => ({ proj, path: `/work/${proj.slug}`, title: proj.title })), { path: '/about', title: 'About' }].map(({ proj, path, title }) => {
                const active = isActive(path);
                const mobileStyle = {
                  fontFamily: SERIF,
                  fontSize:   '1.6rem',
                  color:      active ? INK : INK_DIM,
                  fontStyle:  active ? 'italic' : 'normal',
                };
                const transition = proj && diveTransitions[proj.slug];
                return transition ? (
                  <a key={path} href={path} style={mobileStyle} onClick={diveTo(path, transition)}>{title}</a>
                ) : (
                  <Link key={path} to={path} style={mobileStyle}>{title}</Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 860px) {
          .desktop-nav { display: none !important; }
          .mobile-hamburger { display: flex !important; }
        }
      `}</style>
    </>
  );
}
