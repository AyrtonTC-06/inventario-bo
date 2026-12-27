/** Formato que devuelven los microservicios al paginar (PagedModel de Spring Data). */
export interface PagedModel<T> {
  content: T[];
  page: {
    size: number;
    number: number; // empieza en 0
    totalElements: number;
    totalPages: number;
  };
}

/** Formato que usan las pantallas del BO (la página empieza en 1, como la ve el usuario). */
export interface Pagina<T> {
  items: T[];
  pagina: number;
  paginas: number;
  total: number;
}

export const aPagina = <T>(p: PagedModel<T>): Pagina<T> => ({
  items: p.content,
  pagina: p.page.number + 1,
  paginas: p.page.totalPages,
  total: p.page.totalElements,
});

/** Parámetros de Spring Data a partir de la página "humana" (1, 2, 3…). */
export const paramsPagina = (pagina = 1, tamano = 10, orden?: string) => ({
  page: pagina - 1,
  size: tamano,
  sort: orden,
});

/** Trae todas las páginas de un listado paginado (para exportar todo, no solo lo visible). */
export async function todasLasPaginas<T>(listar: (pagina: number) => Promise<Pagina<T>>): Promise<T[]> {
  const filas: T[] = [];
  for (let pagina = 1, paginas = 1; pagina <= paginas; pagina++) {
    const r = await listar(pagina);
    filas.push(...r.items);
    paginas = r.paginas;
  }
  return filas;
}
