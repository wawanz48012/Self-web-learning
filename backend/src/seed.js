import { query } from "./db.js";
import { hashPassword } from "./auth.js";
import pool from "./db.js";

const adminPasswordHash = await hashPassword("admin123");
await query(
  `INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)
   ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
  ["admin", adminPasswordHash]
);

const novelResult = await query(
  `INSERT INTO novels (title, slug, synopsis, cover_url, tags, status, author, release_year)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
   ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, synopsis = EXCLUDED.synopsis, tags = EXCLUDED.tags,
     status = EXCLUDED.status, author = EXCLUDED.author, release_year = EXCLUDED.release_year
   RETURNING id`,
  [
    "Bloom on Snowfield",
    "bloom-on-snowfield",
    "Historical fantasy romance tentang Archduchy of Nivengarde, benteng utara Kekaisaran di perbatasan Frozen Lands. Placeholder sinopsis untuk tes lokal.",
    "",
    "Historical Fantasy, Romance, Aristocracy, Political Drama, Military Fantasy",
    "Ongoing",
    "Wawan Wijanarko",
    2026,
  ]
);
const novelId = novelResult.rows[0].id;

await query(
  `INSERT INTO chapters (novel_id, number, title, content) VALUES ($1, $2, $3, $4)
   ON CONFLICT (novel_id, number) DO UPDATE SET title = EXCLUDED.title, content = EXCLUDED.content`,
  [
    novelId,
    1,
    "Chapter 1 - Placeholder",
    "Isi chapter placeholder untuk tes lokal. Salju turun di Nivengarde, dan bunga Fleurmont yang layu di salju menunggu musimnya untuk mekar.",
  ]
);
await query(
  `INSERT INTO chapters (novel_id, number, title, content) VALUES ($1, $2, $3, $4)
   ON CONFLICT (novel_id, number) DO UPDATE SET title = EXCLUDED.title, content = EXCLUDED.content`,
  [
    novelId,
    2,
    "Chapter 2 - Placeholder",
    "Isi chapter placeholder untuk tes lokal. Di taman labirin istana, dua anak pernah bertemu; yang satu mengingatnya, yang satu tidak.",
  ]
);

await query(
  `INSERT INTO novels (title, slug, synopsis, cover_url, tags, status, author, release_year)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
   ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, synopsis = EXCLUDED.synopsis, tags = EXCLUDED.tags,
     status = EXCLUDED.status, author = EXCLUDED.author, release_year = EXCLUDED.release_year`,
  [
    "My Highschool Crush's Pages",
    "my-highschool-crush-s-pages",
    "Wisa, siswa Jawa yang pendiam, jatuh hati pada Feline, siswi Tionghoa kelahiran Indonesia yang rumahnya dipenuhi percakapan Mandarin dan aturan keluarga yang ketat. Kisah mereka diceritakan bergantian dari dua sudut pandang, menabrakkan perbedaan agama, etnis, dan budaya yang tak selalu bisa dijembatani oleh rasa suka. Ini adalah halaman-halaman yang ditulis ulang bertahun-tahun kemudian, tentang cinta pertama yang tak pernah benar-benar selesai.",
    "",
    "Romance, School, Drama",
    "Ongoing",
    "Wawan Wijanarko",
    2026,
  ]
);

const product1 = await query(
  `INSERT INTO products (name, slug, category, photo_url, stock, price, length_cm, width_cm, height_cm, featured)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
   ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, stock = EXCLUDED.stock, price = EXCLUDED.price, featured = EXCLUDED.featured
   RETURNING id`,
  ["Peti Kayu Contoh 1", "peti-kayu-contoh-1", "Peti Kecil", "", 10, 50000, 40, 30, 25, true]
);
const product2 = await query(
  `INSERT INTO products (name, slug, category, photo_url, stock, price, length_cm, width_cm, height_cm)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
   ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, stock = EXCLUDED.stock, price = EXCLUDED.price
   RETURNING id`,
  ["Peti Kayu Contoh 2", "peti-kayu-contoh-2", "Peti Besar", "", 5, 75000, 60, 40, 35]
);

for (const productId of [product1.rows[0].id, product2.rows[0].id]) {
  await query("DELETE FROM product_contacts WHERE product_id = $1", [productId]);
  await query("INSERT INTO product_contacts (product_id, type, value) VALUES ($1, $2, $3)", [
    productId,
    "WhatsApp",
    "08xx-xxxx-xxxx (contoh)",
  ]);
  await query("INSERT INTO product_contacts (product_id, type, value) VALUES ($1, $2, $3)", [
    productId,
    "Alamat",
    "Alamat contoh untuk tes lokal",
  ]);
}

const BUILTIN_PAGES = [
  ["nananovel", "beranda"],
  ["nananovel", "profil-novel"],
  ["nananovel", "baca-novel"],
  ["bakulpeti", "beranda"],
  ["bakulpeti", "profil-produk"],
  ["profiladmin", "beranda"],
];

for (const [web, slug] of BUILTIN_PAGES) {
  await query(
    `INSERT INTO pages (web, slug, title, config, is_builtin, mode) VALUES ($1, $2, $3, '{}'::jsonb, true, 'template')
     ON CONFLICT (web, slug) DO UPDATE SET is_builtin = true`,
    [web, slug, slug]
  );
}

const DEFAULT_THEMES = {
  nananovel: { accent: "#facc15", base: "hitam", pageSize: 6 },
  bakulpeti: { accent: "#38bdf8", base: "putih", pageSize: 5 },
  profiladmin: { accent: "#8b5cf6", base: "hitam", pageSize: 6 },
};

for (const [web, theme] of Object.entries(DEFAULT_THEMES)) {
  await query(
    `INSERT INTO themes (web, accent, base, page_size) VALUES ($1, $2, $3, $4)
     ON CONFLICT (web) DO NOTHING`,
    [web, theme.accent, theme.base, theme.pageSize]
  );
}

await query(
  `INSERT INTO profil_admin (id, name, summary, photo_url, experience, education, skills, contacts, display)
   VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8)
   ON CONFLICT (id) DO NOTHING`,
  [
    "Wawan Wijanarko",
    "Halaman CV publik. Konten di bawah ini masih placeholder dan akan diisi lewat CMS Dashboard Admin.",
    "",
    JSON.stringify([
      {
        title: "Perjalanan Karir",
        type: "timeline",
        items: [
          {
            label: "Perusahaan Contoh (placeholder)",
            period: "2023 — sekarang",
            description: "Deskripsi jobdesk placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
          },
          {
            label: "Perusahaan Sebelumnya (placeholder)",
            period: "2020 — 2023",
            description: "Deskripsi jobdesk placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
          },
        ],
      },
    ]),
    JSON.stringify([
      {
        title: "Sejarah Pendidikan",
        type: "timeline",
        items: [
          {
            label: "Universitas Contoh (placeholder)",
            period: "2016 — 2020",
            description: "Deskripsi pendidikan placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
          },
        ],
      },
    ]),
    JSON.stringify([
      {
        title: "Keahlian",
        type: "tags",
        items: [
          { label: "Quality Control", period: "", description: "Deskripsi keahlian placeholder.", percent: 80 },
          { label: "Production", period: "", description: "Deskripsi keahlian placeholder.", percent: 75 },
          { label: "Document Control", period: "", description: "Deskripsi keahlian placeholder.", percent: 70 },
        ],
      },
    ]),
    JSON.stringify([
      { label: "Email", value: "email@contoh.id (placeholder)" },
      { label: "WhatsApp", value: "08xx-xxxx-xxxx (placeholder)" },
      { label: "LinkedIn", value: "linkedin.com/in/contoh (placeholder)" },
    ]),
    JSON.stringify({
      fontFamily: "sans",
      fontSize: 16,
      bgSize: 80,
      bgSpacing: 24,
      bgRotation: 0,
      bgTransparency: 0,
      roleTags: ["Quality Control", "Production"],
      locationTags: ["Surabaya", "Jawa Timur"],
      photos: [],
    }),
  ]
);

console.log("seed selesai");
await pool.end();
