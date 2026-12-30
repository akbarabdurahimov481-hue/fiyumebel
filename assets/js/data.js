/* ------------------------------------------------------------------
   SAYT MA'LUMOTLARI
   Yangi mebel qo'shish: rasmni assets/img ga NOM-800.webp va
   NOM-1600.webp qilib saqlang, keyin KATALOG ga bitta qator yozing.
------------------------------------------------------------------- */

const TELEGRAM = 'fiyumebel';

const XONALAR = {
  oshxona: 'Oshxona',
  yotoqxona: 'Yotoqxona',
  garderob: 'Garderob',
  mehmonxona: 'Mehmonxona',
  bolalar: 'Bolalar xonasi',
  ofis: 'Ofis',
  dahliz: 'Dahliz',
};

const USLUBLAR = [
  { nom: 'Klassika', rasm: 'style-classic', matn: 'O‘yma naqsh, to‘q yog‘och va vaqt o‘tsa ham eskirmaydigan shakllar.' },
  { nom: 'Modern', rasm: 'style-modern', matn: 'Tekis yuzalar, ochiq ranglar va ortiqcha detalsiz mebel.' },
  { nom: 'Neoklassika', rasm: 'style-neoclassic', matn: 'Klassik ramkalar, lekin yengil ranglar va sodda chiziqlar bilan.' },
  { nom: 'Loft', rasm: 'style-loft', matn: 'Metall, yog‘och va ochiq maydon. Sanoat binolari ruhida.' },
  { nom: 'Minimalizm', rasm: 'style-minimalism', matn: 'Faqat kerakli narsalar. Qolgani yashirin javonlarda.' },
];

/* rasm, sarlavha, xona, 800px rasmning balandligi */
const KATALOG = [
  { rasm: 'kitchen-7', nom: 'Marmar fonli oq-qora oshxona', xona: 'oshxona', b: 534 },
  { rasm: 'kitchen', nom: 'Krem rangli oshxona', xona: 'oshxona', b: 1200 },
  { rasm: 'bed-2', nom: 'Shkafli yotoqxona', xona: 'yotoqxona', b: 533 },
  { rasm: 'wardrobe-4', nom: 'Eman rangli shkaf', xona: 'garderob', b: 1200 },
  { rasm: 'kitchen-5', nom: 'Orolli grafit oshxona', xona: 'oshxona', b: 534 },
  { rasm: 'living-room', nom: 'Yog‘och panelli mehmonxona', xona: 'mehmonxona', b: 534 },
  { rasm: 'kids-room', nom: 'Yashil bolalar xonasi', xona: 'bolalar', b: 534 },
  { rasm: 'kitchen-2', nom: 'To‘q yashil oshxona', xona: 'oshxona', b: 1063 },
  { rasm: 'sofa', nom: 'Yumshoq divan', xona: 'mehmonxona', b: 613 },
  { rasm: 'wardrobe', nom: 'Sirg‘aluvchi eshikli shkaf', xona: 'garderob', b: 800 },
  { rasm: 'office', nom: 'Ofis stoli va javonlari', xona: 'ofis', b: 534 },
  { rasm: 'kitchen-3', nom: 'Granit stoleshnikali oshxona', xona: 'oshxona', b: 534 },
  { rasm: 'wardrobe-5', nom: 'Ochiq javonli dahliz shkafi', xona: 'dahliz', b: 1200 },
  { rasm: 'bedroom', nom: 'Pardevorli yotoqxona', xona: 'yotoqxona', b: 534 },
  { rasm: 'hallway', nom: 'Dahliz uchun yumshoq o‘rindiq', xona: 'dahliz', b: 534 },
  { rasm: 'kitchen-4', nom: 'Klassik oq oshxona', xona: 'oshxona', b: 533 },
  { rasm: 'wardrobe-3', nom: 'Mansarda uchun oq shkaf', xona: 'garderob', b: 534 },
  { rasm: 'bed', nom: 'Yengil rangdagi yotoqxona', xona: 'yotoqxona', b: 533 },
  { rasm: 'kitchen-6', nom: 'Ixcham oq oshxona', xona: 'oshxona', b: 533 },
  { rasm: 'wardrobe-2', nom: 'Metall chiziqli shkaf', xona: 'garderob', b: 534 },
];

/* Eski havolalar (rasm=Living_room.jpg) ham ishlashi uchun */
function rasmKaliti(qiymat) {
  const k = String(qiymat || '').toLowerCase().replace(/\.jpg$/, '').replace(/_/g, '-');
  return KATALOG.some(m => m.rasm === k) || USLUBLAR.some(u => u.rasm === k) ? k : null;
}

function buyurtmaHavolasi(tur, stil, rasm) {
  const p = new URLSearchParams({ tur, rasm });
  if (stil) p.set('stil', stil);
  return 'buyurtma.html?' + p;
}
