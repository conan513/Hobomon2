# Csövimon TCG Kártya- és Ritkaság Specifikáció

Ez a dokumentum rögzíti a játékban használt **8 modern (Scarlet & Violet alapú) ritkasági kategória + 3 Reverse Holo variáció** (= összesen **11 kártyaváltozat**) pontos grafikai, rétegzési és technikai szabályait. Új Csövimon, új illusztráció vagy új ritkasági hatás felvételekor ez a mérvadó útmutató.

---

## 1. Hányféle képet kell megrajzolni egy Csövimonhoz?

A rendszer **zero-redraw** (újrarajzolás-mentes) elven működik: **nem kell** minden ritkasághoz külön lerajzolni a karaktert.

| Szint | Mit kell megrajzolni | Kötelező? | Megjegyzés |
| --- | --- | --- | --- |
| **Alap sprite / karakter** | **1 db átlátszó hátterű karaktergrafika** (vagy `CreatureSprite` / `DetailedStarterSprite`) | **Kötelező** | Ebből a rendszer automatikusan előállítja mind a **11 kártyavariációt** CSS/SVG szűrőkkel, maszkokkal, textúrákkal és 3D paralaxszal. |
| **Képablakos illusztráció** (`STATIC_TCG_CARD_ART`) | **1 db 16:10 / fekvő festett jelenet** (pl. `tcg_art_*.jpg`, a karakter **középen** áll) | Opcionális | Használható C/U/R/RH/RR és Full Art lapokon is. Jelenleg a 3 kezdőhöz van (`szotyis_sanyi`, `aluljaro_arpi`, `flakonos_feri`). |
| **Külön háttér + karakter réteg (profi paralax)** | **1 db háttér (karakter nélkül)** + **1 db átlátszó PNG karakter** | Opcionális (ajánlott bővítésnél) | Az arany csillagos (**IR / SIR / HR**) lapokon így teljes, ghosting-mentes 3D paralax térérzet adható. Ha nincs külön háttér, a rendszer automatikusan procedurális háttérrel (vagy a festett JPG maszkolt előtér-kivágásával) működik. |

> **Összefoglalva:** Egy új Csövimonhoz minimum **1 alap karakterrajz** elég; a legmagasabb vizuális minőséghez (festett kártyákhoz) maximum **2 réteg** kell (**háttér + átlátszó karakter**), **NEM 11 külön rajz**.

---

## 2. A 8 fő ritkaság + 3 Reverse Holo (összesen 11 változat)

Forrás: `src/data/tcgRarity.ts` (`TCG_RARITY_META`).

| # | Ritkaság (`id`) | Rövid | Jel | Súly / 1000 | Sorszám | Keret / elrendezés | Fólia & Textúra | 3D Paralax |
| --- | --- | --- | --- | ---: | --- | --- | --- | :---: |
| 1 | **Common** (`common`) | `C` | `●` (fekete) | 480 | `X/151` | Standard ezüst/szürke keret | Teljesen **matt** | — |
| 2 | **Uncommon** (`uncommon`) | `U` | `◆` (fekete) | 260 | `X/151` | Standard keret, finom belső perem | Teljesen **matt** | — |
| 3 | **Rare** (`rare`) | `R` | `★` (fekete) | 130 | `X/151` | Standard keret (matt) | **Csak a képablak hátterében (a karakter nem holós!)**: irizáló diffrakciós fólia (magenta/cián/arany) + clearcoat tükröződés — sprite-oknál a karakter mögött, festett JPG-nél középen teljesen kimaszkolva | — |
| 4–6 | **Reverse Holo** (`common` / `uncommon` / `rare` + `isReverseHolo`) | `RH` | jel + `RH` | 22% / 22% / 18% esély | `X/151` | Csillogó külső szegély (ikonok **nélkül**!) | **A kép/sprite szigorúan matt!** Csak a belső kártyafelület csillog + rejtett 3×2-es Csövimon szimbólumrács | — |
| 7 | **Double Rare** (`double_rare`) | `RR` | `★★` (fekete) | 65 | `X/151` | Modern `ex` badge, kiugró karakter | Átlós fémes ezüst-holo csillogás (`.tcg-ex-star-foil`, **pöttymentes**) | — |
| 8 | **Ultra Rare** (`ultra_rare`) | `UR` | `★★` (ezüst) | 32 | `>151/151` (+0) | **Full Art** ezüst `ex` | Teljes lapos holo + átlós dombornyomott textúra (`.tcg-etched-texture`) | — |
| 9 | **Illustration Rare** (`illustration_rare`) | `IR` | `★` (arany) | 18 | `>151/151` (+12) | **Full-Bleed** művészi lap (nincs `ex`) | Sima fényes szivárvány holo (`.tcg-ir-holo-overlay`, **textúra nélkül**) | **Igen** |
| 10 | **Special Illustration Rare** (`special_illustration_rare`) | `SIR` | `★★` (arany) | 10 | `>151/151` (+24) | **Full-Bleed** alternatív `ex` | Prizmás szivárvány holo (`.tcg-sir-prism-overlay`, **pöttymentes**) + koncentrikus guilloché domborítás (`.tcg-sir-etched-texture`) | **Igen + süllyesztett etching** |
| 11 | **Hyper Rare** (`hyper_rare`) | `HR` | `★★★` (arany) | 5 | `>151/151` (+36) | **Full-Bleed 24K Gold** `ex` | **A karakter nem csillog**, körülötte minden erősen holós: csiszolt 24K arany keret + finom átlós gravírtextúra (`.tcg-gold-etched-texture`) + arany + prizmatikus (cián/magenta/lila/smaragd) diffrakciós fólia + clearcoat középen kimaszkolva (`.tcg-gold-foil-overlay`, **pöttymentes**) | **Nem** (sík dombornyomott lap) |

