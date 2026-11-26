export const ELEMENT_TYPE: { [key: number]: string } = {
  1: "Goalkeeper",
  2: "Defender",
  3: "Midfielder",
  4: "Forward",
} as const;

export const TEAMS: {
  [key: number]: {
    name: string;
    short_name: string;
    code: number;
    color_code: string;
    gradient: string;
    logo_url: string;
  };
} = {
  1: {
    name: "Arsenal",
    short_name: "ARS",
    code: 3,
    color_code: "#EF0107",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(239 1 7 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/3.svg",
  } as const,
  2: {
    name: "Aston Villa",
    short_name: "AVL",
    code: 7,
    color_code: "#670E36",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(103 14 54 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/7.svg",
  } as const,
  3: {
    name: "Bournemouth",
    short_name: "BOU",
    code: 91,
    color_code: "#DA291C",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(218 41 28 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/91.svg",
  } as const,
  4: {
    name: "Brentford",
    short_name: "BRE",
    code: 94,
    color_code: "#E30613",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(227 6 19 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/94.svg",
  } as const,
  5: {
    name: "Brighton",
    short_name: "BHA",
    code: 36,
    color_code: "#0057B8",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(0 87 184 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/36.svg",
  } as const,
  6: {
    name: "Chelsea",
    short_name: "CHE",
    code: 8,
    color_code: "#034694",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(3 70 148 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/8.svg",
  } as const,
  7: {
    name: "Coventry City",
    short_name: "COV",
    code: 9,
    color_code: "#59CBE8",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(89 203 232 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/9.svg",
  } as const,
  8: {
    name: "Crystal Palace",
    short_name: "CRY",
    code: 31,
    color_code: "#1B458F",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(27 69 143 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/31.svg",
  } as const,
  9: {
    name: "Everton",
    short_name: "EVE",
    code: 11,
    color_code: "#003399",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(0 51 153 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/11.svg",
  } as const,
  10: {
    name: "Fulham",
    short_name: "FUL",
    code: 54,
    color_code: "#000000",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(0 0 0 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/54.svg",
  } as const,
  11: {
    name: "Hull City",
    short_name: "HUL",
    code: 88,
    color_code: "#F5A12D",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(245 161 45 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/88.svg",
  } as const,
  12: {
    name: "Ipswich Town",
    short_name: "IPS",
    code: 40,
    color_code: "#0033A0",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(0 51 160 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/40.svg",
  } as const,
  13: {
    name: "Leeds",
    short_name: "LEE",
    code: 2,
    color_code: "#FFCD00",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(255 205 0 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/2.svg",
  } as const,
  14: {
    name: "Liverpool",
    short_name: "LIV",
    code: 14,
    color_code: "#C8102E",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(200 16 46 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/14.svg",
  } as const,
  15: {
    name: "Man City",
    short_name: "MCI",
    code: 43,
    color_code: "#6CABDD",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(108 171 221 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/43.svg",
  } as const,
  16: {
    name: "Man Utd",
    short_name: "MUN",
    code: 1,
    color_code: "#DA291C",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(218 41 28 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/1.svg",
  } as const,
  17: {
    name: "Newcastle",
    short_name: "NEW",
    code: 4,
    color_code: "#241F20",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(36 31 32 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/4.svg",
  } as const,
  18: {
    name: "Nott'm Forest",
    short_name: "NFO",
    code: 17,
    color_code: "#DD0000",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(221 0 0 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/17.svg",
  } as const,
  19: {
    name: "Spurs",
    short_name: "TOT",
    code: 6,
    color_code: "#132257",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(19 34 87 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/6.svg",
  } as const,
  20: {
    name: "Sunderland",
    short_name: "SUN",
    code: 56,
    color_code: "#EB172B",
    gradient:
      "radial-gradient(ellipse at 100% 0%, rgb(235 23 43 / 0.20), transparent 50%), var(--fpl-card)",
    logo_url: "https://resources.premierleague.com/premierleague25/badges-alt/56.svg",
  } as const,
} as const;