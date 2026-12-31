import { setupServer } from "msw/node";
import { handlers } from "@/mocker/handlers";

export const server = setupServer(...handlers);
