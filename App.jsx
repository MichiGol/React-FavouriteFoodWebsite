import { useCallback, useEffect, useRef, useState } from 'react';

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=EB+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Jost:wght@200;300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { background: #F9F5EE; }

  @keyframes kenBurns {
    0%   { transform: scale(1.08) translate(0px, 0px); }
    100% { transform: scale(1.18) translate(-12px, -6px); }
  }
  @keyframes kenBurnsAlt {
    0%   { transform: scale(1.10) translate(0px, 0px); }
    100% { transform: scale(1.20) translate(10px, 8px); }
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(22px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  .hero-photo {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    will-change: transform;
  }
  .ken-burns-a { animation: kenBurns 8s ease-out forwards; }
  .ken-burns-b { animation: kenBurnsAlt 8s ease-out forwards; }

  .hero-eyebrow  { animation: slideUp 0.7s 0.3s ease both; }
  .hero-title    { animation: slideUp 0.8s 0.5s ease both; }
  .hero-note     { animation: slideUp 0.7s 0.75s ease both; }
  .hero-cta      { animation: fadeIn 0.8s 1s ease both; }

  .gallery-card {
    transition: transform 0.55s cubic-bezier(0.23, 1, 0.32, 1);
  }
  .gallery-card:hover { transform: scale(1.025); }
  .gallery-card:hover .card-photo { transform: scale(1.06); }
  .card-photo { transition: transform 0.65s cubic-bezier(0.23, 1, 0.32, 1); }
  .gallery-card:hover .card-reveal { opacity: 1; transform: translateY(0); }
  .card-reveal {
    opacity: 0;
    transform: translateY(10px);
    transition: opacity 0.4s 0.05s ease, transform 0.4s 0.05s ease;
  }

  @keyframes progressBar {
    from { width: 0%; }
    to   { width: 100%; }
  }
  .progress-fill { animation: progressBar 6s linear forwards; }

  .grain {
    position: fixed;
    inset: 0;
    z-index: 999;
    pointer-events: none;
    opacity: 0.032;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.72' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    background-size: 220px;
  }

  .nav-arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: rgba(255,255,255,0.1);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.18);
    color: white;
    width: 52px;
    height: 52px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.25s, border-color 0.25s;
    font-size: 18px;
    z-index: 20;
  }
  .nav-arrow:hover {
    background: rgba(255,255,255,0.22);
    border-color: rgba(255,255,255,0.4);
  }
  .nav-left  { left: 28px; }
  .nav-right { right: 28px; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #F9F5EE; }
  ::-webkit-scrollbar-thumb {
    background: #C9A87A;
    border-radius: 4px;
  }
`;

const DISHES = [
  {
    id: 1,
    title: 'Boeuf Bourguignon',
    subtitle: 'Bourgogne, France',
    flag: 'FR',
    heroPhoto: 'https://th.bing.com/th/id/R.65d8b69a7d12fd2527409c9d4fb537ab?rik=bX%2FuMRkMv48HfA&pid=ImgRaw&r=0',
    galleryPhoto: 'https://th.bing.com/th/id/R.65d8b69a7d12fd2527409c9d4fb537ab?rik=bX%2FuMRkMv48HfA&pid=ImgRaw&r=0',
    soulNote:
      'The dish that made me fall in love with French cooking - ordered on a rainy evening in Lyon. I was never the same after.',
    heroQuote: 'A Sunday in Burgundy, rendered edible.',
    accent: '#6B1E2E',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(0,20,80,0.22) 100%),
      linear-gradient(to right, rgba(0,35,112,0.28) 0%, transparent 28%, transparent 72%, rgba(200,16,46,0.28) 100%)
    `,
    pairWith: 'Cote de Nuits',
    cookTime: '3-4 hrs',
    flavorNotes: ['Rich', 'Earthy', 'Winey', 'Umami'],
    kenBurnsClass: 'ken-burns-a',
    recipeUrl: 'https://www.recipetineats.com/beef-bourguignon-beef-burgundy/',
  },
  {
    id: 2,
    title: 'Pizza Napoletana',
    subtitle: 'Napoli, Italy',
    flag: 'IT',
    heroPhoto:
      'https://th.bing.com/th/id/R.32eb1934767bed0651f4db08ed4663d4?rik=XuaLWJYEoHvjow&riu=http%3a%2f%2fwww.agrodolce.it%2fwp-content%2fuploads%2f2016%2f01%2fpizza-napoletana-min.jpg&ehk=4GK2lO9Hc2jAJIfY9ycS%2fOPdUr7I3uPkbDpx44SZZLk%3d&risl=&pid=ImgRaw&r=0',
    galleryPhoto:
      'https://th.bing.com/th/id/R.32eb1934767bed0651f4db08ed4663d4?rik=XuaLWJYEoHvjow&riu=http%3a%2f%2fwww.agrodolce.it%2fwp-content%2fuploads%2f2016%2f01%2fpizza-napoletana-min.jpg&ehk=4GK2lO9Hc2jAJIfY9ycS%2fOPdUr7I3uPkbDpx44SZZLk%3d&risl=&pid=ImgRaw&r=0',
    soulNote:
      'Ate this standing outside a closet-sized pizzeria on Via dei Tribunali. No table, no cutlery. Best pizza of my life.',
    heroQuote: 'Perfection born from 900C and restraint.',
    accent: '#C0392B',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(0,60,0,0.20) 100%),
      linear-gradient(to right, rgba(0,100,40,0.26) 0%, transparent 26%, transparent 74%, rgba(200,30,20,0.26) 100%)
    `,
    pairWith: 'Lacryma Christi',
    cookTime: '90 secs',
    flavorNotes: ['Tangy', 'Smoky', 'Fresh', 'Milky'],
    kenBurnsClass: 'ken-burns-b',
    recipeUrl: 'https://www.notintheguidebooks.com/local-insights/recipes/authentic-pizza-napoletana-recipe/',
  },
  {
    id: 3,
    title: 'Wiener Schnitzel',
    subtitle: 'Vienna, Austria',
    flag: 'AT',
    heroPhoto: 'https://images.unsplash.com/photo-1599921841143-819065a55cc6?w=1800&q=90&fit=crop',
    galleryPhoto: 'https://images.unsplash.com/photo-1599921841143-819065a55cc6?w=900&q=85&fit=crop&crop=center',
    soulNote:
      'The first plate I had near the Naschmarkt was impossibly light and crisp - just lemon, parsley, and perfect timing.',
    heroQuote: 'Viennese comfort, crisp and timeless.',
    accent: '#8D1F2D',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(90,0,10,0.20) 100%),
      linear-gradient(to right, rgba(170,20,35,0.24) 0%, transparent 30%, transparent 70%, rgba(170,20,35,0.24) 100%)
    `,
    pairWith: 'Gruner Veltliner',
    cookTime: '45 mins',
    flavorNotes: ['Crispy', 'Buttery', 'Bright', 'Savory'],
    kenBurnsClass: 'ken-burns-a',
    recipeUrl: 'https://www.austria.info/en-gb/recipes/wiener-schnitzel/',
  },
  {
    id: 4,
    title: 'Coq au Vin',
    subtitle: 'Provence, France',
    flag: 'FR',
    heroPhoto: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=1800&q=90&fit=crop',
    galleryPhoto: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=900&q=85&fit=crop&crop=center',
    soulNote:
      'Ordered on a whim in a tiny Aix-en-Provence bistro with no English menu. It arrived in a clay pot. I nearly wept.',
    heroQuote: 'A bistro classic born from peasant ingenuity.',
    accent: '#7B3B6E',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(0,20,80,0.20) 100%),
      linear-gradient(to right, rgba(0,35,112,0.24) 0%, transparent 28%, transparent 72%, rgba(200,16,46,0.24) 100%)
    `,
    pairWith: 'Pinot Noir',
    cookTime: '2 hrs',
    flavorNotes: ['Winey', 'Herbal', 'Rich', 'Tender'],
    kenBurnsClass: 'ken-burns-b',
    recipeUrl: 'https://www.tasteatlas.com/coq-au-vin/recipe',
  },
  {
    id: 5,
    title: 'Pasta Bolognese',
    subtitle: 'Bologna, Italy',
    flag: 'IT',
    heroPhoto: 'https://images.unsplash.com/photo-1622973536968-3ead9e780960?w=1800&q=90&fit=crop',
    galleryPhoto: 'https://images.unsplash.com/photo-1622973536968-3ead9e780960?w=900&q=85&fit=crop&crop=center',
    soulNote:
      'My grandmother made this every Sunday. It is the smell of being eight years old and knowing you are home.',
    heroQuote: 'Slow-simmered comfort over fresh ribbons of pasta.',
    accent: '#A03B18',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(0,60,0,0.18) 100%),
      linear-gradient(to right, rgba(0,100,40,0.22) 0%, transparent 26%, transparent 74%, rgba(200,30,20,0.22) 100%)
    `,
    pairWith: 'Sangiovese',
    cookTime: '4+ hrs',
    flavorNotes: ['Savory', 'Sweet', 'Creamy', 'Deep'],
    kenBurnsClass: 'ken-burns-b',
    recipeUrl: 'https://www.savoringitaly.com/bolognese-sauce-ragu-alla-bolognese/',
  },
  {
    id: 6,
    title: 'General Tso\'s Chicken',
    subtitle: 'Hunan, China',
    flag: 'CN',
    heroPhoto: 'https://natashaskitchen.com/wp-content/uploads/2020/07/General-Tsos-Chicken-4.jpg',
    galleryPhoto: 'https://natashaskitchen.com/wp-content/uploads/2020/07/General-Tsos-Chicken-4.jpg',
    soulNote:
      'Sticky, spicy, and crisp all at once - this was my late-night favorite after long market walks.',
    heroQuote: 'Sweet heat and crunch in perfect balance.',
    accent: '#B22222',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(120,0,0,0.20) 100%),
      linear-gradient(to right, rgba(180,20,20,0.30) 0%, transparent 35%, transparent 65%, rgba(220,170,0,0.22) 100%)
    `,
    pairWith: 'Jasmine tea',
    cookTime: '35 mins',
    flavorNotes: ['Crispy', 'Sweet', 'Spicy', 'Tangy'],
    kenBurnsClass: 'ken-burns-a',
    recipeUrl: 'https://eggwansfoododyssey.com/2014/10/02/general-tso-chicken-recipe/',
  },
  {
    id: 7,
    title: 'Khinkali',
    subtitle: 'Tbilisi, Georgia',
    flag: 'GE',
    heroPhoto: 'https://cdn.momsdish.com/wp-content/uploads/2021/02/Khinkali-Recipe-Georgian-Dumplings-018-2048x1365.jpg',
    galleryPhoto: 'https://cdn.momsdish.com/wp-content/uploads/2021/02/Khinkali-Recipe-Georgian-Dumplings-018-2048x1365.jpg',
    soulNote:
      'Hand-twisted dumplings that release hot, peppery broth with every bite.',
    heroQuote: 'A Georgian table classic, folded by hand and served steaming.',
    accent: '#A73232',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(150,10,10,0.16) 100%),
      linear-gradient(to right, rgba(180,20,20,0.22) 0%, transparent 33%, transparent 67%, rgba(180,20,20,0.22) 100%)
    `,
    pairWith: 'Tarragon lemonade',
    cookTime: '1 hr',
    flavorNotes: ['Brothy', 'Peppery', 'Savory', 'Tender'],
    kenBurnsClass: 'ken-burns-b',
    recipeUrl: 'https://www.chamamama.com/how-to-make-khinkali/',
  },
  {
    id: 8,
    title: 'Doner Kebab',
    subtitle: 'Istanbul, Turkey',
    flag: 'TR',
    heroPhoto: 'https://kim-foods.com/wp-content/uploads/2018/07/Kebab-scaled.jpg',
    galleryPhoto: 'https://kim-foods.com/wp-content/uploads/2018/07/Kebab-scaled.jpg',
    soulNote:
      'Stacked meat shaved hot from the spit with crisp veg and warm bread.',
    heroQuote: 'Street-side fire, spice, and perfect char.',
    accent: '#8C1D1D',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(120,0,0,0.20) 100%),
      linear-gradient(to right, rgba(170,20,20,0.30) 0%, transparent 28%, transparent 72%, rgba(170,20,20,0.30) 100%)
    `,
    pairWith: 'Ayran',
    cookTime: '40 mins',
    flavorNotes: ['Smoky', 'Spiced', 'Juicy', 'Herby'],
    kenBurnsClass: 'ken-burns-a',
    recipeUrl: 'https://www.recipetineats.com/doner-kebab-meat-recipe-beef-or-lamb/',
  },
  {
    id: 9,
    title: 'Finnish Salmon Soup',
    subtitle: 'Helsinki, Finland',
    flag: 'FI',
    heroPhoto: 'https://lacuisinedegeraldine.fr/wp-content/uploads/2023/01/Finnish-Salmon-Soup-17-2-1365x2048.jpg',
    galleryPhoto: 'https://lacuisinedegeraldine.fr/wp-content/uploads/2023/01/Finnish-Salmon-Soup-17-2-1365x2048.jpg',
    soulNote:
      'Creamy broth, dill, and tender salmon make this one of the most comforting Nordic bowls.',
    heroQuote: 'A cold-weather classic from Finland, simple and deeply warming.',
    accent: '#1F4E8C',
    flagOverlay: `
      radial-gradient(ellipse 60% 80% at 50% 50%, transparent 30%, rgba(10,55,130,0.18) 100%),
      linear-gradient(to right, rgba(20,70,150,0.24) 0%, transparent 32%, transparent 68%, rgba(20,70,150,0.24) 100%)
    `,
    pairWith: 'Rye bread',
    cookTime: '45 mins',
    flavorNotes: ['Creamy', 'Herby', 'Delicate', 'Savory'],
    kenBurnsClass: 'ken-burns-b',
    recipeUrl: 'https://frommygardenintomykitchen.com/2024/05/28/original-finnish-salmon-soup-lohikeitto/',
  },
];

const DESSERTS = [
  {
    id: 'd1',
    title: 'Tiramisu',
    subtitle: 'Treviso, Italy',
    flag: 'IT',
    galleryPhoto: 'https://images.unsplash.com/photo-1768225385872-03945d45a0d3?w=900&q=85&fit=crop&crop=center',
    soulNote:
      'Soft mascarpone, bitter cocoa, and espresso layers that disappear too quickly.',
    accent: '#7A3F26',
    pairWith: 'Espresso',
    cookTime: '20 mins + chill',
    flavorNotes: ['Creamy', 'Coffee', 'Cocoa', 'Silky'],
    recipeUrl: 'https://www.acozykitchen.com/tiramisu',
  },
  {
    id: 'd3',
    title: 'Sachertorte',
    subtitle: 'Vienna, Austria',
    flag: 'AT',
    galleryPhoto: 'https://images.unsplash.com/photo-1627394728092-d080498ae85d?w=900&q=85&fit=crop&crop=center',
    soulNote:
      'Dark chocolate sponge and apricot jam, always with a generous spoon of cream.',
    accent: '#5B2A1E',
    pairWith: 'Melange',
    cookTime: '1 hr 20 mins',
    flavorNotes: ['Chocolate', 'Dense', 'Apricot', 'Classic'],
    recipeUrl: 'https://www.backenmachtgluecklich.de/rezepte/wiener-sachertorte-rezept.html',
  },
  {
    id: 'd4',
    title: 'Medovik',
    subtitle: 'Moscow, Russia',
    flag: 'RU',
    galleryPhoto: 'https://tse1.mm.bing.net/th/id/OIP.JdCpgNhAYGaS44kyLT7XEQHaLG?rs=1&pid=ImgDetMain&o=7&rm=3',
    soulNote:
      'Thin honey layers and light cream melt together overnight into a delicate, caramelized slice.',
    accent: '#8A5A33',
    pairWith: 'Black tea',
    cookTime: '1 hr + rest',
    flavorNotes: ['Honeyed', 'Layered', 'Caramel', 'Light'],
    recipeUrl: 'https://noblepig.com/russian-honey-cake-medovik/',
  },
];

const HERO_DISHES = DISHES.filter((dish) => dish.heroPhoto);
const getRecipeUrl = (dish) =>
  dish.recipeUrl ?? `https://www.recipetineats.com/?s=${encodeURIComponent(dish.title)}`;

