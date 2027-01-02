/** Semua bentuk state. State harus murni JSON agar bisa disimpan, diekspor, dan di-undo. */
export type Cat = 'umum' | 'karier' | 'uang' | 'relasi' | 'hukum';
export type StatKey = 'happiness' | 'health' | 'smarts' | 'looks' | 'karma';
export type Gender = 'pria' | 'wanita';
/** Ciri wajah dan busana; lihat data/rupa.ts. Hanya ciri yang dipilih atau diwariskan yang disimpan. */
export type KunciRupa = 'kulit' | 'muka' | 'hidung' | 'bibir' | 'ciri' | 'mata' | 'iris' | 'alis' | 'kaca' | 'rambut' | 'warna' | 'uban' | 'bulu' | 'kepala' | 'kain' | 'anting' | 'baju' | 'warnaBaju';
export type Rupa = Partial<Record<KunciRupa, number>>;
export type Tone = 'good' | 'bad' | 'neutral' | 'big';
export type RelKind =
  | 'ayah' | 'ibu' | 'saudara' | 'anak' | 'pacar' | 'tunangan' | 'pasangan'
  | 'mantan' | 'teman' | 'musuh' | 'kerabat' | 'kenalan';

export interface Person {
  id: string; name: string; gender: Gender; age: number; kind: RelKind; alive: boolean;
  close: number; smarts: number; looks: number; health: number; money: number;
  trait: string; job?: string; /** id etnis, `negara:kunci` */ etnis?: string; years: number; prenup?: boolean; seed: number; rupa?: Rupa;
  /** reaksi terakhir kepada pemain (kunci RASA) dan usia pemain saat itu */ rasa?: string; rasaTh?: number;
  /** id di pohon keluarga dinasti, bila anggota keluarga */
  tree?: string; pregnant?: boolean;
  /** ikatan batin yang tersembunyi, lihat systems/duka.ts */ ikatan?: number; /** sudah berpamitan dengan baik */ pamit?: boolean;
  sakit?: { id: string; sev: number; years: number; rawat?: boolean };
  wafat?: { th: number; sebab: string; rasa?: string; berat?: number; pusaka?: string };
}

export interface LogEntry { age: number; year: number; cat: Cat; tone: Tone; text: string }

export interface PendingEvent { id: string; person?: string; vars: Record<string, number | string> }

/** Orang di luar lingkaran keluarga: cukup nama dan wajah. */
export interface Tokoh { name: string; gender: Gender; seed: number; age: number }
export interface Education {
  stage: 'none' | 'sd' | 'smp' | 'sma' | 'kuliah' | 's2' | 'vokasi' | 'paketc';
  yearsLeft: number; grades: number; popular: number; major?: string; club?: string;
  pay?: 'self' | 'loan' | 'parents' | 'scholar';
  hasSma: boolean; dropped: boolean; degrees: { level: 'd3' | 's1' | 's2'; major: string; pujian?: boolean }[];
  /** nilai tiap mata pelajaran, urutan MAPEL */ mapel: number[]; guru: (Tokoh & { dekat: number; mapel: number; sifat: number }) | null;
  sekolah: 'negeri' | 'unggulan' | 'swasta' | 'alam'; /** kedudukan di ekskul 0–100 */ klubLv: number; skripsi: number; magang: number; organ: number;
  prestasi: { t: string; year: number }[]; sertifikat: Record<string, number>;
}

export interface Job {
  track: string; level: number; years: number; atLevel: number; salary: number;
  kpi: [number, number, number]; boss: number; bossName: string; company: string; warned: boolean; focus: number;
  gaya: 'mentor' | 'perfeksionis' | 'santai' | 'ambisius' | 'pilihkasih'; bos: Tokoh; rekan: (Tokoh & { dekat: number; sifat: string; teman?: boolean })[];
  ritme: number; /** kesehatan perusahaan */ sehat: number; mulai: number; proyek: { ok: number; gagal: number; terakhir: string }; tawaran: { company: string; salary: number } | null;
}
export interface Riwayat { t: string; c: string; a: number; b: number; k: string }

export interface Business {
  id: string; type: string; name: string; value: number; quality: number; market: number;
  staff: number; age: number; lastProfit: number; manager: boolean; debt: number;
  harga: number; upah: number; moral: number; cabang: number; /** bagian pemilik, persen */ saham: number; ipo: boolean; laba: number[]; produk: string[];
  pesaing: { name: string; kuat: number }; mj: (Tokoh & { cakap: number; jujur: number }) | null; kabar: string;
}
export interface Pesanan { id: string; klien: string; t: string; bayar: number; sulit: number; langganan?: boolean }

export interface Freelance { skill: string; xp: number; rating: number; jobs: number; tarif: number; alat: number; papan: Pesanan[]; langganan: string[]; porto: { t: string; klien: string; bintang: number; year: number; u: string }[] }

export interface Property {
  id: string; type: string; name: string; value: number; condition: number; mortgage: number;
  use: 'kosong' | 'huni' | 'sewa'; bought: number; rent: number;
}

export interface Item { id: string; type: string; name: string; value: number; bought: number; real: boolean; checked: boolean; year: number }

export interface Holding { qty: number; avg: number }
export interface Market { prices: Record<string, number[]>; regime: 'normal' | 'boom' | 'resesi'; left: number; news: string; /** imbal hasil tahun depan, sudah ditentukan agar petunjuk bisa jujur */ next: Record<string, number> }

