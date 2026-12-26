import React, { useEffect, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition shrink-0 border border-blue-500 cursor-pointer"
        title="Instalar aplicativo no celular ou computador"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition shrink-0 border border-blue-500 cursor-pointer"
          title="Instalar no iPhone / iPad"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Instalar no iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-3 text-slate-900 border border-slate-200">
              <h3 className="font-bold text-base flex items-center gap-2">
                <span>📱</span> Instalar Transporte Saúde
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Para instalar este aplicativo no seu iPhone ou iPad:
              </p>
              <ol className="text-xs text-slate-700 space-y-1.5 list-decimal pl-4 font-medium">
                Toque no botão <b>Compartilhar</b> (ícone de quadrado com seta para cima) na barra do Safari.
                Role o menu para baixo e toque em <b>Adicionar à Tela de Início</b>.
              </ol>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl text-xs font-bold shadow"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Also show manual install guidance button on desktop browsers if not promptable
  return (
    <button
      onClick={() => alert('Para instalar este PWA, clique no menu do seu navegador (três pontos) e selecione "Instalar aplicativo" ou "Adicionar à tela inicial".')}
      className="bg-blue-900/80 hover:bg-blue-900 text-blue-100 px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shrink-0 border border-blue-700 cursor-pointer"
      title="Como instalar o app"
    >
      <Download className="w-3.5 h-3.5 text-blue-300" />
      <span>Instalar PWA</span>
    </button>
  );
}
