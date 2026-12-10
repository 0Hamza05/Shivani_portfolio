import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { projects } from '../data/projects';
import gridThumbs from '../data/gridThumbs.json';
import { useLondonTransition } from '../components/LondonTransitionOverlay';
import { useDanceTransition } from '../components/DanceTransitionOverlay';
import { useTravelTransition } from '../components/TravelTransitionOverlay';
import { useUniversityTransition } from '../components/UniversityTransitionOverlay';

const VIDEO_RE = /\.(mp4|webm|ogg|mov)(\?|$)/i;

// ─── Desktop config ─────────────────────────────────────────────────────────────
const NUM_COLS  = 5;
const COL_WIDTH = 300; // px
const GAP       = 4;   // px between columns and items

// Each column animates at a different duration → different visual speed → parallax
const COL_DURATIONS = [130, 112, 102, 112, 92]; // seconds per loop

// Visual top margin stagger so columns sit at different heights
const COL_STAGGER = [0, 60, 25, 90, 15]; // px

// ─── Mobile config (≤700px) ─────────────────────────────────────────────────────
const MOBILE_BREAKPOINT    = 700;
const MOBILE_NUM_COLS      = 2;
const MOBILE_COL_WIDTH     = 172; // px — 2 cols + gaps comfortably fit 375px+
const MOBILE_COL_DURATIONS = [COL_DURATIONS[0], COL_DURATIONS[1]];
const MOBILE_COL_STAGGER   = [COL_STAGGER[0],   COL_STAGGER[1]];

// ─── Data ─────────────────────────────────────────────────────────────────────
const prioritySlugs = ['uni-link', 'volunteering', 'university', 'podcast'];
const prioritized = projects.filter(p => prioritySlugs.includes(p.slug));
const others = projects.filter(p => !prioritySlugs.includes(p.slug));

const uniLinkProject = projects.find(p => p.slug === 'uni-link');
const uniLinkImgs = uniLinkProject ? uniLinkProject.gridImages.map(imgUrl => ({ project: uniLinkProject, imgUrl })) : [];

const podcastProject = projects.find(p => p.slug === 'podcast');
const podcastImgs = podcastProject ? podcastProject.gridImages.map(imgUrl => ({ project: podcastProject, imgUrl })) : [];

const prioritizedWithoutUniAndPod = prioritized.filter(p => p.slug !== 'uni-link' && p.slug !== 'podcast');

const allPhotos = [
  ...uniLinkImgs,
  ...podcastImgs,
  ...prioritizedWithoutUniAndPod.flatMap(proj => proj.gridImages.map(imgUrl => ({ project: proj, imgUrl }))),
  ...others.flatMap(proj => proj.gridImages.map(imgUrl => ({ project: proj, imgUrl }))),
  ...podcastImgs,
  ...uniLinkImgs,
];

const columns       = buildColumns(allPhotos, NUM_COLS);
const mobileColumns = buildColumns(allPhotos, MOBILE_NUM_COLS);

function buildColumns(photos, numCols) {
  const cols = Array.from({ length: numCols }, () => []);
  photos.forEach((photo, i) => cols[i % numCols].push(photo));
  return cols;
}

// What a tile says on hover — the stage it opens, not its internal slug.
function cardLabel(project) {
  if (project.slug === 'uni-link') return 'University';
  if (project.slug === 'family') return 'Life in India';
  return project.title.replace(/\s*\n\s*/g, ' ');
}

