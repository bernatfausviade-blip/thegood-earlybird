// Email de confirmación que recibe cada persona que se inscribe en la promoción Early Bird.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function correoConfirmacion({ nombre, intereses, base = 'https://apertura.thegoodmadrid.com' }) {
  const n = esc(String(nombre || '').trim().split(' ')[0] || '');
  const lista = intereses.map(esc).join(' &nbsp;·&nbsp; ');
  const serif = "'Bodoni Moda', Didot, 'Bodoni 72', Georgia, 'Times New Roman', serif";
  const sans = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";
  const eyebrow = `font-family:${sans};font-size:11px;letter-spacing:2.5px;font-weight:700;text-transform:uppercase`;
  const check = (t) => `<tr><td valign="top" style="padding:5px 10px 5px 0;color:#D6C8B4;font-family:${sans};font-size:15px">&#10003;</td><td style="padding:5px 0;font-family:${sans};font-size:15px;line-height:1.45;color:#F5F0E8">${t}</td></tr>`;
  const paso = (num, titulo, texto) => `<tr>
    <td valign="top" width="44" style="padding:0 0 18px"><div style="width:32px;height:32px;border-radius:16px;background:#1B1917;color:#F5F0E8;font-family:${sans};font-size:12px;font-weight:700;line-height:32px;text-align:center">${num}</div></td>
    <td valign="top" style="padding:4px 0 18px;font-family:${sans};font-size:15px;line-height:1.55;color:#4E4943"><strong style="color:#1B1917">${titulo}</strong><br>${texto}</td></tr>`;

  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only"><title>Ya estás dentro · The Good</title>
<style>
@media (max-width:620px){ .tg-pad{padding-left:24px!important;padding-right:24px!important} .tg-h1{font-size:30px!important} .tg-precio{font-size:44px!important} }
</style></head>
<body style="margin:0;padding:0;background:#F5F0E8">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Tu inscripción a la promoción Early Bird de The Good está registrada: 3 clases a la semana a 120 €/mes durante tus 3 primeros meses.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F0E8"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:18px;overflow:hidden">

<tr><td align="center" style="background:#1B1917;padding:34px 24px 26px">
  <img src="${base}/logo-email.png" width="200" height="56" alt="the good" style="display:block;border:0;width:200px;height:auto">
  <div style="${eyebrow};color:#D6C8B4;font-size:9px;letter-spacing:3px;padding-top:12px">Wellness &amp; Sport Performance</div>
</td></tr>

<tr><td style="line-height:0"><img src="${base}/hero-email.jpg" width="600" alt="Clase de pilates en The Good" style="display:block;border:0;width:100%;height:auto"></td></tr>

<tr><td class="tg-pad" style="padding:40px 48px 8px">
  <div style="${eyebrow};color:#5C4A3C">Promoción Early Bird · Apertura febrero 2027</div>
  <h1 class="tg-h1" style="margin:14px 0 0;font-family:${serif};font-weight:400;font-size:38px;line-height:1.08;color:#1B1917">¡Ya estás dentro${n ? ', ' + n : ''}!</h1>
  <p style="margin:18px 0 0;font-family:${sans};font-size:16px;line-height:1.6;color:#4E4943">Gracias por apuntarte a The Good. Hemos registrado tu inscripción a la promoción Early Bird y serás de los primeros en saber todo sobre la apertura.</p>
</td></tr>

<tr><td class="tg-pad" style="padding:28px 48px 0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1B1917;border-radius:16px"><tr><td style="padding:28px 30px">
    <div style="${eyebrow};color:#D6C8B4">Pack 3 clases semanales</div>
    <div style="padding-top:10px;font-family:${serif};color:#F5F0E8"><span class="tg-precio" style="font-size:52px;line-height:1">120 €</span><span style="font-family:${sans};font-size:15px;color:#BDB3A6">&nbsp;/mes&nbsp;&nbsp;</span><span style="font-family:${sans};font-size:15px;color:#8B8783;text-decoration:line-through">135 €</span></div>
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:16px">
      ${check('Durante tus 3 primeros meses')}
      ${check('Solo para los 100 primeros inscritos')}
      ${check('Para una única modalidad de clase colectiva')}
    </table>
  </td></tr></table>
