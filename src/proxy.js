import { NextResponse } from 'next/server';

const LINK_HEADER =
  '</llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown", </.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"';

export function proxy(request) {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  const wantsMarkdown = accept.includes('text/markdown') && !accept.includes('text/html;q=1');

  if (wantsMarkdown) {
    const rewriteUrl = new URL('/index.md', request.url);
    const response = NextResponse.rewrite(rewriteUrl);
    response.headers.set('Vary', 'Accept');
    response.headers.set('Link', LINK_HEADER);
    response.headers.set('Content-Signal', 'search=yes, ai-input=yes, ai-train=no');
    return response;
  }

  const response = NextResponse.next();
  response.headers.set('Vary', 'Accept');
  response.headers.set('Link', LINK_HEADER);
  response.headers.set('Content-Signal', 'search=yes, ai-input=yes, ai-train=no');
  return response;
}

export const config = {
  matcher: ['/'],
};
