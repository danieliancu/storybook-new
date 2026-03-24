import "./globals.css";

export const metadata = {
  title: "Storybook",
  description: "Storybook spread built with Next.js and prepared for OpenAI integration."
};

export default function RootLayout({ children }) {
  return (
    <html lang="ro">
      <body>{children}</body>
    </html>
  );
}
