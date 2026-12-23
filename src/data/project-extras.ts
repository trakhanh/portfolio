import type { Locale, ProjectItem } from "@/types/portfolio";

/**
 * What a visitor can check about a project beyond its copy: which technologies
 * it uses (for the filter), a screen recording, and measured numbers.
 * Keyed by project id; a project without an entry simply shows nothing.
 */

type Text = Record<Locale, string>;

/* ---------- Technology filter ---------- */

/** Only technologies shared by two or more projects: a filter that returns one card is just a link. */
export const TECHS = [
  { id: "python", label: "Python" },
  { id: "llm", label: "Gemini / GPT / Claude" },
  { id: "react", label: "React / Next.js" },
  { id: "whisper", label: "Whisper" },
  { id: "vision", label: "Computer Vision" },
  { id: "automation", label: "n8n / Apps Script" },
  { id: "erp", label: "ERP / CRM" },
  { id: "node", label: "Node.js" },
  { id: "ffmpeg", label: "FFmpeg" },
  { id: "postgres", label: "PostgreSQL / Supabase" },
  { id: "website", label: "Website / Landing page" },
] as const;

export type TechId = (typeof TECHS)[number]["id"];

const PROJECT_TECHS: Record<string, readonly TechId[]> = {
  "kt-ai-video-studio": ["react", "node", "ffmpeg", "llm", "whisper"],
  "kt-voice-studio": ["python", "whisper"],
  "kt-epub-studio": ["python", "llm"],
  "waveform-edit-studio": ["react", "python", "ffmpeg", "whisper"],
  eoffice: ["react", "node", "postgres", "llm"],
  "ai-creative-production": ["llm"],
  "recruitment-chatbot": ["automation", "llm", "postgres", "website"],
  "preorder-workshop-web": ["website"],
  "internal-automation": ["automation"],
  "odoo-erp-demo": ["erp"],
  "amis-misa-erp": ["erp"],
  "computer-vision-inspection": ["python", "vision"],
  "multi-task-learning": ["python", "vision"],
  "finger-counting": ["python", "vision"],
};

export const usesTech = (projectId: string, tech: TechId) => PROJECT_TECHS[projectId]?.includes(tech) ?? false;

/* ---------- Screen recordings ---------- */

export interface ProjectDemo {
  src: string;
  poster: string;
  /** Whole seconds, for the button label. */
  seconds: number;
  note: Text;
  chapters: readonly { at: number; label: Text }[];
}

export const PROJECT_DEMOS: Record<string, ProjectDemo> = {
  "kt-ai-video-studio": {
    src: "/video/kt-ai-video-studio.mp4",
    poster: "/video/kt-ai-video-studio.webp",
    seconds: 36,
    note: {
      vi: "Phần cuối là 15 giây đầu của video do app tự dựng từ đúng link bài báo này, có giọng đọc AI. Thời gian chờ dựng đã được cắt.",
      en: "The last part is the first 15 seconds of the video the app built from this same article link, with its AI voice-over in Vietnamese. The rendering wait is cut.",
    },
    chapters: [
      { at: 0, label: { vi: "Dán link bài báo", en: "Paste an article link" } },
      { at: 6.1, label: { vi: "Chọn một trong 75 mẫu", en: "Pick one of 75 templates" } },
      { at: 17.9, label: { vi: "Hàng đợi báo hoàn thành", en: "The queue reports it done" } },
      { at: 20.6, label: { vi: "Xem thành phẩm (có tiếng)", en: "Watch the result (with sound)" } },
    ],
  },
};

export const hasVideo = (item: ProjectItem) =>
  item.id in PROJECT_DEMOS || !!item.links?.some((l) => l.url.includes("youtu"));

/* ---------- Measured results ---------- */

export interface Measurement {
  label: Text;
  /** Bars are drawn to scale from `value`; `display` is what is printed. */
  before: { value: number; display: Text; label: Text };
  after: { value: number; display: Text; label: Text };
  /** Relative change, when a percentage says more than the two numbers. */
  change?: string;
}

export interface ProjectMeasurements {
  comparisons: readonly Measurement[];
  stats?: readonly { value: Text; label: Text }[];
  /** How and where the numbers were taken. Never leave a number without it. */
  method: Text;
}

const same = (s: string): Text => ({ vi: s, en: s });
const sec = (n: number): Text => ({ vi: `${String(n).replace(".", ",")} giây`, en: `${n} s` });

