import React, { useState } from 'react';
import { TypeChartView } from './TypeChartView';

interface GuideViewProps {
  onResetGame: () => void;
}

export const GuideView: React.FC<GuideViewProps> = ({ onResetGame }) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="pb-4 border-b border-slate-800">
        <h2 className="font-pixel text-xl sm:text-2xl text-amber-300">
          Aluljáró Túlélési Kézikönyv &amp; Szabályok
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Minden, amit a befogó italokról, a magyar kriptidekről és a ★ Csillogó (Shiny) színváltozatokról tudni érdemes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-[#18202c] border-2 border-slate-700 p-5 space-y-2.5">
          <h3 className="font-pixel text-base text-amber-300">
            01. Befogási Ranglétra (Csalik)
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Harc közben először sebezve gyengítsd le a vad lényt sárga vagy piros HP-sávig, majd nyisd meg a <strong>SZATYOR</strong> menüt:
          </p>
          <ul className="text-xs text-slate-300 space-y-1.5 pt-1">
            <li>
              <strong>Marék Aprópénz (1.0x)</strong> · Kezdő aluljáró lényekhez
            </li>
            <li>
              <strong>Házi Töltött Cigi (1.65x)</strong> · Buszmegállók kedvence
            </li>
            <li>
              <strong>Kőbányai &amp; Koccintós Szett (2.35x)</strong> · Megbízható középkategória
            </li>
            <li>
              <strong>Fütyülős Mézes Barack (3.4x)</strong> · Nevesített hungarikum pálinka
            </li>
            <li>
              <strong>Zwack Unicum Szilva (4.8x)</strong> · Elit gyógynövénylikőr, kriptidekre is
            </li>
            <li>
              <strong>6 Puttonyos Tokaji Aszú (100%)</strong> · Garantált mester-befogás bármire!
            </li>
          </ul>
        </section>

        <section className="bg-[#18202c] border-2 border-slate-700 p-5 space-y-2.5">
          <h3 className="font-pixel text-base text-amber-300">
            02. Magyar Kriptid Legendások (14 db) &amp; 150 Faj
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            A négy ősi és városi magyar kriptid saját lila-arany oltárral rendelkezik a térképen, továbbá <strong>10 további ritka népi kriptid</strong> (pl. Hanyistók, Markoláb, Ludvérc, Csodaszarvas) kóborol a vadonban az összesen <strong>150 faj</strong> (1, 2 és 3 lépcsős evolúciós láncok) között:
          </p>
          <ul className="text-xs text-slate-300 space-y-1.5 pt-1">
            <li>
              <strong>Kőbányai Szopófantom (Lv. 15)</strong> · Kőbánya-Alsó északkeleti sikátorában
            </li>
            <li>
              <strong>Rézfaszú Bagoly (Lv. 16)</strong> · Hortobágy északnyugati Odvas Rézfájánál
            </li>
            <li>
              <strong>Mátrai Farkasember (Lv. 17)</strong> · Mátrai Kékes-Gerinc északi sziklájánál
            </li>
            <li>
              <strong>Balatoni Harcsaszörny (Lv. 18)</strong> · Tihanyi-Öböl nádas stégjénél
            </li>
          </ul>
        </section>

        <section className="bg-[#18202c] border-2 border-slate-700 p-5 space-y-2.5 md:col-span-2">
          <h3 className="font-pixel text-base text-amber-300">
            03. 18 Típus &amp; Teljes Hatékonysági Táblázat (Type Chart)
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            A játék 18 egyedi, ebbe a világba illő típust használ a klasszikus 18×18-as erőviszonyok szerint (<strong>STAB bónusz: 1.5×</strong>, kettős típusú lényeknél akár <strong>4×</strong> vagy <strong>¼×</strong> sebzéssel és <strong>0×</strong> immunitással). Kattints bármelyik típusra vagy vigyed rá az egeret a táblázat celláira!
          </p>
          <div className="pt-2">
            <TypeChartView />
          </div>
        </section>

        <section className="bg-[#18202c] border-2 border-slate-700 p-5 space-y-2.5">
          <h3 className="font-pixel text-base text-amber-300">
            04. ★ Csillogó (Shiny) Színváltozatok
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Minden vad találkozáskor (és még a Kriptid-oltároknál is!) esély van arra, hogy a lény <strong>★ Csillogó (Shiny)</strong> színben jelenjen meg, csillagszóró effekttel és egyedi arany, smaragd vagy ametiszt ruházattal.
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Alap esély: <strong>~8.3% (1:12)</strong>. A Nemzeti Dohányboltban megvehető <strong>Szerencsepatkó Sorsjeggyel</strong> ez állandóan <strong>25%-ra (1:4)</strong> emelkedik!
          </p>
        </section>
      </div>

      {/* Save Reset Zone */}
      <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-pixel text-sm text-slate-200">Automatikus Mentés &amp; Újrakezdés</h3>
          <p className="text-xs text-slate-400">
            A játék minden lépést, befogott lényt és forintot automatikusan ment a böngésződbe.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-4 py-2 bg-slate-800 hover:bg-red-950 text-red-300 border border-red-800/60 text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Mentés Törlése &amp; Új Játék
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-amber-300">Biztosan új kalandot kezdesz?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                onResetGame();
              }}
              className="px-3 py-1.5 bg-red-700 hover:bg-red-600 text-white text-xs font-semibold whitespace-nowrap"
            >
              Igen, Törlés
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs whitespace-nowrap"
            >
              Mégse
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
