export interface Country {
  name: string; cur: string; /** kurs daya beli per unit */ rate: number; cities: string[]; law: number; tax: number; health: number; life: number;
  male: string[]; female: string[]; last: string[];
}
const w = (t: string) => t.split(' ');
export const COUNTRIES: Record<string, Country> = {
  id: { name: 'Indonesia', cur: 'Rp', rate: 4800, cities: ['Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Medan', 'Makassar', 'Denpasar', 'Semarang', 'Palembang', 'Balikpapan'], law: 0.9, tax: 0.12, health: 0.95, life: 0,
    male: w('Bagas Dimas Rizky Arif Bayu Fajar Galih Hendra Ilham Joko Krisna Lukman Made Nanda Oka Putra Raka Satria Teguh Wahyu Yoga Zaki Aditya Reza Farhan'),
    female: w('Ayu Bunga Citra Dewi Eka Fitri Gita Hana Indah Jihan Kartika Laras Maya Nadia Olivia Putri Ratna Sari Tiara Utami Vina Wulan Yuni Zahra Kirana'),
    last: w('Pratama Wijaya Santoso Nugroho Siregar Hutapea Kusuma Saputra Lestari Hidayat Setiawan Gunawan Halim Simanjuntak Mahendra Suryadi Wibowo Rahman') },
  my: { name: 'Malaysia', cur: 'RM', rate: 1.6, cities: ['Kuala Lumpur', 'Penang', 'Johor Bahru', 'Kuching', 'Ipoh'], law: 1, tax: 0.14, health: 1, life: 1,
    male: w('Amir Hafiz Farid Azlan Wei Jun Kumar Danish Haziq Irfan'), female: w('Aisyah Nurul Siti Mei Ling Priya Farah Hani Liyana Sofea'), last: w('Abdullah Ismail Tan Lim Wong Krishnan Rahim Hassan Lee Yusof') },
  sg: { name: 'Singapura', cur: 'S$', rate: 1.1, cities: ['Singapura'], law: 1.4, tax: 0.12, health: 1.15, life: 5,
    male: w('Ethan Ryan Marcus Darren Wei Aravind Irfan Jun Kai'), female: w('Chloe Rachel Xin Hui Nadiah Jia Priya Megan Li'), last: w('Tan Lim Lee Ng Ong Wong Goh Chua Nair Rahman') },
  jp: { name: 'Jepang', cur: '¥', rate: 98, cities: ['Tokyo', 'Osaka', 'Kyoto', 'Sapporo', 'Fukuoka'], law: 1.3, tax: 0.2, health: 1.15, life: 6,
    male: w('Haruto Ren Sota Yuto Kaito Daiki Takumi Kenji Hiroshi Ryo'), female: w('Yui Hina Sakura Aoi Rin Mei Akari Haruka Naomi Emi'), last: w('Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato') },
  kr: { name: 'Korea Selatan', cur: '₩', rate: 830, cities: ['Seoul', 'Busan', 'Incheon', 'Daegu', 'Jeju'], law: 1.2, tax: 0.18, health: 1.15, life: 5,
    male: w('Minjun Seojun Dohyun Jiho Hyunwoo Junseo Taeyang Jaehyun'), female: w('Seoyeon Jiwoo Haeun Minseo Yuna Subin Jiyoung Chaewon'), last: w('Kim Lee Park Choi Jung Kang Cho Yoon Jang Lim') },
  in: { name: 'India', cur: '₹', rate: 21, cities: ['Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Kolkata'], law: 0.9, tax: 0.13, health: 0.9, life: -1,
    male: w('Arjun Rahul Vikram Rohan Aditya Kabir Dev Sanjay Ishaan'), female: w('Ananya Priya Diya Kavya Isha Meera Riya Neha Tara'), last: w('Sharma Patel Singh Gupta Reddy Iyer Khan Das Mehta Nair') },
  us: { name: 'Amerika Serikat', cur: '$', rate: 1, cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'Seattle'], law: 1.1, tax: 0.22, health: 1, life: 1,
    male: w('James Liam Noah Mason Lucas Henry Jack Daniel Mateo Owen'), female: w('Emma Olivia Ava Sophia Grace Lily Chloe Zoe Nora Ruby'), last: w('Smith Johnson Williams Brown Garcia Miller Davis Martinez Wilson Clark') },
  gb: { name: 'Inggris', cur: '£', rate: 0.7, cities: ['London', 'Manchester', 'Liverpool', 'Bristol', 'Edinburgh'], law: 1.1, tax: 0.22, health: 1.08, life: 3,
    male: w('Oliver George Harry Jack Arthur Alfie Theo Oscar Finley'), female: w('Amelia Isla Freya Poppy Evie Alice Florence Daisy Ivy'), last: w('Taylor Evans Thomas Roberts Walker Wright Hughes Green Hall Wood') },
  nl: { name: 'Belanda', cur: '€', rate: 0.78, cities: ['Amsterdam', 'Rotterdam', 'Utrecht', 'Den Haag', 'Eindhoven'], law: 1.05, tax: 0.27, health: 1.12, life: 4,
    male: w('Daan Sem Luuk Bram Thijs Jesse Lars Finn Milan'), female: w('Sanne Lotte Fleur Emma Tess Noor Eva Anouk Julia'), last: ['de Jong', 'Jansen', 'de Vries', 'Bakker', 'Visser', 'Smit', 'Meijer', 'Mulder', 'Bos', 'Vos'] },
  br: { name: 'Brasil', cur: 'R$', rate: 2.5, cities: ['São Paulo', 'Rio de Janeiro', 'Salvador', 'Brasília', 'Recife'], law: 0.8, tax: 0.17, health: 0.97, life: 1,
    male: w('Miguel Arthur Gabriel Lucas Rafael Pedro Thiago Bruno Caio'), female: w('Alice Laura Beatriz Camila Larissa Julia Isabela Leticia'), last: w('Silva Santos Oliveira Souza Pereira Costa Almeida Ribeiro Lima Rocha') },
};

