/* Aviso de cookies e Google Analytics (GA4) da BoFu.
   O Analytics só carrega depois que a pessoa clica em "Aceitar". Antes disso, e se ela recusar,
   nenhum script do Google é carregado e nenhum cookie do Google é gravado.
   A escolha fica no navegador (localStorage "bofu-cookies": "aceito" ou "recusado") e pode ser
   trocada pelo link "Preferências de cookies", que este script acrescenta ao rodapé. */
(function () {
  var GA_ID = 'G-G9JFYQPLR7';
  var CHAVE = 'bofu-cookies';
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) GA_ID = ''; // não conta visitas do servidor local

  function ler() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function gravar(v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} }

  var carregado = false;
  function carregarGA() {
    if (carregado || !GA_ID) return; carregado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }
  function apagarCookiesGA() {
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (/^_ga/.test(nome)) {
        ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
          document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  var css = '.ck{position:fixed;z-index:9999;left:16px;right:16px;bottom:16px;max-width:440px;margin-left:auto;background:#081120;color:#DCE4EF;border:1px solid rgba(205,184,150,.45);border-radius:10px;padding:16px 18px;box-shadow:0 18px 40px rgba(5,11,22,.35);font:400 14px/1.5 "Instrument Sans",Arial,sans-serif}'
    + '.ck p{margin:0 0 12px}.ck a{color:#E2D2B6}.ck b{color:#F8F9FB;font-weight:600}'
    + '.ck-bts{display:flex;gap:8px;flex-wrap:wrap}'
    + '.ck button{font:600 14px "Instrument Sans",Arial,sans-serif;border-radius:4px;padding:9px 16px;cursor:pointer;border:1px solid #CDB896}'
    + '.ck .ck-ok{background:#CDB896;color:#081120}.ck .ck-ok:hover{background:#E2D2B6}'
    + '.ck .ck-nao{background:transparent;color:#F8F9FB;border-color:rgba(220,228,239,.35)}.ck .ck-nao:hover{border-color:#CDB896}'
    + '.ck button:focus-visible{outline:2px solid #E3B04B;outline-offset:2px}'
    + '.ck-pref{background:none;border:0;padding:0;font:inherit;color:inherit;opacity:.75;text-decoration:underline;cursor:pointer}.ck-pref:hover{opacity:1}';

  function aviso() {
    if (document.getElementById('ck')) return;
    if (!document.getElementById('ck-css')) { var st = document.createElement('style'); st.id = 'ck-css'; st.textContent = css; document.head.appendChild(st); }
    var d = document.createElement('div');
    d.className = 'ck'; d.id = 'ck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-live', 'polite'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = '<p><b>Cookies de análise.</b> A gente usa o Google Analytics para entender como o site é usado e melhorar o conteúdo. Ele só é ativado se você aceitar. <a href="/politica-de-privacidade">Saiba mais</a>.</p>'
      + '<div class="ck-bts"><button type="button" class="ck-ok">Aceitar</button><button type="button" class="ck-nao">Recusar</button></div>';
    d.querySelector('.ck-ok').onclick = function () { gravar('aceito'); d.remove(); carregarGA(); };
    d.querySelector('.ck-nao').onclick = function () { gravar('recusado'); d.remove(); apagarCookiesGA(); };
    document.body.appendChild(d);
  }

  function linkRodape() {
    var f = document.querySelector('footer');
    if (!f || f.querySelector('.ck-pref')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ck-pref'; b.textContent = 'Preferências de cookies';
    b.onclick = aviso;
    var p = document.createElement('p'); p.style.cssText = 'margin:10px 0 0;font-size:13px;text-align:center'; var a = document.createElement('a'); a.href = '/politica-de-privacidade'; a.textContent = 'Política de privacidade'; a.className = 'ck-pref';
    p.appendChild(a); p.appendChild(document.createTextNode(' · ')); p.appendChild(b);
    f.appendChild(p);
    if (!document.getElementById('ck-css')) { var st = document.createElement('style'); st.id = 'ck-css'; st.textContent = css; document.head.appendChild(st); }
  }

  function iniciar() {
    var escolha = ler();
    if (escolha === 'aceito') carregarGA();
    else if (escolha !== 'recusado') aviso();
    linkRodape();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
