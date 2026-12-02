import { Hero } from "@/app/features/landing/components/hero";
import { CurveDivider } from "@/app/features/landing/components/curve-divider";
import {
  Audiences,
  CallToAction,
  Difference,
  HowItWorks,
  WhyUs,
} from "@/app/features/landing/components/sections";

export default function Home() {
  return (
    <>
      <Hero />
      <WhyUs />
      <CurveDivider shape="wave" from="background" to="card" accent />
      <Difference />
      <CurveDivider shape="tilt" from="card" to="background" flip />
      <HowItWorks />
      <CurveDivider shape="dome" from="background" to="card" accent />
      <Audiences />
      <CurveDivider shape="dip" from="card" to="background" />
      <CallToAction />
    </>
  );
}
