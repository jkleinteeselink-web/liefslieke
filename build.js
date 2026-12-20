// Bouwt de site: leest content/site.json en schrijft dist/index.html.
// Geen externe pakketten nodig; Netlify draait `node build.js`.
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://liefslieke.nl/';
const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8'));
const readOpt = (f) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { return {}; } };
const media = readOpt('content/beelden.json'), price = readOpt('content/investering.json'), faq = readOpt('content/faq.json');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paras = (s, style) => String(s ?? '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
  .map((p, i, a) => `<p style="margin:0${i < a.length - 1 ? ' 0 16px' : ''};${style}">${esc(p).replace(/\n/g, '<br>')}</p>`).join('\n');
const digits = (s) => String(s ?? '').replace(/[^0-9]/g, '');
const intlPhone = (s) => { const d = digits(s); return d.startsWith('0') ? '31' + d.slice(1) : d; };
const img = (p) => { const s = String(p || ''); return s.startsWith('/') || s.startsWith('http') ? s : '/' + s; };
const list = (x) => Array.isArray(x) ? x : [];

// ---- styles (identiek aan het ontwerp) ----
const S = {
  script: "margin:0;font-family:'Pinyon Script',cursive;font-size:clamp(32px,3.6cqw,44px);line-height:1.1;color:#B4566A",
  h2: "margin:0;font-family:'DM Serif Display',serif;font-weight:400;font-size:clamp(36px,4.8cqw,58px);line-height:1.05",
  pad: "padding:clamp(64px,9cqw,120px) clamp(20px,5cqw,64px)",
  card: "background:#FBF1EC;border-radius:24px;padding:clamp(28px,3cqw,40px)",
  h3: "margin:0 0 12px;font-family:'DM Serif Display',serif;font-weight:400;font-size:30px;line-height:1.1",
  muted: "color:#6E4651;text-wrap:pretty",
  btnDark: "padding:15px 26px;border-radius:999px;background:#4E2631;color:#FBF1EC;text-decoration:none;font-weight:600",
  btnLine: "padding:14px 25px;border-radius:999px;border:1px solid #4E2631;color:#4E2631;text-decoration:none;font-weight:600",
  input: "font:inherit;font-weight:400;color:#4E2631;background:#fff;border:1px solid #E7C3BC;border-radius:14px;padding:13px 16px;outline:none",
  label: "display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600",
};

const h = c.hero, sv = c.services, ab = c.about, st = c.steps, rv = c.reviews, ig = c.instagram, ct = c.contact, ft = c.footer;
const igHandle = String(ig.handle || '').replace(/^@/, '');
const igExtra = String(ft.instagram_extra || '').replace(/^@/, '');
const reviews = list(rv.items).filter(r => r && r.quote);
const CREAM = '#FBF1EC', PINK = '#F3DDD6';
const other = (bg) => bg === CREAM ? PINK : CREAM;

// --- Beelden (video + foto's) ---
const photos = list(media.photos).filter(p => p && p.image);
const videoUrl = String(media.video_url || '').trim();
const vid = (() => {
  let m = videoUrl.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (m) return { kind: 'yt', id: m[1], embed: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0`, thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  m = videoUrl.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (m) return { kind: 'vimeo', id: m[1], embed: `https://player.vimeo.com/video/${m[1]}?autoplay=1&dnt=1${m[2] ? '&h=' + m[2] : ''}`, thumb: '' };
  return null;
})();
const hasMedia = !!vid || photos.length > 0;
const mediaSection = () => hasMedia ? `
<section id="l-beelden" style="${S.pad};background:${PINK}">
<div style="text-align:center;margin-bottom:clamp(36px,5cqw,64px)">
<p style="${S.script}">${esc(media.script)}</p>
<h2 style="${S.h2}">${esc(media.title)}</h2>
${media.intro ? `<p style="margin:16px auto 0;max-width:52ch;${S.muted}">${esc(media.intro)}</p>` : ''}
</div>
${vid ? `<figure style="margin:0 auto ${photos.length ? 'clamp(28px,4cqw,48px)' : '0'};max-width:900px">
<button type="button" class="video-facade" data-embed="${esc(vid.embed)}" aria-label="Video afspelen: ${esc(media.video_title || 'kennismakingsfilmpje')}" style="position:relative;display:block;width:100%;aspect-ratio:16/9;border:0;padding:0;border-radius:24px;overflow:hidden;cursor:pointer;background:#4E2631 ${vid.thumb ? `url('${vid.thumb}') center/cover` : ''}">
<span aria-hidden="true" style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(78,38,49,.05),rgba(78,38,49,.45))"></span>
<span class="play" aria-hidden="true" style="position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;background:#FBF1EC;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(78,38,49,.25);transition:transform .2s"><svg width="30" height="30" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#B4566A"/></svg></span>
${media.video_title ? `<span style="position:absolute;left:24px;bottom:20px;right:24px;text-align:left;font-family:'DM Serif Display',serif;font-size:clamp(20px,2.4cqw,28px);color:#FBF1EC">${esc(media.video_title)}</span>` : ''}
</button>
</figure>` : ''}
${photos.length ? `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(12px,1.6cqw,20px);max-width:1160px;margin:0 auto">
${photos.map(ph => `<figure style="margin:0;flex:1 1 240px;max-width:360px"><img src="${esc(img(ph.image))}" alt="${esc(ph.alt || '')}" loading="lazy" style="display:block;width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:20px;background:${CREAM}">${ph.caption ? `<figcaption style="margin-top:8px;font-size:14px;color:#6E4651">${esc(ph.caption)}</figcaption>` : ''}</figure>`).join('\n')}
</div>` : ''}
</section>` : '';

// --- Investering ---
const packages = list(price.items).filter(p => p && p.title);
const hasPrice = packages.some(p => String(p.price || '').trim());
const priceSection = (bg) => hasPrice ? `
<section id="l-investering" style="${S.pad};background:${bg}">
<div style="text-align:center;margin-bottom:clamp(36px,5cqw,64px)">
<p style="${S.script}">${esc(price.script)}</p>
<h2 style="${S.h2}">${esc(price.title)}</h2>
${price.intro ? `<p style="margin:16px auto 0;max-width:56ch;${S.muted}">${esc(price.intro)}</p>` : ''}
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:clamp(16px,2cqw,24px);max-width:1260px;margin:0 auto;align-items:stretch">
${packages.map(p => { const hl = !!p.highlight; return `<div style="position:relative;display:flex;flex-direction:column;border-radius:24px;padding:clamp(24px,2.4cqw,36px);background:${hl ? '#4E2631' : other(bg)};color:${hl ? '#FBF1EC' : '#4E2631'}">
${hl ? `<span style="position:absolute;top:-13px;left:50%;transform:translateX(-50%);padding:4px 14px;border-radius:999px;background:#B4566A;color:#FBF1EC;font-size:13px;font-weight:700;white-space:nowrap">${esc(price.highlight_label || 'Meest gekozen')}</span>` : ''}
<h3 style="margin:0 0 6px;font-family:'DM Serif Display',serif;font-weight:400;font-size:clamp(21px,1.55cqw,27px);line-height:1.1;overflow-wrap:break-word">${esc(p.title)}</h3>
${p.subtitle ? `<p style="margin:0 0 18px;font-size:15px;color:${hl ? '#E9D3D0' : '#6E4651'}">${esc(p.subtitle)}</p>` : ''}
<p style="margin:0 0 20px;font-family:'DM Serif Display',serif;font-size:clamp(36px,3.6cqw,44px);line-height:1;color:${hl ? '#F0B8C2' : '#B4566A'}">${String(p.price || '').trim() ? esc(p.price) : '<span style="font-size:24px">op aanvraag</span>'}</p>
${list(p.includes).length ? `<ul style="margin:0 0 24px;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px">${list(p.includes).filter(Boolean).map(x => `<li style="display:flex;gap:10px;align-items:flex-start;color:${hl ? '#F3E3E0' : '#6E4651'}"><svg width="18" height="18" viewBox="0 0 24 24" style="flex:none;margin-top:4px" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="${hl ? '#F0B8C2' : '#B4566A'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(x)}</span></li>`).join('')}</ul>` : ''}
<a class="${hl ? 'hs2' : 'hb'}" href="#l-contact" style="margin-top:auto;align-self:flex-start;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:600;font-size:15px;white-space:nowrap;background:${hl ? '#FBF1EC' : '#4E2631'};color:${hl ? '#4E2631' : '#FBF1EC'}">${esc(price.button || 'Vraag vrijblijvend aan')}</a>
</div>`; }).join('\n')}
</div>
${price.footnote ? `<p style="margin:clamp(24px,3cqw,36px) auto 0;max-width:60ch;text-align:center;font-size:15px;color:#6E4651">${esc(price.footnote)}</p>` : ''}
</section>` : '';

// --- FAQ ---
const faqs = list(faq.items).filter(q => q && q.question && q.answer);
const faqSection = (bg) => faqs.length ? `
<section id="l-faq" style="${S.pad};background:${bg}">
<div style="text-align:center;margin-bottom:clamp(32px,4cqw,56px)">
<p style="${S.script}">${esc(faq.script)}</p>
<h2 style="${S.h2}">${esc(faq.title)}</h2>
</div>
<div style="max-width:820px;margin:0 auto;display:flex;flex-direction:column;gap:12px">
${faqs.map(q => `<details class="faq" style="background:${other(bg)};border-radius:20px;padding:0 clamp(20px,2.6cqw,32px)">
<summary style="display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 0;cursor:pointer;list-style:none;font-family:'DM Serif Display',serif;font-size:clamp(19px,1.9cqw,23px);line-height:1.25">${esc(q.question)}<span class="faq-plus" aria-hidden="true" style="flex:none;width:32px;height:32px;border-radius:50%;border:1px solid #B4566A;color:#B4566A;display:flex;align-items:center;justify-content:center;font-family:'Nunito Sans',sans-serif;font-size:20px;transition:transform .2s">+</span></summary>
<div style="padding:0 0 22px">${paras(q.answer, S.muted)}</div>
</details>`).join('\n')}
</div>
</section>` : '';


const reviewsSection = (bg) => reviews.length ? `
<section id="l-reviews" style="${S.pad};background:${bg}">
<div style="text-align:center;margin-bottom:clamp(36px,5cqw,64px)">
<p style="${S.script}">${esc(rv.script)}</p>
<h2 style="${S.h2}">${esc(rv.title)}</h2>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:clamp(18px,2.4cqw,28px);max-width:1160px;margin:0 auto">
${reviews.map(r => `<figure style="margin:0;border-radius:24px;padding:clamp(28px,3cqw,40px);background:${other(bg)};display:flex;flex-direction:column;gap:16px">
<div aria-hidden="true" style="font-family:'DM Serif Display',serif;font-size:56px;line-height:.6;color:#B4566A">&ldquo;</div>
<blockquote style="margin:0;${S.muted}">${esc(r.quote)}</blockquote>
<figcaption style="margin-top:auto;font-weight:600">${esc(r.names)}${r.detail ? `<span style="display:block;font-weight:400;font-size:14px;color:#6E4651">${esc(r.detail)}</span>` : ''}</figcaption>
</figure>`).join('\n')}
</div>
</section>` : '';
const igSection = (bg) => igHandle ? `
<section style="background:${bg};padding:clamp(56px,7cqw,96px) clamp(20px,5cqw,64px);text-align:center">
<p style="${S.script}">${esc(ig.script)}</p>
<h2 style="margin:0 0 24px;font-family:'DM Serif Display',serif;font-weight:400;font-size:clamp(30px,3.6cqw,44px);line-height:1.05">${esc(ig.title)}</h2>
<a class="hl" href="https://www.instagram.com/${esc(igHandle)}/" target="_blank" rel="noopener" style="display:inline-block;${S.btnLine}">@${esc(igHandle)}</a>
</section>` : '';
const seq = [priceSection, reviewsSection, faqSection, igSection];
let bgNow = CREAM, afterSteps = '';
for (const f of seq) { const html = f(bgNow); if (html) { afterSteps += html + '\n'; bgNow = other(bgNow); } }
const contactBg = bgNow;

const body = `
<div id="top" style="container-type:inline-size;background:#FBF1EC;color:#4E2631;font-family:'Nunito Sans',sans-serif;font-size:17px;line-height:1.65">

<header style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 32px;padding:20px clamp(20px,5cqw,64px)">
<a href="#top" style="display:flex;align-items:baseline;gap:6px;color:#4E2631;text-decoration:none"><span style="font-family:'Pinyon Script',cursive;font-size:30px;line-height:1;color:#B4566A">liefs</span><span style="font-family:'DM Serif Display',serif;font-size:24px">Lieke</span></a>
<nav style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 22px;font-size:15px;font-weight:600">
<a class="hc" href="#l-diensten" style="color:#4E2631;text-decoration:none">Diensten</a>
<a class="hc" href="#l-over" style="color:#4E2631;text-decoration:none">Over</a>
<a class="hc" href="#l-werkwijze" style="color:#4E2631;text-decoration:none">Werkwijze</a>
${hasMedia ? '<a class="hc" href="#l-beelden" style="color:#4E2631;text-decoration:none">Sfeer</a>\n' : ''}${hasPrice ? '<a class="hc" href="#l-investering" style="color:#4E2631;text-decoration:none">Investering</a>\n' : ''}${faqs.length ? '<a class="hc" href="#l-faq" style="color:#4E2631;text-decoration:none">FAQ</a>\n' : ''}${reviews.length ? '<a class="hc" href="#l-reviews" style="color:#4E2631;text-decoration:none">Reviews</a>\n' : ''}<a class="hb" href="#l-contact" style="padding:9px 18px;border-radius:999px;background:#4E2631;color:#FBF1EC;text-decoration:none">Contact</a>
</nav>
</header>

<section style="display:flex;flex-wrap:wrap;align-items:center;gap:clamp(36px,5cqw,80px);padding:clamp(32px,5cqw,72px) clamp(20px,5cqw,64px) clamp(64px,8cqw,112px)">
<div style="flex:1 1 360px">
<p style="margin:0 0 4px;font-family:'Pinyon Script',cursive;font-size:clamp(36px,4.4cqw,56px);line-height:1.1;color:#B4566A">${esc(h.script)}</p>
<h1 style="margin:0 0 22px;font-family:'DM Serif Display',serif;font-weight:400;font-size:clamp(46px,6.8cqw,92px);line-height:1;letter-spacing:-.01em;text-wrap:balance">${esc(h.title_before)} ${h.title_highlight ? `<em>${esc(h.title_highlight)}</em> ` : ''}${esc(h.title_after)}</h1>
<p style="margin:0 0 32px;max-width:40ch;font-size:clamp(17px,1.6cqw,19px);color:#6E4651;text-wrap:pretty">${esc(h.intro)}</p>
<div style="display:flex;flex-wrap:wrap;gap:12px">
<a class="hb" href="#l-contact" style="${S.btnDark}">${esc(h.button_primary)}</a>
<a class="hl" href="#l-diensten" style="${S.btnLine}">${esc(h.button_secondary)}</a>
</div>
</div>
<div style="flex:1 1 320px;display:flex;justify-content:center">
<div style="width:100%;max-width:440px;aspect-ratio:4/5;border-radius:999px 999px 24px 24px;overflow:hidden;background:#F3DDD6">
<img src="${esc(img(h.photo))}" alt="${esc(h.photo_alt)}" fetchpriority="high" style="display:block;width:100%;height:100%;object-fit:cover">
</div>
</div>
</section>

<section id="l-diensten" style="${S.pad};background:#F3DDD6">
<div style="text-align:center;margin-bottom:clamp(36px,5cqw,64px)">
<p style="${S.script}">${esc(sv.script)}</p>
<h2 style="${S.h2}">${esc(sv.title)}</h2>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:clamp(18px,2.4cqw,28px);max-width:1160px;margin:0 auto">
${list(sv.items).map(s => `<div style="${S.card}">
<h3 style="${S.h3}">${esc(s.title)}</h3>
${paras(s.text, S.muted)}
</div>`).join('\n')}
</div>
</section>

<section id="l-over" style="${S.pad}">
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:clamp(40px,6cqw,96px);max-width:1120px;margin:0 auto">
<div style="flex:1 1 280px;display:flex;justify-content:center">
<div style="width:100%;max-width:380px;aspect-ratio:1;border-radius:50%;overflow:hidden;background:#F3DDD6">
<img src="${esc(img(ab.photo))}" alt="${esc(ab.photo_alt)}" loading="lazy" style="display:block;width:100%;height:100%;object-fit:cover">
</div>
</div>
<div style="flex:1.2 1 340px">
<p style="${S.script}">${esc(ab.script)}</p>
<h2 style="margin:0 0 22px;font-family:'DM Serif Display',serif;font-weight:400;font-size:clamp(36px,4.8cqw,58px);line-height:1.05">${esc(ab.title)}</h2>
${paras(ab.text, S.muted)}
</div>
</div>
</section>
${mediaSection()}
<section id="l-werkwijze" style="${S.pad};background:#4E2631;color:#FBF1EC">
<div style="text-align:center;margin-bottom:clamp(36px,5cqw,64px)">
<p style="${S.script.replace('#B4566A', '#F0B8C2')}">${esc(st.script)}</p>
<h2 style="${S.h2}">${esc(st.title)}</h2>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:clamp(28px,3cqw,44px);max-width:1120px;margin:0 auto;text-align:center">
${list(st.items).map((s, i) => `<div><div style="width:56px;height:56px;margin:0 auto 16px;border-radius:50%;border:1px solid #F0B8C2;display:flex;align-items:center;justify-content:center;font-family:'DM Serif Display',serif;font-size:24px;color:#F0B8C2">${i + 1}</div><h3 style="margin:0 0 6px;font-family:'DM Serif Display',serif;font-weight:400;font-size:24px">${esc(s.title)}</h3><div style="text-align:left">${paras(s.text, 'color:#E9D3D0;text-wrap:pretty')}</div></div>`).join('\n')}
</div>
</section>
${afterSteps}

<section id="l-contact" style="${S.pad};background:${contactBg}">
<div style="display:flex;flex-wrap:wrap;gap:clamp(40px,6cqw,96px);max-width:1120px;margin:0 auto">
<div style="flex:1 1 280px">
<p style="${S.script}">${esc(ct.script)}</p>
<h2 style="margin:0 0 18px;font-family:'DM Serif Display',serif;font-weight:400;font-size:clamp(36px,4.8cqw,58px);line-height:1.05">${esc(ct.title)}</h2>
<p style="margin:0 0 28px;color:#6E4651;max-width:38ch;text-wrap:pretty">${esc(ct.intro)}</p>
<div style="display:flex;flex-direction:column;gap:8px">
<a class="hc" href="mailto:${esc(ct.email)}" style="color:#4E2631;font-weight:600">${esc(ct.email)}</a>
${ct.phone ? `<a class="hc" href="tel:+${intlPhone(ct.phone)}" style="color:#4E2631;font-weight:600;text-decoration:none">${esc(ct.phone)}</a>` : ''}
</div>
${ct.phone ? `<a class="hs" href="https://wa.me/${intlPhone(ct.phone)}" target="_blank" rel="noopener" style="display:inline-block;margin-top:24px;padding:13px 22px;border-radius:999px;border:1px solid #4E2631;color:#4E2631;text-decoration:none;font-weight:600">${esc(ct.whatsapp_button)}</a>` : ''}
</div>
<div style="flex:1.3 1 340px;background:${other(contactBg)};border-radius:28px;padding:clamp(24px,3.4cqw,44px)">
<form id="contactform" action="https://formsubmit.co/${esc(ct.email)}" method="POST" data-email="${esc(ct.email)}" style="display:flex;flex-direction:column;gap:16px">
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:16px">
<label style="${S.label}">Naam<input name="naam" required autocomplete="name" style="${S.input}"></label>
<label style="${S.label}">E-mail<input name="email" type="email" required autocomplete="email" style="${S.input}"></label>
</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:16px">
<label style="${S.label}">Waarvoor<select name="dienst" style="${S.input}">${list(ct.form_options).map(o => `<option>${esc(o)}</option>`).join('')}</select></label>
<label style="${S.label}">Datum (als je die weet)<input name="datum" type="date" style="${S.input}"></label>
</div>
<label style="${S.label}">Bericht<textarea name="bericht" rows="4" style="${S.input};resize:vertical"></textarea></label>
<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px"><button class="hb" type="submit" style="padding:15px 28px;border-radius:999px;background:#4E2631;color:#FBF1EC;border:0;font:inherit;font-weight:600;cursor:pointer">Verstuur</button><span id="formerror" hidden role="alert" style="flex-basis:100%;font-size:15px;color:#4E2631;background:${contactBg};border-radius:14px;padding:12px 16px">Oeps, versturen lukte niet. Probeer het nog eens, of mail of WhatsApp me gerust direct.</span></div>
<input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off">
</form>
<div id="formsent" hidden tabindex="-1" role="status" aria-live="polite" style="text-align:center;padding:clamp(24px,4cqw,48px) 0;outline:none">
<div class="sent-icon" aria-hidden="true" style="width:76px;height:76px;margin:0 auto 18px;border-radius:50%;background:${contactBg};display:flex;align-items:center;justify-content:center">
<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#B4566A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path class="sent-check" d="M5 12.5l4.2 4.2L19 7"/></svg>
</div>
<p style="margin:0;font-family:'Pinyon Script',cursive;font-size:clamp(44px,5cqw,60px);line-height:1.1;color:#B4566A">${esc(ct.thanks_title)}</p>
<p style="margin:10px auto 6px;max-width:32ch;font-family:'DM Serif Display',serif;font-size:24px;line-height:1.25;color:#4E2631">${esc(ct.thanks_text)}</p>
<p style="margin:0 auto 26px;max-width:36ch;font-size:15px;color:#6E4651">Hou ook je spammap even in de gaten voor mijn antwoord.</p>
<button id="formreset" type="button" class="hl" style="padding:12px 22px;border-radius:999px;border:1px solid #4E2631;background:none;color:#4E2631;font:inherit;font-weight:600;cursor:pointer">Nog een bericht sturen</button>
</div>
</div>
</div>
</section>

<footer style="border-top:1px solid #F3DDD6;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px 24px;padding:26px clamp(20px,5cqw,64px);font-size:14px;color:#6E4651">
<span>© ${new Date().getFullYear()} ${esc(ft.name)}</span>
<div style="display:flex;flex-wrap:wrap;gap:8px 20px">
${igHandle ? `<a class="hc" href="https://www.instagram.com/${esc(igHandle)}/" target="_blank" rel="noopener" style="color:#6E4651">@${esc(igHandle)}</a>` : ''}
${igExtra ? `<a class="hc" href="https://www.instagram.com/${esc(igExtra)}/" target="_blank" rel="noopener" style="color:#6E4651">@${esc(igExtra)}</a>` : ''}
</div>
</footer>
</div>`;

const ld = {
  '@context': 'https://schema.org', '@type': 'ProfessionalService',
  name: 'liefs, Lieke – ' + (ft.name || 'Lieke Petter'), description: c.seo.description, url: SITE_URL,
  image: new URL(img(ab.photo), SITE_URL).href, email: ct.email,
  telephone: ct.phone ? '+' + intlPhone(ct.phone) : undefined,
  founder: { '@type': 'Person', name: ft.name, jobTitle: 'Trouwambtenaar (BABS), ceremoniespreker en dagvoorzitter' },
  address: { '@type': 'PostalAddress', addressLocality: 'Utrecht', addressCountry: 'NL' },
  areaServed: { '@type': 'Country', name: 'Nederland' },
  sameAs: [igHandle, igExtra].filter(Boolean).map(x => `https://www.instagram.com/${x}/`),
  makesOffer: list(sv.items).map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title } })),
};
if (reviews.length) ld.review = reviews.map(r => ({ '@type': 'Review', reviewBody: r.quote, author: { '@type': 'Person', name: r.names || 'Bruidspaar' } }));

