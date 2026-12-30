# Csövimon: Blaha Krónikák

## Helyi futtatás

### Szükséges eszközök

- Node.js 24 LTS vagy újabb (a szerver a beépített `node:sqlite` modult használja)
- npm, amely a Node.js telepítőjével érkezik

### Első indítás

```powershell
npm install
npm run dev
```

Ez elindítja a játék szerverét és a fejlesztői felületet. Böngészőben nyisd meg a `http://localhost:3000` címet. A szerver automatikusan létrehozza a `data/csovimon.sqlite` adatbázist; ebben vannak a fiókok, mentések és online játékadatok.

A port alapértelmezés szerint `3000`. Másik porthoz PowerShellben használd:

```powershell
$env:PORT = '3001'
npm run dev
```

### Éles mód helyben

```powershell
npm run build
npm start
```

Az éles mód a `dist` mappából szolgálja ki a játékot, és ugyanazt az alapértelmezett `http://localhost:3000` címet használja.

### Hasznos parancsok

- `npm run build` – kliens összeállítása a `dist` mappába
- `npm run lint` – TypeScript ellenőrzés
- `npm run clean` – generált build fájlok törlése

Az adatbázis a `data` mappában marad a build takarításakor. A `data` mappa nincs verziókezelésben.

### Kártya- és ritkaság specifikáció

- [`docs/CSOVIMON_TCG_CARD_SPEC.md`](docs/CSOVIMON_TCG_CARD_SPEC.md) – a 8 ritkasági kategória + 3 Reverse Holo (összesen 11 változat) pontos rajzolási, fólia-, Reverse Holo ikon- és 3D paralax szabályai bővítéshez.