// ─── Photo card ───────────────────────────────────────────────────────────────
function PhotoCard({ photo, eager }) {
  const navigate = useNavigate();
  const { triggerTransition: triggerLondonTransition } = useLondonTransition();
  const { triggerTransition: triggerDanceTransition } = useDanceTransition();
  const { triggerTransition: triggerTravelTransition } = useTravelTransition();
  const { triggerTransition: triggerUniversityTransition } = useUniversityTransition();
  const diveTransitions = {
    'life-in-london': triggerLondonTransition,
    'dance': triggerDanceTransition,
    'travel': triggerTravelTransition,
    'university': triggerUniversityTransition,
  };
  const isVideo = VIDEO_RE.test(photo.imgUrl);
  const mediaEl = isVideo ? (
    <video
      src={photo.imgUrl}
      autoPlay loop muted playsInline preload="metadata"
      draggable={false}
      className="mc-media"
    />
  ) : (
    <img
      src={gridThumbs[photo.imgUrl] || photo.imgUrl}
      alt={photo.project.title}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      className="mc-media"
    />
  );
  const label = cardLabel(photo.project);
  const external = Boolean(photo.project.redirectUrl || photo.project.youtubeUrl);
  const media = (
    <>
      {mediaEl}
      <span className="mc-label" aria-hidden="true">{label}{external ? ' ↗' : ' →'}</span>
    </>
  );

  if (photo.project.redirectUrl) {
    return (
      <a
        href={photo.project.redirectUrl}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        onDragStart={e => e.preventDefault()}
        className="mc-card"
      >
        {media}
      </a>
    );
  }
  if (photo.project.youtubeUrl) {
    return (
      <a
        href={photo.project.youtubeUrl}
        target="_blank" rel="noopener noreferrer"
        draggable={false} onDragStart={e => e.preventDefault()}
        className="mc-card"
      >{media}</a>
    );
  }
  // Uni Link tiles are extra University photos — open the University page.
  const targetSlug = photo.project.slug === 'uni-link' ? 'university' : photo.project.slug;
  const transition = diveTransitions[targetSlug];
  if (transition) {
    const path = `/work/${targetSlug}`;
    return (
      <a
        href={path}
        draggable={false} onDragStart={e => e.preventDefault()}
        className="mc-card"
        onClick={e => {
          e.preventDefault();
          transition(navigate, path);
        }}
      >{media}</a>
    );
  }
  // Family no longer has its own pillar page — its photos still live in
  // projects.js (the Life in India page reuses that data for its own photo
  // popup), but grid tiles now route into Life in India instead of the
  // retired flipbook.
  if (photo.project.slug === 'family') {
    return (
      <Link
        to="/work/life-in-india"
        draggable={false} onDragStart={e => e.preventDefault()}
        className="mc-card"
      >{media}</Link>
    );
  }

  return (
    <Link
      to={`/work/${photo.project.slug}`}
      draggable={false} onDragStart={e => e.preventDefault()}
      className="mc-card"
    >{media}</Link>
  );
}

