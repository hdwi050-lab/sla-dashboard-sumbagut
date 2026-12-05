// Cloudflare Pages Function - /api/kendala
// Fetches real-time data from Feishu Bitable (MASTERDATA - Kendala Sistem)
//
// SETUP: Set environment variables di Cloudflare Pages Settings:
//   FEISHU_APP_ID     = App ID dari Feishu App (cli_aafb216d26f85d1d)
//   FEISHU_APP_SECRET = App Secret dari Feishu App
//
// Atau pakai token langsung (kurang disarankan untuk production):
//   FEISHU_TENANT_TOKEN = token tenant_access_token (tapi expired tiap 2 jam)

const BASE_TOKEN = 'Hw0cbWqSXaBPSqscb6yloVxBgHf';
const TABLE_ID = 'tbl9ajzQbvJDgphW';
const CACHE_TTL = 30; // detik

// Simple in-memory cache
let cacheData = null;
let cacheTime = 0;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  
  // CORS headers
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Cache-Control': 'public, max-age=15'
  };

  // Handle preflight
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { headers });
  }

  // Health check
  if (url.pathname === '/api/health') {
    return new Response(JSON.stringify({
      status: 'ok',
      timestamp: new Date().toISOString(),
      base: 'MASTERDATA - Kendala Sistem'
    }), { headers });
  }

  try {
    const now = Date.now();
    const isCached = cacheData && (now - cacheTime) < CACHE_TTL * 1000;
    
    let data;
    if (isCached) {
      data = cacheData;
    } else {
      data = await fetchKendalaData(context);
      cacheData = data;
      cacheTime = now;
    }
    
    return new Response(JSON.stringify({
      success: true,
      count: data.length,
      data: data,
      cached: isCached,
      timestamp: new Date().toISOString()
    }), { headers });
    
  } catch (error) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), { status: 500, headers });
  }
}

async function fetchKendalaData(context) {
  // Get Feishu credentials from environment variables
  const appId = context.env?.FEISHU_APP_ID;
  const appSecret = context.env?.FEISHU_APP_SECRET;
  
  if (!appId || !appSecret) {
    throw new Error('Feishu credentials not configured. Set FEISHU_APP_ID and FEISHU_APP_SECRET in environment variables.');
  }
  
  // Get tenant access token
  const token = await getTenantToken(appId, appSecret);
  
  // Fetch all records
  const records = await fetchAllRecords(token);
  
  // Transform to dashboard format
  return transformRecords(records);
}

async function getTenantToken(appId, appSecret) {
  const res = await fetch('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ app_id: appId, app_secret: appSecret })
  });
  
  const data = await res.json();
  if (data.code !== 0) {
    throw new Error('Gagal dapat token: ' + (data.msg || data.error));
  }
  return data.tenant_access_token;
}

async function fetchAllRecords(token) {
  const allRecords = [];
  let pageToken = '';
  let page = 0;
  const maxPages = 20; // max ~2000 records
  
  do {
    page++;
    const params = new URLSearchParams({ page_size: '100' });
    if (pageToken) params.set('page_token', pageToken);
    
    const url = `https://open.feishu.cn/open-apis/base/v3/bases/${BASE_TOKEN}/tables/${TABLE_ID}/records?${params.toString()}`;
    
    const res = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const data = await res.json();
    if (data.code !== 0) {
      throw new Error('Gagal fetch data: ' + (data.msg || 'unknown'));
    }
    
    const items = data.data?.items || data.data?.data || [];
    allRecords.push(...items);
    
    pageToken = data.data?.page_token || '';
    
  } while (pageToken && page < maxPages);
  
  return allRecords;
}

function transformRecords(records) {
  return records.map(record => {
    const fields = record.fields || {};
    
    const getFirst = (key) => {
      const val = fields[key];
      if (val === undefined || val === null) return '';
      if (Array.isArray(val)) {
        if (val.length === 0) return '';
        if (typeof val[0] === 'string') return val[0];
        if (val[0]?.name) return val[0].name;
        return String(val[0]);
      }
      return String(val);
    };

    // Extract request number from markdown link [123](url) -> "123"
    let reqNo = getFirst('Request No.');
    if (reqNo.startsWith('[')) {
      const match = reqNo.match(/^\[([^\]]+)\]/);
      if (match) reqNo = match[1];
    }
    
    const submittedAt = fields['Submitted at'];
    const completedAt = fields['Completed at'];
    
    const s = submittedAt ? new Date(submittedAt).getTime() : 0;
    const c = completedAt ? new Date(completedAt).getTime() : 0;
    
    // Resolution time in hours
    let rh = 0;
    if (s > 0 && c > 0) {
      rh = Math.round((c - s) / 3600000 * 100) / 100;
    }
    
    return {
      s: s,
      c: c,
      st: getFirst('Status') || 'Under Review',
      t: getFirst('Tipe pengajuan') || getFirst('Details_Tipe pengajuan'),
      w: getFirst('Waktu') || getFirst('Details_Waktu') || '',
      d: getFirst('Details_Dropoint'),
      a: getFirst('Details_Agent'),
      p: '',
      r: reqNo,
      rh: rh
    };
  }).filter(item => item.s > 0);
}
