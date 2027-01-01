import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "../../../server/routers";

type Out = inferRouterOutputs<AppRouter>;

export type ProjectItem = Out["projects"]["list"][number];
export type ProjectPageData = NonNullable<Out["projects"]["bySlug"]>;
export type PublicCall = NonNullable<Out["calls"]["status"]>;
export type AdminCall = Out["calls"]["adminList"][number];
