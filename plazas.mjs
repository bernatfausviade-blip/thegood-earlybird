// Plazas Early Bird que quedan: cuenta los contactos del segmento «The Good · Early Bird» de Resend.
// Para quitar una inscripción de prueba, se borra el contacto en Resend (Audience → Contacts) y la plaza vuelve a sumar.
const SEGMENTO = '08709326-6cad-4989-bbc4-7a96f878c0c2';
const TOTAL = 100;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const clave = process.env.RESEND_API_KEY;
  try {
    if (!clave) throw new Error('sin clave');
    const r = await fetch('https://api.resend.com/contacts?segment_id=' + SEGMENTO + '&limit=100', { headers: { Authorization: 'Bearer ' + clave } });
    if (!r.ok) throw new Error('Resend ' + r.status + ' ' + (await r.text()));
    const d = await r.json();
    const inscritos = d.has_more ? TOTAL : Math.min(TOTAL, (d.data || []).length);
    res.setHeader('Cache-Control', 'public, s-maxage=20, stale-while-revalidate=60');
    return res.status(200).json({ total: TOTAL, inscritos, quedan: TOTAL - inscritos });
  } catch (e) {
    console.error('plazas', e);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ total: TOTAL });
  }
}
