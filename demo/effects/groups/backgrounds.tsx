import { useState } from "react";

import { SCENES, ShaderBackground, type Scene, type SceneColors } from "../../../src/backgrounds/index.js";
import type { Group } from "../block.js";

/** The scene's accents on paper, to check that it also works on a light page. */
const onPaper = ([, accent, secondary]: SceneColors): SceneColors => ["#f6f4f1", accent, secondary];

function Stage({ scene }: { scene: Scene }) {
  const [variant, setVariant] = useState(scene.variants?.[0]);
  const [light, setLight] = useState(false);
  return (
    <div className="column" style={{ width: "100%" }}>
      <div style={{ position: "relative", width: "100%", height: 260, borderRadius: 16, overflow: "hidden" }}>
        <ShaderBackground scene={scene.id} variant={variant} colors={light ? onPaper(scene.colors) : undefined} />
        <strong
          className="huge"
          style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: light ? "#17151c" : "#fff" }}
        >
          Lesbarer Text
        </strong>
      </div>
      <div className="row">
        {(scene.variants ?? []).map((name) => (
          <button key={name} type="button" aria-pressed={name === variant} onClick={() => setVariant(name)}>
            {name}
          </button>
        ))}
        <button type="button" aria-pressed={light} onClick={() => setLight(!light)}>
          Hell
        </button>
      </div>
    </div>
  );
}

export const backgrounds: Group = {
  title: "Hintergründe",
  blocks: SCENES.map((scene) => ({
    name: scene.label,
    note: `scene="${scene.id}"${scene.variants ? `, variant: ${scene.variants.join(", ")}` : ""}`,
    render: () => <Stage scene={scene} />,
  })),
};
