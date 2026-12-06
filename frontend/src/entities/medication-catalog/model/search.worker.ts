import { createCatalogLoader, searchCatalog } from "./catalog";

const load = createCatalogLoader();
self.onmessage = async ({
  data,
}: MessageEvent<{ id: number; url: string; query: string }>) => {
  try {
    const rows = await load(data.url);
    self.postMessage({
      id: data.id,
      products: searchCatalog(rows, data.query, false).slice(0, 8),
    });
  } catch {
    self.postMessage({
      id: data.id,
      error: "Каталог недоступен. Можно добавить препарат вручную.",
    });
  }
};
