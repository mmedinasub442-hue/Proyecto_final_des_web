import { supabase } from '../lib/supabase';

function getSessionId(): string {
  let sessionId = sessionStorage.getItem('trx_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('trx_session_id', sessionId);
  }
  return sessionId;
}

export async function logSearch(query: string, resultsCount: number) {
  const sessionId = getSessionId();
  await supabase.from('search_logs').insert({
    query,
    results_count: resultsCount,
    session_id: sessionId
  });
}

export async function logProductClick(productId: string, pageContext: string) {
  const sessionId = getSessionId();
  await supabase.from('product_clicks').insert({
    product_id: productId,
    page_context: pageContext,
    session_id: sessionId
  });
}

export async function incrementProductView(productId: string) {
  const { data: product } = await supabase
    .from('products')
    .select('view_count')
    .eq('id', productId)
    .single();

  if (product) {
    await supabase
      .from('products')
      .update({ view_count: product.view_count + 1 })
      .eq('id', productId);
  }
}
