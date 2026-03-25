"use client";

import Image from "next/image";

function renderLayer(layer, spreadIndex) {
  if (layer.type === "text") {
    return (
      <p
        key={layer.id}
        className={`spread-text-layer${layer.options?.noWrap ? " spread-text-layer-nowrap" : ""}${layer.options?.scaleWithNameLength ? " spread-text-layer-scaled" : ""}`}
        style={layer.style}
      >
        {layer.content}
      </p>
    );
  }

  if (layer.type === "character") {
    return (
      <Image
        key={layer.id}
        className="spread-character-layer"
        src={layer.src}
        alt={layer.alt}
        width={layer.dimensions?.width || 357}
        height={layer.dimensions?.height || 508}
        priority={spreadIndex === 0}
        unoptimized
        style={layer.style}
      />
    );
  }

  return null;
}

export default function BookPreview({ preview }) {
  return (
    <section className="spread-stack">
      {preview.spreads.map((spread, spreadIndex) => (
        <div className="spread" key={spread.id}>
          <Image
            className="spread-background"
            src={spread.background.src}
            alt={spread.background.alt}
            fill
            priority={spreadIndex === 0}
            sizes="(max-width: 1377px) 100vw, 1377px"
            style={spread.background.style}
          />
          {spread.layers.map((layer) => renderLayer(layer, spreadIndex))}
        </div>
      ))}
    </section>
  );
}
