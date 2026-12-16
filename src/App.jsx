import React, { useEffect, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import AmbientParticles from './components/AmbientParticles';
import { ArchiveNoticeToast } from './components/ArchiveEditorUI';
import CursorAura from './components/CursorAura';
import EntryGate from './components/EntryGate';
import NightBackdrop from './components/NightBackdrop';
import ScrollProgressBar from './components/ScrollProgressBar';
import ThemeTransitionOverlay from './components/ThemeTransitionOverlay';
import TopNav from './components/TopNav';
import TwilightBackdrop from './components/TwilightBackdrop';
import { ArchiveProvider, useArchive } from './context/ArchiveContext';
import { useRomanticAudio } from './hooks/useRomanticAudio';
import CountdownPage from './pages/CountdownPage';
import HomePage from './pages/HomePage';
import LoveQuizPage from './pages/LoveQuizPage';
import LoveStoryPage from './pages/LoveStoryPage';
import MemoriesPage from './pages/MemoriesPage';
import MusicPlayerPage from './pages/MusicPlayerPage';
import OpenWhenLettersPage from './pages/OpenWhenLettersPage';
import ScrapbookPage from './pages/ScrapbookPage';
import SecretMessagesPage from './pages/SecretMessagesPage';
import SurpriseGiftsPage from './pages/SurpriseGiftsPage';

function CapacitorBackHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined' || !window.Capacitor) return undefined;
    let handle = null;
    let active = true;

    CapApp.addListener('backButton', ({ canGoBack }) => {
      const topPhotoClose = document.querySelector(
        '.photo-modal-backdrop--top .photo-modal-close'
      );
      if (topPhotoClose) {
        topPhotoClose.click();
        return;
      }
      const editorClose = document.querySelector('.editor-modal-close');
      if (editorClose) {
        editorClose.click();
        return;
      }
      const photoClose = document.querySelector('.photo-modal-close');
      if (photoClose) {
        photoClose.click();
        return;
      }
      const albumClose = document.querySelector('.album-close-btn');
      if (albumClose) {
        albumClose.click();
        return;
      }
      if (location.pathname !== '/') {
        if (canGoBack && (window.history.state?.idx ?? 0) > 0) {
          navigate(-1);
        } else {
          navigate('/');
        }
        return;
      }
      CapApp.exitApp();
    })
      .then((listener) => {
        if (active) {
          handle = listener;
        } else {
          listener.remove();
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      handle?.remove?.();
    };
  }, [location.pathname, navigate]);

  return null;
}

function ArchiveAppShell() {
  const [hasEntered, setHasEntered] = useState(false);
  const { archive, themeMode, isNightMode } = useArchive();
  const audioState = useRomanticAudio(archive.tracks);

  useEffect(() => {
    if (archive.config?.siteTitle) {
      document.title = `${archive.config.siteTitle} — A Digital Love Scrapbook`;
    }
  }, [archive.config?.siteTitle]);

  return (
    <BrowserRouter>
      <CapacitorBackHandler />
      <div className="app-shell">
        {isNightMode ? <NightBackdrop /> : <TwilightBackdrop />}
        <AmbientParticles />
        <CursorAura />
        <div className="scrapbook-grain" aria-hidden="true" />
        <div className="scrapbook-vignette" aria-hidden="true" />
        <ThemeTransitionOverlay />
        <ArchiveNoticeToast />

        {!hasEntered ? (
          <EntryGate onOpen={() => setHasEntered(true)} />
        ) : (
          <>
            <TopNav onReturnToGate={() => setHasEntered(false)} />
            <ScrollProgressBar />

            <main key={themeMode} className="app-main">
              <Routes>
                <Route
                  path="/"
                  element={<HomePage tracks={archive.tracks} audioState={audioState} />}
                />
                <Route path="/story" element={<LoveStoryPage />} />
                <Route path="/scrapbook" element={<ScrapbookPage />} />
                <Route path="/letters" element={<OpenWhenLettersPage />} />
                <Route path="/secret" element={<SecretMessagesPage />} />
                <Route
                  path="/music"
                  element={
                    <MusicPlayerPage tracks={archive.tracks} audioState={audioState} />
                  }
                />
                <Route path="/countdown" element={<CountdownPage />} />
                <Route path="/memories" element={<MemoriesPage />} />
                <Route path="/gifts" element={<SurpriseGiftsPage />} />
                <Route path="/quiz" element={<LoveQuizPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </>
        )}
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ArchiveProvider>
      <ArchiveAppShell />
    </ArchiveProvider>
  );
}