---

## 3. Vizuális és CSS/SVG szabályok (mi működik, mit NE tegyünk vissza)

Forrás: `src/index.css` és `src/components/CsovimonTcgCard.tsx`.

### 3.1. Interaktivitás (auto-animáció tilalma)
- **Tilos** automatikusan futó holo-csík animáció (`tcg-holo-animated` nem használatos a kártyákon).
- Minden holo eltolás, fénycsík, Reverse Holo rejtett minta-kiemelés és 3D paralax **kizárólag egér-döntésre / húzásra (pointer tilt / drag)** reagál. Nyugalomban a lap stabil, mégis olvashatóan felismerhető a ritkasága.
- **A move-ok és UI elemek soha nem holóznak** (a Gold lapon sem!): a teljes lapos fólia (`z-[5]`), a dombornyomott textúra (`z-[6]`) és a pointer fénycsík (`z-[7]`) szigorúan a fejléc, HP, képkeret, támadások és lábléc (`z-10`) **mögött** ülnek. A Gold lap UI lapjai átlátszatlan szatén arany hátteret kapnak, hogy a holo ne üssön át a szövegen.

### 3.2. Rare (`★`) – `.tcg-rare-art-holo` / `.tcg-rare-art-holo-bg`
- **Irizáló diffrakciós fólia** elmozduló **magenta (`#f43f8e`), cián (`#22d3ee`) és arany (`#facc15`)** spektrális fényekkel + egy éles átlós **clearcoat** (lakkréteg) tükröződéssel.
- **A karakter soha nem kap holo-effektet (és nem világít a körvonala):**
  - Átlátszó hátterű sprite-oknál a fólia **közvetlenül a karakter mögé** kerül (`.tcg-rare-art-holo-bg`, maszk nélkül, teljes háttércsillogás).
  - Festett JPG illusztrációnál (`STATIC_TCG_CARD_ART`) a fólia a képre kerül, de **középen teljesen átlátszó kivágást** kap (`ellipse 22% 46% at 50% 56%`, `transparent 0%..56%` → `1.0` szél), így a karakter tiszta és éles marad, csak a környezete csillog.
- **Kerülendő:** függőleges vonalkódszerű `90deg` csíkok, a karaktert kiégető vakító `color-dodge` réteg és a karakter körüli kék `drop-shadow` glória.

### 3.3. Reverse Holo (`RH`) – `.tcg-reverse-holo-*`
- A **kép / sprite szigorúan matt** (`getRaritySpriteFilter` `isReverseHolo` esetén `undefined`-ot ad vissza).
- A **külső keretre** csak `.tcg-reverse-holo-border` kerül — **szimbólum ikonokat tilos a külső keretre tenni**, különben kilógnak és eltörnek a keret szélénél!
- A **rejtett Csövimon szimbólumok** (`.tcg-reverse-holo-emblems`) kizárólag a **belső kártyafelületre** (`overflow-hidden`, `z-[2]`, a képablak és a szövegek mögé) kerülnek:
  - **180×120 SVG, 3×2-es, egymásba nem lógó rács** (6 ikon): gyűrött sörösdoboz, bevásárlókocsi, cigi, PET palack, galamb, söröskupak.
  - **Mask arány (3:2)**: normál `132×88px` (aranyosan skálázva `renderScale`-lel), mini `72×48px`.
  - **Alpha-mask szabály**: a kivágásokat (pl. címke, filter, dobozgyűrődés) **átlátszó hézagokkal** kell rajzolni, **nem** `fill="#fff"`-fel (az alpha maskban a fehér ugyanúgy átlátszatlan, mint a fekete!).
  - Visszafogott opacitás: nyugalmi `0.16`, mozgatás közben `0.62` (hogy a támadások szövege végig olvasható maradjon).

