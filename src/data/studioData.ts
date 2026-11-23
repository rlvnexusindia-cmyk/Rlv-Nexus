export type EditionCategory = 'Monographs' | 'Letterpress' | 'Archival Binding';

export interface StudioEdition {
  id: string;
  title: string;
  subtitle: string;
  category: EditionCategory;
  year: string;
  client: string;
  editionRun: string;
  paperStock: string;
  bindingMethod: string;
  dimensions: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  summary: string;
  craftNotes: string;
}

export interface ProcessStep {
  index: string;
  title: string;
  description: string;
  detail: string;
}

export interface FieldNote {
  id: string;
  date: string;
  readTime: string;
  topic: string;
  title: string;
  excerpt: string;
  paragraphs: string[];
}

export const STUDIO_LEDGER = [
  { label: 'Editions bound since 2016', value: '148' },
  { label: 'Mill paper & bookcloth', value: '100% Cotton' },
  { label: 'Typical press turnaround', value: '6–8 Weeks' },
  { label: 'Independent publishers served', value: '24' },
];

export const STUDIO_EDITIONS: StudioEdition[] = [
  {
    id: 'structural-form-monograph',
    title: 'Structural Form: Timber & Concrete Works',
    subtitle: 'Exhibition monograph for Olsen & Meyer Architects',
    category: 'Monographs',
    year: '2026',
    client: 'Olsen & Meyer Architects, Seattle',
    editionRun: '450 numbered copies',
    paperStock: '120gsm Mohawk Superfine Eggshell, unbleached',
    bindingMethod: 'Exposed Smyth-sewn linen thread with raw grey millboard',
    dimensions: '240 × 310 mm · 216 pages',
    image: '/src/assets/images/work_monograph_book_1795407668685.jpg',
    imageAlt: 'Open hand-bound grey linen hardcover architectural monograph on a limestone workbench',
    featured: true,
    summary:
      'A tactile, lay-flat architectural survey documenting twelve timber and cast-concrete civic buildings across the Pacific Northwest.',
    craftNotes:
      'We kept the spine exposed and sewn with waxed Irish linen thread so every two-page architectural section drawing opens completely flat without gutter distortion.',
  },
  {
    id: 'craft-of-print-broadside',
    title: 'The Craft of Print Specimen Series',
    subtitle: 'Two-color letterpress broadsides for Portland Print Week',
    category: 'Letterpress',
    year: '2025',
    client: 'Pacific Northwest Print Council',
    editionRun: '120 signed impressions',
    paperStock: '300gsm Somerset Mould-Made Cotton Rag',
    bindingMethod: 'Hand-inked Vandercook SP15 cylinder press',
    dimensions: '380 × 520 mm · Deckle edge',
    image: '/src/assets/images/work_letterpress_print_1795407667803.jpg',
    imageAlt: 'Deep cobalt blue letterpress impression on cotton rag paper beside lead movable type blocks',
    summary:
      'Set entirely from 72-point foundry lead type and printed damp on deckle-edge Somerset cotton sheets in hand-mixed ultramarine cobalt ink.',
    craftNotes:
      'Dampening the 300gsm cotton rag overnight allowed a deep, crisp bite into the fibers without crushing the surrounding type shoulders.',
  },
  {
    id: 'archive-108-slipcase',
    title: 'Archive No. 108 Collectors Clamshell',
    subtitle: 'Bespoke archival enclosure for Northwest Ceramic Guild',
    category: 'Archival Binding',
    year: '2025',
    client: 'Northwest Ceramic Guild',
    editionRun: '85 hand-cased sets',
    paperStock: '140gsm Hahnemühle Bugra endpapers',
    bindingMethod: 'Asahi Japanese charcoal bookcloth over 3mm Davey board',
    dimensions: '215 × 285 × 42 mm',
    image: '/src/assets/images/work_archival_slipcase_1795407668220.jpg',
    imageAlt: 'Charcoal Japanese bookcloth archival slipcase and companion blind-debossed hardcover volume',
    summary:
      'A rigid protective slipcase and companion catalog preserving thirty years of kiln notes, glaze formulas, and silver-gelatin studio photographs.',
    craftNotes:
      'Blind-debossed brass dies were heated to 110°C and pressed directly into unlined charcoal Asahi cloth for a quiet, inkless impression.',
  },
  {
    id: 'north-window-bindery-notes',
    title: 'Field Manual for Small-Press Editions',
    subtitle: 'House workbook & thread-tension reference guide',
    category: 'Monographs',
    year: '2024',
    client: 'Kestrel & Reed House Press',
    editionRun: '300 sewn copies',
    paperStock: '105gsm Munken Print Cream 1.5 bulk',
    bindingMethod: 'Quarter-cloth spine with French-fold signatures',
    dimensions: '165 × 235 mm · 128 pages',
    image: '/src/assets/images/hero_bindery_studio_1795407669230.jpg',
    imageAlt: 'Solid oak bookbinding workbench with linen thread spools, bone folders, and sewn signatures',
    summary:
      'Our internal bench manual made public—covering grain direction testing, paste recipes, and imposition planning for independent authors.',
    craftNotes:
      'Printed in single-color graphite black with wide outer margins designed specifically for handwritten shop notes and pencil sketches.',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    title: 'Paper & Material Sourcing',
    description:
      'Every project begins by handling physical mill samples under natural daylight. We test grain direction, opacity, and fold endurance before setting a single line of type.',
    detail: 'Acid-free cotton rag · Japanese bookcloth · Linen thread',
  },
  {
    index: '02',
    title: 'Typesetting & Press Proofing',
    description:
      'We set text in balanced, breathable margins and pull wet ink proofs on our Vandercook cylinder press to check impression depth and color density by eye.',
    detail: 'Lead foundry type · Custom brass dies · Hand-mixed oil inks',
  },
  {
    index: '03',
    title: 'Hand Sewing & Case Binding',
    description:
      'Signatures are folded with bone folders, pierced in wooden cradles, and Smyth-sewn by hand so finished volumes open smoothly and endure for decades.',
    detail: 'Smyth-sewn spines · Archival wheat-starch paste · Custom slipcases',
  },
];

