// Read with a dot (import.meta.env.NAME): any other form copies every VITE_ setting into the page.
interface ImportMetaEnv {
  readonly VITE_GOOGLE_SHEET_URL?: string;
  readonly VITE_GOOGLE_SHEET_ID?: string;
}
