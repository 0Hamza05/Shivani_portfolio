import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Welcome from './pages/Welcome';
import Home from './pages/Home';
import About from './pages/About';
import Work from './pages/Work';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
import { TravelTransitionProvider } from './components/TravelTransitionOverlay';
import { LondonTransitionProvider } from './components/LondonTransitionOverlay';
import { DanceTransitionProvider } from './components/DanceTransitionOverlay';
import { UniversityTransitionProvider } from './components/UniversityTransitionOverlay';
import './index.css';

export default function App() {
  const [welcomeDone, setWelcomeDone] = useState(false);

  return (
    <Router>
      <TravelTransitionProvider>
        <LondonTransitionProvider>
         <DanceTransitionProvider>
          <UniversityTransitionProvider>
          <motion.div
            id="main-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/work" element={<Work />} />
              {/* Old misspelled URLs — keep any links already shared working */}
              <Route path="/work/holi-deloite" element={<Navigate to="/work/holi-deloitte" replace />} />
              <Route path="/work/acess-pass" element={<Navigate to="/work/access-pass" replace />} />
              <Route path="/work/:slug" element={<ProjectDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
          <AnimatePresence>
            {!welcomeDone && (
              <Welcome key="welcome" onDismiss={() => setWelcomeDone(true)} />
            )}
          </AnimatePresence>
          </UniversityTransitionProvider>
         </DanceTransitionProvider>
        </LondonTransitionProvider>
      </TravelTransitionProvider>
    </Router>
  );
}
