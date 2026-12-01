export interface QuizQuestion {
  wonderName: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    wonderName: 'Great Pyramid of Giza',
    question: 'Siapakah Firaun yang dimakamkan di Piramida Agung Giza?',
    options: [
      'Firaun Tutankhamun',
      'Firaun Khufu',
      'Firaun Ramses II',
      'Ratu Cleopatra'
    ],
    correctIndex: 1,
    explanation:
      'Piramida Agung Giza dibangun sekitar 4.500 tahun lalu sebagai makam Firaun Khufu dan menjadi satu-satunya keajaiban dunia kuno yang masih bertahan.'
  },
  {
    wonderName: "Ka'bah (Masjidil Haram)",
    question: "Apa nama kain hitam bersulam kaligrafi emas yang menyelimuti Ka'bah?",
    options: ['Kiswah', 'Hijr Ismail', 'Maqam Ibrahim', 'Syadzarwan'],
    correctIndex: 0,
    explanation:
      "Kiswah adalah kain hitam berkaligrafi benang emas yang menyelimuti dinding Ka'bah, sedangkan Hijr Ismail adalah tembok setengah lingkaran di sampingnya."
  },
  {
    wonderName: 'Candi Borobudur',
    question: 'Jenis batu apakah yang digunakan untuk menyusun Candi Borobudur?',
    options: [
      'Batu Marmer Putih',
      'Batu Pasir Merah',
      'Batu Andesit Vulkanik',
      'Batu Kapur Kuning'
    ],
    correctIndex: 2,
    explanation:
      'Candi Borobudur disusun dari jutaan blok batu andesit vulkanik tanpa semen oleh Dinasti Syailendra pada abad ke-8 hingga ke-9.'
  },
  {
    wonderName: 'Angkor Wat',
    question: 'Lima menara utama pada puncak Angkor Wat dirancang menyerupai bentuk apa?',
    options: [
      'Kuncup Bunga Teratai',
      'Piramida Berundak',
      'Kubah Bawang',
      'Puncak Gunung Es'
    ],
    correctIndex: 0,
    explanation:
      'Kelima menara utama (prang) Angkor Wat menyerupai kuncup bunga teratai dan melambangkan Gunung Meru dalam kosmologi kuno.'
  },
  {
    wonderName: 'Petra (Al-Khazneh)',
    question: "Mengapa kota kuno Petra sering dijuluki sebagai 'Kota Mawar Merah'?",
    options: [
      'Banyak taman bunga mawar',
      'Dipahat di tebing batu pasir merah muda',
      'Atap rumahnya dicat merah',
      'Dikelilingi pasir gurun merah tua'
    ],
    correctIndex: 1,
    explanation:
      'Bangsa Nabatea memahat bangunan seperti Al-Khazneh langsung ke tebing batu pasir alami berwarna merah muda kecokelatan.'
  },
  {
    wonderName: 'Machu Picchu',
    question: 'Di pegunungan manakah kota batu Kekaisaran Inka Machu Picchu berdiri?',
    options: [
      'Pegunungan Himalaya',
      'Pegunungan Alpen',
      'Pegunungan Andes',
      'Pegunungan Jayawijaya'
    ],
    correctIndex: 2,
    explanation:
      'Machu Picchu berdiri megah di ketinggian lebih dari 2.400 meter di Pegunungan Andes, Peru.'
  },
  {
    wonderName: 'Great Wall of China',
    question:
      'Apa fungsi utama pembangunan Tembok Besar Tiongkok pada zaman kekaisaran kuno?',
    options: [
      'Jalur kereta kuda antar kota',
      'Benteng pertahanan wilayah utara',
      'Saluran irigasi pertanian',
      'Istana musim panas kaisar'
    ],
    correctIndex: 1,
    explanation:
      'Tembok Besar Tiongkok dibangun sepanjang lebih dari 21.000 km lintas dinasti sebagai sistem pertahanan wilayah utara.'
  }
];
