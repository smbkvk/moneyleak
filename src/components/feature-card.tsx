import type { Feature } from "../types";

export function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  const Icon = feature.icon;
  return (
    <article className={`feature-card accent-${feature.accent}`}>
      <div className="feature-top"><span className="feature-icon"><Icon /></span><span className="feature-number">0{index + 1}</span></div>
      <div><span className="feature-tag">{feature.tag}</span><h3>{feature.title}</h3><p>{feature.description}</p></div>
    </article>
  );
}
