"use client";

/**
 * Cohesive minimalist geometric SVG character avatars for KarsaLMS.
 * Uniform stroke weight (#231E3E, 2.2px), warm cream face (#FFF8EB),
 * and distinct playful geometric traits per student ID.
 */
interface PlayfulAvatarProps {
  studentId: string;
  sizeClass?: string;
  roundedClass?: string;
  bgOverride?: string;
}

const AVATAR_SPECS: Record<
  string,
  {
    bg: string;
    shirt: string;
    hairVariant:
      | "spiky-glasses"
      | "bob-clip"
      | "curly-glasses"
      | "twin-buns"
      | "cap"
      | "hijab"
      | "headphones"
      | "wavy-band";
  }
> = {
  "student-self": {
    bg: "#2563EB",
    shirt: "#FFCA40",
    hairVariant: "spiky-glasses",
  },
  "peer-1": {
    bg: "#FFCA40",
    shirt: "#E11D74",
    hairVariant: "bob-clip",
  },
  "peer-2": {
    bg: "#FFCA40",
    shirt: "#2563EB",
    hairVariant: "curly-glasses",
  },
  "peer-3": {
    bg: "#FFCA40",
    shirt: "#059669",
    hairVariant: "twin-buns",
  },
  "peer-4": {
    bg: "#F95738",
    shirt: "#FFCA40",
    hairVariant: "cap",
  },
  "peer-5": {
    bg: "#6D28D9",
    shirt: "#FFCA40",
    hairVariant: "hijab",
  },
  "peer-6": {
    bg: "#059669",
    shirt: "#FFCA40",
    hairVariant: "headphones",
  },
  "peer-7": {
    bg: "#E11D74",
    shirt: "#FFCA40",
    hairVariant: "wavy-band",
  },
};