const FlagBadge = ({ flag, subtitle }) => {
  const tag =
    flag === 'FR'
      ? 'FR'
      : flag === 'IT'
        ? 'IT'
        : flag === 'AT'
          ? 'AT'
          : flag === 'CN'
            ? 'CN'
            : flag === 'RU'
              ? 'RU'
              : flag === 'GE'
                ? 'GE'
                : flag === 'TR'
                  ? 'TR'
                  : flag === 'FI'
                    ? 'FI'
              : 'DE';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        background: 'rgba(255,255,255,0.10)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.22)',
        borderRadius: 30,
        padding: '5px 14px',
      }}
    >
      <span
        style={{
          fontFamily: "'Jost', sans-serif",
          fontSize: 10,
          letterSpacing: '0.24em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.95)',
          fontWeight: 500,
        }}
      >
        {tag}
      </span>
      <span
        style={{
          fontFamily: "'Jost', sans-serif",
          fontSize: 10,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.80)',
          fontWeight: 400,
        }}
      >
        {subtitle}
      </span>
    </div>
  );
};

const HeroCarousel = () => {
  const [current, setCurrent] = useState(0);
  const [progressKey, setProgressKey] = useState(0);
  const total = HERO_DISHES.length;

  const goTo = useCallback(
    (index) => {
      const normalized = (index + total) % total;
      setCurrent(normalized);
      setProgressKey((key) => key + 1);
    },
    [total],
  );

  const next = useCallback(() => {
    setCurrent((value) => (value + 1) % total);
    setProgressKey((key) => key + 1);
  }, [total]);

  const back = useCallback(() => {
    setCurrent((value) => (value - 1 + total) % total);
    setProgressKey((key) => key + 1);
  }, [total]);

  useEffect(() => {
    const intervalId = setInterval(next, 6000);
    return () => clearInterval(intervalId);
  }, [next]);

  const dish = HERO_DISHES[current];

  return (
    <section
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        background: '#0A0A0A',
      }}
    >
      {HERO_DISHES.map((entry, index) => (
        <div
          key={entry.id}
          style={{
            position: 'absolute',
            inset: 0,
            opacity: index === current ? 1 : 0,
            transition: 'opacity 1.2s cubic-bezier(0.4,0,0.2,1)',
            zIndex: index === current ? 2 : 1,
          }}
        >
          <img
            src={entry.heroPhoto}
            alt={entry.title}
            className={`hero-photo ${index === current ? entry.kenBurnsClass : ''}`}
            style={{ transformOrigin: 'center center' }}
          />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: entry.flagOverlay,
              zIndex: 1,
            }}
          />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              background: `
                linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.35) 38%, rgba(0,0,0,0.08) 65%, transparent 100%),
                linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, transparent 22%)
              `,
            }}
          />
        </div>
      ))}

      <div
        key={`text-${current}`}
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          padding: '0 clamp(28px, 8vw, 120px) clamp(64px, 9vh, 110px)',
          maxWidth: 900,
        }}
      >
        <div className="hero-eyebrow" style={{ marginBottom: 16 }}>
          <FlagBadge flag={dish.flag} subtitle={dish.subtitle} />
        </div>

        <h1
          className="hero-title"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(48px, 7.5vw, 96px)',
            fontWeight: 900,
            color: '#FFFFFF',
            lineHeight: 0.95,
            letterSpacing: '-0.025em',
            marginBottom: 18,
            textShadow: '0 4px 40px rgba(0,0,0,0.5)',
          }}
        >
          {dish.title}
        </h1>

        <div
          style={{
            width: 48,
            height: 3,
            background: dish.accent,
            borderRadius: 2,
            marginBottom: 18,
          }}
        />

        <p
          className="hero-note"
          style={{
            fontFamily: "'EB Garamond', serif",
            fontSize: 'clamp(16px, 2.2vw, 22px)',
            color: 'rgba(255,255,255,0.75)',
            fontStyle: 'italic',
            fontWeight: 300,
            lineHeight: 1.6,
            maxWidth: 580,
            marginBottom: 10,
          }}
        >
          "{dish.heroQuote}"
        </p>

        <p
          className="hero-cta"
          style={{
            fontFamily: "'EB Garamond', serif",
            fontSize: 'clamp(13px, 1.4vw, 16px)',
            color: 'rgba(255,255,255,0.50)',
            fontStyle: 'italic',
            lineHeight: 1.6,
            maxWidth: 520,
          }}
        >
          * {dish.soulNote}
        </p>
      </div>

      <button className="nav-arrow nav-left" onClick={back} aria-label="Previous">
        {'<'}
      </button>
      <button className="nav-arrow nav-right" onClick={next} aria-label="Next">
        {'>'}
      </button>

      <div
        style={{
          position: 'absolute',
          top: 28,
          right: 36,
          zIndex: 20,
          fontFamily: "'Jost', sans-serif",
          fontSize: 12,
          color: 'rgba(255,255,255,0.45)',
          letterSpacing: '0.12em',
        }}
      >
        {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 'clamp(28px, 5vh, 50px)',
          right: 36,
          zIndex: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {HERO_DISHES.map((entry, index) => (
          <button
            key={entry.id}
            onClick={() => goTo(index)}
            style={{
              width: 3,
              height: index === current ? 28 : 14,
              background: index === current ? dish.accent : 'rgba(255,255,255,0.30)',
              border: 'none',
              borderRadius: 3,
              cursor: 'pointer',
              transition: 'height 0.35s ease, background 0.35s ease',
              padding: 0,
            }}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          height: 2,
          background: 'rgba(255,255,255,0.10)',
        }}
      >
        <div
          key={`progress-${progressKey}`}
          className="progress-fill"
          style={{
            height: '100%',
            background: dish.accent,
            animationDuration: '6s',
          }}
        />
      </div>
    </section>
  );
};

