export type MascotType = 'PETA' | 'PETUALANG' | 'TEROPONG';

export interface WonderQuestion {
  label: string;
  answerText: string;
  audioAssetPath: string;
}

export interface WonderItem {
  targetIndex: number;
  id: string;
  name: string;
  country: string;
  subtitle: string;
  modelAssetPath: string;
  markerAssetPath: string;
  mascot: MascotType;
  description: string;
  introAudioAssetPath: string;
  questions: WonderQuestion[];
}

export const WONDER_ITEMS: WonderItem[] = [
  {
    targetIndex: 0,
    id: 'pyramida',
    name: 'Great Pyramid of Giza',
    country: 'Mesir',
    subtitle: 'Raksasa Batu dari Gurun Mesir',
    modelAssetPath: 'models/great_pyramid_of_giza.glb',
    markerAssetPath: 'markers/01_great_pyramid_of_giza.jpg',
    mascot: 'PETA',
    description:
      'Halo penjelajah! Ini adalah Piramida Agung Giza di Mesir! Dibangun sekitar 4.500 tahun lalu untuk makam Firaun Khufu, piramida ini merupakan satu-satunya keajaiban dunia kuno yang masih berdiri kokoh sampai sekarang.',
    introAudioAssetPath: 'audio/pyramida_intro.mp3',
    questions: [
      {
        label: 'Bagaimana cara bangunnya tanpa mesin?',
        answerText:
          'Puluhan ribu pekerja butuh 20 tahun untuk menyusun lebih dari 2 juta balok batu raksasa! Mereka menarik batunya memakai jalur landai, tali tambang, dan balok kayu dengan perhitungan matematika yang sangat teliti.',
        audioAssetPath: 'audio/pyramida_q1.mp3'
      },
      {
        label: 'Ada apa di dalam piramida?',
        answerText:
          'Di dalamnya ada lorong-lorong rahasia dan ruang makam raja yang dirancang rumit untuk melindungi sang Firaun dan harta karunnya.',
        audioAssetPath: 'audio/pyramida_q2.mp3'
      }
    ]
  },
  {
    targetIndex: 1,
    id: 'kakbah',
    name: "Ka'bah (Masjidil Haram)",
    country: 'Arab Saudi',
    subtitle: 'Bangunan Suci Berbentuk Kubus di Kota Makkah',
    modelAssetPath: 'models/kabah.glb',
    markerAssetPath: 'markers/02_kabah.jpg',
    mascot: 'TEROPONG',
    description:
      "Selamat datang di Kota Makkah! Ini adalah Ka'bah, bangunan suci berbentuk kubus di tengah Masjidil Haram yang menjadi kiblat umat Islam di seluruh dunia saat salat.",
    introAudioAssetPath: 'audio/kakbah_intro.mp3',
    questions: [
      {
        label: "Siapa yang membangun Ka'bah?",
        answerText:
          "Dalam sejarah Islam, Ka'bah dibangun kembali di atas fondasi lamanya oleh Nabi Ibrahim bersama putranya, Nabi Ismail, hingga berdirilah rumah ibadah pertama bagi umat manusia.",
        audioAssetPath: 'audio/kakbah_q1.mp3'
      },
      {
        label: 'Apa nama kain hitam & batu istimewanya?',
        answerText:
          "Kain hitam bersulam benang emas yang menyelimuti Ka'bah disebut Kiswah, sedangkan batu hitam istimewa yang tertanam di salah satu sudutnya bernama Hajar Aswad.",
        audioAssetPath: 'audio/kakbah_q2.mp3'
      }
    ]
  },
  {
    targetIndex: 2,
    id: 'candiborobudur',
    name: 'Candi Borobudur',
    country: 'Indonesia',
    subtitle: 'Puncak Stupa Raksasa dari Nusantara',
    modelAssetPath: 'models/borobudur.glb',
    markerAssetPath: 'markers/03_borobudur.jpg',
    mascot: 'PETUALANG',
    description:
      'Halo teman-teman! Ini adalah Candi Borobudur di Magelang, Indonesia! Candi Buddha terbesar di dunia ini dibangun pada abad ke-8 oleh Dinasti Syailendra, dan dari atas bentuknya seperti bunga teratai mekar.',
    introAudioAssetPath: 'audio/borobudur_intro.mp3',
    questions: [
      {
        label: 'Kok batunya kuat tanpa semen?',
        answerText:
          'Ribuan pekerja menyusun sekitar 2 juta balok batu vulkanik secara manual! Setiap batunya dipahat berlekuk supaya saling mengunci kuat seperti puzzle atau Lego raksasa, tanpa semen sama sekali.',
        audioAssetPath: 'audio/borobudur_q1.mp3'
      },
      {
        label: 'Ada berapa stupa dan reliefnya?',
        answerText:
          'Borobudur punya 10 tingkatan dengan 2.672 panel relief kebaikan, 504 patung Buddha, dan 72 stupa berlubang yang mengelilingi satu stupa utama di puncak!',
        audioAssetPath: 'audio/borobudur_q2.mp3'
      }
    ]
  },
  {
    targetIndex: 3,
    id: 'angkorwat',
    name: 'Angkor Wat',
    country: 'Kamboja',
    subtitle: 'Istana Kuil Raksasa di Tengah Hutan Kamboja',
    modelAssetPath: 'models/angkor_wat.glb',
    markerAssetPath: 'markers/04_angkor_wat.jpg',
    mascot: 'PETA',
    description:
      'Wah, lihat ini! Ini adalah Angkor Wat di Kamboja, monumen keagamaan terbesar di dunia yang dibangun abad ke-12 oleh Raja Suryavarman II, dengan lima menara ikonik mirip kuncup bunga teratai.',
    introAudioAssetPath: 'audio/angkorwat_intro.mp3',
    questions: [
      {
        label: 'Apa makna bentuk bangunannya?',
        answerText:
          'Angkor Wat dirancang melambangkan Gunung Meru sebagai pusat alam semesta. Parit luas di sekelilingnya melambangkan lautan, dan lima menaranya melambangkan puncak-puncak suci.',
        audioAssetPath: 'audio/angkorwat_q1.mp3'
      },
      {
        label: 'Berapa lama waktu pembangunannya?',
        answerText:
          'Puluhan ribu pekerja dan pemahat butuh lebih dari 30 tahun menyusun jutaan balok batu tanpa semen, lalu menghias dindingnya dengan ukiran relief yang sangat halus!',
        audioAssetPath: 'audio/angkorwat_q2.mp3'
      }
    ]
  },
  {
    targetIndex: 4,
    id: 'petra',
    name: 'Petra (Al-Khazneh)',
    country: 'Yordania',
    subtitle: 'Kota Rahasia yang Dipahat di Tebing Batu Merah',
    modelAssetPath: 'models/petra.glb',
    markerAssetPath: 'markers/05_petra.jpg',
    mascot: 'TEROPONG',
    description:
      'Hai penjelajah! Ini adalah Petra di Yordania! Beda dari kota biasa, seluruh bangunan di sini dipahat langsung ke tebing batu pasir berwarna merah muda, makanya dijuluki Kota Mawar!',
    introAudioAssetPath: 'audio/petra_intro.mp3',
    questions: [
      {
        label: 'Siapa yang memahat kota ini?',
        answerText:
          'Petra dibangun lebih dari 2.000 tahun lalu oleh bangsa Nabatea, suku pedagang cerdas yang memahat istana, kuil, rumah, sampai teater langsung di dinding tebing batu!',
        audioAssetPath: 'audio/petra_q1.mp3'
      },
      {
        label: 'Gimana cara dapat air di gurun?',
        answerText:
          'Walau di tengah gurun kering, bangsa Nabatea membuat sistem saluran air bawah tanah yang canggih untuk menampung air hujan dan mengalirkannya ke seluruh kota.',
        audioAssetPath: 'audio/petra_q2.mp3'
      }
    ]
  },
  {
    targetIndex: 5,
    id: 'machupicchu',
    name: 'Machu Picchu',
    country: 'Peru',
    subtitle: 'Kota Kuno di Atas Awan Pegunungan Andes',
    modelAssetPath: 'models/machu_picchu.glb',
    markerAssetPath: 'markers/06_machu_picchu.jpg',
    mascot: 'PETUALANG',
    description:
      'Waaah, tinggi banget! Ini adalah Machu Picchu di puncak Pegunungan Andes, Peru! Dibangun abad ke-15 oleh Kaisar Pachacuti, kota Suku Inca ini sering diselimuti kabut tipis seperti melayang di atas awan.',
    introAudioAssetPath: 'audio/machupicchu_intro.mp3',
    questions: [
      {
        label: 'Kenapa bangunannya tahan gempa?',
        answerText:
          'Bangsa Inca memotong batu granit raksasa dengan sangat presisi sampai saling mengunci rapat tanpa semen, sehingga tetap berdiri kokoh walau diguncang gempa bumi!',
        audioAssetPath: 'audio/machupicchu_q1.mp3'
      },
      {
        label: 'Kenapa dijuluki kota yang hilang?',
        answerText:
          'Karena letaknya super tersembunyi di hutan pegunungan, tentara Spanyol nggak pernah menemukannya! Machu Picchu baru dikenal dunia pada tahun 1911 lewat penjelajah Hiram Bingham.',
        audioAssetPath: 'audio/machupicchu_q2.mp3'
      }
    ]
  },
  {
    targetIndex: 6,
    id: 'tembokbesartiongkok',
    name: 'Great Wall of China',
    country: 'Tiongkok',
    subtitle: 'Naga Batu Raksasa Penjaga Negeri Tirai Bambu',
    modelAssetPath: 'models/great_wall_of_china.glb',
    markerAssetPath: 'markers/07_great_wall_of_china.jpg',
    mascot: 'PETA',
    description:
      'Lihat ini! Ini adalah Tembok Besar Tiongkok, bangunan buatan manusia terpanjang di dunia yang membentang lebih dari 21.000 kilometer, berkelok di puncak gunung mirip naga raksasa!',
    introAudioAssetPath: 'audio/tembok_intro.mp3',
    questions: [
      {
        label: 'Apa bahan perekat unik yang dipakai?',
        answerText:
          'Selain batu bata dan tanah liat, para pekerja zaman dahulu ternyata memakai campuran beras ketan sebagai perekat alami yang super kuat sehingga tembok ini awet ribuan tahun.',
        audioAssetPath: 'audio/tembok_q1.mp3'
      },
      {
        label: 'Apa fungsi menara di sepanjang tembok?',
        answerText:
          'Ribuan menara pengawas dipakai prajurit untuk berjaga. Kalau musuh datang, mereka menyalakan api di malam hari atau asap di siang hari sebagai sinyal bahaya berantai!',
        audioAssetPath: 'audio/tembok_q2.mp3'
      }
    ]
  }
];

export function findWonderById(id: string | null | undefined): WonderItem | undefined {
  if (!id) return undefined;
  return WONDER_ITEMS.find((item) => item.id === id);
}

export function findWonderByTargetIndex(index: number): WonderItem | undefined {
  return WONDER_ITEMS.find((item) => item.targetIndex === index);
}