export function PlayfulAvatar({
  studentId,
  sizeClass = "h-11 w-11",
  roundedClass = "rounded-2xl",
  bgOverride,
}: PlayfulAvatarProps) {
  const spec = AVATAR_SPECS[studentId] ?? AVATAR_SPECS["student-self"];
  const bgFill = bgOverride ?? spec.bg;
  const v = spec.hairVariant;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${sizeClass} ${roundedClass}`}
      style={{ backgroundColor: bgFill }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
        {/* Back hair layers for longer/bun styles */}
        {v === "bob-clip" && (
          <path
            d="M15 32C15 19 22 13 32 13C42 13 49 19 49 32V46H15V32Z"
            fill="#231E3E"
          />
        )}
        {v === "twin-buns" && (
          <>
            <circle cx="17" cy="18" r="7" fill="#231E3E" />
            <circle cx="47" cy="18" r="7" fill="#231E3E" />
            <path
              d="M18 31C18 20 24 15 32 15C40 15 46 20 46 31V42H18V31Z"
              fill="#231E3E"
            />
          </>
        )}
        {v === "wavy-band" && (
          <path
            d="M14 33C14 19 22 13 32 13C42 13 50 19 50 33C50 40 48 46 46 49H18C16 46 14 40 14 33Z"
            fill="#231E3E"
          />
        )}
        {v === "hijab" && (
          <path
            d="M14 34C14 19 21 13 32 13C43 13 50 19 50 34V54H14V34Z"
            fill="#231E3E"
          />
        )}

        {/* Shoulders / Shirt */}
        <path
          d="M14 64C14 53.5 21.5 48 32 48C42.5 48 50 53.5 50 64H14Z"
          fill={spec.shirt}
          stroke="#231E3E"
          strokeWidth="2.2"
        />

        {/* Neck */}
        <rect
          x="27.5"
          y="41"
          width="9"
          height="9"
          rx="4"
          fill="#FFF8EB"
          stroke="#231E3E"
          strokeWidth="2"
        />

        {/* Ears (hidden on hijab/headphones) */}
        {v !== "hijab" && v !== "headphones" && (
          <>
            <circle
              cx="18"
              cy="33"
              r="3.5"
              fill="#FFF8EB"
              stroke="#231E3E"
              strokeWidth="2"
            />
            <circle
              cx="46"
              cy="33"
              r="3.5"
              fill="#FFF8EB"
              stroke="#231E3E"
              strokeWidth="2"
            />
          </>
        )}

        {/* Head / Face */}
        <rect
          x="19"
          y="18"
          width="26"
          height="27"
          rx="12.5"
          fill="#FFF8EB"
          stroke="#231E3E"
          strokeWidth="2.2"
        />

        {/* Rosy Playful Cheeks */}
        <circle cx="24" cy="35.5" r="2.3" fill="#F95738" opacity="0.45" />
        <circle cx="40" cy="35.5" r="2.3" fill="#F95738" opacity="0.45" />

        {/* Eyes */}
        <circle cx="26.5" cy="31.5" r="1.9" fill="#231E3E" />
        <circle cx="37.5" cy="31.5" r="1.9" fill="#231E3E" />

        {/* Eyebrows */}
        <path
          d="M24.2 27.8C25.5 27 27.2 27 28.5 27.8"
          stroke="#231E3E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M35.5 27.8C36.8 27 38.5 27 39.8 27.8"
          stroke="#231E3E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Cheerful Smile */}
        <path
          d="M28.2 37.5C29.5 39.6 34.5 39.6 35.8 37.5"
          stroke="#231E3E"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Front Hair & Accessories per Character */}
        {v === "spiky-glasses" && (
          <>
            <path
              d="M18 27C18 17.5 24.5 13 33 13C38 13 43 15 45.5 19.5C42 19 39 20.5 37 22C33 19.5 25 20.5 18 27Z"
              fill="#231E3E"
            />
            <circle
              cx="26.5"
              cy="31.5"
              r="4.4"
              stroke="#231E3E"
              strokeWidth="1.9"
            />
            <circle
              cx="37.5"
              cy="31.5"
              r="4.4"
              stroke="#231E3E"
              strokeWidth="1.9"
            />
            <line
              x1="30.9"
              y1="31.5"
              x2="33.1"
              y2="31.5"
              stroke="#231E3E"
              strokeWidth="1.9"
            />
          </>
        )}

        {v === "bob-clip" && (
          <>
            <path
              d="M18 27C20 18 26 15 33 15C40 15 44 19 45.5 26C41 22.5 35 22 29 24.5C25 26 21 26.5 18 27Z"
              fill="#231E3E"
            />
            <rect
              x="38"
              y="20.5"
              width="6"
              height="2.6"
              rx="1.3"
              transform="rotate(-15 38 20.5)"
              fill="#E11D74"
            />
          </>
        )}

        {v === "curly-glasses" && (
          <>
            <circle cx="24" cy="17.5" r="5" fill="#231E3E" />
            <circle cx="32" cy="15.5" r="5.8" fill="#231E3E" />
            <circle cx="40" cy="17.5" r="5" fill="#231E3E" />
            <rect
              x="22"
              y="28.2"
              width="8.8"
              height="6.4"
              rx="2.2"
              stroke="#231E3E"
              strokeWidth="1.8"
            />
            <rect
              x="33.2"
              y="28.2"
              width="8.8"
              height="6.4"
              rx="2.2"
              stroke="#231E3E"
              strokeWidth="1.8"
            />
            <line
              x1="30.8"
              y1="31.2"
              x2="33.2"
              y2="31.2"
              stroke="#231E3E"
              strokeWidth="1.8"
            />
          </>
        )}

        {v === "twin-buns" && (
          <>
            <path
              d="M19 26C21 19 26 16.5 32 16.5C38 16.5 43 19 45 26C40.5 22.5 35.5 22 32 22C28.5 22 23.5 22.5 19 26Z"
              fill="#231E3E"
            />
            <circle cx="19.5" cy="20.5" r="2" fill="#E11D74" />
            <circle cx="44.5" cy="20.5" r="2" fill="#E11D74" />
          </>
        )}

        {v === "cap" && (
          <>
            <path
              d="M18.5 24.5C19.5 16.5 25 13.5 32 13.5C39 13.5 44.5 16.5 45.5 24.5H18.5Z"
              fill="#231E3E"
            />
            <rect
              x="17"
              y="22.5"
              width="32"
              height="3.8"
              rx="1.9"
              fill="#FFCA40"
              stroke="#231E3E"
              strokeWidth="1.8"
            />
          </>
        )}

        {v === "hijab" && (
          <path
            d="M19 26C22 21 27 19.5 32 19.5C37 19.5 42 21 45 26"
            stroke="#231E3E"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}

        {v === "headphones" && (
          <>
            <path
              d="M19.5 25C21 18 26 15 32 15C38 15 43 18 44.5 25C39 22 25 22 19.5 25Z"
              fill="#231E3E"
            />
            <path
              d="M16 32C16 21 22.8 13.5 32 13.5C41.2 13.5 48 21 48 32"
              stroke="#231E3E"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <rect
              x="13"
              y="28"
              width="5.5"
              height="10"
              rx="2.7"
              fill="#FFCA40"
              stroke="#231E3E"
              strokeWidth="2"
            />
            <rect
              x="45.5"
              y="28"
              width="5.5"
              height="10"
              rx="2.7"
              fill="#FFCA40"
              stroke="#231E3E"
              strokeWidth="2"
            />
          </>
        )}

        {v === "wavy-band" && (
          <>
            <path
              d="M18.5 26.5C21 18.5 26.5 16 32 16C37.5 16 43 18.5 45.5 26.5C40 23 24 23 18.5 26.5Z"
              fill="#231E3E"
            />
            <path
              d="M20 22.5C24 18.8 40 18.8 44 22.5"
              stroke="#34D399"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </span>
  );
}
