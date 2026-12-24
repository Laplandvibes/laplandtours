// This site has closed. Every address answers 410 Gone with one sentence and a plain link to the new place.
// No redirects. The only files served are the font and the logo of this page.
const SITE = {
  "title": {
    "en": "LaplandTours has closed",
    "fi": "LaplandTours on suljettu",
    "de": "LaplandTours ist geschlossen",
    "ja": "LaplandTours は終了しました",
    "es": "LaplandTours ha cerrado",
    "pt-BR": "O LaplandTours foi encerrado",
    "zh-CN": "LaplandTours 已关闭",
    "ko": "LaplandTours 운영 종료",
    "fr": "LaplandTours a fermé",
    "it": "LaplandTours è stato chiuso",
    "nl": "LaplandTours is gesloten",
    "sv": "LaplandTours har stängt"
  },
  "places": [
    {
      "domain": "laplandvisit.com",
      "path": "/itineraries/",
      "pages": [
        "design-tour"
      ],
      "pagePath": {
        "design-tour": "/itineraries/#trip-request"
      },
      "sentence": {
        "en": "This site has closed, but you can find ready-made trip plans and our trip request form at {link}.",
        "fi": "Tämä sivusto on suljettu, mutta valmiit matkasuunnitelmat ja matkapyynnön löydät nyt osoitteesta {link}.",
        "de": "Diese Website ist geschlossen, aber fertige Reisepläne und unser Formular für Reisewünsche finden Sie jetzt unter {link}.",
        "ja": "このサイトは終了しましたが、モデルプランと旅行のご希望フォームは {link} でご利用いただけます。",
        "es": "Este sitio ha cerrado, pero encontrará los itinerarios ya preparados y nuestro formulario de viaje en {link}.",
        "pt-BR": "Este site foi encerrado, mas você encontra os roteiros prontos e o nosso formulário de viagem em {link}.",
        "zh-CN": "本网站已关闭，现成行程和旅行需求表现在请见 {link}。",
        "ko": "이 사이트는 운영을 종료했지만, 추천 일정과 여행 문의 양식은 이제 {link}에서 이용하실 수 있습니다.",
        "fr": "Ce site a fermé, mais vous trouverez désormais nos itinéraires tout prêts et notre formulaire de souhaits de voyage sur {link}.",
        "it": "Questo sito è stato chiuso, ma gli itinerari già pronti e il modulo per la richiesta di viaggio si trovano ora su {link}.",
        "nl": "Deze website is gesloten, maar kant-en-klare reisplannen en ons formulier voor reiswensen vindt u nu op {link}.",
        "sv": "Den här webbplatsen har stängt, men färdiga resplaner och vårt formulär för reseönskemål hittar du nu på {link}."
      }
    },
    {
      "domain": "laplandkids.com",
      "path": "/age-guide/",
      "pages": [
        "age-guide"
      ],
      "sentence": {
        "en": "This site has closed, but the age guide is now at {link}.",
        "fi": "Tämä sivusto on suljettu, mutta ikäopas on nyt osoitteessa {link}.",
        "de": "Diese Website ist geschlossen, aber den Altersratgeber finden Sie jetzt unter {link}.",
        "ja": "このサイトは終了しましたが、年齢別ガイドは {link} でご覧いただけます。",
        "es": "Este sitio ha cerrado, pero la guía por edades está ahora en {link}.",
        "pt-BR": "Este site foi encerrado, mas o guia por idade agora está em {link}.",
        "zh-CN": "本网站已关闭，年龄指南现在请见 {link}。",
        "ko": "이 사이트는 운영을 종료했지만, 연령별 가이드는 이제 {link}에서 보실 수 있습니다.",
        "fr": "Ce site a fermé, mais le guide par âge se trouve désormais sur {link}.",
        "it": "Questo sito è stato chiuso, ma la guida per età si trova ora su {link}.",
        "nl": "Deze website is gesloten, maar de leeftijdsgids staat nu op {link}.",
        "sv": "Den här webbplatsen har stängt, men åldersguiden finns nu på {link}."
      }
    }
  ]
};

const LANG_OF_PREFIX = { fi: 'fi', de: 'de', ja: 'ja', es: 'es', br: 'pt-BR', cn: 'zh-CN', kr: 'ko', fr: 'fr', it: 'it', nl: 'nl', sv: 'sv' };

export function answer(url) {
  const [first = '', ...rest] = url.pathname.split('/').filter(Boolean);
  const lang = LANG_OF_PREFIX[first] ?? 'en';
  const prefix = lang === 'en' ? '' : `/${first}`;
  const page = (lang === 'en' ? first : rest[0]) ?? '';
  const place = SITE.places.find((p) => p.pages.includes(page)) ?? SITE.places[0];
  const path = (place.pages.includes(page) && place.pagePath?.[page]) || place.pathByLang?.[lang] || place.path;
  return { lang, title: SITE.title[lang], sentence: place.sentence[lang], domain: place.domain, href: `https://${place.domain}${prefix}${path}` };
}

export function html({ lang, title, sentence, domain, href }) {
  const [before, after] = sentence.split('{link}');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
@font-face{font-family:"Schibsted Grotesk";src:url("/_closed/schibsted-grotesk-latin.woff2") format("woff2");font-weight:400 900;font-display:swap}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:24px;background:#F1F6FC;color:#0F172A;font:450 20px/1.55 "Schibsted Grotesk","Hiragino Sans","Noto Sans JP","Noto Sans SC","Noto Sans KR",system-ui,sans-serif}
main{width:100%;max-width:640px;padding:40px 32px;background:#fff;border:1px solid #9DB4D2;border-radius:20px;box-shadow:0 22px 46px -30px rgba(15,23,42,.3);text-align:center}
img{display:block;width:260px;max-width:100%;height:auto;margin:0 auto 28px}
p{margin:0;text-wrap:balance;overflow-wrap:break-word}
a{color:#002F6C;font-weight:700;text-underline-offset:4px}
a:focus-visible{outline:3px solid #DB2777;outline-offset:3px;border-radius:4px}
</style>
</head>
<body>
<main>
<img src="/_closed/laplandvibes.svg" alt="LaplandVibes">
<p>${before}<a href="${href}">${domain}</a>${after}</p>
</main>
</body>
</html>
`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/_closed/')) return env.ASSETS.fetch(request);
    const a = answer(url);
    return new Response(request.method === 'HEAD' ? null : html(a), {
      status: 410,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'content-language': a.lang,
        'cache-control': 'public, max-age=0, must-revalidate',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
      },
    });
  },
};
