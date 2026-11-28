import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import * as schemas from "../schemas/index";
import { api } from "./project.js";

const types = Object.values(schemas);
const singletons = types.filter(
  ({ name }) => name === "siteConfig" || name.endsWith("Page"),
);
const singletonNames = new Set(singletons.map(({ name }) => name));

export default defineConfig({
  title: "Beacon of Blessings",
  ...api,
  schema: { types },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list().title("Content").items([
          ...singletons.map(({ name, title }) =>
            S.listItem()
              .id(name)
              .title(title)
              .child(S.document().schemaType(name).documentId(name)),
          ),
          ...S.documentTypeListItems().filter(
            (item) => !singletonNames.has(item.getId()),
          ),
        ]),
    }),
  ],
  document: {
    newDocumentOptions: (options) =>
      options.filter((option) => !singletonNames.has(option.templateId)),
  },
});