export interface PrisonState {
  crime: string; sentence: number; served: number; behave: number; respect: number;
  gang: boolean; paroleTried: number;
}

export interface CrimeState {
  heat: number; respect: number; rank: number; syndicate: boolean;
  record: { crime: string; year: number; sentence: number; result: string }[];
  prison: PrisonState | null; fugitive: boolean; escapes: number;
  goods: Record<string, number>; prices: Record<string, number>;
  heist: { target: string; prep: number; crew: number; intel: number } | null;
  trial: { crime: string; severity: number } | null; success: number;
}

export interface Endorsement { brand: string; pay: number; years: number; risky: boolean }
export type JalurPanggung = 'aktor' | 'musisi' | 'kreator' | 'komika' | 'penulis';
export interface FameState {
  path: null | JalurPanggung; fame: number; fans: number; skill: number; image: number;
  works: { title: string; kind: string; year: number; quality: number; income: number; genre?: string; ulas?: string[] }[];
  saing: (Tokoh & { fame: number; dekat: number }) | null; piala: { t: string; judul: string; year: number }[]; /** jumlah penggemar tiap tahun */ tren: number[]; genre: Record<string, number>;
  deals: Endorsement[]; offers: Endorsement[]; scandals: number; manager: boolean;
}

export interface TreeNode {
  id: string; name: string; gender: Gender; born: number; died?: number; gen: number;
  parents: string[]; spouses: string[]; played?: boolean; seed: number; rupa?: Rupa; note?: string; worth?: number;
}

export interface GenerationSummary { name: string; born: number; died: number; age: number; worth: number; cause: string; title: string; score: number }

export interface Dynasty { id: string; surname: string; tree: Record<string, TreeNode>; past: GenerationSummary[] }

export interface Life {
  v: 1; id: string; rng: number; uid: number;
  first: string; last: string; gender: Gender; seed: number; rupa: Rupa; likes: 'pria' | 'wanita' | 'semua';
  country: string; /** negara asal; beda dengan `country` berarti perantau */ origin: string; /** kewarganegaraan; berubah lewat naturalisasi */ paspor: string; /** usia saat tiba di negara sekarang */ tiba: number; /** keadaan genting di negara ini */ situasi: { jenis: 'konflik' | 'krisis' | 'wabah'; sisa: number } | null; /** akar keluarga, `negara:kunci`; kosong di simpanan lama */ etnis: string; city: string; born: number; year: number; age: number;
  alive: boolean; cause: string;
  stats: Record<StatKey, number>;
  stress: number; traits: string[]; talent: string;
  cash: number; loan: number; studentLoan: number; lifestyle: 0 | 1 | 2 | 3;
  edu: Education; job: Job | null; jobYears: number; /** keunggulan kerja yang dipilih */ perk: string[]; riwayat: Riwayat[]; retired: boolean; pension: number;
  freelance: Freelance | null; businesses: Business[];
  market: Market; holdings: Record<string, Holding>;
  props: Property[]; listings: Property[]; items: Item[]; auction: Item[];
  people: Person[]; suitors: Person[]; /** duka yang masih terasa */ duka: { id: string; nama: string; jenis: string; berat: number; mulai: number }[];
  crime: CrimeState; fame: FameState;
  illness: { id: string; sev: number; years: number }[];
  flags: Record<string, number>;
  count: Record<string, number>;
  used: Record<string, number>;
  cooldown: Record<string, number>;
  pending: PendingEvent[];
  log: LogEntry[]; worth: number[];
  will: { mode: 'rata' | 'favorit' | 'amal'; heir?: string };
  challenge: string | null; challengeDone: number; challengeFail: boolean;
  settings: { god: boolean; time: boolean };
  assisted: boolean; immortal: boolean;
  treeId: string; dynasty: Dynasty; gen: number;
  ledger: { label: string; v: number }[];
}

/** Efek deklaratif yang dipakai event & aksi. Uang dalam "unit", 1/22.000 upah setahun rata-rata setempat (data/ekonomi.ts). */
export interface Fx {
  happiness?: number; health?: number; smarts?: number; looks?: number; karma?: number;
  stress?: number; cash?: number; cashPct?: number; loan?: number;
  rel?: number; family?: number; fame?: number; fans?: number; image?: number; skill?: number;
  heat?: number; respect?: number; kpi?: number; boss?: number; grades?: number; popular?: number;
  behave?: number; biz?: number; xp?: number;
  flag?: string; unflag?: string; count?: string;
  run?: (s: Life, p?: Person) => void;
}
export interface Outcome { w?: number | ((s: Life, p?: Person) => number); t: string; fx?: Fx; tone?: Tone }
export interface Choice { l: string; hint?: string; if?: (s: Life, p?: Person) => boolean; cost?: number; o: Outcome[] }
export interface GameEvent {
  id: string; cat: Cat; title: string; text: string; choices: Choice[];
  min?: number; max?: number; w?: number | ((s: Life) => number); once?: boolean; cd?: number;
  if?: (s: Life) => boolean; who?: (s: Life) => Person | undefined;
  vars?: (s: Life, p?: Person) => Record<string, number | string>;
  /** boleh muncul di dalam penjara */
  jail?: boolean | 'only';
  /** hanya dipicu sistem, tidak ikut undian tahunan */
  manual?: boolean; /** orangnya sudah tiada */ wafat?: boolean;
}
export interface Result { t: string; tone?: Tone; /** nama reaksi lawan bicara */ rasa?: string; deltas?: Delta[] }
export interface Delta { k: string; v: number; money?: boolean }
