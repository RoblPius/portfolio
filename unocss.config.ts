import { defineConfig, presetIcons, presetUno } from "unocss";

// Only used for the Phosphor icons (i-ph:*) on buttons
export default defineConfig({
  presets: [
    presetUno(),
    presetIcons({ extraProperties: { display: "inline-block" } })
  ]
});