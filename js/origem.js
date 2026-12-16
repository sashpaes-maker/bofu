/* De onde a pessoa chegou: guarda a campanha e a página de entrada assim que ela abre o site,
   para o formulário de contato enviar junto, mesmo que ela passe por outras páginas antes.
   Fica só nesta aba (sessionStorage) e some quando ela fecha. Não é cookie e não vai para ninguém
   se a pessoa não enviar o formulário. Ao mudar este arquivo, trocar o ?v= em todas as páginas. */
(function () {
  var CHAVE = 'bofu-origem';
  var UTMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var CLIQUES = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'li_fat_id', 'msclkid', 'ttclid'];
  function ler() { try { return JSON.parse(sessionStorage.getItem(CHAVE)) || null; } catch (e) { return null; } }

  var q = new URLSearchParams(location.search), nova = {};
  UTMS.forEach(function (k) { var v = (q.get(k) || '').trim(); if (v) nova[k] = v.slice(0, 200); });
  CLIQUES.forEach(function (k) { var v = (q.get(k) || '').trim(); if (v && !nova.clique) nova.clique = (k + '=' + v).slice(0, 300); });

  var fora = '';
  try { var r = new URL(document.referrer); if (r.hostname.replace(/^www\./, '') !== location.hostname.replace(/^www\./, '')) fora = r.hostname + (r.pathname === '/' ? '' : r.pathname); } catch (e) {}

  var atual = ler(), campanha = Object.keys(nova).length > 0;
  // entrada nova: primeira página da visita, ou um clique em outra campanha no meio dela
  if (!atual || campanha) {
    nova.pagina_entrada = location.pathname.slice(0, 200);
    if (fora) nova.veio_de = fora.slice(0, 300);
    atual = nova;
    try { sessionStorage.setItem(CHAVE, JSON.stringify(atual)); } catch (e) {}
  }
  // usado pelo formulário e pelo WhatsApp em contato.html
  window.bofuOrigem = function () { return atual || {}; };
})();
