# Návod na nasazení aplikace

## Příprava projektu pro GitHub

1. **Inicializujte Git repozitář** (pokud ještě není):
   ```bash
   git init
   ```

2. **Přidejte všechny soubory**:
   ```bash
   git add .
   ```

3. **Vytvořte první commit**:
   ```bash
   git commit -m "Initial commit: Týdenní menu – Jídelna SUDOP"
   ```

4. **Vytvořte repozitář na GitHubu**:
   - Přejděte na [github.com](https://github.com)
   - Klikněte na "New repository"
   - Zadejte název (např. "jidelna-sudop-menu")
   - Ponechte "Public" (nebo zvolte "Private")
   - NEVYBÍREJTE "Initialize with README" (už ho máte)
   - Klikněte "Create repository"

5. **Propojte lokální repozitář s GitHubem**:
   ```bash
   git remote add origin https://github.com/VAS_UZIVATEL/jidelna-sudop-menu.git
   git branch -M main
   git push -u origin main
   ```

## Nasazení na Vercel

### Varianta A: Přes webové rozhraní (doporučeno)

1. **Přihlaste se na Vercel**:
   - Jděte na [vercel.com](https://vercel.com)
   - Přihlaste se pomocí GitHub účtu

2. **Importujte projekt**:
   - Klikněte na "Add New..." → "Project"
   - Vyberte váš GitHub repozitář
   - Klikněte "Import"

3. **Konfigurace** (měla by být automatická):
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Deploy**:
   - Klikněte "Deploy"
   - Počkejte 1-2 minuty
   - Aplikace bude dostupná na URL typu `https://jidelna-sudop-menu.vercel.app`

### Varianta B: Přes Vercel CLI

1. **Nainstalujte Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Přihlaste se**:
   ```bash
   vercel login
   ```

3. **Nasaďte aplikaci**:
   ```bash
   vercel
   ```

   Postupujte podle pokynů v terminálu.

4. **Pro produkční nasazení**:
   ```bash
   vercel --prod
   ```

## Co dělat po nasazení

1. **Otestujte aplikaci** na poskytnuté URL
2. **Zkontrolujte konzoli prohlížeče** na případné chyby
3. **Ověřte funkčnost**:
   - Načtení menu
   - Rozbalovací karty
   - Tlačítko "Vynutit obnovu"
   - Mezipaměť (zavřete a znovu otevřete aplikaci)

## Automatické nasazení

Po propojení s Vercelem se každý push do `main` větve automaticky nasadí:

```bash
git add .
git commit -m "Popis změn"
git push
```

Vercel automaticky:
- Stáhne změny
- Nainstaluje závislosti
- Provede build
- Nasadí novou verzi

## Řešení problémů

### Build selhává na Vercelu

1. Zkontrolujte, že `npm run build` funguje lokálně
2. Ověřte Node.js verzi v `package.json` (přidejte `"engines": {"node": ">=18"}`)
3. Zkontrolujte logy na Vercel Dashboard

### CORS proxy nefunguje

- Aplikace používá 3 různé proxy služby s automatickým přepínáním
- Pokud všechny selžou, může to být dočasný výpadek služeb
- Zkuste "Vynutit obnovu" později

### Menu se nenačte

1. Otevřete DevTools (F12)
2. Zkontrolujte Console pro chybové zprávy
3. Zkontrolujte Network záložku pro selhané požadavky
4. Vymažte cache prohlížeče

## Vlastní doména

1. V Vercel Dashboard → Settings → Domains
2. Přidejte svou doménu
3. Nastavte DNS záznamy dle instrukcí Vercel
4. Počkejte na propagaci DNS (může trvat až 24 hodin)

## Monitoring

Vercel poskytuje:
- Analytics (návštěvnost)
- Error tracking
- Performance metrics

Dostupné na Dashboard po nasazení.
