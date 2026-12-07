import styles from "./learning-mascot.module.css";

export function LearningMascot() {
  return (
    <svg
      aria-labelledby="learning-mascot-title learning-mascot-description"
      className="h-full w-full"
      fill="none"
      role="img"
      viewBox="0 0 320 280"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id="learning-mascot-title">Nara, maskot teman belajar</title>
      <desc id="learning-mascot-description">
        Burung hantu bersayap memakai topi wisuda dan menukik sambil membawa
        buku.
      </desc>
      <path
        d="m122 25-5-14m43 11V5m43 23 5-16"
        stroke="#8FB0D8"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <g transform="rotate(12 160 140)">
        <g className={styles.wingLeft}>
          <path
            d="M105 112C82 92 56 78 28 68c11 17 21 29 34 40-15-5-29-10-45-11 20 28 45 47 80 54l8-21Z"
            fill="#B8CEE9"
            stroke="#142B4A"
            strokeLinejoin="round"
            strokeWidth="5"
          />
          <path
            d="M47 91c17 10 34 20 52 33M30 108c21 10 43 23 65 34"
            stroke="#6B91C2"
            strokeLinecap="round"
            strokeWidth="3"
          />
        </g>
        <g className={styles.wingRight}>
          <path
            d="M215 112c23-20 49-34 77-44-11 17-21 29-34 40 15-5 29-10 45-11-20 28-45 47-80 54l-8-21Z"
            fill="#B8CEE9"
            stroke="#142B4A"
            strokeLinejoin="round"
            strokeWidth="5"
          />
          <path
            d="M273 91c-17 10-34 20-52 33m69-16c-21 10-43 23-65 34"
            stroke="#6B91C2"
            strokeLinecap="round"
            strokeWidth="3"
          />
        </g>
        <path
          d="M92 102 83 54l42 25m61 23 9-48-42 25"
          fill="#D6E4F6"
          stroke="#142B4A"
          strokeLinejoin="round"
          strokeWidth="5"
        />
        <path
          d="M91 117c0-39 30-70 69-70s69 31 69 70v72c0 25-31 44-69 44s-69-19-69-44v-72Z"
          fill="#F8FAFC"
          stroke="#142B4A"
          strokeWidth="5"
        />
        <path
          d="M99 142c17-17 36-25 61-25s44 8 61 25v38c-16 20-37 30-61 30s-45-10-61-30v-38Z"
          fill="#D6E4F6"
        />
        <path
          d="m105 54 55-25 55 25-55 25-55-25Z"
          fill="#1E3A5F"
          stroke="#142B4A"
          strokeLinejoin="round"
          strokeWidth="5"
        />
        <path
          d="M160 53v25"
          stroke="#142B4A"
          strokeLinecap="round"
          strokeWidth="5"
        />
        <circle
          cx="130"
          cy="130"
          r="20"
          fill="#fff"
          stroke="#142B4A"
          strokeWidth="4"
        />
        <circle
          cx="190"
          cy="130"
          r="20"
          fill="#fff"
          stroke="#142B4A"
          strokeWidth="4"
        />
        <circle cx="135" cy="132" r="7" fill="#142B4A" />
        <circle cx="185" cy="132" r="7" fill="#142B4A" />
        <path
          d="m151 151 9 10 9-10-9-5-9 5Z"
          fill="#E8B95E"
          stroke="#142B4A"
          strokeWidth="3"
        />
        <path
          d="M122 222v12m76-12v12"
          stroke="#E8B95E"
          strokeLinecap="round"
          strokeWidth="8"
        />
        <path
          d="m108 193 48 10v37l-48-12v-35Zm104 0-48 10v37l48-12v-35Z"
          fill="#fff"
          stroke="#142B4A"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <path
          d="m116 204 31 7m-31 4 25 6m62-17-31 7m31 4-25 6"
          stroke="#6B91C2"
          strokeLinecap="round"
          strokeWidth="3"
        />
      </g>
    </svg>
  );
}
