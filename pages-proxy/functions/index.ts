import { proxy } from "./_proxy";

export const onRequest: PagesFunction = (context) => proxy(context.request);