const GalleryCard = ({ dish }) => {
  const recipeUrl = getRecipeUrl(dish);
  const tag =
    dish.flag === 'FR'
      ? 'FR'
      : dish.flag === 'IT'
        ? 'IT'
        : dish.flag === 'AT'
          ? 'AT'
          : dish.flag === 'CN'
            ? 'CN'
            : dish.flag === 'RU'
              ? 'RU'
              : dish.flag === 'GE'
                ? 'GE'
                : dish.flag === 'TR'
                  ? 'TR'
                  : dish.flag === 'FI'
                    ? 'FI'
              : 'DE';
  const country = dish.subtitle.split(',')[1]?.trim() || dish.subtitle;

  return (
    <div
      className="gallery-card"
      style={{
        position: 'relative',
        aspectRatio: '3 / 4',
        borderRadius: 14,
        overflow: 'hidden',
        cursor: 'pointer',
        boxShadow: '0 8px 40px rgba(20,10,5,0.16)',
      }}
    >
      <img
        className="card-photo"
        src={dish.galleryPhoto}
        alt={dish.title}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          transformOrigin: 'center center',
        }}
        loading="lazy"
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.50) 35%, rgba(0,0,0,0.10) 58%, transparent 80%)',
          zIndex: 1,
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 3,
          background: dish.accent,
          borderRadius: 30,
          padding: '4px 12px',
        }}
      >
        <span
          style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: 9,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.93)',
            fontWeight: 500,
          }}
        >
          {tag} {country}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 2,
          padding: '0 22px 24px',
        }}
      >
        <div
          style={{
            width: 26,
            height: 2.5,
            background: dish.accent,
            borderRadius: 2,
            marginBottom: 10,
          }}
        />

        <h3
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 'clamp(18px, 2.4vw, 24px)',
            fontWeight: 700,
            color: '#FFFFFF',
            lineHeight: 1.15,
            marginBottom: 8,
            textShadow: '0 2px 12px rgba(0,0,0,0.4)',
          }}
        >
          {dish.title}
        </h3>

        <div className="card-reveal" style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
          {dish.flavorNotes.map((note) => (
            <span
              key={note}
              style={{
                background: 'rgba(255,255,255,0.13)',
                border: '1px solid rgba(255,255,255,0.22)',
                color: 'rgba(255,255,255,0.80)',
                borderRadius: 20,
                padding: '3px 10px',
                fontSize: 10,
                fontFamily: "'Jost', sans-serif",
                letterSpacing: '0.07em',
              }}
            >
              {note}
            </span>
          ))}
        </div>

        <div
          className="card-reveal"
          style={{
            marginTop: 12,
            paddingTop: 10,
            borderTop: `1px solid ${dish.accent}55`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: 10,
              color: 'rgba(255,255,255,0.40)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            Pairs with <span style={{ color: 'rgba(255,255,255,0.75)', marginLeft: 4 }}>{dish.pairWith}</span>
          </span>
          <span
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: 10,
              color: 'rgba(255,255,255,0.40)',
              letterSpacing: '0.1em',
            }}
          >
            {dish.cookTime}
          </span>
        </div>

        <a
          className="card-reveal"
          href={recipeUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 12,
            width: 'fit-content',
            padding: '7px 12px',
            borderRadius: 999,
            textDecoration: 'none',
            background: `${dish.accent}CC`,
            border: `1px solid ${dish.accent}`,
            color: '#FFFFFF',
            fontFamily: "'Jost', sans-serif",
            fontSize: 10,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            fontWeight: 500,
          }}
          aria-label={`View recipe for ${dish.title}`}
        >
          View Recipe
        </a>
      </div>
    </div>
  );
};