export const FIELD_NOTES: FieldNote[] = [
  {
    id: 'grain-direction',
    date: 'October 2026',
    readTime: '4 min read',
    topic: 'Bindery Practice',
    title: 'Why grain direction matters before the first fold',
    excerpt:
      'Paper remembers how it moved through the mill vat. Ignore the grain perpendicular to the spine and a hardcover book will fight every turn of the page.',
    paragraphs: [
      'When a sheet of paper is formed on a cylinder mould or Fourdrinier wire, the majority of its cellulose fibers align parallel to the direction of travel. Those fibers expand sideways when exposed to moisture from wheat-starch paste or humid air, and they resist bending sharply against their length.',
      'In commercial speed-printing, sheets are frequently cut to maximize press yield rather than honor spine alignment. The result is familiar to anyone who has held a stubborn paperback: pages that cockle along the gutter and snap shut the moment you let go.',
      'At our bench in Portland, the first five minutes of any edition are spent tearing a tiny corner strip or wetting a swatch to confirm grain alignment. Every signature, endpaper, and Davey board liner must run head-to-foot parallel to the spine. A well-made book should relax open in your hands without forcing the binding.',
    ],
  },
  {
    id: 'mixing-cobalt-ink',
    date: 'August 2026',
    readTime: '3 min read',
    topic: 'Pressroom',
    title: 'Mixing ultramarine cobalt for damp cotton rag',
    excerpt:
      'Straight-from-the-tin process inks sit flat on uncoated paper. Mixing translucent white with dry cobalt pigment preserves the paper tooth.',
    paragraphs: [
      'Heavy 300gsm cotton rag has an irregular, fibrous landscape under a loupe. If you run stiff, opaque ink straight from the can onto a dry sheet, you either starve the valleys of the paper or over-ink the rollers until the letterforms squash.',
      'Before printing our Portland Print Week broadsides, we spent an afternoon at the glass slab weighing out transparent base, deep reflex blue, and a trace of linseed varnish. Letting the rag sheets rest between damp blotters overnight softens the sizing just enough for the metal type to kiss cleanly into the surface.',
      'When the ink cures over forty-eight hours, it doesn’t sit on top of the paper like plastic film—it settles inside the fibers, keeping the mineral depth of the blue intact in shifting daylight.',
    ],
  },
  {
    id: 'designing-margins',
    date: 'June 2026',
    readTime: '5 min read',
    topic: 'Editorial Craft',
    title: 'Designing margins for human thumbs, not screens',
    excerpt:
      'A printed page is held by hands that cover the outer corners. Generous bottom and fore-edge margins are ergonomics disguised as aesthetics.',
    paragraphs: [
      'Screen layouts encourage symmetrical padding because a cursor never blocks the text. Physical books are different: a reader holds the lower corner or outer edge with their thumb, casting a shadow near the gutter where the paper curves inward.',
      'Classical Renaissance proportions—narrower inner margin, generous outer fore-edge, and tallest bottom margin—persist after five centuries simply because human anatomy hasn’t changed. When we lay out a monograph, we tape printed laser dummies into real signatures and hold them standing by the window before finalizing the grid.',
      'Good typography stays quiet enough that you notice the writer’s cadence or the architect’s linework first, and only later realize why your eyes never grew tired.',
    ],
  },
];
