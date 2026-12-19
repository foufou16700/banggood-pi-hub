const VALIDATION_KEY =
  "4b40e3ec7150fa1fbf253199f89c7dc8e6a395805067a947dfe6fbfe3a9f6b49101fed5a6cab958e4f37a5266db4f900835271262fbd5944a2d32e0490865e78";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. إرجاع مفتاح التحقق مباشرة لحل مشكلة Unverified key و 404
    if (url.pathname === "/validation-key.txt") {
      return new Response(VALIDATION_KEY, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    }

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

    // 2. مسار الموافقة على الدفع (/approve)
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

    // 3. مسار إكمال الدفع (/complete)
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

    // 4. خدمة جميع الملفات الثابتة (index.html و config.json وغيرها)
    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not Found", { status: 404 });
  },
};
