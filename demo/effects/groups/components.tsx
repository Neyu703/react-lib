import { useState } from "react";

import * as fx from "../../../src/fx/index.js";
import type { Group } from "../block.js";

function DockDemo() {
  const [tab, setTab] = useState("Start");
  return (
    <fx.Dock
      label="Demo"
      items={[
        ["Start", "⌂"],
        ["Suche", "⌕"],
        ["Favoriten", "★"],
        ["Einstellungen", "⚙"],
      ].map(([label, icon]) => ({ id: label!, label: label!, icon, active: tab === label, onSelect: () => setTab(label!) }))}
    />
  );
}

export const components: Group = {
  title: "Komponenten",
  blocks: [
    {
      name: "SpotlightCard",
      note: "Licht unter dem Zeiger, rechts mit Neigung.",
      render: () => (
        <div className="row">
          <fx.SpotlightCard className="box">flach</fx.SpotlightCard>
          <fx.SpotlightCard className="box" tilt={14}>
            geneigt
          </fx.SpotlightCard>
        </div>
      ),
    },
    { name: "Dock", note: "Wächst unter der Maus.", render: () => <DockDemo /> },
  ],
};
