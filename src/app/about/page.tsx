import { H2, Note, Title } from "@/components/ui";

export default function About() {
  return (
    <div className="max-w-2xl">
      <Title>About</Title>
      <Note>The game’s API drops ranked seasons after a few weeks. This site keeps them.</Note>
      <H2>What is covered</H2>
      <Note>Titan 26 to Electro 33. Legend leagues are not tracked yet. Older seasons show final standings only, and data updates weekly.</Note>
      <H2>How accurate it is</H2>
      <Note>Figures come from collected battle logs, so some seasons are incomplete. Promotion and demotion places are a percentage of the group’s size. Promotion to Legend III is inferred from final rank.</Note>
      <Note>This site is not affiliated with or endorsed by Supercell.</Note>
    </div>
  );
}