</td></tr>

${lista ? `<tr><td class="tg-pad" style="padding:24px 48px 0">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F0E8;border-radius:14px"><tr><td style="padding:20px 24px">
    <div style="${eyebrow};color:#5C4A3C">Te informaremos sobre</div>
    <div style="padding-top:8px;font-family:${sans};font-size:15px;line-height:1.6;color:#1B1917">${lista}</div>
  </td></tr></table>
</td></tr>` : ''}

<tr><td class="tg-pad" style="padding:34px 48px 6px">
  <div style="font-family:${serif};font-size:26px;line-height:1.15;color:#1B1917;padding-bottom:20px">¿Qué pasa ahora?</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${paso('01', 'Te escribimos antes de abrir', 'Te avisaremos de la fecha exacta de apertura y de cómo activar tu pack.')}
    ${paso('02', 'Activas tu pack en el centro', 'No tienes que pagar nada ahora ni por internet.')}
    ${paso('03', 'Empiezas en febrero de 2027', 'Te esperamos en C/ Gales 39, El Cañaveral (Madrid).')}
  </table>
</td></tr>

<tr><td class="tg-pad" align="center" style="padding:10px 48px 44px">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr><td align="center" style="background:#1B1917;border-radius:999px">
    <a href="https://thegoodmadrid.com/centro-3d" style="display:inline-block;padding:16px 32px;font-family:${sans};font-size:15px;font-weight:600;color:#F5F0E8;text-decoration:none">Descubre el centro en 3D</a>
  </td></tr></table>
</td></tr>

<tr><td align="center" style="background:#121110;padding:30px 32px;font-family:${sans};font-size:13px;line-height:1.7;color:#BDB3A6">
  <strong style="color:#F5F0E8">The Good · Wellness &amp; Sport Performance Center</strong><br>
  C/ Gales 39, local 3 · 28052 El Cañaveral, Madrid<br>
  <a href="tel:+34646642693" style="color:#BDB3A6;text-decoration:none">646 642 693</a> · <a href="mailto:info@thegoodmadrid.com" style="color:#BDB3A6;text-decoration:none">info@thegoodmadrid.com</a><br>
  <a href="https://thegoodmadrid.com" style="color:#D6C8B4;text-decoration:none">thegoodmadrid.com</a>
  <div style="padding-top:16px;font-size:11px;color:#8B8783">Recibes este email porque te has inscrito en la promoción Early Bird de The Good. Si tienes cualquier duda, responde a este mensaje.</div>
</td></tr>

</table>
</td></tr></table>
</body></html>`;

  const text = `¡Ya estás dentro${n ? ', ' + String(nombre).trim().split(' ')[0] : ''}!

Gracias por apuntarte a The Good. Hemos registrado tu inscripción a la promoción Early Bird.

PACK 3 CLASES SEMANALES: 120 €/mes (en lugar de 135 €)
- Durante tus 3 primeros meses
- Solo para los 100 primeros inscritos
- Para una única modalidad de clase colectiva
${intereses.length ? '\nTe informaremos sobre: ' + intereses.join(' · ') + '\n' : ''}
¿Qué pasa ahora?
01. Te escribimos antes de abrir: fecha exacta y cómo activar tu pack.
02. Activas tu pack en el centro: no pagas nada ahora ni por internet.
03. Empiezas en febrero de 2027, en C/ Gales 39, El Cañaveral (Madrid).

Descubre el centro en 3D: https://thegoodmadrid.com/centro-3d

The Good · Wellness & Sport Performance Center
C/ Gales 39, local 3 · 28052 El Cañaveral, Madrid
646 642 693 · info@thegoodmadrid.com · thegoodmadrid.com`;

  return { subject: 'Ya estás dentro: tu plaza Early Bird en The Good', html, text };
}
