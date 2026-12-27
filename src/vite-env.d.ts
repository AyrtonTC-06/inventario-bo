/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NOMBRE_TIENDA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
