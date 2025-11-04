# Týdenní menu – Jídelna SUDOP

Chytrý a moderní prohlížeč jídelního lístku pro Jídelnu SUDOP. Aplikace poskytuje vždy aktuální menu v přehledné a snadno použitelné formě.

## 🌟 Klíčové funkce

- **Okamžité zobrazení**: Díky lokální mezipaměti se menu načte bleskově
- **Automatická aktualizace**: Aplikace automaticky detekuje nový týden a stahuje aktuální menu
- **Inteligentní parsování**: Odolné vůči změnám ve struktuře zdrojové webové stránky
- **Přehledné rozhraní**: Menu rozdělené do rozbalovacích karet pro jednotlivé dny
- **Offline-first přístup**: Data se ukládají lokálně a aktualizují na pozadí

## 🚀 Jak to funguje

1. **Stahování dat**: Aplikace stahuje HTML kód z [jidelnasudop.cz/menu](https://jidelnasudop.cz/menu/) pomocí CORS proxy
2. **Inteligentní parsování**: Automaticky vyhledává dny v týdnu a přiřazuje k nim jídla (polévky, hlavní chody)
3. **Mezipaměť**: Poslední načtené menu se ukládá do prohlížeče pro okamžité zobrazení
4. **Automatická aktualizace**: Když začne nový týden, aplikace se automaticky pokouší načíst nové menu každých 30 minut

## 📦 Lokální spuštění

**Požadavky:** Node.js 18+

1. Nainstalujte závislosti:
   ```bash
   npm install
   ```

2. Spusťte vývojový server:
   ```bash
   npm run dev
   ```

3. Otevřete prohlížeč na `http://localhost:3000`

## 🌐 Nasazení na Vercel

1. Nahrajte projekt na GitHub
2. Přihlaste se do [Vercel](https://vercel.com)
3. Klikněte na "New Project"
4. Importujte váš GitHub repozitář
5. Vercel automaticky detekuje Vite konfiguraci a nasadí aplikaci

Alternativně můžete použít Vercel CLI:
```bash
npm i -g vercel
vercel
```

## 🛠️ Technologie

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **DOMParser API** - HTML parsing
- **LocalStorage API** - Mezipaměť

## 📝 Poznámky

- Aplikace nevyžaduje API klíče ani backend
- Používá veřejné CORS proxy služby pro přístup k menu
- Data se ukládají pouze lokálně v prohlížeči uživatele
- Žádná analytika ani sledování

## 🔧 Build pro produkci

```bash
npm run build
```

Výstup bude v adresáři `dist/` a bude připravený k nasazení.
