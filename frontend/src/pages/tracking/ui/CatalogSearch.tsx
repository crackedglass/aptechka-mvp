import catalogUrl from "../../../../public/catalog/medications.json?url";
import { useEffect, useRef, useState } from "react";
import { type CatalogProduct } from "../../../entities/medication-catalog";
import { FormField } from "../../../shared/ui";
import "./treatment.css";

export function CatalogSearch({
  onSelect,
}: {
  onSelect: (product: CatalogProduct) => void;
}) {
  const [catalogQuery, setCatalogQuery] = useState("");
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>([]);
  const [catalogError, setCatalogError] = useState("");
  const worker = useRef<Worker | null>(null);
  const sequence = useRef(0);

  useEffect(() => {
    const search = new Worker(
      new URL(
        "../../../entities/medication-catalog/model/search.worker.ts",
        import.meta.url,
      ),
      { type: "module" },
    );
    worker.current = search;
    search.onmessage = ({
      data,
    }: MessageEvent<{
      id: number;
      products?: CatalogProduct[];
      error?: string;
    }>) => {
      if (data.id !== sequence.current) return;
      setCatalogProducts(data.products ?? []);
      setCatalogError(data.error ?? "");
    };
    search.onerror = () =>
      setCatalogError("Каталог недоступен. Можно добавить препарат вручную.");
    return () => {
      worker.current = null;
      search.terminate();
    };
  }, []);

  useEffect(() => {
    const id = ++sequence.current;
    setCatalogProducts([]);
    setCatalogError("");
    const query = catalogQuery.trim();
    if (query.length < 2) return;
    const timer = window.setTimeout(() => {
      worker.current?.postMessage({
        id,
        query,
        url: new URL(catalogUrl, document.baseURI).href,
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [catalogQuery]);

  return (
    <>
      <FormField label="Поиск в каталоге">
        <input
          value={catalogQuery}
          onChange={(event) => setCatalogQuery(event.target.value)}
          placeholder="Название или действующее вещество"
        />
      </FormField>
      {catalogError && (
        <p className="catalog-error" role="status">
          {catalogError}
        </p>
      )}
      {catalogProducts.length > 0 && (
        <ul className="catalog-results">
          {catalogProducts.map((product) => (
            <li key={`${product.gtin}-${product.registration}`}>
              <button
                type="button"
                className="catalog-result"
                onClick={() => {
                  onSelect(product);
                  setCatalogQuery("");
                  setCatalogProducts([]);
                }}
              >
                <strong>
                  {[product.name, product.strength].filter(Boolean).join(" · ")}
                </strong>
                <span>{product.form}</span>
                <small>{product.manufacturer}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
