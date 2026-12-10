import React, { useEffect, useState } from 'react';
import { SeoHead } from '../../components/common/SeoHead';
import { AdminSessionState, subscribeToAdminSession } from '../../services/authService';
import { AdminLayout, AdminSectionId } from './AdminLayout';
import { AdminLoginGate } from './AdminLoginGate';
import { DashboardOverviewPanel } from './panels/DashboardOverviewPanel';
import { EnquiriesManagerPanel } from './panels/EnquiriesManagerPanel';
import { EventsManagerPanel } from './panels/EventsManagerPanel';
import { GalleryManagerPanel } from './panels/GalleryManagerPanel';
import { MenuManagerPanel } from './panels/MenuManagerPanel';
import { PrivateDiningManagerPanel } from './panels/PrivateDiningManagerPanel';
import { ReservationsManagerPanel } from './panels/ReservationsManagerPanel';
import { SiteSettingsPanel } from './panels/SiteSettingsPanel';
import { TestimonialsManagerPanel } from './panels/TestimonialsManagerPanel';

export default function AdminDashboardPage() {
  const [session, setSession] = useState<AdminSessionState>({
    authReady: false,
    user: null,
    isAuthorizedAdmin: false,
    adminProfile: null,
  });
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');

  useEffect(() => {
    const unsub = subscribeToAdminSession(setSession);
    return () => unsub();
  }, []);

  const renderPanel = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <DashboardOverviewPanel
            session={session}
            onNavigate={setActiveSection}
          />
        );
      case 'reservations':
        return <ReservationsManagerPanel />;
      case 'menu':
        return <MenuManagerPanel />;
      case 'events':
        return <EventsManagerPanel />;
      case 'gallery':
        return <GalleryManagerPanel />;
      case 'private-dining':
        return <PrivateDiningManagerPanel />;
      case 'enquiries':
        return <EnquiriesManagerPanel />;
      case 'reviews':
        return <TestimonialsManagerPanel />;
      case 'settings':
        return <SiteSettingsPanel />;
      default:
        return (
          <DashboardOverviewPanel
            session={session}
            onNavigate={setActiveSection}
          />
        );
    }
  };

  return (
    <>
      <SeoHead
        title="Admin Console"
        description="Maison de Curry private hospitality management and CMS dashboard."
        noIndex={true}
      />
      <AdminLoginGate session={session}>
        <AdminLayout
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          session={session}
        >
          {renderPanel()}
        </AdminLayout>
      </AdminLoginGate>
    </>
  );
}
