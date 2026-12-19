
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // إعدادات CORS للسماح بالطلبات من الواجهة
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    // الرد على طلبات OPTIONS (Preflight)
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // 1. مسار الموافقة على الدفع (/approve)
    if (request.method === "POST" && url.pathname.endsWith("/approve")) {
      try {
        const { paymentId } = await request.json();
        if (!paymentId) {
          return new Response(JSON.stringify({ error: "Missing paymentId" }), {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }

        const res = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
          method: "POST",
          headers: {
            Authorization: `Key ${env.PI_API_KEY}`,
          },
        });

        const data = await res.json();
        return new Response(JSON.stringify(data), {
          status: res.status,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    // 2. مسار إكمال الدفع (/complete)
    if (request.method === "POST" && url.pathname.endsWith("/complete")) {
      try {
        const { paymentId, txid } = await request.json();
        if (!paymentId || !txid) {
          return new Response(JSON.stringify({ error: "Missing paymentId or txid" }), {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }

        const res = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/complete`, {
          method: "POST",
          headers: {
            Authorization: `Key ${env.PI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ txid }),
        });

        const data = await res.json();
        return new Response(JSON.stringify(data), {
          status: res.status,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    // 3. خدمة جميع الملفات الثابتة (index.html و config.json و validation-key.txt)
    return env.ASSETS.fetch(request);
  },
};
