import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { getFoodVisual } from "../utils/foodMedia";

interface FoodImageProps {
  query: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  iconSize?: "sm" | "md" | "lg";
}

export function FoodImage({
  query,
  alt,
  className = "",
  imgClassName = "",
  iconSize = "md",
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);
  const visual = getFoodVisual(query);

  const iconCls =
    iconSize === "lg" ? "w-8 h-8" : iconSize === "sm" ? "w-4 h-4" : "w-6 h-6";

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${visual.gradient} ${className}`}
    >
      {!failed ? (
        <img
          src={visual.url}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-[#C2410C]/60">
          <UtensilsCrossed className={iconCls} />
        </div>
      )}
    </div>
  );
}
