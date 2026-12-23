import { Hotel, Car, MapPinned, TreePine, CarTaxiFront } from 'lucide-react';
import AffiliateCTA from './AffiliateCTA';
import { useLang, type CopyLang, copyLang } from '../i18n/useLang';
import { Erotinrivi, erotinOsat } from '../shared/Erotin';

interface RailCard {
  partner: 'hotels' | 'cars' | 'activities' | 'lomarengas' | 'welcomepickups';
  sid: string;
  destination: string;
  /**
   * Per-locale landing page where the partner has one (Lomarengas: /fi and
   * /en only — /de and /sv measured 404 on 2026-09-11). Falls back to
   * `destination`.
   */
  destinationByLang?: Partial<Record<CopyLang, string>>;
  /**
   * 'core' = the three original tracks (stay / drive / do), full-height
   * cards. 'extra' = the two complements added 2026-09-11 (cabin, airport
   * transfer) — same partner-rail model, rendered as a shorter second row so
   * the page still reads as three tracks plus two add-ons, not five equals.
   */
  tier?: 'core' | 'extra';
  /**
   * Own photograph from the July 2026 road trip (Vesa 11.9.2026: "tähän
   * tarvitaan elämää ja kuvia … katso nyt noi ai generoidut jutut pois").
   * Decorative on the card — the headline carries the meaning, so alt="".
   */
  image: string;
  icon: typeof Hotel;
  imgVariant: 'twilight' | 'ice' | 'forest';
  bgHex: string;
  labels: Record<CopyLang, {
    label: string;
    headline: string;
    body: string;
    priceLine: string;
    ctaLabel: string;
  }>;
}

