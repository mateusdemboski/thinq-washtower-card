import { INTEGRATION } from "./const";
import { createLocalize, hasTranslation } from "./localize";

interface FormField {
  name: string;
  selector: Record<string, unknown>;
}

/** Schema for Home Assistant's built-in form editor. */
export function getConfigForm() {
  // The form API has no `hass`, so the language comes from the page Home Assistant renders.
  const localize = createLocalize(document.documentElement.lang || navigator.language);
  const label = (key: string) => (hasTranslation(key) ? localize(key) : undefined);
  const device = { device: { filter: { integration: INTEGRATION } } };
  const schema: FormField[] = [
    { name: "washer", selector: device },
    { name: "dryer", selector: device },
    {
      name: "appearance",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "dark", label: localize("editor.appearance_dark") },
            { value: "theme", label: localize("editor.appearance_theme") },
          ],
        },
      },
    },
    { name: "brand", selector: { text: {} } },
  ];
  return {
    schema,
    computeLabel: ({ name }: FormField) => label(`editor.${name}`),
    computeHelper: ({ name }: FormField) => label(`editor.${name}_help`),
  };
}