// ─── Home ──────────────────────────────────────────────────────────────────────
export default function Home() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < MOBILE_BREAKPOINT);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // Pick the right config for the current breakpoint
  const activeCols      = isMobile ? mobileColumns  : columns;
  const activeNumCols   = isMobile ? MOBILE_NUM_COLS  : NUM_COLS;
  const activeColWidth  = isMobile ? MOBILE_COL_WIDTH : COL_WIDTH;
  const activeDurations = isMobile ? MOBILE_COL_DURATIONS : COL_DURATIONS;
  const activeStagger   = isMobile ? MOBILE_COL_STAGGER   : COL_STAGGER;

  const totalW         = activeNumCols * activeColWidth + (activeNumCols - 1) * GAP;
  const horizColumns   = [...activeCols, ...activeCols, ...activeCols];
  // Bounce shift: one column-width on mobile (subtle), wider sweep on desktop
  const bounceDistance = isMobile ? activeColWidth + GAP : 700;

  // ── Column grid renderer ─────────────────────────────────────────────────────
  const renderColumns = () =>
    horizColumns.map((colPhotos, colIdx) => {
      const baseIdx  = colIdx % activeNumCols;
      const duration = activeDurations[baseIdx];

      return (
        <div
          key={colIdx}
          className="mc-col-wrap"
          style={{
            width: `${activeColWidth}px`,
            flexShrink: 0,
            height: '100%',
            overflow: 'hidden',
            paddingTop: `${activeStagger[baseIdx]}px`,
            boxSizing: 'border-box',
          }}
        >
          {/* Inner strip — doubled for seamless vertical loop via CSS animation */}
          <div
            className="mc-col-inner"
            style={{
              '--col-duration': `${duration}s`,
              display: 'flex',
              flexDirection: 'column',
              gap: `${GAP}px`,
            }}
          >
            {colPhotos.map((photo, j) => (
              <PhotoCard
                key={`a-${photo.project.slug}-${j}`}
                photo={photo}
                eager={baseIdx < 3 && j === 0}
              />
            ))}
            {/* Duplicate for seamless loop */}
            {colPhotos.map((photo, j) => (
              <PhotoCard
                key={`b-${photo.project.slug}-${j}`}
                photo={photo}
                eager={false}
              />
            ))}
          </div>
        </div>
      );
    });

  return (
    <>
      <style>{`
        /* ── Card & media ── */
        .mc-card {
          position: relative;
          display: block;
          border-radius: 8px;
          overflow: hidden;
          background: var(--border);
          flex-shrink: 0;
          transition: box-shadow 300ms ease, transform 300ms ease;
        }
        .mc-media {
          width: 100%;
          height: auto;
          display: block;
          pointer-events: none;
          /* No filter transition — filter is not GPU-composited and triggers
             repaint on every one of the 420+ image elements on hover. */
        }

        /* Stage label: shown on hover / keyboard focus so visitors know each tile opens a story */
        .mc-label {
          position: absolute;
          left: 0; right: 0; bottom: 0;
          padding: 28px 14px 12px;
          font-family: 'EB Garamond', serif;
          font-size: 1.05rem;
          letter-spacing: 0.02em;
          color: #fffaf2;
          background: linear-gradient(to top, rgba(30, 20, 14, 0.7), transparent);
          opacity: 0;
          transform: translateY(6px);
          transition: opacity 250ms ease, transform 250ms ease;
          pointer-events: none;
        }
        .mc-card:hover .mc-label,
        .mc-card:focus-visible .mc-label {
          opacity: 1;
          transform: none;
        }

        /* ── Intro card ── */
        .home-intro {
          position: fixed;
          left: 28px;
          bottom: 28px;
          z-index: 20;
          max-width: 360px;
          padding: 22px 26px 20px;
          background: oklch(96% 0.02 58 / 0.94);
          backdrop-filter: blur(8px);
          border-radius: 6px;
          box-shadow: 0 12px 40px rgba(69, 42, 35, 0.18);
          color: var(--fg);
        }
        .home-intro h1 {
          font-family: 'EB Garamond', serif;
          font-weight: 400;
          font-size: 2rem;
          line-height: 1.05;
          margin-bottom: 8px;
        }
        .home-intro h1 em { display: block; font-size: 0.6em; margin-top: 4px; }
        .home-intro p {
          font-family: 'EB Garamond', serif;
          font-size: 1.08rem;
          line-height: 1.5;
          color: var(--fg-body);
        }
        .home-intro .hint {
          margin-top: 10px;
          font-family: 'Inter', sans-serif;
          font-size: 0.72rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--fg-dim);
        }
        @media (max-width: 700px) {
          .home-intro { left: 12px; right: 12px; bottom: 12px; max-width: none; padding: 16px 18px; }
          .home-intro h1 { font-size: 1.6rem; }
          .home-intro p { font-size: 1rem; }
        }

        /* Hover effects only on pointer devices — prevents paint overhead on touch/mobile */
        @media (hover: hover) {
          .mc-card:hover {
            box-shadow: 0 8px 28px rgba(0,0,0,0.14);
            transform: scale(1.02);
            z-index: 10;
            position: relative;
          }
          .mc-card:hover .mc-media {
            filter: contrast(1.04) brightness(1.02);
          }
        }

        /* ── Vertical marquee (animation declared in class so media query can override) ── */
        @keyframes marquee-up {
          from { transform: translateY(0); }
          to   { transform: translateY(-50%); }
        }
        .mc-col-inner {
          animation: marquee-up var(--col-duration, 72s) linear infinite;
          will-change: transform;
        }
        .mc-col-wrap:hover .mc-col-inner {
          animation-play-state: paused;
        }

        /* ── Horizontal bounce (animation declared in class so media query can override) ── */
        @keyframes bounce-x {
          0%   { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(var(--bounce-dist, -700px), 0, 0); }
        }
        .mc-bounce {
          animation: bounce-x 20s alternate infinite linear;
        }

        /* ── Scroll container ── */
        .mc-scroll-box {
          overflow: hidden;
          cursor: default;
          user-select: none;
        }

        /* ── Reduced motion: stop all continuous animations ── */
        @media (prefers-reduced-motion: reduce) {
          .mc-col-inner {
            animation: none;
          }
          .mc-bounce {
            animation: none;
            will-change: auto;
          }
          .mc-col-wrap:hover .mc-col-inner {
            animation-play-state: running;
          }
        }
      `}</style>

      {/* Full-viewport panel below navbar */}
      <motion.div
        role="main"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'fixed',
          top: 'var(--nav-h)',
          left: 0,
          right: 0,
          bottom: 0,
          background: 'var(--bg)',
        }}
        className="mc-scroll-box"
      >
        {/* Inner grid — 3× width for horizontal bounce room */}
        <div
          className="mc-bounce"
          style={{
            display: 'flex',
            gap: `${GAP}px`,
            height: '100%',
            width: `${totalW * 3 + GAP * 2}px`,
            padding: `0 ${GAP}px`,
            alignItems: 'flex-start',
            boxSizing: 'border-box',
            willChange: 'transform',
            '--bounce-dist': `-${bounceDistance}px`,
          }}
        >
          {renderColumns()}
        </div>
      </motion.div>

      <motion.aside
        className="home-intro"
        aria-label="Introduction"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1>Shivani Pawar <em>a life in stages</em></h1>
        <p>London-based, working in data privacy and cybersecurity. These photos are the stages that got me here.</p>
        <p className="hint">{isMobile ? 'Tap' : 'Click'} any photo to read its story</p>
      </motion.aside>

    </>
  );
}
