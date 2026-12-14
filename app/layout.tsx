import type { Metadata } from "next";
import "../src/index.css";
import { assetPath } from "../src/lib/assetPath";

export const metadata: Metadata = {
  title: "نورا (Noura) — Interactive Website Wireframe & Device Studio",
  description:
    "European-inspired interactive React website wireframe and responsive device presentation studio for Noura (نورا), the Persian personal health & nutrition assistant.",
  icons: {
    icon: assetPath("/brand/logo.svg"),
  },
};

const darbarehFontFaces = `
@font-face {
  font-family: "Darbareh";
  src: url("${assetPath("/fonts/darbareh/DarbarehFaNum-Regular.woff2")}") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Darbareh";
  src: url("${assetPath("/fonts/darbareh/DarbarehFaNum-Medium.woff2")}") format("woff2");
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Darbareh";
  src: url("${assetPath("/fonts/darbareh/DarbarehFaNum-SemiBold.woff2")}") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Darbareh";
  src: url("${assetPath("/fonts/darbareh/DarbarehFaNum-Bold.woff2")}") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Darbareh";
  src: url("${assetPath("/fonts/darbareh/DarbarehFaNum-ExtraBold.woff2")}") format("woff2");
  font-weight: 800;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Darbareh";
  src: url("${assetPath("/fonts/darbareh/DarbarehFaNum-Black.woff2")}") format("woff2");
  font-weight: 900;
  font-style: normal;
  font-display: swap;
}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" data-theme="light" data-fidelity="crafted" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: darbarehFontFaces }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
