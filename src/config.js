// Empty destinations are hidden. Replace temporary PDF images with originals here.
export const config = {
  email: 'mohamed.walaa.zain@gmail.com',
  github: 'https://github.com/mohamed-walaa-zain',
  linkedin: 'https://www.linkedin.com/in/mohamedwalaadev/',
  whatsapp: '', // Optional contact link.
  cvFile: '/My-Portfolio/downloads/cv.pdf',
  portfolioFile: '/My-Portfolio/downloads/portfolio.pdf', // e.g. /Mohamed-Walaa-Zain-CV.pdf, placed in public/
  siteUrl: 'https://mohamed-walaa-zain.github.io/My-Portfolio', // Your public origin after deployment, without trailing slash.
  ogImage: '/My-Portfolio/images/og-placeholder.png',
  logo: '/My-Portfolio/assets/favicon.svg',
  aboutPortrait: '/My-Portfolio/assets/about-portrait-700.webp',
  aboutPortraitSet: '/My-Portfolio/assets/about-portrait-400.webp 400w, /My-Portfolio/assets/about-portrait-700.webp 700w, /My-Portfolio/assets/about-portrait.webp 1122w',
  learningSource: 'https://laracasts.com',
  projects: {
    masr: { slug: 'masr-security', image: '/My-Portfolio/images/masr-storefront.webp', srcSet: '/My-Portfolio/images/masr-400.webp 400w, /My-Portfolio/images/masr-800.webp 800w, /My-Portfolio/images/masr-storefront.webp 1440w', sizes: '(max-width: 560px) calc(100vw - 40px), (max-width: 999px) calc(100vw - 96px), 720px', width: 1440, height: 904, live: '/My-Portfolio/demos/masr-security/', source: 'https://github.com/mohamed-walaa-zain/Masr-Security' },
    saboteur: { slug: 'saboteur', live: '/My-Portfolio/demos/saboteur/', source: 'https://github.com/mohamed-walaa-zain/saboteur', image: '/My-Portfolio/assets/saboteur-bench.webp', srcSet: '/My-Portfolio/images/saboteur-400.webp 400w, /My-Portfolio/images/saboteur-800.webp 800w, /My-Portfolio/assets/saboteur-bench.webp 1440w', sizes: '(max-width: 560px) calc(100vw - 40px), (max-width: 999px) calc(100vw - 96px), 720px', width: 1440, height: 900 },
    kashf: { slug: 'kashf', live: '/My-Portfolio/demos/kashf/', source: 'https://github.com/mohamed-walaa-zain/kashf', image: '/My-Portfolio/assets/kashf-day.webp', srcSet: '/My-Portfolio/images/kashf-400.webp 400w, /My-Portfolio/images/kashf-800.webp 800w, /My-Portfolio/assets/kashf-day.webp 1440w', sizes: '(max-width: 560px) calc(100vw - 40px), (max-width: 999px) calc(100vw - 96px), 720px', width: 1440, height: 900 },
    sotouh: { slug: 'sotouh', live: '/My-Portfolio/demos/sotouh/', source: 'https://github.com/mohamed-walaa-zain/sotouh', image: '/My-Portfolio/assets/sotouh-city.webp', srcSet: '/My-Portfolio/images/sotouh-400.webp 400w, /My-Portfolio/images/sotouh-800.webp 800w, /My-Portfolio/assets/sotouh-city.webp 1440w', sizes: '(max-width: 560px) calc(100vw - 40px), (max-width: 999px) calc(100vw - 96px), 720px', width: 1440, height: 900 },
    pharmaflow: { slug: 'pharmaflow', live: '/My-Portfolio/demos/pharmaflow/', source: 'https://github.com/mohamed-walaa-zain/pharmaflow', image: '/My-Portfolio/assets/pharmaflow-dashboard.webp', srcSet: '/My-Portfolio/images/pharmaflow-400.webp 400w, /My-Portfolio/images/pharmaflow-800.webp 800w, /My-Portfolio/assets/pharmaflow-dashboard.webp 1440w', sizes: '(max-width: 560px) calc(100vw - 40px), (max-width: 999px) calc(100vw - 96px), 720px', width: 1440, height: 900 },
    bank: { slug: 'mvp-bank', source: 'https://github.com/mohamed-walaa-zain/mvp-bank', image: '/My-Portfolio/assets/bank-signin-screen.webp', srcSet: '/My-Portfolio/images/bank-400.webp 400w, /My-Portfolio/images/bank-800.webp 800w, /My-Portfolio/assets/bank-signin-screen.webp 1440w', sizes: '(max-width: 560px) calc(100vw - 40px), (max-width: 999px) calc(100vw - 96px), 720px', width: 1440, height: 900, live: 'https://mvp-bank.vercel.app/', roles: { customer: 'https://mvp-bank.vercel.app/?role=customer', admin: 'https://mvp-bank.vercel.app/?role=admin' } },
    order: { slug: 'order-app', live: 'https://order-app-frontend-one.vercel.app/', roles: { customer: 'https://order-app-frontend-one.vercel.app/?demo=customer', owner: 'https://order-app-frontend-one.vercel.app/?demo=owner', admin: 'https://order-app-frontend-one.vercel.app/?demo=admin' }, image: '/My-Portfolio/assets/order-signin-screen.webp', srcSet: '/My-Portfolio/images/order-400.webp 400w, /My-Portfolio/images/order-800.webp 800w, /My-Portfolio/assets/order-signin-screen.webp 1440w', sizes: '(max-width: 560px) calc(100vw - 40px), (max-width: 999px) calc(100vw - 96px), 720px', width: 1440, height: 900, source: 'https://github.com/mohamed-walaa-zain/Order-App' },
    batman: { slug: 'batman-cave-ideas', live: '/My-Portfolio/demos/batman-cave-ideas/', image: '', source: 'https://github.com/mohamed-walaa-zain/Batman-Cave-ideas' },
  },
};