export const rails: RailCard[] = [
  {
    partner: 'hotels',
    sid: 'home_build_hotels',
    image: '/images/rail-stay.webp',
    destination: 'Rovaniemi',
    icon: Hotel,
    imgVariant: 'twilight',
    bgHex: '#0F1B33',
    labels: {
      en: {
        label: '01  ·  Stay',
        headline: 'A bed in Lapland',
        body:
          'From hotel rooms in Rovaniemi to glass igloos in Saariselkä. Compare on Sembo or Trip.com and book on the partner site.',
        priceLine: 'Live prices on Sembo or Trip.com · book direct on the partner site',
        ctaLabel: 'Browse Lapland hotels',
      },
      fi: {
        label: '01  ·  Yöpyminen',
        headline: 'Yöpyminen Lapissa',
        body:
          'Rovaniemen hotellihuoneista Saariselän lasi-igluihin. Vertaile Sembossa, varaa suoraan, ei välikäsiä.',
        priceLine: 'Reaaliaikaiset hinnat Sembossa · varaus suoraan kumppanin sivulla',
        ctaLabel: 'Selaa Lapin hotelleja',
      },
      de: {
        label: '01  ·  Übernachten',
        headline: 'Ein Bett in Lappland',
        body:
          'Vom Hotelzimmer in Rovaniemi bis zum Glas-Iglu in Saariselkä. Vergleichen Sie bei Sembo und buchen Sie direkt auf der Partnerseite.',
        priceLine: 'Live-Preise bei Sembo · Buchung direkt auf der Partnerseite',
        ctaLabel: 'Hotels in Lappland ansehen',
      },
      ja: {
        label: '01  ·  宿泊',
        headline: 'ラップランドでの宿泊',
        body:
          'ロヴァニエミのホテルから、サーリセルカのグラスイグルーまで。Trip.comで比較し、仲介者なしで直接ご予約いただけます。',
        priceLine: 'Trip.comのリアルタイム価格 · パートナーサイトで直接予約',
        ctaLabel: 'ラップランドのホテルを見る',
      },
      ko: {
        label: '01  ·  숙박',
        headline: '라플란드에서의 숙박',
        body:
          '로바니에미의 호텔부터 사리셀카의 글래스 이글루까지. Trip.com에서 비교하고 중개 없이 직접 예약하세요.',
        priceLine: 'Trip.com의 실시간 가격 · 파트너 사이트에서 직접 예약합니다',
        ctaLabel: '라플란드 호텔 둘러보기',
      },
      fr: {
        label: '01  ·  Hébergement',
        headline: 'Un lit en Laponie',
        body:
          'Des chambres d\'hôtel à Rovaniemi aux iglous de verre de Saariselkä. Comparez sur Trip.com et réservez en direct, sans intermédiaire.',
        priceLine: 'Tarifs en direct sur Trip.com · réservation directe sur le site partenaire',
        ctaLabel: 'Voir les hôtels en Laponie',
      },
      it: {
        label: '01  ·  Dormire',
        headline: 'Un letto in Lapponia',
        body:
          'Dalle camere d\'albergo a Rovaniemi agli iglù di vetro di Saariselkä. Confronti su Trip.com e prenoti direttamente, senza intermediari.',
        priceLine: 'Prezzi live su Trip.com · prenotazione diretta sul sito del partner',
        ctaLabel: 'Sfogliare gli hotel in Lapponia',
      },
      nl: {
        label: '01  ·  Verblijf',
        headline: 'Een bed in Lapland',
        body:
          'Van hotelkamers in Rovaniemi tot glasiglo\'s in Saariselkä. Vergelijken op Trip.com en direct boeken, geen tussenpersoon.',
        priceLine: 'Live prijzen op Trip.com · direct boeken op de partnersite',
        ctaLabel: 'Lapland-hotels bekijken',
      },
      sv: {
        label: '01  ·  Bo',
        headline: 'En säng i Lappland',
        body:
          'Från hotellrum i Rovaniemi till glasiglor i Saariselkä. Jämför på Sembo och boka direkt på partnersajten.',
        priceLine: 'Aktuella priser på Sembo · boka direkt på partnersajten',
        ctaLabel: 'Bläddra bland hotell i Lappland',
      },
      es: {
        label: '01  ·  Dormir',
        headline: 'Una cama en Laponia',
        body:
          'Desde habitaciones de hotel en Rovaniemi hasta iglús de cristal en Saariselkä. Compare en Trip.com y reserve directamente, sin intermediarios.',
        priceLine: 'Precios en directo en Trip.com · reserva directa en el sitio del socio',
        ctaLabel: 'Ver hoteles en Laponia',
      },
      'pt-BR': {
        label: '01  ·  Hospedagem',
        headline: 'Uma cama na Lapônia',
        body:
          'De quartos de hotel em Rovaniemi a iglus de vidro em Saariselkä. Compare no Trip.com e reserve direto, sem intermediários.',
        priceLine: 'Preços em tempo real no Trip.com · reserva direta no site do parceiro',
        ctaLabel: 'Ver hotéis na Lapônia',
      },
      'zh-CN': {
        label: '01  ·  住宿',
        headline: '在拉普兰的一张床',
        body:
          '从罗瓦涅米的酒店客房到萨利色尔卡的玻璃冰屋。在 Trip.com 上比价，直接预订，无中间商。',
        priceLine: 'Trip.com 实时价格 · 在合作伙伴网站直接预订',
        ctaLabel: '浏览拉普兰酒店',
      },
},
},
  {
    partner: 'cars',
    sid: 'home_build_cars',
    image: '/images/rail-drive.webp',
    destination: 'RVN',
    icon: Car,
    imgVariant: 'ice',
    bgHex: '#0E1726',
    labels: {
      en: {
        label: '02  ·  Drive',
        headline: 'A car at the airport',
        body:
          'Self-drive ex-Rovaniemi, Kittilä or Ivalo. Studded winter tyres standard. Pay at pickup, free amendment.',
        priceLine: 'Live prices on EconomyBookings · winter tyres included',
        ctaLabel: 'Compare car rentals',
      },
      fi: {
        label: '02  ·  Ajaminen',
        headline: 'Vuokra-auto kentältä',
        body:
          'Vuokra-auto Rovaniemeltä, Kittilästä tai Ivalosta. Nastarenkaat vakiona. Maksu noudettaessa, ilmainen muutos.',
        priceLine: 'Reaaliaikaiset hinnat EconomyBookingsissa · nastarenkaat sisältyvät',
        ctaLabel: 'Vertaile vuokra-autoja',
      },
      de: {
        label: '02  ·  Fahren',
        headline: 'Ein Mietwagen am Flughafen',
        body:
          'Selbstfahrer ab Rovaniemi, Kittilä oder Ivalo. Winterreifen mit Spikes serienmäßig. Zahlung bei Abholung, kostenfreie Änderung.',
        priceLine: 'Live-Preise auf EconomyBookings · Winterreifen inklusive',
        ctaLabel: 'Mietwagen vergleichen',
      },
      ja: {
        label: '02  ·  運転',
        headline: '空港でレンタカー',
        body:
          'ロヴァニエミ、キッティラ、イヴァロから自由運転。スパイクタイヤ標準装備。お引き渡し時にお支払い、無料で変更可能。',
        priceLine: 'EconomyBookingsのリアルタイム価格 · 冬用タイヤ込み',
        ctaLabel: 'レンタカーを比較する',
      },
      ko: {
        label: '02  ·  운전',
        headline: '공항에서 렌터카',
        body:
          '로바니에미, 키틸래, 이발로에서 시작하는 자유 운전. 스파이크 겨울 타이어 기본 장착. 픽업 시 결제, 무료 변경.',
        priceLine: 'EconomyBookings의 실시간 가격 · 겨울 타이어 포함',
        ctaLabel: '렌터카 비교하기',
      },
      fr: {
        label: '02  ·  Au volant',
        headline: 'Une voiture à l\'aéroport',
        body:
          'Autotour au départ de Rovaniemi, Kittilä ou Ivalo. Pneus hiver cloutés en standard. Paiement au retrait, modification gratuite.',
        priceLine: 'Tarifs en direct sur EconomyBookings · pneus hiver inclus',
        ctaLabel: 'Comparer les voitures de location',
      },
      it: {
        label: '02  ·  Guidare',
        headline: 'Un\'auto in aeroporto',
        body:
          'Autotour da Rovaniemi, Kittilä o Ivalo. Pneumatici invernali chiodati di serie. Pagamento al ritiro, modifica gratuita.',
        priceLine: 'Prezzi live su EconomyBookings · pneumatici invernali inclusi',
        ctaLabel: 'Confronta i noleggi auto',
      },
      nl: {
        label: '02  ·  Rijden',
        headline: 'Een auto op de luchthaven',
        body:
          'Zelf rijden vanaf Rovaniemi, Kittilä of Ivalo. Winterbanden met spikes standaard. Betaling bij ophalen, gratis wijzigen.',
        priceLine: 'Live prijzen op EconomyBookings · winterbanden inbegrepen',
        ctaLabel: 'Huurauto\'s vergelijken',
      },
      sv: {
        label: '02  ·  Köra',
        headline: 'En bil på flygplatsen',
        body:
          'Kör själv från Rovaniemi, Kittilä eller Ivalo. Dubbade vinterdäck som standard. Betala vid upphämtning, fri ändring.',
        priceLine: 'Aktuella priser på EconomyBookings · vinterdäck ingår',
        ctaLabel: 'Jämför hyrbilar',
      },
      es: {
        label: '02  ·  Conducir',
        headline: 'Un coche en el aeropuerto',
        body:
          'Conduzca usted mismo desde Rovaniemi, Kittilä o Ivalo. Neumáticos de clavos de serie. Pago al recoger, modificación gratuita.',
        priceLine: 'Precios en directo en EconomyBookings · neumáticos de invierno incluidos',
        ctaLabel: 'Comparar coches de alquiler',
      },
      'pt-BR': {
        label: '02  ·  Dirigir',
        headline: 'Um carro no aeroporto',
        body:
          'Dirija você mesmo a partir de Rovaniemi, Kittilä ou Ivalo. Pneus de inverno com cravos de série. Pagamento na retirada, alteração gratuita.',
        priceLine: 'Preços em tempo real no EconomyBookings · pneus de inverno incluídos',
        ctaLabel: 'Comparar aluguel de carros',
      },
      'zh-CN': {
        label: '02  ·  自驾',
        headline: '机场取车',
        body:
          '从罗瓦涅米、基蒂莱或伊瓦洛自驾出发。标配冬季钉胎。取车时付款，免费更改。',
        priceLine: 'EconomyBookings 实时价格 · 含冬季轮胎',
        ctaLabel: '比较租车',
      },
},
  },
  {
    partner: 'activities',
    sid: 'home_build_activities',
    image: '/images/rail-do.webp',
    // "Browse Lapland activities": the Lapland location page, a browse target.
    // Was search words that the Worker resolved to ROVANIEMI (8.10.2026).
    destination: 'lapland-finland-l2652',
    icon: MapPinned,
    imgVariant: 'forest',
    bgHex: '#0E1A1F',
    labels: {
      en: {
        label: '03  ·  Do',
        headline: 'A day in the wild',
        body:
          'Husky safaris, snowmobile tours, aurora hunts, ice fishing. Book a half-day or a full week through GetYourGuide.',
        priceLine: 'Live prices on GetYourGuide · instant confirmation',
        ctaLabel: 'Browse Lapland activities',
      },
      fi: {
        label: '03  ·  Tekeminen',
        headline: 'Päivä luonnossa',
        body:
          'Huskysafari, moottorikelkkareitti, revontuliretki, pilkkiminen. Varaa puolen päivän retki tai koko viikon päiväretket GetYourGuidesta.',
        priceLine: 'Reaaliaikaiset hinnat GetYourGuidessa · vahvistus heti',
        ctaLabel: 'Selaa Lapin päiväretkiä',
      },
      de: {
        label: '03  ·  Erleben',
        headline: 'Ein Tag in der Wildnis',
        body:
          'Husky-Safaris, Schneemobiltouren, Polarlichtjagden, Eisfischen. Halbtages- oder Wochenprogramme über GetYourGuide buchbar.',
        priceLine: 'Live-Preise auf GetYourGuide · sofortige Bestätigung',
        ctaLabel: 'Tagestouren in Lappland ansehen',
      },
      ja: {
        label: '03  ·  遊ぶ',
        headline: '自然の中で過ごす1日',
        body:
          'ハスキーサファリ、スノーモービルツアー、オーロラ観察、氷上釣り。半日体験から1週間の体験まで、GetYourGuideでご予約いただけます。',
        priceLine: 'GetYourGuideのリアルタイム価格 · 即時確認',
        ctaLabel: 'ラップランドのアクティビティを見る',
      },
      ko: {
        label: '03  ·  체험',
        headline: '대자연 속에서의 하루',
        body:
          '허스키 사파리, 스노모빌 투어, 오로라 헌트, 얼음낚시. 반나절부터 일주일까지, GetYourGuide에서 예약하세요.',
        priceLine: 'GetYourGuide의 실시간 가격 · 즉시 확정',
        ctaLabel: '라플란드 액티비티 둘러보기',
      },
      fr: {
        label: '03  ·  Faire',
        headline: 'Une journée en pleine nature',
        body:
          'Safaris en traîneau de huskies, sorties motoneige, chasses aux aurores, pêche blanche. Réservez d\'une demi-journée à une semaine via GetYourGuide.',
        priceLine: 'Tarifs en direct sur GetYourGuide · confirmation immédiate',
        ctaLabel: 'Voir les excursions en Laponie',
      },
      it: {
        label: '03  ·  Fare',
        headline: 'Una giornata nella natura',
        body:
          'Safari husky, gite in motoslitta, cacce all\'aurora, pesca sul ghiaccio. Prenoti da mezza giornata a una settimana intera tramite GetYourGuide.',
        priceLine: 'Prezzi live su GetYourGuide · conferma immediata',
        ctaLabel: 'Sfogliare le attività in Lapponia',
      },
      nl: {
        label: '03  ·  Doen',
        headline: 'Een dag in de wildernis',
        body:
          'Husky-safari\'s, sneeuwscootertochten, noorderlichtjachten, ijsvissen. Boek een halve dag of een hele week via GetYourGuide.',
        priceLine: 'Live prijzen op GetYourGuide · directe bevestiging',
        ctaLabel: 'Lapland-activiteiten bekijken',
      },
      sv: {
        label: '03  ·  Göra',
        headline: 'En dag i vildmarken',
        body:
          'Huskysafarier, skoterturer, norrskensjakter, pimpelfiske. Boka en halvdag eller en hel vecka via GetYourGuide.',
        priceLine: 'Aktuella priser på GetYourGuide · direkt bekräftelse',
        ctaLabel: 'Bläddra bland aktiviteter i Lappland',
      },
      es: {
        label: '03  ·  Hacer',
        headline: 'Un día en plena naturaleza',
        body:
          'Safaris en trineo de huskies, rutas en motonieve, cazas de auroras, pesca en hielo. Reserve desde media jornada hasta una semana con GetYourGuide.',
        priceLine: 'Precios en directo en GetYourGuide · confirmación inmediata',
        ctaLabel: 'Ver actividades en Laponia',
      },
      'pt-BR': {
        label: '03  ·  Fazer',
        headline: 'Um dia em meio à natureza',
        body:
          'Safáris de huskies, passeios de snowmobile, caças à aurora, pesca no gelo. Reserve de meio dia a uma semana inteira pelo GetYourGuide.',
        priceLine: 'Preços em tempo real no GetYourGuide · confirmação imediata',
        ctaLabel: 'Ver atividades na Lapônia',
      },
      'zh-CN': {
        label: '03  ·  体验',
        headline: '荒野中的一天',
        body:
          '哈士奇雪橇之旅、雪地摩托、极光追寻、冰上垂钓。可通过 GetYourGuide 预订半日体验或整整一周的行程。',
        priceLine: 'GetYourGuide 实时价格 · 即时确认',
        ctaLabel: '浏览拉普兰活动',
      },
},
  },
  // ── Complements (2026-09-11) ─────────────────────────────────────────
  // Lomarengas: Adtraction, flat fee per booking; the network's only real
  // cabin feed. Landing pages verified 200 on 2026-09-11 (fi + en).
  {
    partner: 'lomarengas',
    sid: 'home_build_cabin',
    image: '/images/rail-cabin.webp',
    tier: 'extra',
    destination: 'https://www.lomarengas.fi/en/cottage-search/lappi',
    destinationByLang: { fi: 'https://www.lomarengas.fi/mokkihaku/lappi' },
    icon: TreePine,
    imgVariant: 'forest',
    bgHex: '#0E1F1A',
    labels: {
      en: {
        label: '04  ·  Cabin',
        headline: 'A cabin of your own',
        body: 'Lakeside and fell-side holiday homes across Lapland. Lomarengas lists them by area; you book there.',
        priceLine: 'Live availability on Lomarengas · book direct',
        ctaLabel: 'Browse Lapland cabins',
      },
      fi: {
        label: '04  ·  Mökki',
        headline: 'Oma mökki Lapissa',
        body: 'Järven rannalta tunturin kupeeseen. Lomarengas listaa Lapin lomamökit alueittain, ja varaus tehdään suoraan siellä.',
        priceLine: 'Ajantasainen saatavuus Lomarenkaalla · varaus suoraan',
        ctaLabel: 'Selaa Lapin mökkejä',
      },
      de: {
        label: '04  ·  Hütte',
        headline: 'Eine eigene Hütte in Lappland',
        body: 'Ferienhäuser am See und am Fjäll in ganz Lappland. Lomarengas listet sie nach Gebiet, gebucht wird direkt dort.',
        priceLine: 'Aktuelle Verfügbarkeit bei Lomarengas · Buchung direkt dort',
        ctaLabel: 'Hütten in Lappland ansehen',
      },
      ja: {
        label: '04  ·  コテージ',
        headline: '自分たちだけのコテージ',
        body: '湖畔や丘陵のふもとに建つ貸別荘がラップランド各地にあります。Lomarengasがエリア別に掲載し、そのまま予約できます。',
        priceLine: 'Lomarengasで最新の空き状況 · 直接予約',
        ctaLabel: 'ラップランドのコテージを見る',
      },
      ko: {
        label: '04  ·  통나무집',
        headline: '우리만의 통나무집',
        body: '호숫가와 펠 기슭의 휴가용 주택이 라플란드 곳곳에 있습니다. Lomarengas가 지역별로 정리해 두었고, 예약은 바로 그곳에서 합니다.',
        priceLine: 'Lomarengas 실시간 예약 가능 여부 · 직접 예약',
        ctaLabel: '라플란드 통나무집 보기',
      },
      fr: {
        label: '04  ·  Chalet',
        headline: 'Un chalet rien que pour vous',
        body: 'Des maisons de vacances au bord des lacs et au pied des fjälls, partout en Laponie. Lomarengas les classe par secteur et vous réservez directement chez eux.',
        priceLine: 'Disponibilités en direct sur Lomarengas · réservation directe',
        ctaLabel: 'Voir les chalets en Laponie',
      },
      it: {
        label: '04  ·  Baita',
        headline: 'Una baita tutta per Lei',
        body: 'Case vacanza in riva ai laghi e ai piedi dei fjäll in tutta la Lapponia. Lomarengas le elenca per zona e la prenotazione si fa direttamente lì.',
        priceLine: 'Disponibilità in tempo reale su Lomarengas · prenotazione diretta',
        ctaLabel: 'Vedi le baite in Lapponia',
      },
      nl: {
        label: '04  ·  Hut',
        headline: 'Een eigen hut in Lapland',
        body: 'Vakantiehuizen aan het meer en aan de voet van de fjäll, door heel Lapland. Lomarengas ordent ze per gebied en u boekt er rechtstreeks.',
        priceLine: 'Actuele beschikbaarheid op Lomarengas · rechtstreeks boeken',
        ctaLabel: 'Hutten in Lapland bekijken',
      },
      sv: {
        label: '04  ·  Stuga',
        headline: 'En egen stuga i Lappland',
        body: 'Semesterhus vid sjön och vid fjällets fot i hela Lappland. Lomarengas listar dem områdesvis, och du bokar direkt där.',
        priceLine: 'Aktuell tillgänglighet hos Lomarengas · boka direkt',
        ctaLabel: 'Bläddra bland stugor i Lappland',
      },
      es: {
        label: '04  ·  Cabaña',
        headline: 'Una cabaña para usted',
        body: 'Casas de vacaciones junto al lago y al pie de los fjäll por toda Laponia. Lomarengas las ordena por zona y la reserva se hace directamente allí.',
        priceLine: 'Disponibilidad en directo en Lomarengas · reserva directa',
        ctaLabel: 'Ver cabañas en Laponia',
      },
      'pt-BR': {
        label: '04  ·  Cabana',
        headline: 'Uma cabana só sua',
        body: 'Casas de férias à beira do lago e ao pé dos fjäll por toda a Lapônia. A Lomarengas organiza por região, e você reserva direto lá.',
        priceLine: 'Disponibilidade em tempo real na Lomarengas · reserva direta',
        ctaLabel: 'Ver cabanas na Lapônia',
      },
      'zh-CN': {
        label: '04  ·  木屋',
        headline: '一栋属于你的木屋',
        body: '湖畔与山麓的度假屋遍布拉普兰各地。Lomarengas 按区域列出，可直接在其网站预订。',
        priceLine: 'Lomarengas 实时空房 · 直接预订',
        ctaLabel: '查看拉普兰木屋',
      },
    },
  },
  // Welcome Pickups: Travelpayouts, airport transfers. Rovaniemi city page
  // verified 200 on 2026-09-11 (/finland/ is 404 — never link the country).
  {
    partner: 'welcomepickups',
    sid: 'home_build_transfer',
    image: '/images/rail-transfer.webp',
    tier: 'extra',
    destination: 'https://www.welcomepickups.com/rovaniemi/',
    icon: CarTaxiFront,
    imgVariant: 'ice',
    bgHex: '#101A2E',
    labels: {
      en: {
        label: '05  ·  Transfer',
        headline: 'Met at the airport',
        body: 'A driver meets you at Rovaniemi airport and takes you to your hotel or cabin, at a price agreed when you book. Through Welcome Pickups.',
        priceLine: 'Price fixed at booking on Welcome Pickups · Rovaniemi airport',
        ctaLabel: 'Book a Rovaniemi transfer',
      },
      fi: {
        label: '05  ·  Kuljetus',
        headline: 'Kuljettaja vastassa kentällä',
        body: 'Kuljettaja odottaa Rovaniemen lentoasemalla ja vie hotellille tai mökille hintaan, joka sovitaan jo varatessa. Varaus Welcome Pickupsin kautta.',
        priceLine: 'Hinta sovitaan varatessa · Rovaniemen lentoasema',
        ctaLabel: 'Varaa kuljetus Rovaniemellä',
      },
      de: {
        label: '05  ·  Transfer',
        headline: 'Am Flughafen abgeholt',
        body: 'Ein Fahrer erwartet Sie am Flughafen Rovaniemi und bringt Sie zum Hotel oder zur Hütte, der Preis steht schon bei der Buchung fest. Gebucht über Welcome Pickups.',
        priceLine: 'Festpreis bei Welcome Pickups · Flughafen Rovaniemi',
        ctaLabel: 'Transfer in Rovaniemi buchen',
      },
      ja: {
        label: '05  ·  送迎',
        headline: '空港でドライバーがお出迎え',
        body: 'ロヴァニエミ空港でドライバーが待ち、ホテルやコテージまで送ります。料金は予約時に確定します。Welcome Pickupsで予約。',
        priceLine: 'Welcome Pickupsで予約時に料金確定 · ロヴァニエミ空港',
        ctaLabel: 'ロヴァニエミの送迎を予約',
      },
      ko: {
        label: '05  ·  픽업',
        headline: '공항에서 기사가 마중',
        body: '로바니에미 공항에서 기사가 기다렸다가 호텔이나 통나무집까지 데려다줍니다. 요금은 예약할 때 확정됩니다. Welcome Pickups로 예약합니다.',
        priceLine: 'Welcome Pickups 예약 시 요금 확정 · 로바니에미 공항',
        ctaLabel: '로바니에미 픽업 예약',
      },
      fr: {
        label: '05  ·  Transfert',
        headline: 'Un chauffeur vous attend',
        body: 'Un chauffeur vous accueille à l’aéroport de Rovaniemi et vous conduit à l’hôtel ou au chalet, au prix fixé dès la réservation. Réservation via Welcome Pickups.',
        priceLine: 'Prix fixé à la réservation sur Welcome Pickups · aéroport de Rovaniemi',
        ctaLabel: 'Réserver un transfert à Rovaniemi',
      },
      it: {
        label: '05  ·  Transfer',
        headline: 'Un autista ad attenderLa',
        body: 'Un autista La accoglie all’aeroporto di Rovaniemi e La porta in hotel o in baita, al prezzo fissato già al momento della prenotazione. Si prenota tramite Welcome Pickups.',
        priceLine: 'Prezzo fissato alla prenotazione su Welcome Pickups · aeroporto di Rovaniemi',
        ctaLabel: 'Prenoti un transfer a Rovaniemi',
      },
      nl: {
        label: '05  ·  Transfer',
        headline: 'Opgehaald op het vliegveld',
        body: 'Een chauffeur wacht u op op de luchthaven van Rovaniemi en brengt u naar uw hotel of hut, voor een prijs die al bij het boeken vaststaat. Geboekt via Welcome Pickups.',
        priceLine: 'Vaste prijs bij Welcome Pickups · luchthaven Rovaniemi',
        ctaLabel: 'Transfer in Rovaniemi boeken',
      },
      sv: {
        label: '05  ·  Transfer',
        headline: 'Chaufför som möter på flygplatsen',
        body: 'En chaufför väntar på Rovaniemi flygplats och kör dig till hotellet eller stugan, till ett pris som bestäms redan vid bokningen. Bokas via Welcome Pickups.',
        priceLine: 'Fast pris hos Welcome Pickups · Rovaniemi flygplats',
        ctaLabel: 'Boka transfer i Rovaniemi',
      },
      es: {
        label: '05  ·  Traslado',
        headline: 'Un conductor le espera',
        body: 'Un conductor le recibe en el aeropuerto de Rovaniemi y le lleva al hotel o a la cabaña, con el precio fijado al reservar. Se reserva a través de Welcome Pickups.',
        priceLine: 'Precio fijado al reservar en Welcome Pickups · aeropuerto de Rovaniemi',
        ctaLabel: 'Reservar un traslado en Rovaniemi',
      },
      'pt-BR': {
        label: '05  ·  Transfer',
        headline: 'Motorista esperando no aeroporto',
        body: 'Um motorista espera você no aeroporto de Rovaniemi e leva até o hotel ou a cabana, com o preço definido já na reserva. Reservado pela Welcome Pickups.',
        priceLine: 'Preço definido na reserva na Welcome Pickups · aeroporto de Rovaniemi',
        ctaLabel: 'Reservar transfer em Rovaniemi',
      },
      'zh-CN': {
        label: '05  ·  接机',
        headline: '司机在机场等你',
        body: '司机在罗瓦涅米机场等候，送你到酒店或木屋，价格在预订时即已确定。通过 Welcome Pickups 预订。',
        priceLine: 'Welcome Pickups 预订时锁定价格 · 罗瓦涅米机场',
        ctaLabel: '预订罗瓦涅米接机',
      },
    },
  },
];