const Gallery = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.08 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{
        background: '#F9F5EE',
        padding: 'clamp(64px, 10vh, 120px) clamp(20px, 6vw, 80px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: 'clamp(36px, 5vh, 60px)',
          flexWrap: 'wrap',
          gap: 16,
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'translateY(20px)',
          transition: 'opacity 0.8s ease, transform 0.8s ease',
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: 10.5,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: '#A8865A',
              marginBottom: 12,
            }}
          >
            A Personal Tasting Diary
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 'clamp(32px, 5vw, 56px)',
              fontWeight: 900,
              color: '#1A0E00',
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}
          >
            From the Table
          </h2>
        </div>
        <p
          style={{
            fontFamily: "'EB Garamond', serif",
            fontSize: 'clamp(14px, 1.6vw, 18px)',
            color: '#7A6445',
            fontStyle: 'italic',
            fontWeight: 300,
            maxWidth: 400,
            lineHeight: 1.75,
          }}
        >
          Every dish here is a memory - a place, a season, a person across the table.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(220px, 26vw, 320px), 1fr))',
          gap: 'clamp(16px, 2.5vw, 28px)',
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'translateY(30px)',
          transition: 'opacity 0.9s 0.2s ease, transform 0.9s 0.2s ease',
        }}
      >
        {DISHES.map((dish, index) => (
          <div
            key={dish.id}
            style={{
              marginTop: index % 3 === 1 ? 'clamp(16px, 3vw, 36px)' : 0,
            }}
          >
            <GalleryCard dish={dish} />
          </div>
        ))}
      </div>
    </section>
  );
};

