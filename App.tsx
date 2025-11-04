import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { parseMenuFromHtml } from './services/parserService';
import { MenuData, LoadingState } from './types';
import { getWeekInfo, getCurrentWeekId } from './utils/dateUtils';
import { Header } from './components/Header';
import { MenuDayCard } from './components/MenuDayCard';
import { Banner } from './components/Banner';
import { LoadingSpinner, AlertTriangle, RefreshCw, Info } from './components/Icons';

const CACHE_KEY = 'sudopMenuCache';
const POLLING_INTERVAL_MS = 30 * 60 * 1000;

// Multiple CORS proxy options for better reliability
const PROXY_URLS = [
  'https://api.allorigins.win/raw?url=',
  'https://api.codetabs.com/v1/proxy/?quest=',
  'https://corsproxy.io/?',
];

const fetchMenuHtmlWithRetries = async (retries = 2): Promise<string> => {
  const targetUrl = 'https://jidelnasudop.cz/menu/';

  // Try each proxy
  for (const proxyTemplate of PROXY_URLS) {
    const proxyUrl = `${proxyTemplate}${encodeURIComponent(targetUrl)}`;

    for (let i = 0; i <= retries; i++) {
      try {
        console.log(`Trying proxy: ${proxyTemplate} (attempt ${i + 1})`);
        const response = await fetch(proxyUrl, {
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          }
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const text = await response.text();
        if (!text || text.length < 100) {
          throw new Error("Proxy returned empty or invalid response.");
        }

        console.log(`Successfully fetched HTML (${text.length} chars) via ${proxyTemplate}`);
        return text;
      } catch (error) {
        console.warn(`Proxy ${proxyTemplate} attempt ${i + 1} failed:`, error);
        if (i < retries) {
          await new Promise(res => setTimeout(res, 1000 * (i + 1))); // Exponential backoff
        }
      }
    }
  }

  throw new Error("Failed to fetch HTML after trying all proxies and retries.");
};


const App: React.FC = () => {
  const [menuData, setMenuData] = useState<MenuData | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.LOADING);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const pollingIntervalRef = useRef<number | null>(null);

  const weekInfo = useMemo(() => getWeekInfo(new Date()), []);

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  const fetchAndSetMenu = useCallback(async (isUpdate = false) => {
    stopPolling();
    if (!isUpdate) {
      setLoadingState(LoadingState.LOADING);
    }

    try {
      const htmlToParse = await fetchMenuHtmlWithRetries();
      const parsedMenu = await parseMenuFromHtml(htmlToParse);
      const currentWeekId = getCurrentWeekId();

      if (parsedMenu.week_id === currentWeekId) {
        setMenuData(parsedMenu);
        setLastUpdated(new Date());
        setLoadingState(LoadingState.SUCCESS);
        localStorage.setItem(CACHE_KEY, JSON.stringify(parsedMenu));
      } else {
        setLoadingState(LoadingState.WAITING_FOR_NEW_MENU);
        setMenuData(prevData => prevData || parsedMenu);
        pollingIntervalRef.current = window.setInterval(() => fetchAndSetMenu(true), POLLING_INTERVAL_MS);
      }
    } catch (error) {
      console.error("Chyba při získávání nebo parsování menu:", error);
      setLoadingState(LoadingState.ERROR);
    }
  }, []); 

  useEffect(() => {
    const loadInitialMenu = () => {
      try {
        const cachedData = localStorage.getItem(CACHE_KEY);
        if (cachedData) {
          const parsedCache: MenuData = JSON.parse(cachedData);
          const currentWeekId = getCurrentWeekId();
          
          setMenuData(parsedCache);
          setLastUpdated(new Date(parsedCache.fetched_at));

          if (parsedCache.week_id === currentWeekId) {
            setLoadingState(LoadingState.SUCCESS);
          } else {
            setLoadingState(LoadingState.WAITING_FOR_NEW_MENU);
            fetchAndSetMenu(true);
          }
        } else {
          fetchAndSetMenu();
        }
      } catch (e) {
        console.error("Failed to parse cache, fetching fresh data.", e);
        localStorage.removeItem(CACHE_KEY);
        fetchAndSetMenu();
      }
    };

    loadInitialMenu();
    
    return () => stopPolling();
  }, [fetchAndSetMenu]);

  const handleForceRefresh = () => {
    localStorage.removeItem(CACHE_KEY);
    setMenuData(null);
    fetchAndSetMenu();
  };
  
  const renderWaitingBanner = () => {
    if (loadingState !== LoadingState.WAITING_FOR_NEW_MENU) return null;
    return (
        <Banner 
          text="Menu na webu jídelny ještě nebylo aktualizováno pro tento týden. Zobrazuji poslední dostupná data a automaticky se pokouším načíst nová každých 30 minut."
          title="Čekání na nové menu"
          className="bg-yellow-100 text-yellow-800 mb-6"
          icon={<Info className="w-5 h-5 mr-3 flex-shrink-0" />}
        />
    )
  };

  const renderContent = () => {
    switch (loadingState) {
      case LoadingState.LOADING:
        return (
          <div role="status" className="flex flex-col items-center justify-center text-center p-8 text-gray-500">
            <LoadingSpinner className="w-12 h-12 mb-4" />
            <p className="text-lg font-medium">Načítám menu...</p>
            <p className="text-sm">Stahuji aktuální data z jidelnasudop.cz.</p>
          </div>
        );
      case LoadingState.ERROR:
        return (
          <div className="flex flex-col items-center justify-center text-center p-8 text-red-600 bg-red-50 rounded-lg">
            <AlertTriangle className="w-12 h-12 mb-4" />
            <p className="text-lg font-bold">Chyba při načítání menu</p>
            <p className="text-sm mb-6">Nepodařilo se nám získat data. Veřejná proxy služba může být dočasně nedostupná.</p>
            <button
              onClick={handleForceRefresh}
              className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 flex items-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Zkusit znovu
            </button>
          </div>
        );
      case LoadingState.SUCCESS:
      case LoadingState.WAITING_FOR_NEW_MENU:
        if (!menuData) {
            return (
                 <div role="status" className="flex flex-col items-center justify-center text-center p-8 text-gray-500">
                    <LoadingSpinner className="w-12 h-12 mb-4" />
                 </div>
            );
        }

        if (menuData.weekly_menu.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center text-center p-8 text-gray-500 bg-gray-50 rounded-lg">
                    <Info className="w-12 h-12 mb-4" />
                    <p className="text-lg font-bold">Menu není k dispozici</p>
                    <p className="text-sm">Pro tento týden nebylo na webu jídelny zveřejněno žádné menu.</p>
                </div>
            );
        }

        const dayOrder = ['Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek'];
        const menuMap = new Map(menuData.weekly_menu.map(item => [item.day_name, item.menu]));

        return (
          <div className="space-y-4">
            {dayOrder.map((dayName, index) => {
              const dayMenu = menuMap.get(dayName);
              if (!dayMenu) return null;
              
              const isToday = new Date().getDay() === (index + 1) % 7;
              return (
                 <MenuDayCard 
                    key={dayName} 
                    dayName={dayName} 
                    dayMenu={dayMenu} 
                    defaultOpen={isToday} 
                  />
              );
            })}
          </div>
        );
      default:
        return null;
    }
  };
  
  const bannerText = `Ceny jsou bez obalu (obal +${menuData?.packaging_fee_czk || 5} Kč). Zvýhodněné menu: Polévka + hlavní jídlo + nápoj za 155,- Kč.`;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Header
          weekInfo={weekInfo}
          lastUpdated={lastUpdated}
          onForceRefresh={handleForceRefresh}
          isPolling={loadingState === LoadingState.WAITING_FOR_NEW_MENU}
        />
        <Banner text={bannerText} className="bg-blue-100 text-blue-800 mb-6" />
        {renderWaitingBanner()}
        
        <main className="bg-white p-4 sm:p-6 rounded-xl shadow-md">
          {renderContent()}
        </main>
        
        <footer className="text-center text-gray-400 mt-8 text-sm">
          <p>Týdenní menu – Jídelna SUDOP</p>
        </footer>
      </div>
    </div>
  );
};

export default App;