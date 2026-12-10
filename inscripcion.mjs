// Inscripciones Early Bird de The Good: valida el formulario y envía el aviso por Resend.
// Necesita la variable de entorno RESEND_API_KEY en el proyecto de Vercel.
import crypto from 'node:crypto';
import { correoConfirmacion } from './email-confirmacion.mjs';

const PARA = 'Uamdani@gmail.com';
const DE = 'The Good · Early Bird <earlybird@notificaciones.thegoodmadrid.com>';
const DE_CLIENTE = 'The Good <earlybird@notificaciones.thegoodmadrid.com>';
const RESPONDER_A = 'Uamdani@gmail.com'; // cambiar por el email corporativo cuando exista
const INTERESES = ['Pilates suelo', 'Pilates máquina', 'Barre', 'Entrenamientos personales grupales', 'Entrenamientos personales', 'Fisioterapia', 'Unidad de la mujer', 'Readaptación deportiva', 'Medicina deportiva'];

const SEGMENTO = '08709326-6cad-4989-bbc4-7a96f878c0c2'; // «The Good · Early Bird» en Resend: cuenta las plazas

// Guarda la inscripción como contacto del segmento (para el contador y para borrar pruebas desde Resend).
async function guardarContacto(clave, c) {
  const api = (ruta, cuerpo) => fetch('https://api.resend.com' + ruta, {
    method: 'POST', headers: { Authorization: 'Bearer ' + clave, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo || {})
  });
  const base = { email: c.email, first_name: c.nombre, last_name: c.apellidos, unsubscribed: !c.comercial, segments: [{ id: SEGMENTO }] };
  try {
    let r = await api('/contacts', { ...base, properties: { telefono: c.telefono, intereses: c.intereses.join(', '), origen: 'early-bird' } });
    if (r.ok) return;
    console.error('Contacto con datos', r.status, await r.text());
    r = await api('/contacts', base);
    if (r.ok) return;
    console.error('Contacto', r.status, await r.text());
    // Ya existía: solo se asegura que esté en el segmento
    r = await api('/contacts/' + encodeURIComponent(c.email) + '/segments/' + SEGMENTO);
    if (!r.ok) console.error('Segmento', r.status, await r.text());
  } catch (e) {
    console.error('Contacto', e);
  }
}

