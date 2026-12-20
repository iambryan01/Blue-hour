// Adres projektu Supabase i klucz publiczny (publishable). Oba są jawne z założenia –
// dane chronią reguły Row Level Security w bazie (supabase/migrations). NIGDY nie wpisuj tu
// klucza service_role / secret. Puste wartości = aplikacja działa bez kont (tryb gościa).
export const CLOUD = {
  url: 'https://fvioyzhkjabwqzxozowu.supabase.co',
  anonKey: 'sb_publishable_4cYK7AIW5yE_2knvYJhCzw_CYADS7B9',
  google: false, // włącz po skonfigurowaniu dostawcy Google w Supabase (docs/KONTA.md, krok 3)
};
