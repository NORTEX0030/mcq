// Vercel Node.js Function: POST /api/delete-account
// The service-role key is read only from server-side environment variables.
export default {
  async fetch(request) {
    const json = (payload, status = 200) => new Response(JSON.stringify(payload), {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
      },
    });

    if (request.method !== "POST") {
      return json({ error: "Method not allowed." }, 405);
    }

    const supabaseUrl = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
    const publicKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";
    const adminKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

    if (!supabaseUrl || !publicKey || !adminKey) {
      return json({
        error: "Account deletion is not configured. Set SUPABASE_URL, a publishable/anon key, and SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY in the Vercel server environment.",
      }, 500);
    }

    const authHeader = request.headers.get("authorization") || "";
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) return json({ error: "A valid signed-in session is required." }, 401);
    const accessToken = match[1].trim();

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid request body." }, 400);
    }

    // Verify the bearer token with Supabase Auth; never accept a client-supplied user ID.
    let userResponse;
    try {
      userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
        method: "GET",
        headers: {
          apikey: publicKey,
          Authorization: `Bearer ${accessToken}`,
        },
      });
    } catch {
      return json({ error: "Could not contact Supabase Auth. Please retry." }, 502);
    }

    if (!userResponse.ok) {
      return json({ error: "Your session is invalid or expired. Sign in again and retry." }, 401);
    }

    const user = await userResponse.json();
    const signedInEmail = String(user?.email || "").trim().toLowerCase();
    const confirmationEmail = String(body?.confirmationEmail || "").trim().toLowerCase();
    if (!user?.id || !signedInEmail || confirmationEmail !== signedInEmail) {
      return json({ error: "The confirmation email does not match the signed-in account." }, 400);
    }

    // Admin deletion is intentionally server-side. The user ID comes from the verified JWT.
    let deleteResponse;
    try {
      deleteResponse = await fetch(`${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(user.id)}`, {
        method: "DELETE",
        headers: {
          // New sb_secret keys belong in apikey only. Legacy service_role JWT keys
          // also use the Authorization bearer header.
          apikey: adminKey,
          ...(adminKey.startsWith("sb_secret_") ? {} : { Authorization: `Bearer ${adminKey}` }),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ should_soft_delete: false }),
      });
    } catch {
      return json({ error: "Could not contact Supabase Admin. No deletion was confirmed; please retry." }, 502);
    }

    if (!deleteResponse.ok) {
      let details = "Supabase rejected the deletion request.";
      try {
        const errorBody = await deleteResponse.json();
        details = errorBody.msg || errorBody.message || errorBody.error_description || details;
      } catch {
        // Keep the generic error when Supabase does not return JSON.
      }
      return json({ error: details }, 502);
    }

    return json({ success: true, message: "Account and associated profile data were deleted." }, 200);
  },
};