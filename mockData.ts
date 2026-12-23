export type Tutor = { id: string; name: string; headline: string; subject: string; rate: number; rating: number; reviews: number; quote: string; video: string; real?: boolean };
const a = "https://www.w3schools.com/html/mov_bbb.mp4";
const b = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
export const tutors: Tutor[] = [
  { id: "1", name: "Ananya Iyer", headline: "Recursion, drawn one call at a time", subject: "Coding", rate: 600, rating: 4.9, reviews: 42, quote: "Finally understood the call stack.", video: a },
  { id: "2", name: "Rohan Mehta", headline: "Calculus through everyday motion", subject: "Math", rate: 500, rating: 4.8, reviews: 31, quote: "Patient and very clear.", video: b },
  { id: "3", name: "Fatima Sheikh", headline: "Spoken French from the first lesson", subject: "Languages", rate: 450, rating: 4.7, reviews: 26, quote: "I spoke more than I listened.", video: a },
  { id: "4", name: "Kabir Das", headline: "Figma layouts that hold up", subject: "Design", rate: 700, rating: 4.9, reviews: 18, quote: "Sharp, kind feedback.", video: b },
  { id: "5", name: "Meera Nair", headline: "Carnatic vocals for beginners", subject: "Music", rate: 400, rating: 5, reviews: 22, quote: "Made practice enjoyable.", video: a },
];
