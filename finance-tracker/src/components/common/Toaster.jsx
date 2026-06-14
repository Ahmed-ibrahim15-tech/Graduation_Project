import { Toaster as SonnerToaster } from 'sonner';
import { useUIStore } from '@/stores/uiStore';

export function Toaster() {
  const theme = useUIStore((state) => state.theme);

  return (
    <SonnerToaster
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast: 'rounded-xl border border-border shadow-lg',
        },
      }}
    />
  );
}
