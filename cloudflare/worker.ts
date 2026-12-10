import {finalExamResponse} from './finalExam';
import {publicPlanLinks} from './planLinks';
import {billingResponse} from './billing';
import englishRoutes from '../src/lib/english-routes.mjs';
import { type SpeechEnv } from './speech';
import { speechWithQuota } from './speechQuota';
import { GET as speakingStatus, POST as speakingAssessment } from '../src/app/api/placement/speaking/route';
import { GET as writingStatus, POST as writingAssessment } from '../src/app/api/placement/writing/route';
import { learnerResponse, type LearnerEnv } from './learners';
import {coachResponse,type CoachEnv} from './coach';
import {pronunciationResponse,type PronunciationEnv} from './pronunciation';
import {accessGuard,accessStatus,invitationRequired,publicAccessPath} from './access';
import {invitationAdmin} from './invitationAdmin';
import {requestInvitation} from './invitationEmail';
import {recordSecurity} from './adminSecurity';
import {voaListeningResponse} from './voaListening';
import {contentCatalogueResponse} from './learningContent';
import {withSecurityHeaders} from './securityHeaders';
import { gatedCacheControl } from './cachePolicy';
import { placementWithLimits, type PlacementLimitEnv } from './placementLimits';
import { certificatePreview, certificateShareResponse, publicCertificateResponse } from './certificates';

type Env = SpeechEnv & LearnerEnv & CoachEnv & PronunciationEnv & PlacementLimitEnv & { ASSETS: { fetch(request: Request): Promise<Response> } };
const json = (body: object, status: number) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
async function handleRequest(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url), parts = url.pathname.split('/').filter(Boolean);
    const locale = parts[0] === 'en' || parts[0] === 'ar';
    if (locale) parts.shift();
    const legacy = parts[0] && Object.prototype.hasOwnProperty.call(englishRoutes, parts[0]) ? parts[0] as keyof typeof englishRoutes : undefined;
    if (legacy || locale) { if (legacy) parts[0] = englishRoutes[legacy]; url.pathname = '/' + parts.join('/'); return Response.redirect(url.toString(), 308); }
    const denied=await accessGuard(request,env);if(denied)return denied;
    if (url.pathname.startsWith('/api/')) {
      const share=url.pathname.match(/^\/api\/certificates\/([A-Za-z0-9]{1,40})\/share$/);
      if(share)return env.LEARNERS_DB?certificateShareResponse(request,env.LEARNERS_DB,share[1]):json({error:'Certificates are unavailable.'},503);
      const certificate=url.pathname.match(/^\/api\/certificates\/([A-Za-z0-9]{1,40})$/);
      if(certificate)return env.LEARNERS_DB?publicCertificateResponse(request,env.LEARNERS_DB,certificate[1]):json({error:'Certificates are unavailable.'},503);
      if(url.pathname.startsWith('/api/billing/'))return billingResponse(request,env);
      if(url.pathname.startsWith('/api/exam/'))return finalExamResponse(request,env);
      if(url.pathname==='/api/plan-links')return publicPlanLinks(request,env);
      if(url.pathname==='/api/invitations/request')return requestInvitation(request,env);
      if(url.pathname==='/api/access/session')return accessStatus(request,env);
      if(url.pathname.startsWith('/api/invitations/admin/'))return invitationAdmin(request,env);
      if(url.pathname==='/api/coach')return coachResponse(request,env);
      if(url.pathname==='/api/pronunciation')return pronunciationResponse(request,env);
      // /api/vocabulary/listening stays for cached clients from before Listening became its own section.
      if(url.pathname==='/api/listening/audio'||url.pathname==='/api/vocabulary/listening')return voaListeningResponse(request);
      if(url.pathname==='/api/content/catalogue')return contentCatalogueResponse(request,env);
      if (url.pathname.startsWith('/api/learners/')) return learnerResponse(request,env);
      if (url.pathname === '/api/speech') return request.method === 'POST' ? speechWithQuota(request, env) : json({ error: 'Method not allowed.' }, 405);
      const endpoint = url.pathname === '/api/placement/speaking' ? { GET: speakingStatus, POST: speakingAssessment } : url.pathname === '/api/placement/writing' ? { GET: writingStatus, POST: writingAssessment } : undefined;
      if (!endpoint) return json({ error: 'Not found.' }, 404);
      if (request.method === 'GET') return endpoint.GET();
      if (request.method === 'POST') return placementWithLimits(request, env, url.pathname === '/api/placement/speaking' ? 'placement-speaking' : 'placement-writing', endpoint.POST);
      return json({ error: 'Method not allowed.' }, 405);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'Method not allowed.' }, 405);
    // /certificate/<id> is one exported page that reads the ID from the address.
    const certificatePage = /^\/certificate\/[A-Za-z0-9]{1,40}\/?$/.test(url.pathname);
    const asset = await env.ASSETS.fetch(certificatePage ? new Request(new URL('/certificate', url), request) : request);
    if (certificatePage && asset.ok && (asset.headers.get('content-type') || '').includes('text/html')) return certificateWithPreview(asset, url, env);
    if (asset.status !== 404) {
      if(decodeURIComponent(url.pathname).startsWith('/admin/')||(invitationRequired(env)&&!publicAccessPath(url.pathname))){
        const response=new Response(asset.body,asset);response.headers.set('Cache-Control',gatedCacheControl(url.pathname));response.headers.set('Vary','Cookie');return response;
      }
      return asset;
    }
    // Let missing legacy URLs reach this Worker before serving the exported 404.
    // assets.not_found_handling='404-page' would swallow those redirects first.
    await asset.body?.cancel();
    url.pathname = '/404.html'; url.search = '';
    const missing = await env.ASSETS.fetch(new Request(url, { method: request.method }));
    return new Response(missing.body, { status: 404, headers: missing.headers });
}
export default {
  async fetch(request:Request,env:Env,context?:{waitUntil(promise:Promise<unknown>):void}){
    const response=withSecurityHeaders(request,await handleRequest(request,env)),metrics=recordSecurity(request,response,env);
    if(context)context.waitUntil(metrics);else await metrics;
    return response;
  }
};