const COPY: Record<CopyLang, { eyebrow: string; h2: string; lead: string; affiliateNote: string }> = {
  en: {
    eyebrow: 'Path one',
    h2: 'Build your own',
    lead:
      "Pick a place to stay, a way to get around, and what to do when you're there. Three tracks, real prices, book direct on each partner’s site.",
    affiliateNote: 'Affiliate links. A commission may be earned on bookings, at no cost to you.',
  },
  fi: {
    eyebrow: 'Polku 1',
    h2: 'Kokoa itse',
    lead:
      'Valitse majoitus, kulkuväline ja päiväretket: kolme erillistä raidetta, reaaliaikaiset hinnat, varaus suoraan kumppanin sivuilla. Lähteet näkyvillä, kirjoitettu Suomesta.',
    affiliateNote:
      'Sivusto käyttää kumppanuuslinkkejä. Varauksesta voi tulla pieni provisio, ilman lisäkustannuksia sinulle.',
  },
  de: {
    eyebrow: 'Weg eins',
    h2: 'Selbst zusammenstellen',
    lead:
      'Wählen Sie Unterkunft, Fortbewegung und Tagestouren: drei Module, Live-Preise, direkt beim jeweiligen Partner buchbar.',
    affiliateNote:
      'Partnerlinks. Bei einer Buchung kann eine geringe Provision anfallen, ohne Mehrkosten für Sie.',
  },
  ja: {
    eyebrow: 'ルート1',
    h2: '自分で組み立てる',
    lead:
      '宿泊先、移動手段、現地での体験を選んでください。3つの方法、リアルタイム価格、各パートナーのサイトで直接ご予約いただけます。',
    affiliateNote: 'アフィリエイトリンクを含みます。ご予約に対し、お客様への追加料金なしで手数料が支払われる場合があります。',
  },
  ko: {
    eyebrow: '경로 1',
    h2: '직접 조립하기',
    lead:
      '숙박, 이동 수단, 현지에서 할 활동을 직접 선택하세요. 세 갈래(숙박·이동·액티비티), 실시간 가격, 각 파트너 사이트에서 직접 예약합니다.',
    affiliateNote: '제휴 링크가 포함되어 있습니다. 예약 시 고객 추가 부담 없이 소액의 수수료가 발생할 수 있습니다.',
  },
  fr: {
    eyebrow: 'Voie 1',
    h2: 'Composez vous-même',
    lead:
      'Choisissez un hébergement, un mode de déplacement et ce que vous allez faire sur place. Trois rails, tarifs en direct, réservation directe sur le site de chaque partenaire.',
    affiliateNote:
      'Liens d\'affiliation. Une commission peut être perçue sur les réservations, sans coût supplémentaire pour vous.',
  },
  it: {
    eyebrow: 'Strada 1',
    h2: 'Lo componga Lei',
    lead:
      'Scelga dove dormire, come spostarsi e cosa fare sul posto. Tre binari, prezzi in tempo reale, prenotazione diretta sul sito di ciascun partner.',
    affiliateNote:
      'Link di affiliazione. Sulle prenotazioni può maturare una commissione, senza costi aggiuntivi per Lei.',
  },
  nl: {
    eyebrow: 'Route 1',
    h2: 'Zelf samenstellen',
    lead:
      'Kies een plek om te verblijven, een manier om u te verplaatsen en wat u gaat doen. Drie sporen, live prijzen, direct boeken bij elke partner.',
    affiliateNote:
      'Affiliate-links. Bij een boeking kan een kleine commissie worden uitgekeerd, zonder extra kosten voor u.',
  },
  sv: {
    eyebrow: 'Väg 1',
    h2: 'Bygg din egen',
    lead:
      'Välj ett ställe att bo på, ett sätt att ta dig runt och vad du vill göra på plats. Tre spår, verkliga priser, boka direkt hos varje partner.',
    affiliateNote:
      'Affiliatelänkar. Bokningar kan ge en provision, utan kostnad för dig.',
  },
  es: {
    eyebrow: 'Camino 1',
    h2: 'Móntelo usted mismo',
    lead:
      'Elija dónde alojarse, cómo moverse y qué hacer una vez allí. Tres vías, precios reales, reserva directa en la web de cada socio.',
    affiliateNote:
      'Enlaces de afiliado. Las reservas pueden generar una comisión, sin coste adicional para usted.',
  },
  'pt-BR': {
    eyebrow: 'Caminho 1',
    h2: 'Monte você mesmo',
    lead:
      'Escolha onde ficar, como se locomover e o que fazer no destino. Três trilhos, preços reais, reserva direta no site de cada parceiro.',
    affiliateNote:
      'Links de afiliado. As reservas podem gerar uma comissão, sem custo adicional para você.',
  },
  'zh-CN': {
    eyebrow: '路线 1',
    h2: '自己组合行程',
    lead:
      '挑选住宿、出行方式以及到达后想做的事。三条线路，真实价格，直接在各合作伙伴网站预订。',
    affiliateNote:
      '含联盟链接。预订可能产生佣金，您无需额外付费。',
  },
};

