import { Platform } from "react-native";
export const colors = {
  bg: "#141419",
  card: "#201F26",
  ink: "#F0EADF",
  muted: "#B4ACAB",
  line: "#49423B",
  gold: "#CDB17E",
  goldDeep: "#AC8B58",
  red: "#CDB17E",
  redSoft: "#302239",
  green: "#A8D7CB",
  wealth: "#CDB17E",
  love: "#C9ABAC",
};
export const space = (n: number) => n * 4;
export const radius = 12;
export const maxWidth = 740;
export const fonts = {
  display: Platform.select({
    ios: "Georgia",
    android: "serif",
    default: 'Georgia, "Times New Roman", serif',
  }),
};