export const TRAITS: Record<string, { name: string; desc: string }> = {
  ambisius: { name: 'Ambisius', desc: 'KPI naik lebih cepat, stres juga' },
  santai: { name: 'Santai', desc: 'Stres turun tiap tahun, KPI sedikit melambat' },
  karismatik: { name: 'Karismatik', desc: 'Relasi dan citra lebih mudah naik' },
  hemat: { name: 'Hemat', desc: 'Biaya hidup 20% lebih rendah' },
  boros: { name: 'Boros', desc: 'Biaya hidup naik, bahagia sedikit naik' },
  nekat: { name: 'Nekat', desc: 'Aksi berisiko lebih sering berhasil, tubuh jadi korban' },
  jujur: { name: 'Jujur', desc: 'Karma naik pelan, buruk dalam kejahatan' },
  licik: { name: 'Licik', desc: 'Kejahatan dan negosiasi lebih mulus, karma turun' },
  tangguh: { name: 'Tangguh', desc: 'Penyakit dan penuaan lebih lambat' },
  pencemas: { name: 'Pencemas', desc: 'Stres mudah naik, tapi jarang celaka' },
  romantis: { name: 'Romantis', desc: 'Hubungan asmara lebih awet' },
  kutubuku: { name: 'Kutu buku', desc: 'Nilai sekolah dan kecerdasan naik lebih cepat' },
};
export const TALENTS: Record<string, { name: string; desc: string }> = {
  none: { name: 'Tidak ada', desc: 'Belajar dari nol, seperti kebanyakan orang' },
  musik: { name: 'Musik', desc: 'Karya musik jauh lebih berkualitas' },
  akting: { name: 'Akting', desc: 'Film dan sinetron lebih berkualitas' },
  bisnis: { name: 'Bisnis', desc: 'Laba usaha +25%' },
  olahraga: { name: 'Olahraga', desc: 'Tubuh awet, unggul di karier atlet' },
  sains: { name: 'Sains', desc: 'Belajar cepat, unggul di riset dan medis' },
  bicara: { name: 'Bicara', desc: 'Unggul di wawancara, politik, dan konten' },
  tangan: { name: 'Tangan dingin', desc: 'Unggul dalam pencurian dan perampokan' },
  pasar: { name: 'Naluri pasar', desc: 'Bisa mencium arah pasar tahun depan' },
};
export const PERSON_TRAITS = ['hangat', 'cemburuan', 'humoris', 'pendiam', 'keras kepala', 'dermawan', 'materialistis', 'setia', 'dramatis', 'pekerja keras', 'pemalas', 'bijak'];
export const NPC_JOBS = ['guru', 'perawat', 'sopir', 'pedagang', 'akuntan', 'petani', 'koki', 'pegawai negeri', 'montir', 'desainer', 'dokter', 'insinyur', 'pengacara', 'penjahit', 'satpam', 'arsitek'];
