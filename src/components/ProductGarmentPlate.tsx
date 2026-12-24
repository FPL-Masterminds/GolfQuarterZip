"use client";

import { useState } from "react";
import type { ProductRecord } from "@/data/products";

interface ProductGarmentPlateProps {
  product: ProductRecord;
  compact?: boolean;
  interactive?: boolean;
  /** Colorway to show first. Falls back to the first one listed. */
  initialColorway?: string;
  /** When true, labels clarify drawing vs catalogue photograph (product panels, cards). */
  showImageCaption?: boolean;
}

/**
 * Renders either an authorized licensed merchant product photograph (when configured via
 * CJ / Impact / Awin / Amazon Creators API) or our bespoke Technical Garment Spec Plate
 * with verified interactive colorway swatches and accurate silhouette construction.
 * Never fabricates AI photography purporting to be a real purchasable SKU.
 */
export function ProductGarmentPlate({
  product,
  compact = false,
  interactive = true,
  initialColorway,
  showImageCaption = false,
}: ProductGarmentPlateProps) {
  const [selectedIndex, setSelectedIndex] = useState(() =>
    Math.max(0, product.colorways.findIndex((color) => color.name === initialColorway))
  );
  const activeColor = product.colorways[selectedIndex] || product.colorways[0];

  if (product.authorizedImageUrl) {
    return (
      <figure
        className={`relative overflow-hidden bg-paper-100 border border-stone-200 ${
          compact ? "aspect-square" : "aspect-[4/3]"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.authorizedImageUrl}
          alt={`${product.brandName} ${product.name}`}
          loading="lazy"
          className="w-full h-full object-cover object-center"
        />
        {showImageCaption ? (
          <figcaption className="absolute bottom-0 left-0 right-0 bg-navy-950/75 px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-white">
            Product photograph
          </figcaption>
        ) : null}
      </figure>
    );
  }

  const { silhouette, weave, zipStyle, hasChestPocket, hasSidePockets } =
    product.garmentVisual;
  const isHalfSleeve = silhouette === "half-sleeve";
  const isWomens =
    silhouette === "womens-athletic" || silhouette === "womens-thermal";
  const isLightGarment =
    activeColor.hex.toLowerCase().startsWith("#f") ||
    activeColor.hex.toLowerCase().startsWith("#d") ||
    activeColor.hex.toLowerCase().startsWith("#c") ||
    activeColor.hex.toLowerCase().startsWith("#b");

  const strokeColor = isLightGarment ? "#3D434D" : "rgba(255,255,255,0.28)";
  const zipperColor =
    zipStyle === "aquaguard"
      ? "#11161C"
      : zipStyle === "contrast-zip"
        ? activeColor.trimHex || "#E5E0D5"
        : isLightGarment
          ? "#4B525C"
          : "#B9C0C9";

  const patternId = `weave-${product.id}-${weave}`;

  return (
    <figure
      className={`relative flex flex-col justify-between bg-[#F3EFE7] border border-stone-200 overflow-hidden select-none ${
        compact ? "p-2.5" : "p-4 sm:p-5"
      }`}
    >
      {/* Top technical spec header */}
      {!compact && (
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-slate-600 z-10">
          <span>{product.styleCode || product.weightClass}</span>
          <span>{product.temperatureRange}</span>
        </div>
      )}

      {/* Architectural SVG Technical Garment Drawing */}
      <div
        className={`relative flex items-center justify-center ${
          compact ? "h-20 my-0.5" : "h-48 sm:h-52 my-2"
        }`}
      >
        <svg
          viewBox="0 0 240 220"
          role="img"
          aria-label={`Technical garment profile for ${product.brandName} ${product.name} in ${activeColor.name}`}
          className="w-full h-full max-w-[220px] drop-shadow-[0_10px_18px_rgba(11,21,35,0.12)] transition-all duration-300"
        >
          <defs>
            {weave === "grid-fleece" && (
              <pattern
                id={patternId}
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 6 0 L 0 0 0 6"
                  fill="none"
                  stroke={isLightGarment ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.1)"}
                  strokeWidth="0.7"
                />
              </pattern>
            )}
            {weave === "loop-terry" && (
              <pattern
                id={patternId}
                width="5"
                height="5"
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx="2"
                  cy="2"
                  r="0.65"
                  fill={isLightGarment ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.09)"}
                />
              </pattern>
            )}
            {weave === "brushed-thermal" && (
              <pattern
                id={patternId}
                width="8"
                height="4"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="2"
                  x2="8"
                  y2="2"
                  stroke={isLightGarment ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)"}
                  strokeWidth="0.7"
                />
              </pattern>
            )}
            {weave === "seam-sealed" && (
              <pattern
                id={patternId}
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke={isLightGarment ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.07)"}
                  strokeWidth="0.5"
                />
              </pattern>
            )}
            <linearGradient
              id={`shade-${product.id}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
              <stop offset="55%" stopColor="rgba(255,255,255,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.16)" />
            </linearGradient>
          </defs>

          {/* Main garment silhouette */}
          {isHalfSleeve ? (
            <path
              d="M92 22 L148 22 L152 40 L194 56 L216 116 L184 128 L170 90 L170 198 L70 198 L70 90 L56 128 L24 116 L46 56 L88 40 Z"
              fill={activeColor.hex}
              stroke={strokeColor}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          ) : isWomens ? (
            <path
              d="M95 22 L145 22 L149 40 L186 55 L212 174 L188 180 L166 96 L162 146 L167 198 L73 198 L78 146 L74 96 L52 180 L28 174 L54 55 L91 40 Z"
              fill={activeColor.hex}
              stroke={strokeColor}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          ) : silhouette === "tailored" ? (
            <path
              d="M93 22 L147 22 L151 40 L189 54 L214 182 L191 187 L166 94 L164 198 L76 198 L74 94 L49 187 L26 182 L51 54 L89 40 Z"
              fill={activeColor.hex}
              stroke={strokeColor}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          ) : (
            <path
              d="M92 22 L148 22 L153 40 L194 55 L218 184 L192 189 L169 94 L169 198 L71 198 L71 94 L48 189 L22 184 L46 55 L87 40 Z"
              fill={activeColor.hex}
              stroke={strokeColor}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          )}

          {/* Subtle textile texture overlay */}
          {(weave === "grid-fleece" ||
            weave === "loop-terry" ||
            weave === "brushed-thermal" ||
            weave === "seam-sealed") && (
            <path
              d={
                isHalfSleeve
                  ? "M92 22 L148 22 L152 40 L194 56 L216 116 L184 128 L170 90 L170 198 L70 198 L70 90 L56 128 L24 116 L46 56 L88 40 Z"
                  : isWomens
                    ? "M95 22 L145 22 L149 40 L186 55 L212 174 L188 180 L166 96 L162 146 L167 198 L73 198 L78 146 L74 96 L52 180 L28 174 L54 55 L91 40 Z"
                    : "M92 22 L148 22 L153 40 L194 55 L218 184 L192 189 L169 94 L169 198 L71 198 L71 94 L48 189 L22 184 L46 55 L87 40 Z"
              }
              fill={`url(#${patternId})`}
            />
          )}

          {/* Soft directional shading */}
          <path
            d={
              isHalfSleeve
                ? "M92 22 L148 22 L152 40 L194 56 L216 116 L184 128 L170 90 L170 198 L70 198 L70 90 L56 128 L24 116 L46 56 L88 40 Z"
                : "M92 22 L148 22 L153 40 L194 55 L218 184 L192 189 L169 94 L169 198 L71 198 L71 94 L48 189 L22 184 L46 55 L87 40 Z"
            }
            fill={`url(#shade-${product.id})`}
          />

          {/* Inner collar stand shadow */}
          <path
            d="M93 22 Q120 31 147 22 L149 41 Q120 49 91 41 Z"
            fill={activeColor.trimHex || activeColor.hex}
            fillOpacity="0.45"
            stroke={strokeColor}
            strokeWidth="1"
          />

          {/* Raglan / shoulder stitch accents */}
          {isWomens ? (
            <>
              <path
                d="M92 40 L74 95"
                stroke={strokeColor}
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <path
                d="M148 40 L166 95"
                stroke={strokeColor}
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
            </>
          ) : (
            <>
              <path d="M72 50 L72 92" stroke={strokeColor} strokeWidth="0.85" />
              <path d="M168 50 L168 92" stroke={strokeColor} strokeWidth="0.85" />
            </>
          )}

          {/* Quarter-zip placket */}
          {zipStyle === "hidden-placket" ? (
            <>
              <rect
                x="116"
                y="34"
                width="8"
                height="56"
                rx="1"
                fill={activeColor.hex}
                stroke={strokeColor}
                strokeWidth="0.9"
              />
              <rect
                x="118.5"
                y="43"
                width="3"
                height="9"
                rx="1"
                fill={zipperColor}
              />
            </>
          ) : (
            <>
              <line
                x1="120"
                y1="32"
                x2="120"
                y2="92"
                stroke={zipperColor}
                strokeWidth={zipStyle === "aquaguard" ? "3.2" : "2.2"}
                strokeLinecap="round"
              />
              {zipStyle !== "aquaguard" && (
                <line
                  x1="120"
                  y1="34"
                  x2="120"
                  y2="90"
                  stroke={isLightGarment ? "#FFFFFF" : "#11161C"}
                  strokeWidth="0.9"
                  strokeDasharray="1.5 1.8"
                />
              )}
              {/* Zipper pull tab */}
              <rect
                x="117.5"
                y="44"
                width="5"
                height="11"
                rx="1.5"
                fill={zipperColor}
                stroke={isLightGarment ? "#222" : "rgba(0,0,0,0.4)"}
                strokeWidth="0.6"
              />
            </>
          )}

          {/* Banded hem & cuffs detail */}
          <line
            x1="71"
            y1="188"
            x2="169"
            y2="188"
            stroke={strokeColor}
            strokeWidth="0.9"
          />
          {!isHalfSleeve && (
            <>
              <line
                x1="24"
                y1="175"
                x2="49"
                y2="180"
                stroke={strokeColor}
                strokeWidth="0.9"
              />
              <line
                x1="191"
                y1="180"
                x2="216"
                y2="175"
                stroke={strokeColor}
                strokeWidth="0.9"
              />
            </>
          )}

          {/* Optional chest scorecard pocket (e.g. FootJoy ThermoSeries) */}
          {hasChestPocket && (
            <line
              x1="138"
              y1="72"
              x2="158"
              y2="72"
              stroke={zipperColor}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          )}

          {/* Optional side hand pockets */}
          {hasSidePockets && (
            <>
              <line
                x1="82"
                y1="145"
                x2="86"
                y2="174"
                stroke={strokeColor}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="158"
                y1="145"
                x2="154"
                y2="174"
                stroke={strokeColor}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      </div>

      {/* Bottom Interactive Verified Colorway Bar */}
      {!compact && (
        <div className="pt-2.5 border-t border-stone-200/80 flex items-center justify-between gap-2 z-10">
          <div className="flex items-center gap-1.5 flex-wrap">
            {product.colorways.map((color, idx) => {
              const isSelected = idx === selectedIndex;
              return interactive ? (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  title={`Preview ${color.name}`}
                  aria-label={`Preview verified colorway ${color.name}`}
                  aria-pressed={isSelected}
                  className={`w-4 h-4 rounded-full border transition-transform ${
                    isSelected
                      ? "ring-2 ring-fairway-700 ring-offset-1 ring-offset-[#F3EFE7] scale-110 border-navy-950/30"
                      : "border-navy-950/25 hover:scale-110"
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ) : (
                <span
                  key={color.name}
                  title={color.name}
                  className="w-3.5 h-3.5 rounded-full border border-navy-950/25"
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
          <span className="text-[11px] text-slate-600 truncate max-w-[52%] font-medium">
            {activeColor.name}
          </span>
        </div>
      )}
      {showImageCaption ? (
        <figcaption className="mt-1 text-[10px] leading-snug text-slate-600">
          Technical garment drawing for spec reference. Not a product photograph.
        </figcaption>
      ) : null}
    </figure>
  );
}
