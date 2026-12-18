import showtimeLogo from "../assets/showtime-logo.png";

type ShowtimeLogoProps = {
  variant?: "auth" | "landing";
  className?: string;
};

/**
 * Official Showtime Consulting brand logo used across authentication and landing views.
 */
export function ShowtimeLogo({
  variant = "auth",
  className = "",
}: ShowtimeLogoProps) {
  return (
    <div className={`st-logo-wrap st-logo-${variant} ${className}`.trim()}>
      <img
        src={showtimeLogo}
        alt="Showtime Consulting"
        className="st-logo-img"
        draggable={false}
      />
    </div>
  );
}