const faqLd = faqs.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(q => ({ '@type': 'Question', name: q.question, acceptedAnswer: { '@type': 'Answer', text: q.answer } })) }).replace(/</g, '\\u003c')}</script>` : '';
const js = `<script>
(function(){var f=document.getElementById('contactform'),s=document.getElementById('formsent'),e=document.getElementById('formerror');
function show(el){el.hidden=false;var r=el.getBoundingClientRect();if(r.top<80||r.bottom>innerHeight){el.scrollIntoView({behavior:'smooth',block:'center'});}try{el.focus({preventScroll:true});}catch(x){}}
f.addEventListener('submit',async function(ev){ev.preventDefault();var b=f.querySelector('button[type=submit]');var d=Object.fromEntries(new FormData(f));
if(d._honey)return;delete d._honey;d._subject='Nieuw bericht via de website: '+(d.dienst||'');d._template='table';
b.disabled=true;b.style.opacity='.7';b.textContent='Versturen…';e.hidden=true;
try{var r=await fetch('https://formsubmit.co/ajax/'+f.dataset.email,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)});
var j={};try{j=await r.json();}catch(x){}
if(!r.ok||String(j.success)==='false')throw 0;
f.reset();f.hidden=true;s.classList.remove('play');void s.offsetWidth;s.classList.add('play');show(s);}catch(x){show(e);}
b.disabled=false;b.style.opacity='';b.textContent='Verstuur';});
document.querySelectorAll('.video-facade').forEach(function(v){v.addEventListener('click',function(){var f=document.createElement('iframe');f.src=v.dataset.embed;f.title=v.getAttribute('aria-label');f.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';f.allowFullscreen=true;f.style.cssText='display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:24px';v.replaceWith(f);});});
document.getElementById('formreset').addEventListener('click',function(){s.hidden=true;f.hidden=false;f.querySelector('input').focus();});})();
</script>`;

const fonts = fs.readFileSync(path.join(ROOT, 'src/fonts.css'), 'utf8');
const html = `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.seo.title)}</title>
<meta name="description" content="${esc(c.seo.description)}">
<link rel="canonical" href="${SITE_URL}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#FBF1EC">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:site_name" content="liefs, Lieke">
<meta property="og:url" content="${SITE_URL}">
<meta property="og:title" content="${esc(c.seo.title)}">
<meta property="og:description" content="${esc(c.seo.share_description)}">
<meta property="og:image" content="${SITE_URL}img/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="${esc(img(h.photo))}" as="image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
${faqLd}
<style>${fonts}</style>
<style>*{box-sizing:border-box}body{margin:0}a{color:inherit}img{max-width:100%}html{scroll-behavior:smooth}[hidden]{display:none!important}.hc:hover{color:#B4566A!important}.hb:hover{background:#B4566A!important}.hl:hover{background:#F3DDD6!important}.hs:hover{background:#FBF1EC!important}.hs2:hover{background:#F0B8C2!important}.video-facade:hover .play{transform:scale(1.08)}.faq summary::-webkit-details-marker{display:none}.faq[open] .faq-plus{transform:rotate(45deg)}.faq summary:focus-visible,.video-facade:focus-visible{outline:2px solid #B4566A;outline-offset:4px}#formsent.play{animation:sentIn .5s ease both}#formsent.play .sent-icon{animation:pop .5s .1s cubic-bezier(.3,1.6,.5,1) both}#formsent.play .sent-check{stroke-dasharray:24;stroke-dashoffset:24;animation:draw .5s .35s ease forwards}@keyframes sentIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes pop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}@keyframes draw{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){#formsent.play,#formsent.play .sent-icon,#formsent.play .sent-check{animation:none;stroke-dashoffset:0}}</style>
</head>
<body>
<main>
${body}
</main>
${js}
</body>
</html>
`;

fs.rmSync(DIST, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'public'), DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'index.html'), html);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE_URL}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`);
console.log('Gebouwd: dist/index.html (' + html.length + ' tekens)');
