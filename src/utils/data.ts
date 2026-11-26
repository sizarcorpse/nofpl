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
  };
} = {
  1: {
    name: "Arsenal",
    short_name: "ARS",
    code: 3,
    color_code: "#EF0107",
  } as const,
  2: {
    name: "Aston Villa",
    short_name: "AVL",
    code: 7,
    color_code: "#7A003C",
  } as const,
  3: {
    name: "Bournemouth",
    short_name: "BOU",
    code: 91,
    color_code: "#E03A3E",
  } as const,
  4: {
    name: "Brentford",
    short_name: "BRE",
    code: 94,
    color_code: "#B41F1F",
  } as const,
  5: {
    name: "Brighton",
    short_name: "BHA",
    code: 36,
    color_code: "#0057B8",
  } as const,
  6: {
    name: "Chelsea",
    short_name: "CHE",
    code: 8,
    color_code: "#034694",
  } as const,
  7: {
    name: "Coventry City",
    short_name: "COV",
    code: 9,
    color_code: "#034694",
  } as const,
  8: {
    name: "Crystal Palace",
    short_name: "CRY",
    code: 31,
    color_code: "#8B0000",
  } as const,
  9: {
    name: "Everton",
    short_name: "EVE",
    code: 11,
    color_code: "#003399",
  } as const,
  10: {
    name: "Fulham",
    short_name: "FUL",
    code: 54,
    color_code: "#FFFFFF",
  } as const,
  11: {
    name: "Hull City",
    short_name: "HUL",
    code: 88,
    color_code: "#FFFFFF",
  } as const,
  12: {
    name: "Ipswich Town",
    short_name: "IPS",
    code: 40,
    color_code: "#FFFFFF",
  } as const,
  13: {
    name: "Leeds",
    short_name: "LEE",
    code: 2,
    color_code: "#FFFFFF",
  } as const,
  14: {
    name: "Liverpool",
    short_name: "LIV",
    code: 14,
    color_code: "#C8102E",
  } as const,
  15: {
    name: "Man City",
    short_name: "MCI",
    code: 43,
    color_code: "#0057B8",
  } as const,
  16: {
    name: "Man Utd",
    short_name: "MUN",
    code: 1,
    color_code: "#DA291C",
  } as const,
  17: {
    name: "Newcastle",
    short_name: "NEW",
    code: 4,
    color_code: "#000000",
  } as const,
  18: {
    name: "Nott'm Forest",
    short_name: "NFO",
    code: 17,
    color_code: "#B41F1F",
  } as const,
  19: {
    name: "Spurs",
    short_name: "TOT",
    code: 6,
    color_code: "#FFFFFF",
  } as const,
  20: {
    name: "Sunderland",
    short_name: "SUN",
    code: 56,
    color_code: "#E03A3E",
  } as const,
} as const;