function RailArticle({ rail: r, lang, tier }: { rail: RailCard; lang: CopyLang; tier: 'core' | 'extra' }) {
  const t = r.labels[lang];
  const destination = r.destinationByLang?.[lang] ?? r.destination;
  const isCore = tier === 'core';
  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 hover:border-vibe-pink/50 transition-colors"
      style={{ background: r.bgHex }}
    >
      {/* Photo first: the card is a picture of the thing, then the words. */}
      <div className={`relative overflow-hidden ${isCore ? 'aspect-[16/10]' : 'aspect-[21/9]'}`}>
        <img
          src={r.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: `linear-gradient(to top, ${r.bgHex} 0%, transparent 100%)` }} aria-hidden="true" />
        <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-deep-night/70 backdrop-blur px-3 py-1.5 border border-white/15">
          <r.icon className="w-4 h-4 text-vibe-pink" strokeWidth={1.6} aria-hidden="true" />
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-snow/90">{t.label}</span>
        </div>
      </div>

      <div className={`flex flex-col flex-1 ${isCore ? 'p-6 sm:p-7' : 'p-5 sm:p-6'}`}>
        <h3 className={`font-heading text-snow/95 tracking-wide leading-[0.98] mb-3 ${isCore ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'}`}>
          {t.headline}
        </h3>

        <p className={`text-snow/75 font-body leading-[1.65] ${isCore ? 'text-[15px] mb-4' : 'text-[14px] mb-3'}`}>
          {t.body}
        </p>

        <Erotinrivi className="font-mono text-[12px] tracking-[0.04em] text-arctic-cyan/90 mb-5" osat={erotinOsat(t.priceLine)} />

        <AffiliateCTA
          partner={r.partner}
          sid={r.sid}
          destination={destination}
          className={`mt-auto inline-flex items-center justify-between gap-2 px-4 py-3 rounded-lg font-body font-semibold text-[14px] transition-colors ${
            isCore
              ? 'bg-vibe-pink hover:bg-vibe-pink/90 text-white'
              : 'border border-snow/30 text-snow hover:border-vibe-pink hover:text-vibe-pink'
          }`}
        >
          <span>{t.ctaLabel}</span>
          <span aria-hidden="true">→</span>
        </AffiliateCTA>
      </div>
    </article>
  );
}