export const PROJECT_MEASUREMENTS: Record<string, ProjectMeasurements> = {
  "kt-voice-studio": {
    comparisons: [
      {
        label: { vi: "Chỉ cần file phụ đề SRT", en: "Only the SRT subtitles are needed" },
        before: { value: 168.7, display: sec(168.7), label: { vi: "Chạy đủ 7 bước", en: "All 7 stages" } },
        after: { value: 13.1, display: sec(13.1), label: { vi: "Chỉ chạy 3 bước cần thiết", en: "Only the 3 stages it needs" } },
        change: "−92%",
      },
      {
        label: { vi: "Chỉ cần nhạc nền", en: "Only the background music is needed" },
        before: { value: 168.7, display: sec(168.7), label: { vi: "Chạy đủ 7 bước", en: "All 7 stages" } },
        after: { value: 24.6, display: sec(24.6), label: { vi: "Chỉ chạy 2 bước cần thiết", en: "Only the 2 stages it needs" } },
        change: "−85%",
      },
      {
        label: { vi: "Thêm một giọng đọc cho cùng video", en: "Adding a voice to the same video" },
        before: { value: 59, display: sec(59), label: { vi: "Giọng đầu tiên", en: "First voice" } },
        after: { value: 29, display: sec(29), label: { vi: "Giọng thứ hai, dùng lại kết quả tách nhạc", en: "Second voice, reusing the separated music" } },
        change: "−51%",
      },
    ],
    method: {
      vi: "Đo trên cùng một video dài 5,4 phút, ghi trong tài liệu của dự án.",
      en: "Timed on the same 5.4-minute video, recorded in the project's documentation.",
    },
  },
  "kt-ai-video-studio": {
    comparisons: [
      {
        label: { vi: "Số cảnh bị rung chữ khi kết xuất", en: "Scenes with jittering text after rendering" },
        before: { value: 3, display: { vi: "3/7 cảnh", en: "3 of 7" }, label: { vi: "8 tab Chromium chạy song song", en: "8 Chromium tabs in parallel" } },
        after: { value: 0, display: { vi: "0/7 cảnh", en: "0 of 7" }, label: { vi: "Kết xuất bằng một tab", en: "Rendering in a single tab" } },
      },
    ],
    stats: [
      {
        value: { vi: "18–25 phút", en: "18–25 min" },
        label: { vi: "từ link bài báo đến file MP4 dài khoảng 50 giây, không cần thao tác giữa chừng", en: "from an article link to an MP4 of about 50 seconds, with nobody stepping in" },
      },
    ],
    method: {
      vi: "Rung chữ đo trên mẫu bản tin bằng bộ tự kiểm khung hình. Thời gian dựng lấy từ nhật ký hàng đợi của hai lượt chạy ngày 18/09/2026.",
      en: "Jitter was measured on the news template by the built-in frame checker. Build time comes from the queue log of two runs on 18 September 2026.",
    },
  },
  "computer-vision-inspection": {
    comparisons: [
      {
        label: { vi: "Số lần theo dõi sai vật thể", en: "Object tracking errors" },
        before: { value: 5, display: { vi: "5 lần", en: "5" }, label: { vi: "Trừ nền + SORT", en: "Background subtraction + SORT" } },
        after: { value: 0, display: { vi: "0 lần", en: "0" }, label: { vi: "YOLOv8 + SORT", en: "YOLOv8 + SORT" } },
      },
      {
        label: { vi: "Thời gian xử lý cùng một video với YOLOv8", en: "Time to process the same video with YOLOv8" },
        before: { value: 500.12, display: sec(500.1), label: same("CPU") },
        after: { value: 200.6, display: sec(200.6), label: same("GPU") },
        change: "−60%",
      },
    ],
    stats: [
      {
        value: { vi: "0,994", en: "0.994" },
        label: { vi: "mAP50 của YOLOv8 trên 119 ảnh, 3 loại vật thể", en: "YOLOv8 mAP50 on 119 images, 3 object classes" },
      },
    ],
    method: {
      vi: "Số liệu từ bảng 3 và 4 trong khoá luận, tập dữ liệu 1. Các cách truyền thống chạy nhanh hơn (57–71 giây trên CPU) nhưng nhạy với thay đổi môi trường, nên nhóm chọn YOLOv8.",
      en: "From tables 3 and 4 of the thesis, dataset 1. The traditional methods ran faster (57–71 s on CPU) but were sensitive to changes in the scene, so the team chose YOLOv8.",
    },
  },
};
