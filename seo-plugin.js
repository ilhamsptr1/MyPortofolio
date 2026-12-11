/**
 * SEO Plugin for Ilham Saputra Portfolio
 * Injects structured schema.org JSON-LD, meta tags, and llms.txt at build time.
 */

const BASE_URL = 'https://ilhammsptr.web.id';

const ILHAM_PROJECTS = [
  {
    name: 'IMovie',
    description: 'Modern movie and TV series streaming platform with Full HD playback, Indonesian subtitles, and watchlist.',
    url: 'https://imovie.web.id/',
    tags: 'Next.js, Streaming, Tailwind CSS',
  },
  {
    name: 'IMusic',
    description: 'Online music streaming player featuring crisp audio playback, synced real-time lyrics, and playlists.',
    url: 'https://imusic.web.id/',
    tags: 'Astro, Android, Streaming',
  },
  {
    name: 'ITube',
    description: 'Ad-free YouTube player and official APK landing page for Android 8.0+ and Android TV featuring background playback, PiP, and SponsorBlock.',
    url: 'https://itube.ilhammsptr.web.id/',
    tags: 'Astro, Android, Android TV, Cloudflare',
  },
  {
    name: 'ConvertHub',
    description: 'All-in-one file converter and utility suite for fast image, document, and media conversions.',
    url: 'https://ilham-converthub.ilhamsptr.workers.dev/',
    tags: 'Next.js, Workers API, Tools',
  },
  {
    name: 'AI News Analyzer',
    description: 'Analyze news articles using AI with sentiment analysis, named entity recognition, and automated summarization.',
    url: 'https://ilham-ainewsanalyzer.ilhamsptr.workers.dev/',
    tags: 'React, AI, NLP, Vite',
  },
  {
    name: 'i-Photo Booth',
    description: 'Interactive web-based photo booth application with live camera capture, custom strips, and filters.',
    url: 'https://ilham-photobooth.ilhamsptr.workers.dev/',
    tags: 'React, Webcam API, Tailwind CSS',
  },
  {
    name: 'Prediksi Bola',
    description: 'Football match prediction platform with live schedules, team statistics, and head-to-head forecasts.',
    url: 'https://ilham-prediksibola.ilhamsptr.workers.dev/',
    tags: 'React, API, Sports',
  },
  {
    name: 'Laporan Keuangan',
    description: 'Financial reporting dashboard to track income, expenses, and cash balance cleanly.',
    url: 'https://ilham-laporankeuangan.ilhamsptr.workers.dev/',
    tags: 'React, Dashboard, Finance',
  },
  {
    name: 'Aplikasi Cuaca',
    description: 'Real-time weather application showing live conditions and forecasts across cities.',
    url: 'https://imusic.web.id/cuaca-1/',
    tags: 'JavaScript, Weather API, CSS',
  },
  {
    name: 'Ultra Milk Promo',
    description: 'Promotional campaign landing page built for Ultra Milk with interactive cards and smooth pacing.',
    url: 'https://imusic.web.id/ultramilk/',
    tags: 'HTML, CSS, Landing Page',
  },
  {
    name: 'i-Rating',
    description: 'Modular user feedback and star rating widget with comment moderation and live distributions.',
    url: 'https://ilham-irating.ilhamsptr.workers.dev/',
    tags: 'React, UI/UX, Feedback',
  },
];

function buildJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${BASE_URL}/#person`,
        name: 'Ilham Saputra',
        alternateName: ['Ilham'],
        url: BASE_URL,
        jobTitle: 'Informatics Engineering',
        description:
          'Ilham Saputra is an Informatics Engineering student at Universitas Gunadarma specializing in React, Next.js, Three.js, and modern interactive web interfaces.',
        knowsAbout: ['React', 'Next.js', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'Three.js', 'GSAP', 'Cloudflare Workers', 'UI/UX Design'],
        sameAs: [
          'https://www.linkedin.com/in/ilham-saputra09',
          'https://github.com/ilhamsptr1',
          'https://www.instagram.com/ilhammsptra_/',
          'https://www.tiktok.com/@ninetofive925',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        url: BASE_URL,
        name: 'Ilham Saputra | Informatics Engineering Portfolio',
        description: 'Interactive POS developer portfolio by Ilham Saputra showcasing 11 live web apps, 3D space, inventory, and contact.',
        publisher: {
          '@id': `${BASE_URL}/#person`,
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${BASE_URL}/#projectslist`,
        name: 'Portfolio Projects by Ilham Saputra',
        description: 'Eleven live web applications built and deployed by Ilham Saputra.',
        numberOfItems: ILHAM_PROJECTS.length,
        itemListElement: ILHAM_PROJECTS.map((proj, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'CreativeWork',
            name: proj.name,
            description: proj.description,
            url: proj.url,
            creator: { '@id': `${BASE_URL}/#person` },
            keywords: proj.tags,
          },
        })),
      },
    ],
  };
}

