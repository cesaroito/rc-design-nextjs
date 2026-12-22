import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";

const display = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-plus-jakarta" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: "400", variable: "--font-jetbrains", preload: false });

export const fontVariables = [display, body, mono].map((font) => font.variable).join(" ");
