import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { validatePersonalisedText } from "./personalisation";

const textSchema = z.object({
  name: z.string().max(200),
  engraving: z.string().max(200),
});
const inputSchema = textSchema;
const batchSchema = z.object({ items: z.array(textSchema).min(1).max(50) });

/** Authoritative validation before preview, cart and simulated checkout. */
export const verifyPersonalisation = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => inputSchema.parse(input))
  .handler(async ({ data }) => {
    const name = validatePersonalisedText(data.name, true);
    const engraving = validatePersonalisedText(data.engraving);
    return {
      valid: name.valid && engraving.valid,
      name,
      engraving,
    };
  });

export const verifyPersonalisationBatch = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => batchSchema.parse(input))
  .handler(async ({ data }) => {
    for (const [index, item] of data.items.entries()) {
      const name = validatePersonalisedText(item.name, true);
      const engraving = validatePersonalisedText(item.engraving);
      if (!name.valid || !engraving.valid) {
        return {
          valid: false,
          invalidIndex: index,
          message: name.message ?? engraving.message ?? "Please update this personalised text.",
        };
      }
    }
    return { valid: true, invalidIndex: null, message: null };
  });
