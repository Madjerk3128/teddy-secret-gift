import React, { useEffect, useRef, useState } from 'react';

interface Stanza {
  id: string;
  lines: string[];
  highlight?: boolean;
  isDivider?: boolean;
  isFinalVerse?: boolean;
  isLoveFinale?: boolean;
}

const STANZAS: Stanza[] = [
  {
    id: 'opening',
    lines: ['🌸 EN THANGAME... 🌸'],
    highlight: true,
  },
  {
    id: 'moon',
    lines: [
      'Nilavidam ketten...',
      'Un mugathin azhagai',
      'Engirundhu kadan vaanginaai endru...',
      '',
      'Adhu vetkathil megathirkul',
      'Maraindhukondadhu... 🌙',
    ],
  },
  {
    id: 'flowers',
    lines: [
      'Pookkalidam ketten...',
      'Un punnagaiyai pola',
      'Eppadi malara katrukkondeergal endru...',
      '',
      'Avai badhil sollaamal',
      'Un paadhaiyil uthirndhu kidandhana... 🌷',
    ],
  },
  {
    id: 'rain',
    lines: [
      'Mazhaiyidam ketten...',
      'Un manadhai pola',
      'Eppadi ivvalavu menmaiyaaga pozhigiraai endru...',
      '',
      'Adhu sonnadhu...',
      '',
      '"Avalai paarthuthaan',
      'Naan anbai pozhiyave katrukkonden..." 🌧️💗',
    ],
    highlight: true,
  },
  {
    id: 'breeze',
    lines: [
      'Thendralidam ketten...',
      'Un arugil veesumbodhu',
      'Yen ivvalavu inimaiyaaga irukkiraai endru...',
      '',
      'Adhu methuvaaga sirithadhu...',
      '',
      '"Aval sirippin oru siru thulidhaan',
      'En isaiyaaga maarirukkiradhu..." 🍃',
    ],
  },
  {
    id: 'sky',
    lines: [
      'Vaanathidam ketten...',
      'Unnai pola oruthiyai',
      'Engae olithu vaithirukkiraai endru...',
      '',
      'Adhu natchathirangalai kaattiyadhu...',
      '',
      'Aanaal...',
      'Aththanai natchathirangalukku naduvilum',
      'Un kangalin oli mattum',
      'Thaniyaaga therindhadhu... ✨🥹',
    ],
  },
  {
    id: 'god',
    lines: [
      'Kadavulidam ketten...',
      'Iththanai azhagaana oru uyirai',
      'Eppadi padaithaai endru...',
      '',
      'Avar punnagaithaar...',
      '',
      '"Ivalai padaikkumbodhu',
      'En padaippugalil irundhellaam',
      'Konjam konjam azhagai eduthukkonden...',
      '',
      'Aanaal ivalukkena',
      'Thaniyaaga oru idhayathaiyum koduthen..." ❤️',
    ],
    highlight: true,
  },
  {
    id: 'realization',
    lines: [
      'Appodhudhaan purindhadhu...',
      '',
      'Nilavu unnai paarthu',
      'Than oliyai maraithukkondadhu...',
      '',
      'Pookkal un punnagaiyidam',
      'Thangal azhagai thotrana...',
      '',
      'Mazhai un anbu idam',
      'Than menmaiyai parikoduthadhu...',
      '',
      'Iyarkai unnai paarthu',
      'Thannai meendum rasikka thodangiyadhu...',
      '',
      'Kadavulkooda...',
      'Than padaippugalil',
      'Unnaippola innoru uyirai',
      'Meendum padaikka mudiyamal',
      'Unnai paarthu punnagaithaar... 🥹💗',
    ],
  },
  {
    id: 'heart',
    lines: [
      'Aanaal en thangame...',
      '',
      'Ivai anaithaiyum vida',
      'Enakku peridhaaga therivadhu',
      'Un azhago...',
      'Un punnagaiyo...',
      'Un kangalo alla...',
      '',
      'Eththanai murai vizhundhaalum',
      'Meendum sirikka therindha',
      'Un andha chinna manasudhaan... 🫂',
    ],
    highlight: true,
  },
  {
    id: 'brother-promise',
    lines: [
      'Ulagame unnai purindhukollaadha',
      'Oru naal vandhaalum...',
      '',
      'Un pakkathil',
      'Edhuvum pesaamal amarnthirukka',
      'Oru annan irukkiraan enbadhai',
      'Mattum marandhuvidaadhe...',
      '',
      'Nee sirikkumbodhu',
      'En ulagam azhagaagiradhu...',
      '',
      'Nee azhumbodhu',
      'Un kannirai thudaikka mudiyadha',
      'Andha iyalaamai kooda',
      'Ennai unnidam innum nerukkamaakkugiradhu...',
      '',
      'En vaazhvil kidaitha',
      'Azhagaana uravugalil',
      'Nee oruthi mattum alla...',
      '',
      'Nee oru thani ulagam... 🌍💗',
      '',
      'Eppodhum ippadiye iru...',
      '',
      'En chinna thangamaaga...',
      'En veettin santhoshamaaga...',
      'En vaazhvin azhagaana kavidhaiyaaga... 🥹🫂',
    ],
  },
  {
    id: 'final-divider',
    lines: ['━━━━━━━━━━━━━━━━━━━━━━━━', '🌙 THE FINAL VERSES 🌙'],
    isDivider: true,
    isFinalVerse: true,
  },
  {
    id: 'final-1',
    lines: [
      'Nilavaiyum thorkadiththavale...',
      'Iyarkaiyaiyum mounamaakkiyavale...',
      'Kadavulin padaippugalaiyum minjiyavale...',
    ],
    isFinalVerse: true,
  },
  {
    id: 'final-2',
    lines: ['Enakkenre kidaitha', 'En azhagaana thangame...'],
    isFinalVerse: true,
  },
  {
    id: 'final-3',
    lines: [
      'Unnai vida azhagaana',
      'Oru kavidhaiyai indha ulagathil',
      'Ennaal ezhudhave mudiyaadhu...',
    ],
    isFinalVerse: true,
  },
  {
    id: 'final-4',
    lines: [
      'Yenendraal...',
      '',
      'Naan ezhudhum ovvoru variyilum',
      'Vaarthaigalaaga varuvadhu nee...',
      'Unmaiyaaga iruppadhum nee...',
      'En idhayathil vaazhvadhum nee... 🥹❤️',
    ],
    isFinalVerse: true,
    highlight: true,
  },
  {
    id: 'love-finale',
    lines: ['I LOVE YOU SO MUCH,', 'EN THANGHA POOOVEY! 🧸💗'],
    isFinalVerse: true,
    isLoveFinale: true,
  },
];

