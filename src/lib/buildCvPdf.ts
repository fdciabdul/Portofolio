const DARK = '#111111'
const GRAY = '#444444'

function rule() {
  return { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1, lineColor: DARK }], margin: [0, 6, 0, 8] as [number, number, number, number] }
}
function h2(t: string) {
  return { text: t.toUpperCase(), bold: true, fontSize: 11, color: DARK, characterSpacing: 1, margin: [0, 0, 0, 6] as [number, number, number, number] }
}
function skill(label: string, val: string) {
  return { text: [{ text: label + ': ', bold: true }, { text: val }], margin: [0, 0, 0, 3] as [number, number, number, number] }
}
function job(title: string, meta: string, bullets: string[] = []) {
  const block: any[] = [{
    columns: [
      { text: title, bold: true, fontSize: 11 },
      { text: meta, color: GRAY, fontSize: 9, alignment: 'right' },
    ],
    margin: [0, 0, 0, bullets.length ? 1 : 6],
  }]
  if (bullets.length) {
    block.push({ ul: bullets, margin: [0, 0, 0, 6], fontSize: 10 })
  }
  return { stack: block, unbreakable: true }
}

async function imgDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    return await new Promise((resolve) => {
      const fr = new FileReader()
      fr.onload = () => resolve(fr.result as string)
      fr.onerror = () => resolve(null)
      fr.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

export async function buildCvPdfBlob(): Promise<Blob> {
  const [pmMod, vfsMod, { jakartaVfs }] = await Promise.all([
    import('pdfmake/build/pdfmake'),
    import('pdfmake/build/vfs_fonts'),
    import('../assets/jakartaVfs'),
  ])
  const pdfMake: any = (pmMod as any).default ?? pmMod
  const baseVfs: any = (vfsMod as any).default ?? (vfsMod as any).vfs ?? vfsMod
  const vfsMap: any = { ...baseVfs, ...jakartaVfs }
  if (typeof pdfMake.addVirtualFileSystem === 'function') {
    pdfMake.addVirtualFileSystem(vfsMap)
  } else {
    pdfMake.vfs = vfsMap
  }
  pdfMake.fonts = {
    PlusJakartaSans: {
      normal: 'PlusJakartaSans-Regular.ttf',
      bold: 'PlusJakartaSans-Bold.ttf',
      italics: 'PlusJakartaSans-Italic.ttf',
      bolditalics: 'PlusJakartaSans-BoldItalic.ttf',
    },
    Roboto: {
      normal: 'Roboto-Regular.ttf',
      bold: 'Roboto-Medium.ttf',
      italics: 'Roboto-Italic.ttf',
      bolditalics: 'Roboto-MediumItalic.ttf',
    },
  }

  const photo = await imgDataUrl('/abdul.jpg')

  const header = {
    columns: [
      ...(photo ? [{ width: 'auto', margin: [0, 2, 14, 0] as [number, number, number, number], stack: [{ image: photo, fit: [72, 72] }] }] : []),
      {
        width: '*',
        stack: [
          { text: 'Abdul Muttaqin', bold: true, fontSize: 22 },
          { text: 'Software Engineer · Fullstack Developer', bold: true, fontSize: 11, margin: [0, 2, 0, 4] },
          { text: 'taqin2731@gmail.com  |  +62 851-1782-2731  |  Kabupaten Bogor, Jawa Barat', fontSize: 9, color: GRAY },
          { text: 'github.com/fdciabdul  |  linkedin.com/in/fdciabdul  |  imtaqin.id', fontSize: 9, color: GRAY, margin: [0, 1, 0, 0] },
        ],
      },
    ],
  }

  const docDefinition: any = {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 40],
    defaultStyle: { font: 'PlusJakartaSans', fontSize: 10, color: DARK, lineHeight: 1.25 },
    content: [
      header,
      rule(),

      h2('Summary'),
      { text: 'Fullstack Developer with 5+ years building production-scale systems — backend APIs, frontend, DevOps, and server infrastructure. Experienced with complex platforms: WhatsApp gateways handling hundreds of thousands of transactions per day, banking automation, a VR application for a national energy company, and monitoring stacks on Grafana and Prometheus. Active in open source with 150+ GitHub repositories and ranked Top 10 freelancer on projects.co.id.' },
      rule(),

      h2('Technical Skills'),
      skill('Languages', 'Rust, Go, TypeScript, JavaScript, PHP, C#, Kotlin, Python'),
      skill('Frontend', 'Vue.js, React Native, Svelte, TailwindCSS'),
      skill('Backend', 'Node.js, AdonisJS, Hono, Laravel, Express'),
      skill('Databases', 'PostgreSQL, MySQL, Redis'),
      skill('DevOps & Cloud', 'Docker, Terraform, Nginx, CI/CD, Grafana, Prometheus'),
      skill('Desktop / Native', 'Tauri, Electron, WebView2, Win32 API'),
      skill('Security', 'Frida, Burp Suite, Metasploit, JADX'),
      rule(),

      h2('Work Experience'),
      job('Full-Stack Engineer — ReflectQ', 'Aug 2026 – Nov 2026', ['Built ReflectQ, a daily Islamic reflection mobile app (React Native / Expo, Supabase) with Firebase push notifications, Google Sign-In, Sentry monitoring, and on-device Gemini AI; shipped and published to the Google Play Store.', 'Backend in Hono + TypeScript (PostgreSQL / Sequelize) with S3 media storage, Google OAuth, IMAP/SMTP email pipelines, cron jobs, and WebSocket real-time.', 'Vue 3 admin dashboard for content and user management, a Vue landing site, and a WhatsApp sales agent (marketing.reflectq.app) — owned mobile, backend, server, and Play Store release end-to-end.']),
      job('Full-Stack Engineer (Project-based) — Fit Motor', 'Jun 2026 – Sep 2026', ['Built an end-to-end AI WhatsApp customer-service platform for a multi-branch motorcycle workshop chain (Honda, Yamaha): FAQ, service booking, pickup, complaints, broadcasts.', 'Hono + TypeScript backend, Drizzle ORM (PostgreSQL + pgvector) RAG knowledge base with 3-tier answer cache, BullMQ/Redis scheduled jobs.', '2-stage LLM pipeline (intent + slot extraction to reply) cut LLM calls per message from 3 to 2 and booking response from ~90 s to ~5 s; wa-rs gateway with HMAC webhooks, dedup, and per-conversation locks.', 'Vue 3 + shadcn-vue admin dashboard (role-based, per-branch) and an LLM-as-judge eval harness benchmarking 14 models.']),
      job('Full-Stack Developer (Project-based) — Marspedia (PT Marspedia Digital Indonesia)', 'Jan 2026 – Mar 2026', ['Built and maintain a game top-up / PPOB platform (Laravel 12, Alpine.js, Tailwind CSS) handling production-scale daily transactions.', 'Integrated iPaymu payment gateway (QRIS, VA, e-wallet) and Digiflazz PPOB (~5,000 SKUs synced via queue); migrated image storage to Cloudflare R2 and cut image serving from 300 ms to 5 ms.']),
      job('Full-Stack Developer — Dr. Angga Clinic (Freelance)', 'Nov 2025 – Feb 2026', ['Built a WhatsApp dashboard + AI chatbot (OpenAI) automating clinic customer service for ~10,000 patients and 290,000+ messages.', 'Node.js, Express, Sequelize (MySQL), Redis, multi-instance WhatsApp via WUZAPI, Socket.io real-time dashboard, Dockerized (6 services).']),
      job('Software Engineer — Subaga Digital Kreatif', 'Feb 2024 – Jun 2026'),
      job('Software Engineer — Namea Solusi Technology', 'Oct 2023 – Jun 2024'),
      job('Backend & DevOps Engineer — PT Kilau Energi Infotama', 'Nov 2022 – May 2024', ['Built backend services and DevOps pipelines, including a VR application for a national energy company.']),
      job('Full Stack Developer — PT Intercity Kerlipan', 'Feb 2021 – Nov 2022'),
      job('WordPress Developer — Claudela', 'Nov 2019 – Jan 2021'),
      job('Full Stack Developer — Wablas.id', 'Oct 2019 – Jun 2020', ['Developed a WhatsApp gateway platform processing high-volume daily messaging traffic.']),
      job('Full Stack Developer — Freelance', 'Jan 2016 – Present', ['Top 10 freelancer on projects.co.id; delivered web, automation, and security projects for clients.']),
      rule(),

      h2('Selected Open-Source Projects'),
      { ul: [
        'CiLocks (2,916 stars) — Android security tool with Metasploit integration.',
        'YOMEN (227 stars) — multi-account YouTube automation bot (Puppeteer).',
        'Frida Multiple Bypass (175 stars) — one-shot SSL pinning, root, and Flutter TLS bypass.',
        'WA-RS — multi-session WhatsApp REST gateway rewritten Node.js to Rust; 8 GB to minimal memory.',
        'Pocket Pentester — 21-module offline Android security toolkit (Rust, Tauri 2).',
        'Tenun — Indonesian-keyword programming language with a compiler written in Zig.',
      ], margin: [0, 0, 0, 6] },
      rule(),

      h2('Education'),
      job('IAIN Laa Roiba — Information Technology', 'Oct 2019 – Mar 2021'),
      job('SMK Pertiwi Cibungbulang — Marketing', 'Jun 2014 – Jun 2017'),
      job('MTs Muallimien Muhammadiyah', 'Jun 2012 – Jun 2014'),
      rule(),

      h2('Awards & Organizations'),
      { ul: [
        'Top 10 Freelancer, projects.co.id — 2026.',
        'Tegal Security — Developer, Jan 2015 – Present (security research community).',
      ], margin: [0, 0, 0, 6] },
      rule(),

      h2('Links'),
      { ul: [
        'Portfolio: porto.imtaqin.id',
        'GitHub: github.com/fdciabdul',
        'LinkedIn: linkedin.com/in/fdciabdul',
        'YouTube: youtube.com/@taqintimur',
      ] },
    ],
  }

  return await (pdfMake.createPdf(docDefinition) as any).getBlob()
}
