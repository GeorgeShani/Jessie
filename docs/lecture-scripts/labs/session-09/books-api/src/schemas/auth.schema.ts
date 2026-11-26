import { z } from "zod";

// What a client sends to register or log in
export const Credentials = z.object({
  email: z.email("enter a valid email"),
  password: z.string().min(10, "use at least 10 characters"),
});

export type Credentials = z.infer<typeof Credentials>;
