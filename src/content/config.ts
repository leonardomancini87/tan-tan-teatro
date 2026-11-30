import { defineCollection, z } from 'astro:content';

const galleryItemSchema = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
});

const homePhotoSchema = z.object({
  src: z.string().optional(),
  altIt: z.string().optional(),
  altEn: z.string().optional(),
  desktopX: z.number().min(0).max(100).optional(),
  desktopY: z.number().min(0).max(100).optional(),
  mobileX: z.number().min(0).max(100).optional(),
  mobileY: z.number().min(0).max(100).optional(),
});

const commonSchema = z.object({
  homeHero: z.object({
    matrimonio: homePhotoSchema.optional(),
    macbett: homePhotoSchema.optional(),
    laboratorio: homePhotoSchema.optional(),
    accessibilita: homePhotoSchema.optional(),
    matrimonioFinale: homePhotoSchema.optional(),
  }).optional(),
  homePhotos: z.object({
    shows: z.string().optional(),
    lab: z.string().optional(),
    research: z.string().optional(),
    group: z.string().optional(),
  }).optional(),
  title: z.string(),
  description: z.string().optional(),
  date: z.coerce.date().optional(),
  thumbnail: z.string().optional(),
  templateKey: z.string().optional(),
  image: z.string().optional(),
  featuredimage: z.string().optional(),
  heading: z.string().optional(),
  subheading: z.string().optional(),
  number: z.number().optional(),
  pagetype: z.array(z.string()).optional(),
  folder: z.string().optional(),
  gallery: z.array(galleryItemSchema).optional(),
  locale: z.enum(['it', 'en']).optional(),
  translationKey: z.string().optional(),

  bioKicker: z.string().optional(),
  bioHeading: z.string().optional(),
  bioLead: z.string().optional(),
  bioOpeningImage: z.string().optional(),
  bioStoryIntro: z.string().optional(),
  bioProduction: z.string().optional(),
  bioTraining: z.string().optional(),
  bioPath: z.string().optional(),
  bioSceneImage: z.string().optional(),
  bioMembersHeading: z.string().optional(),
  bioPerformers: z.string().optional(),
  bioMusic: z.string().optional(),
  bioDance: z.string().optional(),
  bioLighting: z.string().optional(),
  bioPhotography: z.string().optional(),
  bioDirection: z.string().optional(),
});

const workSchema = commonSchema.extend({
  cmsStructured: z.boolean().optional(),
  stageImage: z.string().optional(),
  stageImageAlt: z.string().optional(),
  originalTitle: z.string().optional(),
  year: z.coerce.string().optional(),
  author: z.string().optional(),

  synopsis: z.string().optional(),

  credits: z.array(z.object({
    label: z.string(),
    value: z.string(),
  })).optional(),

  duration: z.string().optional(),
  thanks: z.string().optional(),

  trailer: z.object({
    title: z.string().optional(),
    url: z.string(),
  }).optional(),

  performances: z.array(z.object({
    date: z.string(),
    name: z.string(),
    url: z.string().optional(),
    details: z.string().optional(),
  })).optional(),

  press: z.array(z.object({
    author: z.string(),
    title: z.string(),
    publication: z.string().optional(),
    issue: z.string().optional(),
    date: z.string().optional(),
    page: z.string().optional(),
    url: z.string().optional(),
  })).optional(),

  materials: z.array(z.object({
    label: z.string(),
    kind: z.string().optional(),
    url: z.string(),
  })).optional(),

  photoAlbums: z.array(z.object({
    title: z.string(),
    meta: z.string().optional(),
    folder: z.string().optional(),
    cover: z.string().optional(),
    images: z.array(z.object({
      src: z.string(),
      caption: z.string().optional(),
    })).optional(),
  })).optional(),

  accessibility: z.string().optional(),
});

// Edizioni del laboratorio: un file = una pagina /laboratorio/<nome-file>.
// Schema volutamente tollerante: un campo lasciato vuoto nel CMS (assente, null
// o "") non deve bloccare la pubblicazione dell'intero sito.
const cmsText = z.preprocess((v) => (v == null ? '' : String(v)), z.string());
const cmsDate = z.preprocess((v) => {
  const iso = v instanceof Date ? v.toISOString() : String(v ?? '');
  return iso.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? '';
}, z.string());
const cmsList = <T extends z.ZodTypeAny>(item: T) =>
  z.preprocess((v) => (Array.isArray(v) ? v.filter(Boolean) : []), z.array(item));

const labEditionSchema = z.object({
  edition: cmsText,
  title: cmsText,
  subtitle: cmsText,
  description: cmsText,
  startDate: cmsDate,
  endDate: cmsDate,
  status: cmsText,
  showOnLab: z.preprocess((v) => v === true || v === 'true', z.boolean()),
  boxKicker: cmsText,
  boxButton: cmsText,
  heroImage: cmsText,
  heroAlt: cmsText,
  introKicker: cmsText,
  introHeading: cmsText,
  intro: cmsText,
  info: cmsList(z.object({ label: cmsText, value: cmsText })),
  calendarHeading: cmsText,
  calendarIntro: cmsText,
  meetings: cmsList(z.object({
    date: cmsDate,
    label: cmsText,
    time: cmsText,
    note: cmsText,
    style: cmsText,
  })),
});

const work = defineCollection({ type: 'content', schema: workSchema });
const pages = defineCollection({ type: 'content', schema: commonSchema });

const laboratorio = defineCollection({ type: 'content', schema: labEditionSchema });

export const collections = { work, pages, laboratorio };