interface PoemRevealProps {
  onEnterFinalVerses: () => void;
  onLoveFinaleExplosion: () => void;
  onStanzaReveal: () => void;
  onCompletePoem: () => void;
}

export const PoemReveal: React.FC<PoemRevealProps> = ({
  onEnterFinalVerses,
  onLoveFinaleExplosion,
  onStanzaReveal,
  onCompletePoem,
}) => {
  const [visibleCount, setVisibleCount] = useState(1);
  const [inFinalVerses, setInFinalVerses] = useState(false);
  const triggeredFinalRef = useRef(false);
  const triggeredExplosionRef = useRef(false);

  const isDone = visibleCount >= STANZAS.length;

  // Trigger final verses dimming & heart explosion
  useEffect(() => {
    const latest = STANZAS[visibleCount - 1];
    if (latest?.isFinalVerse && !triggeredFinalRef.current) {
      triggeredFinalRef.current = true;
      setInFinalVerses(true);
      onEnterFinalVerses();
    }
    if (latest?.isLoveFinale && !triggeredExplosionRef.current) {
      triggeredExplosionRef.current = true;
      onLoveFinaleExplosion();
    }
  }, [visibleCount, onEnterFinalVerses, onLoveFinaleExplosion]);

  const handleNext = () => {
    if (isDone) return;
    setVisibleCount((c) => Math.min(STANZAS.length, c + 1));
    onStanzaReveal();
  };

  return (
    <div
      className={inFinalVerses ? 'glass-dark' : 'glass-card'}
      style={{
        width: '100%',
        maxWidth: '640px',
        borderRadius: '30px',
        padding: 'clamp(1.35rem, 3.5vw, 2.3rem)',
        transition: 'background 1.2s ease, border-color 1.2s ease, color 1.2s ease',
        color: inFinalVerses ? '#ffeef6' : '#4a2c40',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        maxHeight: '78vh',
      }}
    >
      {/* Moon & Stars Header */}
      <div style={{ textAlign: 'center', borderBottom: '1px solid rgba(255,180,215,0.35)', paddingBottom: '1rem' }}>
        <div style={{ fontSize: '0.82rem', letterSpacing: '0.16em', opacity: 0.8, marginBottom: '0.35rem' }}>
          ✨ A LETTER WRITTEN IN LOVE ✨
        </div>
        <h2
          className="font-display"
          style={{
            fontSize: 'clamp(1.25rem, 3.2vw, 1.75rem)',
            fontWeight: 700,
            color: inFinalVerses ? '#ffb8dc' : '#8a2558',
            lineHeight: 1.35,
          }}
        >
          "En Thangathirkaaga... Oru Chinna Kavidhai" 🥹💗
        </h2>
      </div>

      {/* Scrollable Stanza Container */}
      <div
        className="poem-scroll"
        style={{
          overflowY: 'auto',
          paddingRight: '0.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.85rem',
        }}
      >
        {STANZAS.slice(0, visibleCount).map((stanza) => {
          if (stanza.isDivider) {
            return (
              <div
                key={stanza.id}
                className="animate-fade-up"
                style={{
                  textAlign: 'center',
                  padding: '0.75rem 0',
                  color: '#ffd1ea',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  fontSize: '0.98rem',
                }}
              >
                {stanza.lines.map((line, i) => (
                  <div key={i} style={{ marginTop: i > 0 ? '0.65rem' : 0 }}>
                    {line}
                  </div>
                ))}
              </div>
            );
          }

          if (stanza.isLoveFinale) {
            return (
              <div
                key={stanza.id}
                className="animate-fade-up"
                style={{
                  textAlign: 'center',
                  padding: '1.4rem 1rem',
                  borderRadius: '22px',
                  background:
                    'radial-gradient(circle, rgba(255, 92, 147, 0.28) 0%, rgba(196, 113, 237, 0.14) 100%)',
                  border: '1px solid rgba(255, 160, 205, 0.5)',
                  boxShadow: '0 0 36px rgba(255, 92, 147, 0.45)',
                }}
              >
                {stanza.lines.map((line, i) => (
                  <div
                    key={i}
                    className="font-display"
                    style={{
                      fontSize: 'clamp(1.3rem, 3.6vw, 1.85rem)',
                      fontWeight: 700,
                      color: '#ffffff',
                      textShadow: '0 0 18px rgba(255, 118, 178, 0.95)',
                      lineHeight: 1.45,
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            );
          }

          return (
            <div
              key={stanza.id}
              className="animate-fade-up font-poem"
              style={{
                padding: stanza.highlight ? '1rem 1.2rem' : '0.2rem 0.4rem',
                borderRadius: stanza.highlight ? '18px' : undefined,
                background: stanza.highlight
                  ? inFinalVerses
                    ? 'rgba(255, 140, 198, 0.14)'
                    : 'rgba(255, 224, 239, 0.45)'
                  : undefined,
                borderLeft: stanza.highlight ? '3px solid #ff6ea8' : undefined,
                fontSize: 'clamp(1.18rem, 2.8vw, 1.42rem)',
                fontWeight: 600,
                lineHeight: 1.72,
                letterSpacing: '0.01em',
              }}
            >
              {stanza.lines.map((line, i) =>
                line === '' ? (
                  <div key={i} style={{ height: '0.65rem' }} />
                ) : (
                  <p key={i}>{line}</p>
                )
              )}
            </div>
          );
        })}
      </div>

      {/* Controls at bottom of poem */}
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.4rem' }}>
        {!isDone ? (
          <button
            type="button"
            onClick={handleNext}
            className="magical-btn"
            style={{ padding: '0.65rem 1.4rem', fontSize: '0.85rem' }}
          >
            Next Verse ✨ ({visibleCount}/{STANZAS.length})
          </button>
        ) : (
          <button
            type="button"
            onClick={onCompletePoem}
            className="magical-btn animate-heartbeat"
          >
            💗 Forever Your Teddy →
          </button>
        )}
      </div>
    </div>
  );
};
