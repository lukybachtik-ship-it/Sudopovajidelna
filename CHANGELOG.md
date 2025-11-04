# Changelog

## Oprava pro nasazení na Vercel (2025-01-04)

### Opraveno
- **Importy bez přípon**: Odstraněny `.ts` a `.tsx` přípony z importů pro kompatibilitu s Vite buildem
  - `App.tsx` - opraveny všechny importy
  - `components/Header.tsx` - opraven import dateUtils a Icons
  - `components/MenuDayCard.tsx` - opraveny importy types a Icons
  - `services/parserService.ts` - opraveny importy types a dateUtils

### Build
- ✅ Build úspěšně prochází
- ✅ Velikost produkčního balíčku: ~209 KB (gzip: ~66 KB)
- ✅ Připraveno pro nasazení na Vercel

## Hlavní opravy aplikace (2025-01-04)

### Přidáno
- **Nový parser pro Elementor strukturu**: Aplikace nyní správně parsuje menu ze stránky jidelnasudop.cz
  - Detekce záložek pro jednotlivé dny
  - Parsování tabulek s jídly
  - Podpora pro Elementor price-list komponenty
  - Fallback na původní metodu parsování

- **Multi-proxy řešení**: Tři různé CORS proxy s automatickým failoverem
  - api.allorigins.win/raw
  - api.codetabs.com/v1/proxy
  - corsproxy.io

- **Konfigurace pro nasazení**:
  - `vercel.json` - konfigurace pro Vercel
  - `NASAZENI.md` - detailní návod na nasazení
  - Aktualizovaný `README.md`

### Odstraněno
- `geminiService.ts` - nepoužívaný soubor
- `metadata.json` - nepoužívaný soubor
- Odkazy na Gemini API z `vite.config.ts`

### Opraveno
- Parser nyní správně čte Elementor tabulky místo `<p>` elementů
- CORS proxy s lepší spolehlivostí díky multiple fallbacks
- HTML struktura v `index.html` - vyčištěny inline styly a importmapy
- `.gitignore` - přidány .env soubory

### Technické detaily
- Aplikace nyní používá aktuální týden jako výchozí (web jídelny nemá zobrazené datum)
- Robustní error handling s retry mechanismem
- Konzolové logy pro debugging