export default function BuildYourOwn() {
  const lang = useLang();
  const c = COPY[copyLang(lang)];
  return (
    <section id="build" className="bg-deep-night pt-20 sm:pt-28 pb-12 sm:pb-16">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
        <header className="mb-10 sm:mb-14 max-w-[820px] mx-auto text-center lg:mx-0 lg:text-left">
          <p className="cap-meta">{c.eyebrow}</p>
          <h2 className="mt-2 font-heading tracking-tight leading-[0.92] text-snow text-5xl sm:text-7xl break-words hyphens-auto [text-wrap:balance]">
            {c.h2}
          </h2>
          <p className="mt-5 mx-auto w-fit text-left lg:mx-0 lg:w-auto text-snow/70 font-body text-base sm:text-lg leading-relaxed max-w-xl">
            {c.lead}
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 sm:max-lg:[&>*:last-child:nth-child(odd)]:col-span-2 sm:max-lg:[&>*:last-child:nth-child(odd)]:justify-self-center sm:max-lg:[&>*:last-child:nth-child(odd)]:w-[calc(50%_-_0.625rem)]">
          {rails.filter((r) => (r.tier ?? 'core') === 'core').map((r) => (
            <RailArticle key={r.sid} rail={r} lang={copyLang(lang)} tier="core" />
          ))}
        </div>

        {/* Complements — same rail model, shorter cards, second row. */}
        <div className="grid sm:grid-cols-2 gap-5 lg:gap-6 mt-5 lg:mt-6">
          {rails.filter((r) => r.tier === 'extra').map((r) => (
            <RailArticle key={r.sid} rail={r} lang={copyLang(lang)} tier="extra" />
          ))}
        </div>

        <p className="cap-meta mt-6 text-snow/60">
          {c.affiliateNote}
        </p>
      </div>
    </section>
  );
}

