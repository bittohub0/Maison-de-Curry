/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LoadingFallback } from './components/3d/LoadingFallback';
import { Layout } from './components/layout/Layout';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { SiteSettingsProvider } from './context/SiteSettingsContext';

const HomePage = lazy(() => import('./pages/HomePage'));
const OurStoryPage = lazy(() => import('./pages/OurStoryPage'));
const MenuPage = lazy(() => import('./pages/MenuPage'));
const ExperiencePage = lazy(() => import('./pages/ExperiencePage'));
const ReservationsPage = lazy(() => import('./pages/ReservationsPage'));
const PrivateDiningPage = lazy(() => import('./pages/PrivateDiningPage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const EventDetailPage = lazy(() => import('./pages/EventDetailPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const ReviewsPage = lazy(() => import('./pages/ReviewsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const PrivacyPolicyPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/LegalPages').then((m) => ({ default: m.NotFoundPage }))
);

const PageSuspense: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense
    fallback={
      <div className="min-h-screen bg-[#17130F] pt-20">
        <LoadingFallback subtitle="Loading Maison de Curry..." />
      </div>
    }
  >
    {children}
  </Suspense>
);

export default function App() {
  return (
    <SiteSettingsProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route
            path="/admin"
            element={
              <PageSuspense>
                <AdminDashboardPage />
              </PageSuspense>
            }
          />
          <Route
            path="*"
            element={
              <Layout>
                <PageSuspense>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/our-story" element={<OurStoryPage />} />
                    <Route path="/menu" element={<MenuPage />} />
                    <Route path="/experience" element={<ExperiencePage />} />
                    <Route path="/reservations" element={<ReservationsPage />} />
                    <Route path="/private-dining" element={<PrivateDiningPage />} />
                    <Route path="/events" element={<EventsPage />} />
                    <Route
                      path="/events/new-years-eve"
                      element={<EventDetailPage forcedSlug="new-years-eve" />}
                    />
                    <Route path="/events/:slug" element={<EventDetailPage />} />
                    <Route path="/gallery" element={<GalleryPage />} />
                    <Route path="/reviews" element={<ReviewsPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </PageSuspense>
              </Layout>
            }
          />
        </Routes>
      </BrowserRouter>
    </SiteSettingsProvider>
  );
}
