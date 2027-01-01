import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact";
import { deliverContactMessage } from "./contact.server";
export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((data) => contactSchema.parse(data))
  .handler(({ data }) => deliverContactMessage(data));
