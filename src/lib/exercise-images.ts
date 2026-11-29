/** Curated free Pexels / Wikimedia photos and educational demonstration photos. */
export type ExerciseImage = {
  src: string;
  alt: string;
  credit?: string;
  /** CSS object-position for better framing in 16:10 crops */
  objectPosition?: string;
};

const DEMO_CREDIT = "Educational demonstration photo (clinic exercise library)";

export const exerciseImages: Record<string, ExerciseImage> = {
  "ankle-alphabet": {
    src: "/images/exercises/ankle-alphabet.webp",
    alt: "Close view of a free foot pointing to write the alphabet in the air for ankle mobility",
    credit: DEMO_CREDIT,
  },
  "band-external-rotation": {
    src: "/images/exercises/band-external-rotation.webp",
    alt: "Person performing band external rotation with elbow at the side and forearm rotated outward",
    credit: DEMO_CREDIT,
  },
  "bird-dog": {
    src: "/images/exercises/bird-dog.webp",
    alt: "Person on hands and knees extending opposite arm and leg (bird-dog)",
    credit: "Photo via Wikimedia Commons (PTPioneer, CC BY 2.0)",
  },
  "calf-wall-stretch": {
    src: "/images/exercises/calf-wall-stretch.webp",
    alt: "Person facing a wall with the back heel down and knee straight in a calf wall stretch",
    credit: DEMO_CREDIT,
  },
  "chin-tuck": {
    src: "/images/exercises/chin-tuck.webp",
    alt: "Person in side profile performing a gentle chin tuck / cervical retraction",
    credit: DEMO_CREDIT,
  },
  "diaphragmatic-breathing": {
    src: "/images/exercises/diaphragmatic-breathing.webp",
    alt: "Person lying on their back with one hand on the belly and one on the chest for diaphragmatic breathing",
    credit: DEMO_CREDIT,
  },
  "glute-bridge": {
    src: "/images/exercises/glute-bridge.webp",
    alt: "Person performing a glute bridge on a yoga mat with hips lifted",
    credit: "Photo via Pexels (#4534632)",
  },
  "hip-hinge-practice": {
    src: "/images/exercises/hip-hinge-practice.webp",
    alt: "Person in side profile practising a hip hinge with a long spine",
    credit: DEMO_CREDIT,
  },
  "isometric-heel-raise": {
    src: "/images/exercises/isometric-heel-raise.webp",
    alt: "Bare feet rising onto the balls of the feet in a heel-raise hold",
    credit: "Photo via Pexels (#8436714)",
  },
  "knee-rolls": {
    src: "/images/exercises/knee-rolls.webp",
    alt: "Person lying on their back with knees rolled to one side for gentle lumbar mobility",
    credit: "Photo via Pexels (#6111612)",
  },
  "open-book-rotation": {
    src: "/images/exercises/open-book-rotation.webp",
    alt: "Person lying on their side performing an open-book thoracic rotation with the top arm opening backward",
    credit: DEMO_CREDIT,
  },
  "pelvic-tilts": {
    src: "/images/exercises/pelvic-tilts.webp",
    alt: "Person lying on their back with knees bent and feet flat — start position for pelvic tilts",
    credit: DEMO_CREDIT,
  },
  "piriformis-figure-four": {
    src: "/images/exercises/piriformis-figure-four.webp",
    alt: "Person lying on their back with one ankle crossed over the opposite thigh in a figure-four hip stretch",
    credit: DEMO_CREDIT,
  },
  "plantar-fascia-roll": {
    src: "/images/exercises/plantar-fascia-roll.webp",
    alt: "Bare foot with the arch resting on a small ball for plantar fascia rolling",
    credit: DEMO_CREDIT,
  },
  "quad-set-short-arc": {
    src: "/images/exercises/quad-set-short-arc.webp",
    alt: "Person with a towel under the knee performing a quad set / short-arc extension",
    credit: DEMO_CREDIT,
  },
  "sciatic-nerve-glide": {
    src: "/images/exercises/sciatic-nerve-glide.webp",
    alt: "Person seated with one knee extended and ankle dorsiflexed for a sciatic nerve glide",
    credit: DEMO_CREDIT,
  },
  "seated-scapular-set": {
    src: "/images/exercises/seated-scapular-set.webp",
    alt: "Person seated upright with shoulder blades gently drawn back for a scapular set",
    credit: DEMO_CREDIT,
  },
  "shoulder-pendulum": {
    src: "/images/exercises/shoulder-pendulum.webp",
    alt: "Person leaning on a table with the free arm hanging for a shoulder pendulum",
    credit: DEMO_CREDIT,
  },
  "side-lying-hip-abduction": {
    src: "/images/exercises/side-lying-hip-abduction.webp",
    alt: "Person lying on their side lifting the top leg for hip abduction strength",
    credit: "Photo via Wikimedia Commons (Acetabular Labrum Exercises, CC licensed)",
  },
  "single-leg-balance": {
    src: "/images/exercises/single-leg-balance.webp",
    alt: "Person standing on one leg practising quiet single-leg balance",
    credit: DEMO_CREDIT,
  },
  "step-down-control": {
    src: "/images/exercises/step-down-control.webp",
    alt: "Person standing on a step box practicing controlled step-down knee control",
    credit: "Photo via Wikimedia Commons (CC licensed)",
  },
  "supine-marching": {
    src: "/images/exercises/supine-marching.webp",
    alt: "Person lying on their back with knees bent and feet flat — start position for supine marching",
    credit: DEMO_CREDIT,
  },
  "wall-angels": {
    src: "/images/exercises/wall-angels.webp",
    alt: "Person standing with back against a wall performing wall angels with arms in a goalpost position",
    credit: DEMO_CREDIT,
  },
};

export function getExerciseImage(slug: string): ExerciseImage | undefined {
  return exerciseImages[slug];
}