const escapeAttr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/**
 * M10: link previews for /certificate/<id>. Social sites read these tags without running the page:
 * a level image (one per level, built once) and "<name> reached B1 English" for a public certificate.
 */
async function certificateWithPreview(asset: Response, url: URL, env: Env) {
  const id = url.pathname.split('/')[2] || '', found = env.LEARNERS_DB ? await certificatePreview(env.LEARNERS_DB, id.toUpperCase()) : null;
  const title = found ? `${found.name} reached ${found.level} English` : 'EnglishCamp certificate';
  const description = found ? `Level ${found.level} certificate from EnglishCamp. Check it with its ID.` : 'Check an EnglishCamp certificate with its ID.';
  const image = found ? `${url.origin}/media/certificates/level-${found.level}.png` : `${url.origin}/media/brand/englishcamp-mascot-256.png`;
  const tags = [
    `<meta property="og:type" content="website">`, `<meta property="og:site_name" content="EnglishCamp">`,
    `<meta property="og:title" content="${escapeAttr(title)}">`, `<meta property="og:description" content="${escapeAttr(description)}">`,
    `<meta property="og:url" content="${escapeAttr(url.origin + url.pathname.replace(/\/$/, ''))}">`, `<meta property="og:image" content="${escapeAttr(image)}">`,
    ...(found ? [`<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`] : []),
    `<meta name="twitter:card" content="${found ? 'summary_large_image' : 'summary'}">`, `<meta name="twitter:title" content="${escapeAttr(title)}">`, `<meta name="twitter:image" content="${escapeAttr(image)}">`,
  ].join('');
  const html = (await asset.text()).replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(title)} | EnglishCamp</title>`).replace('</head>', tags + '</head>');
  const headers = new Headers(asset.headers); headers.delete('content-length'); headers.delete('etag');
  headers.set('Cache-Control', 'public, max-age=60'); headers.set('X-Robots-Tag', 'noindex');
  return new Response(html, { status: 200, headers });
}
