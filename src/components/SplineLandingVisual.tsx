import landingWaterReflections from "../assets/landing-water-reflections.png";

export function SplineLandingVisual() {
  return (
    <div className="st-spline-stage" aria-hidden="true">
      <img
        src={landingWaterReflections}
        alt=""
        className="st-landing-visual"
        draggable={false}
      />
    </div>
  );
}