/**
 * RailTile — the same rail, compact. Used at the foot of other pages where the
 * reader has finished reading and needs the next booking step (Vesa 12.9.:
 * *"tama ns. sivun alhaalla oleva navigaatio toisiin tuotteisiin voisi olla
 * paljon enemman"* — kolme paljasta nappia ei ollut navigaatio).
 */
export function RailTile({ rail: r, lang }: { rail: RailCard; lang: CopyLang }) {
  const t = r.labels[lang];
  const destination = r.destinationByLang?.[lang] ?? r.destination;
  return (
    <div
      className="group relative flex overflow-hidden rounded-2xl border border-white/10 hover:border-vibe-pink/50 transition-colors"
      style={{ background: r.bgHex }}
    >
    <AffiliateCTA
      partner={r.partner}
      sid={`${r.sid}_tile`}
      destination={destination}
      className="flex flex-col w-full"
    >
      <span className="relative block aspect-[16/10] overflow-hidden">
        <img
          src={r.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <span className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: `linear-gradient(to top, ${r.bgHex} 0%, transparent 100%)` }} aria-hidden="true" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-deep-night/70 backdrop-blur px-3 py-1.5 border border-white/15">
          <r.icon className="w-3.5 h-3.5 text-vibe-pink" strokeWidth={1.6} aria-hidden="true" />
          <span className="font-mono text-[10.5px] tracking-[0.12em] uppercase text-snow/90">{t.label}</span>
        </span>
      </span>
      <span className="flex flex-col flex-1 p-5">
        <span className="font-heading text-snow/95 tracking-wide leading-[1.0] text-2xl mb-2">{t.headline}</span>
        <span className="font-body text-[13.5px] leading-[1.6] text-snow/70 mb-4">{t.body}</span>
        <span className="mt-auto inline-flex items-center gap-2 font-body font-semibold text-[13.5px] text-vibe-pink group-hover:text-white transition-colors">
          {t.ctaLabel}<span aria-hidden="true">→</span>
        </span>
      </span>
    </AffiliateCTA>
    </div>
  );
}