export function generateSeoHtml() {
  return {
    name: 'generate-seo-html',
    transformIndexHtml(html) {
      const siteTitle = 'Home | Ilham Saputra';
      const siteDescription =
        'Interactive POS portfolio by Ilham Saputra. Informatics Engineering student at Universitas Gunadarma showcasing 11 live web apps, 3D space, tools, and contact.';

      let seoHtml = `<div id="seo-content" class="sr-only-seo">\n`;
      seoHtml += `  <p>${siteTitle}: ${siteDescription}</p>\n`;
      seoHtml += `  <ul>\n`;
      ILHAM_PROJECTS.forEach((p) => {
        seoHtml += `    <li><a href="${p.url}">${p.name}</a>: ${p.description}</li>\n`;
      });
      seoHtml += `  </ul>\n`;
      seoHtml += `</div>\n`;

      const jsonLd = buildJsonLd();
      const jsonLdScript = `\n  <script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n  </script>\n`;

      let transformedHtml = html
        .replace(/<title>.*?<\/title>/, `<title>${siteTitle}</title>`)
        .replace(/<meta\s+name="description"\s+content=".*?"\s*\/?>/, `<meta name="description" content="${siteDescription}" />`)
        .replace(/<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i, `<link rel="canonical" href="${BASE_URL}/" />`);

      transformedHtml = transformedHtml.replace('</head>', `${jsonLdScript}</head>`);

      if (transformedHtml.includes('id="seo-content"')) {
        transformedHtml = transformedHtml.replace(/<div id="seo-content" class="sr-only-seo">[\s\S]*?<\/div>/, seoHtml);
      } else {
        transformedHtml = transformedHtml.replace('</body>', `${seoHtml}</body>`);
      }

      return transformedHtml;
    },

    generateBundle() {
      const llms = [
        '# Ilham Saputra',
        '',
        '> Interactive POS-inspired developer portfolio by Ilham Saputra, Informatics Engineering student at Universitas Gunadarma, Indonesia, showcasing 11 live web applications, 3D workspace, developer inventory, and resume.',
        '',
        '## Main Pages',
        '',
        `- [Home](${BASE_URL}/): Interactive 16-app POS portfolio launcher`,
        `- [Projects](${BASE_URL}/projects): Archive of 11 live web apps with preview`,
        `- [3D Studio](${BASE_URL}/3d): Interactive Three.js 3D portfolio space`,
        `- [Inventory](${BASE_URL}/inventory): Core engineering stack, tools, and CV`,
        `- [Resume](${BASE_URL}/resume): Education, skills, and downloadable PDF resume`,
        `- [About](${BASE_URL}/about): Background and engineering focus`,
        `- [Contact](${BASE_URL}/contact): Email, social profiles, and quick message composer`,
        `- [Download CV (PDF)](${BASE_URL}/cv.pdf): Direct PDF resume`,
        '',
        '## Live Shipped Projects',
        '',
        ...ILHAM_PROJECTS.map((p) => `- [${p.name}](${p.url}): ${p.description}`),
        '',
        '## Contact',
        '',
        '- [Email](mailto:ilham09saputraaa@gmail.com): ilham09saputraaa@gmail.com',
        '- [LinkedIn](https://www.linkedin.com/in/ilham-saputra09): linkedin.com/in/ilham-saputra09',
        '- [GitHub](https://github.com/ilhamsptr1): github.com/ilhamsptr1',
        '- [Instagram](https://www.instagram.com/ilhammsptra_/): @ilhammsptra_',
        '- [TikTok](https://www.tiktok.com/@ninetofive925): @ninetofive925',
        '',
      ].join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: llms,
      });
    },
  };
}
