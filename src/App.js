import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ReactGA from 'react-ga4';
import School from './components/School/School';
import NoCaPE from './components/NoCap_PE';
import { AuthProvider } from './lib/auth';
import { ToastProvider } from './components/Toast';
import Home from './nc/Home';
import Apply from './nc/Apply';
import { Investors, Jobs, About } from './nc/Pages';
import Insights from './nc/Insights';
import Feature from './nc/Feature';
import Article from './nc/Article';

export default function App() {
  useEffect(function() {
    if (process.env.REACT_APP_GA_ID) {
      ReactGA.initialize(process.env.REACT_APP_GA_ID);
    }
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/apply" element={<Apply />} />
            <Route path="/investors" element={<Investors />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/feature" element={<Feature />} />
            <Route path="/about" element={<About />} />
            <Route path="/school/*" element={<School />} />
            <Route path="/interview" element={<Navigate to="/" replace />} />
            <Route path="/pe" element={<NoCaPE />} />
            <Route path="/blog" element={<Insights />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/blog/:slug" element={<Article />} />
            <Route path="/founder-space/*" element={<Navigate to="/" replace />} />
            <Route path="/orb1t" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}