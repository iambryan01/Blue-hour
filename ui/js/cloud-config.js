// Adres projektu Supabase i klucz publiczny (anon / publishable). Oba są jawne z założenia –
// dane chronią reguły Row Level Security w bazie (supabase/migrations). NIGDY nie wpisuj tu
// klucza service_role / secret. Puste wartości = aplikacja działa bez kont (tryb gościa).
export const CLOUD = {
  url: '',
  anonKey: '',
};
