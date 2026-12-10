import React, { createContext, useCallback, useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { usePrefersReducedMotion } from '../3d/webglUtils';
import { ReservationModal } from '../common/ReservationModal';
import { Footer } from './Footer';
import { Header } from './Header';

export interface ReservationDraft {
  guests: string;
  seating: string;
  timeSlot: string;
  preferredDate: string;
  dishNote: string;
}

export const DEFAULT_RESERVATION_DRAFT: ReservationDraft = {
  guests: '2',
  seating: 'Fountain Terrace (Burj View)',
  timeSlot: 'Sunset · 6:00 PM',
  preferredDate: '',
  dishNote: '',
};

interface ReservationContextValue {
  draft: ReservationDraft;
  setDraft: React.Dispatch<React.SetStateAction<ReservationDraft>>;
  openReservationModal: (prefill?: Partial<ReservationDraft> | React.MouseEvent) => void;
}

const ReservationContext = createContext<ReservationContextValue>({
  draft: DEFAULT_RESERVATION_DRAFT,
  setDraft: () => {},
  openReservationModal: () => {},
});

export const useReservationModal = () => useContext(ReservationContext);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reserveModalOpen, setReserveModalOpen] = useState(false);
  const [draft, setDraft] = useState<ReservationDraft>(DEFAULT_RESERVATION_DRAFT);
  const { pathname } = useLocation();
  const reducedMotion = usePrefersReducedMotion();

  const openReservationModal = useCallback(
    (prefill?: Partial<ReservationDraft> | React.MouseEvent) => {
      if (prefill && typeof prefill === 'object' && !('nativeEvent' in prefill)) {
        setDraft((prev) => ({ ...prev, ...prefill }));
      }
      setReserveModalOpen(true);
    },
    []
  );

  return (
    <ReservationContext.Provider
      value={{ draft, setDraft, openReservationModal }}
    >
      <div className="min-h-screen flex flex-col bg-[#17130F] text-[#F3EBDD]">
        <Header onOpenReserveModal={() => openReservationModal()} />

        <motion.main
          key={pathname}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="flex-1"
        >
          {children}
        </motion.main>

        <Footer onOpenReserveModal={() => openReservationModal()} />

        <ReservationModal
          isOpen={reserveModalOpen}
          onClose={() => setReserveModalOpen(false)}
          draft={draft}
          onChangeDraft={setDraft}
        />
      </div>
    </ReservationContext.Provider>
  );
};
