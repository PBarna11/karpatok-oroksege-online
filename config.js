// A Supabase-projekt adatai. Mindkettő nyilvános adat, a böngészőnek ismernie kell.
// (A titkos "secret"/"service_role" kulcsot SOHA ne írd ide!)
window.CONFIG = {
  SUPABASE_URL: 'https://vobmuruynswoarrqojkb.supabase.co',
  SUPABASE_KEY: 'sb_publishable_EtDt_wOH0VAkPJft-JHJ6A_TIa1IVjW',
  // A játékosok csak felhasználónevet látnak. A Supabase belül e-mail címet vár,
  // ezt a felhasználónévből képezzük (nem megy ki rá levél, mert a megerősítés ki van kapcsolva).
  EMAIL_DOMAIN: 'gmail.com'
};
