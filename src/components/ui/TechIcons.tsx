import type { TechBrand } from "@/data/portfolio";

/**
 * Marcas de tecnologia simplificadas em SVG (24×24), desenhadas à mão para ficarem leves e legíveis
 * em tamanhos pequenos. Herdam `currentColor` por padrão; `BRAND_COLORS` traz a cor oficial de cada uma
 * (usada no hover dos cards de competências e no glow dos cards do /lab).
 */

export const BRAND_COLORS: Record<TechBrand, string> = {
  dotnet: "#8B6CFF",
  rabbitmq: "#FF6600",
  elastic: "#00BFB3",
  grafana: "#F46800",
  aws: "#FF9900",
  docker: "#2496ED",
  react: "#61DAFB",
  nextjs: "#FFFFFF",
  python: "#FFD43B",
  firebase: "#FFCA28",
  supabase: "#3ECF8E",
  typescript: "#3178C6",
  sql: "#4FC3F7",
  opentelemetry: "#F5A800",
};

interface TechIconProps {
  brand: TechBrand;
  size?: number;
  className?: string;
  /** true: pinta com as cores oficiais; false (padrão): usa currentColor. */
  colored?: boolean;
}

export function TechIcon({ brand, size = 16, className, colored = false }: TechIconProps) {
  const c = colored ? BRAND_COLORS[brand] : "currentColor";
  const common = { width: size, height: size, viewBox: "0 0 24 24", className, "aria-hidden": true as const, focusable: false as const };

  switch (brand) {
    case "dotnet":
      return (
        <svg {...common}>
          <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill={c} opacity={colored ? 1 : 0.9} />
          <text x="12" y="15.6" textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize="8.5" fontWeight="700" fill={colored ? "#fff" : "#09090B"}>
            .NET
          </text>
        </svg>
      );
    case "typescript":
      return (
        <svg {...common}>
          <rect x="1.5" y="1.5" width="21" height="21" rx="3" fill={c} />
          <text x="17.5" y="19" textAnchor="end" fontFamily="ui-sans-serif, system-ui" fontSize="10" fontWeight="800" fill={colored ? "#fff" : "#09090B"}>
            TS
          </text>
        </svg>
      );
    case "rabbitmq":
      return (
        <svg {...common}>
          <path
            fill={c}
            d="M21 10h-6.2a.8.8 0 0 1-.8-.8V3.2C14 2.5 13.5 2 12.8 2h-2.1c-.7 0-1.2.5-1.2 1.2v5.4a.6.6 0 0 1-.6.6H7.4a.6.6 0 0 1-.6-.6V3.2C6.8 2.5 6.3 2 5.6 2H3.2C2.5 2 2 2.5 2 3.2v17.6c0 .7.5 1.2 1.2 1.2h17.6c.7 0 1.2-.5 1.2-1.2V11c0-.6-.4-1-1-1zm-3.5 6.3c0 .6-.5 1.1-1.1 1.1h-1.7c-.6 0-1.1-.5-1.1-1.1v-1.7c0-.6.5-1.1 1.1-1.1h1.7c.6 0 1.1.5 1.1 1.1z"
          />
        </svg>
      );
    case "elastic":
      return (
        <svg {...common}>
          <path fill={colored ? "#FEC514" : c} d="M4 7.5C5.4 4.2 8.5 2 12.2 2c3.4 0 6.3 1.9 7.8 4.7L13 9.8z" opacity={colored ? 1 : 0.95} />
          <path fill={colored ? "#00BFB3" : c} d="M3.4 9.2 11 12.5l9.6-4.2c.3.9.4 1.8.4 2.7 0 .4 0 .9-.1 1.3L12 16.2 3.1 12.3a9 9 0 0 1 .3-3.1z" opacity={colored ? 1 : 0.75} />
          <path fill={colored ? "#1BA9F5" : c} d="M4 16.5 11 19.5l9.3-4.1A9.9 9.9 0 0 1 12.2 22c-3.7 0-6.8-2.2-8.2-5.5z" opacity={colored ? 1 : 0.55} />
        </svg>
      );
    case "grafana":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="5.2" fill="none" stroke={c} strokeWidth="2.4" />
          <path
            fill="none"
            stroke={c}
            strokeWidth="2.4"
            strokeLinecap="round"
            d="M12 3.5a8.5 8.5 0 1 1-8.3 6.6M5.6 5.6 8 8M12 1.5V4"
          />
        </svg>
      );
    case "aws":
      return (
        <svg {...common}>
          <text x="12" y="13" textAnchor="middle" fontFamily="ui-sans-serif, system-ui" fontSize="9" fontWeight="800" fill={colored ? "#fff" : c}>
            aws
          </text>
          <path d="M4 16.5c4.6 2.9 11.2 2.9 15.8 0" fill="none" stroke={colored ? "#FF9900" : c} strokeWidth="1.8" strokeLinecap="round" />
          <path d="m17.6 15.2 2.6 1.1-1 2.6" fill="none" stroke={colored ? "#FF9900" : c} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "docker":
      return (
        <svg {...common}>
          <g fill={c}>
            <rect x="4" y="9" width="3" height="2.6" rx=".4" />
            <rect x="7.6" y="9" width="3" height="2.6" rx=".4" />
            <rect x="11.2" y="9" width="3" height="2.6" rx=".4" />
            <rect x="7.6" y="5.8" width="3" height="2.6" rx=".4" />
            <rect x="11.2" y="5.8" width="3" height="2.6" rx=".4" />
            <rect x="11.2" y="2.6" width="3" height="2.6" rx=".4" />
            <path d="M1.8 12.6h18.6c.5-1.3 1.6-1.8 2.4-1.7-.2-1-.9-1.8-1.9-2-.4 1-1 1.6-2 1.6h-.2v.1H1.8c-.3 3.4 1.6 9 8.6 9 5.6 0 9-2.7 10-7z" />
          </g>
        </svg>
      );
    case "react":
      return (
        <svg {...common}>
          <g fill="none" stroke={c} strokeWidth="1.3">
            <ellipse cx="12" cy="12" rx="10" ry="3.9" />
            <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(120 12 12)" />
          </g>
          <circle cx="12" cy="12" r="1.9" fill={c} />
        </svg>
      );
    case "nextjs":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10.5" fill={colored ? "#000" : "none"} stroke={c} strokeWidth="1.4" />
          <path d="M9 16.5V7.5l8 10.2M15 7.5v5.6" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "python":
      return (
        <svg {...common}>
          <path
            fill={colored ? "#3776AB" : c}
            d="M11.9 2C7 2 7.3 4.1 7.3 4.1v2.2H12v.7H5.4S2 6.6 2 11.9c0 5.2 2.9 5 2.9 5h1.8v-2.4s-.1-2.9 2.9-2.9h4.8s2.8 0 2.8-2.7V4.6S17.6 2 11.9 2zM9.3 3.5a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z"
          />
          <path
            fill={colored ? "#FFD43B" : c}
            opacity={colored ? 1 : 0.7}
            d="M12.1 22c4.9 0 4.6-2.1 4.6-2.1v-2.2H12V17h6.6s3.4.4 3.4-4.9c0-5.2-2.9-5-2.9-5h-1.8v2.4s.1 2.9-2.9 2.9H9.6s-2.8 0-2.8 2.7v4.3S6.4 22 12.1 22zm2.6-1.5a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8z"
          />
        </svg>
      );
    case "firebase":
      return (
        <svg {...common}>
          <path fill={colored ? "#FFA000" : c} d="M4.5 17.8 7.2 2.5c.1-.4.6-.5.8-.1l2.8 5.3z" />
          <path fill={colored ? "#F57C00" : c} opacity={colored ? 1 : 0.7} d="m13.1 9.7-2.3-4.4c-.2-.4-.7-.4-.9 0L4.5 17.8z" />
          <path fill={colored ? "#FFCA28" : c} opacity={colored ? 1 : 0.85} d="M4.5 17.8 16.3 5.9c.3-.3.8-.1.9.3l2.3 11.6-6.6 3.8c-.4.2-.9.2-1.3 0z" />
        </svg>
      );
    case "sql":
      return (
        <svg {...common}>
          <g fill="none" stroke={c} strokeWidth="1.7">
            <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
            <path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13" />
            <path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
          </g>
        </svg>
      );
    case "opentelemetry":
      return (
        <svg {...common}>
          <circle cx="15.5" cy="8.5" r="5" fill="none" stroke={colored ? "#425CC7" : c} strokeWidth="2" />
          <circle cx="15.5" cy="8.5" r="1.8" fill={c} />
          <path d="M11.8 12.2 4 20" stroke={c} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M6.5 13.5 3 17M10.5 17.5 7 21" stroke={colored ? "#425CC7" : c} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "supabase":
      return (
        <svg {...common}>
          <path fill={c} d="M13.3 21.6c-.5.7-1.6.3-1.6-.6l-.2-8h8c1.4 0 2.2 1.7 1.3 2.8z" opacity={colored ? 0.7 : 0.6} />
          <path fill={c} d="M10.7 2.4c.5-.7 1.6-.3 1.6.6l.1 8H4.5c-1.4 0-2.2-1.7-1.3-2.8z" />
        </svg>
      );
  }
}