const DessertGallery = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.08 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{
        background: '#EFE6D8',
        padding: 'clamp(64px, 10vh, 120px) clamp(20px, 6vw, 80px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: 'clamp(36px, 5vh, 60px)',
          flexWrap: 'wrap',
          gap: 16,
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'translateY(20px)',
          transition: 'opacity 0.8s ease, transform 0.8s ease',
        }}
      >
        <div>
          <p
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: 10.5,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: '#9C6B3F',
              marginBottom: 12,
            }}
          >
            Sweet Finishes
          </p>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 'clamp(32px, 5vw, 56px)',
              fontWeight: 900,
              color: '#1F1003',
              lineHeight: 1,
              letterSpacing: '-0.02em',
            }}
          >
            Desserts
          </h2>
        </div>
        <p
          style={{
            fontFamily: "'EB Garamond', serif",
            fontSize: 'clamp(14px, 1.6vw, 18px)',
            color: '#765A3B',
            fontStyle: 'italic',
            fontWeight: 300,
            maxWidth: 420,
            lineHeight: 1.75,
          }}
        >
          A final course of layered creams, caramelized sugar, and old-world chocolate.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(220px, 26vw, 320px), 1fr))',
          gap: 'clamp(16px, 2.5vw, 28px)',
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'translateY(30px)',
          transition: 'opacity 0.9s 0.2s ease, transform 0.9s 0.2s ease',
        }}
      >
        {DESSERTS.map((dessert, index) => (
          <div
            key={dessert.id}
            style={{
              marginTop: index % 3 === 1 ? 'clamp(16px, 3vw, 36px)' : 0,
            }}
          >
            <GalleryCard dish={dessert} />
          </div>
        ))}
      </div>
    </section>
  );
};

const Footer = () => (
  <footer
    style={{
      background: '#120800',
      padding: 'clamp(40px, 7vh, 72px) clamp(20px, 6vw, 80px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 20,
    }}
  >
    <p
      style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 'clamp(22px, 3.5vw, 38px)',
        fontWeight: 700,
        color: 'rgba(255,255,255,0.85)',
        letterSpacing: '-0.01em',
        fontStyle: 'italic',
      }}
    >
      Saveurs du Terroir
    </p>
    <div style={{ width: 36, height: 1.5, background: '#C9A87A' }} />
    <p
      style={{
        fontFamily: "'EB Garamond', serif",
        fontSize: 'clamp(13px, 1.5vw, 16px)',
        color: 'rgba(255,255,255,0.30)',
        fontStyle: 'italic',
        letterSpacing: '0.04em',
        textAlign: 'center',
        maxWidth: 400,
      }}
    >
      A personal archive of my favourite dishes and desserts. Hover any card to explore.
    </p>
  </footer>
);

export default function App() {
  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div className="grain" />
      <HeroCarousel />
      <Gallery />
      <DessertGallery />
      <Footer />
    </>
  );
}