const firma = (texto, clave) => crypto.createHmac('sha256', clave).update(texto).digest('hex').slice(0, 32);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const limpio = (v, max) => String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
const mal = (res, error, status = 400) => res.status(status).json({ ok: false, error });

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const clave = process.env.RESEND_API_KEY;
  if (!clave) return mal(res, 'El formulario aún no está activo. Escríbenos por WhatsApp al 646 642 693.', 503);

  // Código de seguridad: se pide al cargar el formulario
  if (req.method === 'GET') {
    const code = String(crypto.randomInt(1000, 10000));
    const ts = Date.now();
    return res.status(200).json({ code, token: ts + '.' + firma(code + '|' + ts, clave) });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return mal(res, 'Método no permitido.', 405);
  }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};

  // Campo trampa: si viene relleno es un robot; se responde bien y no se envía nada
  if (limpio(b.web, 200)) return res.status(200).json({ ok: true });

  const [tsTxt, sig] = String(b.token || '').split('.');
  const ts = Number(tsTxt);
  const codigo = limpio(b.codigo, 8);
  const esperado = firma(codigo + '|' + ts, clave);
  if (!ts || !sig || sig.length !== esperado.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(esperado))) {
    return mal(res, 'El código de seguridad no es correcto. Revísalo e inténtalo de nuevo.');
  }
  const edad = Date.now() - ts;
  if (edad < 4000) return mal(res, 'Espera unos segundos y vuelve a enviarlo.');
  if (edad > 3 * 3600 * 1000) return mal(res, 'El código de seguridad ha caducado. Recarga la página.');

  const nombre = limpio(b.nombre, 80);
  const apellidos = limpio(b.apellidos, 120);
  const email = limpio(b.email, 160);
  const telefono = limpio(b.telefono, 30);
  const intereses = (Array.isArray(b.intereses) ? b.intereses : []).map((x) => limpio(x, 60)).filter((x) => INTERESES.includes(x));
  const comercial = b.comercial === true;
  if (!nombre || !apellidos) return mal(res, 'Falta tu nombre o tus apellidos.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return mal(res, 'El email no es válido.');
  if (telefono.replace(/\D/g, '').length < 9) return mal(res, 'El teléfono no es válido.');
  if (!intereses.length) return mal(res, 'Marca al menos un interés.');
  if (b.privacidad !== true) return mal(res, 'Tienes que aceptar la política de privacidad.');

  const fecha = new Date().toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'long', timeStyle: 'short' });
  const filas = [
    ['Nombre', nombre + ' ' + apellidos],
    ['Email', email],
    ['Teléfono', telefono],
    ['Intereses', intereses.join(' · ')],
    ['Acepta comunicaciones comerciales', comercial ? 'Sí' : 'No'],
    ['Fecha', fecha]
  ];
  const html = '<div style="font-family:Arial,sans-serif;color:#1B1917;max-width:560px">'
    + '<p style="font-size:12px;letter-spacing:2px;font-weight:700;color:#5C4A3C;margin:0 0 6px">THE GOOD · PROMOCIÓN EARLY BIRD</p>'
    + '<h1 style="font-size:22px;margin:0 0 18px">Nueva inscripción Early Bird</h1>'
    + '<table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:15px">'
    + filas.map(([k, v]) => '<tr><td style="border-bottom:1px solid #D6C8B4;color:#4E4943;width:38%">' + esc(k) + '</td><td style="border-bottom:1px solid #D6C8B4"><strong>' + esc(v) + '</strong></td></tr>').join('')
    + '</table><p style="font-size:13px;color:#4E4943;margin-top:18px">Responde a este email para escribir directamente a ' + esc(nombre) + '.</p></div>';
  const text = 'Nueva inscripción Early Bird\n\n' + filas.map(([k, v]) => k + ': ' + v).join('\n') + '\n\nResponde a este email para escribir directamente a ' + nombre + '.';

  // Modo prueba: con un email @resend.dev o con «+prueba» (p. ej. nombre+prueba@gmail.com) no se avisa al centro ni se cuenta la plaza
  const prueba = /@resend\.dev$/i.test(email) || /\+prueba@/i.test(email);

  if (!prueba) try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + clave,
        'Content-Type': 'application/json',
        'Idempotency-Key': crypto.createHash('sha256').update(email + '|' + ts).digest('hex')
      },
      body: JSON.stringify({
        from: DE,
        to: [PARA],
        reply_to: email,
        subject: 'Nueva inscripción Early Bird: ' + nombre + ' ' + apellidos,
        html,
        text,
        tags: [{ name: 'origen', value: 'early-bird' }]
      })
    });
    if (!r.ok) {
      console.error('Resend', r.status, await r.text());
      return mal(res, 'No hemos podido enviar tu inscripción. Inténtalo de nuevo o escríbenos por WhatsApp al 646 642 693.', 502);
    }
  } catch (e) {
    console.error('Resend', e);
    return mal(res, 'No hemos podido enviar tu inscripción. Inténtalo de nuevo o escríbenos por WhatsApp al 646 642 693.', 502);
  }
  if (!prueba) await guardarContacto(clave, { email, nombre, apellidos, telefono, intereses, comercial });

  // Confirmación a la persona inscrita (si falla, la inscripción ya está hecha)
  try {
    const c = correoConfirmacion({ nombre, intereses });
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + clave,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'confirmacion/' + crypto.createHash('sha256').update(email + '|' + ts).digest('hex')
      },
      body: JSON.stringify({ from: DE_CLIENTE, to: [email], reply_to: RESPONDER_A, subject: c.subject, html: c.html, text: c.text, tags: [{ name: 'origen', value: 'early-bird-confirmacion' }] })
    });
    if (!r.ok) console.error('Confirmación', r.status, await r.text());
  } catch (e) {
    console.error('Confirmación', e);
  }
  return res.status(200).json({ ok: true });
}
