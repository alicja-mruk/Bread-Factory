import path from 'node:path';

export type TestBread = {
  title: string;
  photo: string;
  type: string;
  flourChips: string[];
  /** Quick-add chip to press, or null for a custom ingredient typed by name. */
  ingredients: { chip: string | null; name: string; grams: string }[];
  starterChip: string;
  fields: Record<string, string>;
  coldProof?: boolean;
  vessel: string;
  steam?: boolean;
  /** Stars for overall, crust, spring, crumb, aroma and flavor; 0 leaves a row empty. */
  ratings: [number, number, number, number, number, number];
  notes: string;
  /** What the detail screen must show after saving. */
  expected: { hydration: string; bakeLoss: string; formulaRows: RegExp[] };
  /** Search queries and whether this bread must be found by them. */
  searchHits: string[];
};

const photo = (name: string) => path.join(__dirname, '..', 'fixtures', `${name}.jpg`);

export const TITLE_PREFIX = 'E2E';

export const BREADS: TestBread[] = [
  {
    title: `${TITLE_PREFIX} Chleb wiejski na zakwasie`,
    photo: photo('sourdough'),
    type: 'Na zakwasie',
    flourChips: ['Pszenna typ 650', 'Żytnia typ 720'],
    ingredients: [
      { chip: 'Mąka', name: 'Mąka', grams: '900' },
      { chip: null, name: 'Mąka żytnia', grams: '100' },
      { chip: 'Woda', name: 'Woda', grams: '720' },
      { chip: 'Sól', name: 'Sól', grams: '20' },
    ],
    starterChip: 'Zakwas pszenny',
    fields: {
      'Ilość zaczynu (% mąki)': '20',
      'Temp. ciasta po wyrobieniu': '25',
      Autoliza: '30',
      'Fermentacja główna': '4',
      'Temp. fermentacji': '24',
      'Liczba złożeń': '3',
      Garowanie: '12',
      Piekarnik: '240',
      'Czas pieczenia': '45',
      'Temp. wewnątrz bochenka': '96',
      'Waga ciasta przed pieczeniem': '1000',
      'Waga chleba po ostygnięciu': '880',
    },
    coldProof: true,
    vessel: 'Garnek żeliwny',
    steam: true,
    ratings: [5, 5, 4, 4, 4, 5],
    notes: 'Bardzo dobry przyrost, kruchy miękisz.',
    expected: {
      hydration: '72 %',
      bakeLoss: '12 %',
      formulaRows: [/Mąka\s+900 g\s+·\s+90 %/, /Woda\s+720 g\s+·\s+72 %/, /Sól\s+20 g\s+·\s+2 %/],
    },
    searchHits: ['wiejski', 'typ 650', 'zakwas'],
  },
  {
    title: `${TITLE_PREFIX} Żytni razowy 100%`,
    photo: photo('rye'),
    type: 'Żytni',
    flourChips: ['Żytnia razowa typ 2000'],
    ingredients: [
      { chip: 'Mąka', name: 'Mąka', grams: '1000' },
      { chip: 'Woda', name: 'Woda', grams: '850' },
      { chip: 'Sól', name: 'Sól', grams: '18' },
      { chip: 'Zakwas', name: 'Zakwas', grams: '300' },
    ],
    starterChip: 'Zakwas żytni',
    fields: {
      'Ilość zaczynu (% mąki)': '30',
      'Fermentacja główna': '3',
      'Temp. fermentacji': '26',
      Garowanie: '1',
      Piekarnik: '230',
      'Czas pieczenia': '60',
      'Waga ciasta przed pieczeniem': '1200',
      'Waga chleba po ostygnięciu': '1080',
    },
    vessel: 'Forma',
    ratings: [4, 4, 3, 4, 5, 4],
    notes: 'Gęsty, lekko kwaśny. Następnym razem dłuższe pieczenie.',
    expected: {
      hydration: '85 %',
      bakeLoss: '10 %',
      formulaRows: [/Mąka\s+1000 g\s+·\s+100 %/, /Woda\s+850 g\s+·\s+85 %/, /Zakwas\s+300 g\s+·\s+30 %/],
    },
    searchHits: ['razowy', 'razowa typ 2000'],
  },
  {
    title: `${TITLE_PREFIX} Maślana brioche`,
    photo: photo('brioche'),
    type: 'Słodki / maślany',
    flourChips: ['Pszenna typ 650'],
    ingredients: [
      { chip: 'Mąka', name: 'Mąka', grams: '500' },
      { chip: 'Woda', name: 'Woda', grams: '150' },
      { chip: null, name: 'Masło', grams: '250' },
      { chip: 'Miód', name: 'Miód', grams: '50' },
      { chip: 'Drożdże', name: 'Drożdże', grams: '10' },
      { chip: 'Sól', name: 'Sól', grams: '10' },
    ],
    starterChip: 'Drożdże świeże',
    fields: {
      'Temp. ciasta po wyrobieniu': '24',
      'Fermentacja główna': '2',
      Garowanie: '2',
      Piekarnik: '180',
      'Czas pieczenia': '35',
      'Waga ciasta przed pieczeniem': '900',
      'Waga chleba po ostygnięciu': '820',
    },
    vessel: 'Forma',
    ratings: [5, 4, 5, 5, 5, 5],
    notes: 'Miękka i aromatyczna.',
    expected: {
      hydration: '30 %',
      bakeLoss: '8.9 %',
      formulaRows: [/Masło\s+250 g\s+·\s+50 %/, /Miód\s+50 g\s+·\s+10 %/],
    },
    searchHits: ['brioche', 'masło', 'miód'],
  },
  {
    title: `${TITLE_PREFIX} Placek pita`,
    photo: photo('flatbread'),
    type: 'Placek',
    flourChips: ['Pszenna typ 650'],
    ingredients: [
      { chip: 'Mąka', name: 'Mąka', grams: '500' },
      { chip: 'Woda', name: 'Woda', grams: '325' },
      { chip: 'Sól', name: 'Sól', grams: '10' },
      { chip: 'Oliwa', name: 'Oliwa', grams: '20' },
    ],
    starterChip: 'Drożdże suche',
    fields: {
      Piekarnik: '250',
      'Czas pieczenia': '4',
    },
    vessel: 'Kamień do pieczenia',
    ratings: [3, 3, 4, 3, 3, 3],
    notes: 'Dobrze się nadyma na kamieniu.',
    expected: {
      hydration: '65 %',
      bakeLoss: '',
      formulaRows: [/Woda\s+325 g\s+·\s+65 %/, /Oliwa\s+20 g\s+·\s+4 %/],
    },
    searchHits: ['pita', 'oliwa'],
  },
];
