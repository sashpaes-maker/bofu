// Markdown para agentes de IA (grátis, sem o plano Pro do Cloudflare).
// Quando um agente pede uma página com "Accept: text/markdown", entrega a versão em texto
// gerada por ferramentas/gerar-markdown.js (pasta md/). Para quem visita pelo navegador, nada muda.
const PAGINAS = {
  '/': 'index',
  '/produto-diagnostico': 'produto-diagnostico',
  '/produto-estruturacao': 'produto-estruturacao',
  '/produto-automatizacao': 'produto-automatizacao',
  '/comparar-servicos': 'comparar-servicos',
  '/funil-os': 'funil-os',
  '/contato': 'contato',
  '/bofu-automatiza': 'bofu-automatiza',
  '/ashley': 'ashley',
  '/politica-de-privacidade': 'politica-de-privacidade',
};

function pagina(pathname) {
  let p = pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (p.length > 1) p = p.replace(/\/$/, '');
  return PAGINAS[p];
}

function querMarkdown(accept) {
  // aceita "text/markdown" com prioridade maior ou igual à de "text/html"
  let md = -1, html = -1;
  for (const parte of accept.toLowerCase().split(',')) {
    const [tipo, ...params] = parte.trim().split(';');
    const qp = params.find(x => x.trim().startsWith('q='));
    const q = qp ? parseFloat(qp.split('=')[1]) : 1;
    if (tipo === 'text/markdown') md = Math.max(md, q);
    if (tipo === 'text/html' || tipo === '*/*' || tipo === 'text/*') html = Math.max(html, tipo === 'text/html' ? q : q - 0.001);
  }
  return md > 0 && md >= html;
}

export async function onRequest(ctx) {
  const { request, env, next } = ctx;
  const url = new URL(request.url);
  const nome = pagina(url.pathname);
  if (nome && (request.method === 'GET' || request.method === 'HEAD') && querMarkdown(request.headers.get('Accept') || '')) {
    const r = await env.ASSETS.fetch(new URL('/md/' + nome + '.md', url));
    if (r.ok) {
      const texto = await r.text();
      return new Response(request.method === 'HEAD' ? null : texto, {
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': 'Accept',
          'Cache-Control': 'public, max-age=3600',
          'x-markdown-tokens': String(Math.ceil(texto.length / 4)),
          'Content-Signal': 'search=yes, ai-input=yes, ai-train=yes',
          'Link': '<' + url.origin + url.pathname + '>; rel="canonical"',
        },
      });
    }
  }
  const res = await next();
  if (nome) {
    const novo = new Response(res.body, res);
    novo.headers.append('Vary', 'Accept');
    return novo;
  }
  return res;
}
