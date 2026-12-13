import {
  AudioLines,
  BellRing,
  BookOpen,
  CheckCircle2,
  Compass,
  ListChecks,
  Megaphone,
  Mic,
  PhoneCall,
  Sparkles,
  TrainFront,
} from "lucide-react";
import type { ProjectKind } from "@/lib/content";

interface ProjectVisualProps {
  kind: ProjectKind;
  title: string;
}

export default function ProjectVisual({ kind, title }: ProjectVisualProps) {
  switch (kind) {
    case "campus":
      return (
        <VisualFrame
          title={title}
          bgClass="bg-[#f1eff7]"
          dotColor="rgba(91, 72, 152, 0.14)"
        >
          {/* Campus complaint-to-resolution workflow schematic */}
          <svg
            viewBox="0 0 320 200"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <g fill="none" stroke="#cdc5e2" strokeWidth="1.2">
              <rect x="28" y="42" width="102" height="50" rx="10" fill="#ffffffaa" />
              <line x1="44" y1="60" x2="96" y2="60" stroke="#9f93c7" strokeWidth="2" />
              <line x1="44" y1="73" x2="114" y2="73" stroke="#d5cfe6" strokeWidth="2" />
              <rect x="190" y="108" width="102" height="50" rx="10" fill="#ffffffcc" />
              <line x1="206" y1="126" x2="258" y2="126" stroke="#85a894" strokeWidth="2" />
              <line x1="206" y1="139" x2="274" y2="139" stroke="#d3dfd7" strokeWidth="2" />
              <path
                d="M130 67 C168 67 152 133 190 133"
                stroke="#8e7dc2"
                strokeDasharray="4 4"
              />
            </g>
            <circle cx="276" cy="126" r="5" fill="#4f8a6b" />
          </svg>
          <div className="relative z-10 flex items-center gap-2 rounded-2xl border border-[#d6cee8] bg-white px-4 py-3.5 shadow-[0_12px_28px_-10px_rgba(45,35,84,0.18)] transition-transform duration-500 ease-out group-hover:scale-105">
            <Megaphone size={25} strokeWidth={1.75} className="text-[#564296]" aria-hidden="true" />
            <CheckCircle2 size={18} strokeWidth={2} className="text-[#3e7d5d]" aria-hidden="true" />
          </div>
        </VisualFrame>
      );

    case "comic":
      return (
        <VisualFrame
          title={title}
          bgClass="bg-[#f3eef6]"
          dotColor="rgba(110, 74, 138, 0.14)"
        >
          {/* Multi-panel storyboard & illustration frame */}
          <svg
            viewBox="0 0 320 200"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <g fill="#ffffffb8" stroke="#cfc5dc" strokeWidth="1.2">
              <rect x="30" y="28" width="122" height="68" rx="7" />
              <rect x="162" y="28" width="128" height="68" rx="7" />
              <rect x="30" y="106" width="260" height="66" rx="7" />
            </g>
            {/* Comic speech bubble & action burst silhouettes */}
            <path
              d="M52 46 h48 a8 8 0 0 1 8 8 v14 a8 8 0 0 1 -8 8 h-30 l-10 8 v-8 h-8 a8 8 0 0 1 -8 -8 v-14 a8 8 0 0 1 8 -8 z"
              fill="#ece5f5"
              stroke="#b7a7d1"
              strokeWidth="1.1"
            />
            <polygon
              points="226,44 231,56 244,54 235,64 242,76 228,71 218,80 220,67 208,61 221,57"
              fill="#f3e6d8"
              stroke="#cca885"
              strokeWidth="1.1"
            />
          </svg>
          <div className="relative z-10 flex items-center gap-2 rounded-2xl border border-[#d9cee6] bg-white px-4 py-3.5 shadow-[0_12px_28px_-10px_rgba(56,36,78,0.18)] transition-transform duration-500 ease-out group-hover:scale-105">
            <BookOpen size={25} strokeWidth={1.75} className="text-[#664599]" aria-hidden="true" />
            <Sparkles size={17} strokeWidth={1.9} className="text-[#b07645]" aria-hidden="true" />
          </div>
        </VisualFrame>
      );

    case "list":
      return (
        <VisualFrame
          title={title}
          bgClass="bg-[#eef3ef]"
          dotColor="rgba(56, 108, 79, 0.14)"
        >
          {/* Structured meal & grocery checklist sheet */}
          <svg
            viewBox="0 0 320 200"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <rect
              x="54"
              y="26"
              width="212"
              height="148"
              rx="12"
              fill="#ffffffcc"
              stroke="#cddbd1"
              strokeWidth="1.2"
            />
            <g strokeWidth="1.8" strokeLinecap="round" fill="none">
              <circle cx="80" cy="60" r="7" stroke="#3c7d5c" fill="#e6f2eb" />
              <path d="M77 60 l2 2 l4 -4" stroke="#2f6b4d" />
              <line x1="98" y1="60" x2="234" y2="60" stroke="#99b5a4" />

              <circle cx="80" cy="96" r="7" stroke="#3c7d5c" fill="#e6f2eb" />
              <path d="M77 96 l2 2 l4 -4" stroke="#2f6b4d" />
              <line x1="98" y1="96" x2="210" y2="96" stroke="#99b5a4" />

              <circle cx="80" cy="132" r="7" stroke="#c0ccc4" />
              <line x1="98" y1="132" x2="224" y2="132" stroke="#d5dfd8" />
            </g>
          </svg>
          <div className="relative z-10 flex items-center gap-2 rounded-2xl border border-[#c8dacd] bg-white px-4 py-3.5 shadow-[0_12px_28px_-10px_rgba(32,68,48,0.16)] transition-transform duration-500 ease-out group-hover:scale-105">
            <ListChecks size={25} strokeWidth={1.75} className="text-[#2f6d4f]" aria-hidden="true" />
            <Sparkles size={17} strokeWidth={1.9} className="text-[#6c57a8]" aria-hidden="true" />
          </div>
        </VisualFrame>
      );

    case "rail":
      return (
        <VisualFrame
          title={title}
          bgClass="bg-[#edf0f5]"
          dotColor="rgba(64, 82, 114, 0.15)"
        >
          {/* Railway tracks, crossing sleepers & dual signal indicator */}
          <svg
            viewBox="0 0 320 200"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <g stroke="#b7c2d4" strokeWidth="2.2" strokeLinecap="round">
              <line x1="22" y1="132" x2="298" y2="132" />
              <line x1="22" y1="154" x2="298" y2="154" />
            </g>
            <g stroke="#cbd4e2" strokeWidth="3" strokeLinecap="round">
              <line x1="48" y1="126" x2="48" y2="160" />
              <line x1="92" y1="126" x2="92" y2="160" />
              <line x1="136" y1="126" x2="136" y2="160" />
              <line x1="184" y1="126" x2="184" y2="160" />
              <line x1="228" y1="126" x2="228" y2="160" />
              <line x1="272" y1="126" x2="272" y2="160" />
            </g>
            {/* Crossing barrier arm & signal mast */}
            <line
              x1="64"
              y1="54"
              x2="256"
              y2="92"
              stroke="#c97a63"
              strokeWidth="4"
              strokeDasharray="14 10"
              strokeLinecap="round"
            />
            <circle cx="64" cy="46" r="6" fill="#c95b4b" />
            <circle cx="80" cy="46" r="6" fill="#e0a458" />
          </svg>
          <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c7d1e0] bg-white text-[#354b73] shadow-[0_12px_28px_-10px_rgba(34,48,74,0.18)] transition-transform duration-500 ease-out group-hover:scale-105">
            <TrainFront size={27} strokeWidth={1.75} aria-hidden="true" />
          </div>
        </VisualFrame>
      );

    case "reminder":
      return (
        <VisualFrame
          title={title}
          bgClass="bg-[#efedf7]"
          dotColor="rgba(85, 70, 148, 0.14)"
        >
          {/* Multi-channel schedule & voice/SMS orchestration rings */}
          <svg
            viewBox="0 0 320 200"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <g fill="none" stroke="#cfc8e4" strokeWidth="1.2">
              <circle cx="160" cy="100" r="46" />
              <circle cx="160" cy="100" r="76" strokeDasharray="4 5" />
            </g>
            <circle cx="226" cy="64" r="5" fill="#6b56b3" />
            <circle cx="94" cy="136" r="5" fill="#c7834c" />
          </svg>
          <div className="relative z-10 flex items-center gap-2 rounded-2xl border border-[#d6cfe8] bg-white px-4 py-3.5 shadow-[0_12px_28px_-10px_rgba(48,38,94,0.18)] transition-transform duration-500 ease-out group-hover:scale-105">
            <BellRing size={25} strokeWidth={1.75} className="text-[#564296]" aria-hidden="true" />
            <PhoneCall size={17} strokeWidth={1.85} className="text-[#9e6234]" aria-hidden="true" />
          </div>
        </VisualFrame>
      );

    case "travel":
      return (
        <VisualFrame
          title={title}
          bgClass="bg-[#ebf2f1]"
          dotColor="rgba(47, 102, 98, 0.14)"
        >
          {/* Topographic route waypoints & mobile journey path */}
          <svg
            viewBox="0 0 320 200"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <g fill="none" stroke="#c3d8d5" strokeWidth="1.1">
              <ellipse cx="160" cy="100" rx="112" ry="62" />
              <ellipse cx="160" cy="100" rx="74" ry="40" />
            </g>
            <path
              d="M52 142 C96 142 110 56 160 100 C210 142 224 58 268 58"
              fill="none"
              stroke="#3b7a75"
              strokeWidth="2.2"
              strokeDasharray="6 5"
              strokeLinecap="round"
            />
            <circle cx="52" cy="142" r="5" fill="#3b7a75" />
            <circle cx="268" cy="58" r="5" fill="#c77d48" />
          </svg>
          <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#c3dad6] bg-white text-[#2e6b66] shadow-[0_12px_28px_-10px_rgba(32,74,70,0.17)] transition-transform duration-500 ease-out group-hover:scale-105">
            <Compass size={28} strokeWidth={1.75} aria-hidden="true" />
          </div>
        </VisualFrame>
      );

    case "audio":
      return (
        <VisualFrame
          title={title}
          bgClass="bg-[#eeecf8]"
          dotColor="rgba(96, 72, 176, 0.15)"
        >
          {/* Symmetrical acoustic speech waveform & transcript bars */}
          <svg
            viewBox="0 0 320 200"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <g stroke="#b6a9df" strokeWidth="3" strokeLinecap="round">
              <line x1="48" y1="86" x2="48" y2="114" />
              <line x1="64" y1="70" x2="64" y2="130" />
              <line x1="80" y1="54" x2="80" y2="146" />
              <line x1="96" y1="74" x2="96" y2="126" />
              <line x1="112" y1="84" x2="112" y2="116" />

              <line x1="208" y1="84" x2="208" y2="116" />
              <line x1="224" y1="74" x2="224" y2="126" />
              <line x1="240" y1="54" x2="240" y2="146" />
              <line x1="256" y1="70" x2="256" y2="130" />
              <line x1="272" y1="86" x2="272" y2="114" />
            </g>
          </svg>
          <div className="relative z-10 flex items-center gap-2 rounded-2xl border border-[#d4ccf0] bg-white px-4 py-3.5 shadow-[0_12px_28px_-10px_rgba(52,38,108,0.18)] transition-transform duration-500 ease-out group-hover:scale-105">
            <Mic size={22} strokeWidth={1.8} className="text-[#5a42a8]" aria-hidden="true" />
            <AudioLines size={22} strokeWidth={1.8} className="text-[#7861c7]" aria-hidden="true" />
          </div>
        </VisualFrame>
      );
  }
}

function VisualFrame({
  title,
  bgClass,
  dotColor,
  children,
}: {
  title: string;
  bgClass: string;
  dotColor: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`relative aspect-[16/10] w-full overflow-hidden border-b border-[#e5e2da] ${bgClass} flex items-center justify-center`}
      aria-label={`${title} project illustration`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-65"
        style={{
          backgroundImage: `radial-gradient(${dotColor} 1px, transparent 1px)`,
          backgroundSize: "18px 18px",
        }}
      />
      <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.03] flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
