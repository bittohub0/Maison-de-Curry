import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  MessageSquare,
  Settings,
  Sparkles,
  UtensilsCrossed,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { AdminSessionState, signOutAdmin } from '../../services/authService';

export type AdminSectionId =
  | 'dashboard'
  | 'reservations'
  | 'enquiries'
  | 'menu'
  | 'events'
  | 'gallery'
  | 'private-dining'
  | 'reviews'
  | 'settings';

const NAV_ITEMS: { id: AdminSectionId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'reservations', label: 'Reservations', icon: CalendarCheck },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
  { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'private-dining', label: 'Private Dining', icon: Users },
  { id: 'reviews', label: 'Reviews', icon: Sparkles },
  { id: 'settings', label: 'Website Settings', icon: Settings },
];

interface AdminLayoutProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  session: AdminSessionState;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeSection,
  onSelectSection,
  session,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-6">
      <div>
        <div className="pb-6 border-b border-[#C4A46A]/20">
          <BrandLogo showCrest={true} />
          <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-[#C4A46A]">
            Management Console
          </p>
        </div>

        <nav aria-label="Admin Navigation" className="mt-6 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] transition-colors text-left ${
                  active
                    ? 'bg-[#C4A46A] text-[#17130F] font-semibold'
                    : 'text-[#F3EBDD]/80 hover:bg-[#30251D]/60 hover:text-[#F3EBDD]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-6 border-t border-[#C4A46A]/20 space-y-3">
        <div className="text-xs">
          <p className="text-[#F3EBDD] font-medium truncate">
            {session.adminProfile?.displayName || session.user?.displayName || 'Admin'}
          </p>
          <p className="text-[#F3EBDD]/55 truncate">{session.user?.email}</p>
        </div>

        <Link
          to="/"
          className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#C4A46A] border border-[#C4A46A]/30 hover:border-[#C4A46A] transition-colors"
        >
          <span>View Public Site</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={signOutAdmin}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#F3EBDD]/80 hover:text-[#E5989B] border border-[#F3EBDD]/15 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#17130F] text-[#F3EBDD] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-[#120F0B] border-r border-[#C4A46A]/20 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar & Drawer */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-[#120F0B] border-b border-[#C4A46A]/20 px-4 h-16 flex items-center justify-between">
          <BrandLogo showCrest={false} />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Admin Navigation"
            className="p-2 border border-[#C4A46A]/30 text-[#F3EBDD]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </header>

        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-[#120F0B] overflow-y-auto">
            <div className="flex justify-end p-4">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close Admin Menu"
                className="p-2 border border-[#C4A46A]/30"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