### 3.4. RR / SIR / Gold – Pöttymentes fémes fólia
- `.tcg-ex-star-foil` (RR), `.tcg-sir-prism-overlay` (SIR), `.tcg-gold-foil-overlay` (HR): kizárólag sima átlós `linear-gradient` csíkok (`mix-blend-mode: screen` / `color-dodge`).
- **Kerülendő:** ismétlődő apró `radial-gradient` pöttyök (polka-dot hatást keltenek csempézve).

### 3.5. `IR` és `SIR` – 3D Paralax rétegrend
Az `isGoldStar = isIr || isSir` kártyák kapják a többrétegű térbeli hatást (`normX`, `normY` ∈ `[-1, 1]` a `tilt` / `dragState` alapján). A **Hyper Rare (Gold / `★★★`)** lap **szándékosan sík (nem 3D-s)**, és a fólia középről ki van maszkolva, hogy a karakter tiszta maradjon, miközben körülötte minden csillog.

| Réteg | Eltolás (`normX`, `normY`) | Skála | Szerep |
| --- | --- | --- | --- |
| **Layer 0 — Mély háttér** | `(-14px, -10px) * s` | `1.14` (JPG) / `1.12` (grad) | Ellenkező irányba csúszó mély háttér (nincs üres perem a széleken) |
| **Layer 1 — Középtéri fény** | `(-6px, -4px) * s` | `1.12` | Sugárirányú fénycsíkok és lágy aura a háttér és karakter között |
| **Layer 2 — Előtér Csövimon** | `(+12px, +9px) * s` (sprite) / `(+7px, +5px) * s` (JPG maszk) | `1.0 → 1.04` (sprite) / `1.14 → 1.165` (JPG) | Előre emelkedő karakter elmozduló dinamikus `drop-shadow` árnyékkal |
| **Layer 3 — Előtér fénycsík** | `(+18px, +12px) * s` | `inset: -10%` | Finom, áttetsző clearcoat tükröződés a karakter előtt |
| **Etched textúra** (`SIR`) | `(-3px, -2px) * s` | `1.04` | Süllyesztett domborítás-érzet a fólia alatt |

> **Fontos:** A `CreatureSprite` wrapperére **ne** tegyük rá még egyszer az `artFilter`-t, mert a sprite már önmagában alkalmazza a `rarity` szűrőjét — a wrapperen csak a dinamikus `fgDropShadow` maradjon.

---

## 4. Hogyan vegyünk fel új Csövimon kártyaképet?

1. **Sprite-only (leggyorsabb):** add hozzá a fajt a `src/data/creatures.ts`-hez és biztosítsd a `CreatureSprite` / `DetailedStarterSprite` rajzolását — mind a 11 kártyaváltozat automatikusan működik.
2. **Egyedi festett kártyakép (`STATIC_TCG_CARD_ART`):**
   - Helyezd el a képet a `src/assets/images/` mappában (`tcg_art_<species_id>.jpg` vagy `.webp`).
   - A karakter legyen **középen**, jól látható fej-váll-test aránnyal (a Rare center-maszk és a gold-star paralax kivágás is középre, `50%` körülre igazodik).
   - Importáld és regisztráld a `STATIC_TCG_CARD_ART` mapban (`src/components/CsovimonTcgCard.tsx`).
3. **Ellenőrzés a nézegetőben:** nyisd meg a főmenü **Csövimonok** nézetét → kattints a kártyán a **`11×`** gombra → nézd át a **Kártya**, **Variációk (11)** és **Sprite-ok** füleken (ellenőrizd külön a `Rare`, `Reverse Holo`, `RR`, `UR`, `IR`, `SIR` és `HR` megjelenést, valamint döntve/húzva a 3D paralaxot!).

---

## 5. Érintett fájlok gyors térképe

- `src/data/tcgRarity.ts` – 8 ritkasági szint metaadatai, súlyok, sorszámok, sprite filterek.
- `src/components/RarityBadge.tsx` – szimbólumok (`●`, `◆`, `★`, `★★`, `★★★`), jelvények, sprite FX.
- `src/components/CsovimonTcgCard.tsx` – kártya felépítés, `STATIC_TCG_CARD_ART`, Reverse Holo elhelyezés, 3D paralax rétegek.
- `src/index.css` – `.tcg-rare-art-holo`, `.tcg-reverse-holo-*`, `.tcg-ex-star-foil`, `.tcg-ir-holo-overlay`, `.tcg-sir-prism-overlay`, `.tcg-gold-foil-overlay`, `.tcg-*-etched-texture`.
- `src/components/TcgCardZoomOverlay.tsx` – nagyított nézegető (`Kártya`, `Variációk (11)`, `Sprite-ok`).
- `src/components/TitleStarterScreen.tsx` és `src/components/CsovidexView.tsx` – galéria / gyűjtőalbum ritkasági szűrőkkel.
