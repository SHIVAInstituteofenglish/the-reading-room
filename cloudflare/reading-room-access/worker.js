/**
 * SHIVA Institute of English — Reading Room enquiry → HubSpot
 *
 * Required Cloudflare Worker secret:
 *   HUBSPOT_ACCESS_TOKEN
 *
 * Route:
 *   POST /hubspot-enquiry
 *
 * This Worker is deliberately limited to the enquiry integration. It does not
 * replace Pages Functions, D1 bindings, or the separate SREE assistant Worker.
 */

const ALLOWED_ORIGINS = new Set([
  "https://shivainstituteofenglish.github.io",
  "https://the-reading-room-675.pages.dev"
]);

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

function response(body, status, origin) {
  const headers = new Headers(JSON_HEADERS);
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function clean(value, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

function splitName(fullName) {
  const parts = clean(fullName, 160).split(/\s+/).filter(Boolean);
  return {
    firstname: parts.shift() || "",
    lastname: parts.join(" ")
  };
}

function courseValue(course) {
  const value = clean(course, 160).toLowerCase();
  if (value.includes("cat")) return "CAT/VARC";
  if (value.includes("spoken")) return "Spoken English";
  if (value.includes("ugc net")) return "UGC NET English";
  return "Other";
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      if (!ALLOWED_ORIGINS.has(origin)) {
        return new Response(null, { status: 403 });
      }
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    const url = new URL(request.url);
    if (url.pathname !== "/hubspot-enquiry") {
      return response({ ok: false, error: "Not found" }, 404, origin);
    }
    if (request.method !== "POST") {
      return response({ ok: false, error: "Method not allowed" }, 405, origin);
    }
    if (!ALLOWED_ORIGINS.has(origin)) {
      return response({ ok: false, error: "Origin not allowed" }, 403, origin);
    }
    if (!env.HUBSPOT_ACCESS_TOKEN) {
      console.error("Missing HUBSPOT_ACCESS_TOKEN secret");
      return response({ ok: false, error: "Enquiry service is not configured" }, 503, origin);
    }

    let input;
    try {
      input = await request.json();
    } catch {
      return response({ ok: false, error: "Invalid JSON request" }, 400, origin);
    }

    const name = clean(input.name, 160);
    const email = clean(input.email, 254).toLowerCase();
    const phone = clean(input.phone, 40);
    const address = clean(input.address, 500);
    const course = clean(input.course, 160);

    if (!name || !email || !phone || !course ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response({ ok: false, error: "Please provide a valid name, email, phone and course." }, 400, origin);
    }

    const { firstname, lastname } = splitName(name);
    const properties = {
      email,
      firstname,
      lastname,
      phone,
      address,
      student_stream: "english",
      course_interested_in: courseValue(course),
      enquiry_status: "new",
      admission_status: "enquiry"
    };

    const apiHeaders = {
      "Authorization": `Bearer ${env.HUBSPOT_ACCESS_TOKEN}`,
      "Content-Type": "application/json"
    };

    try {
      const searchResponse = await fetch("https://api.hubapi.com/crm/v3/objects/contacts/search", {
        method: "POST",
        headers: apiHeaders,
        body: JSON.stringify({
          filterGroups: [{
            filters: [{ propertyName: "email", operator: "EQ", value: email }]
          }],
          properties: ["email"],
          limit: 1
        })
      });

      if (!searchResponse.ok) {
        console.error("HubSpot contact search failed:", searchResponse.status);
        return response({ ok: false, error: "Could not check the CRM contact record." }, 502, origin);
      }

      const searchData = await searchResponse.json();
      const existing = searchData.results && searchData.results[0];
      let writeResponse;

      if (existing) {
        writeResponse = await fetch(
          `https://api.hubapi.com/crm/v3/objects/contacts/${encodeURIComponent(existing.id)}`,
          {
            method: "PATCH",
            headers: apiHeaders,
            body: JSON.stringify({ properties })
          }
        );
      } else {
        writeResponse = await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
          method: "POST",
          headers: apiHeaders,
          body: JSON.stringify({ properties })
        });
      }

      if (!writeResponse.ok) {
        const errorText = await writeResponse.text();
        console.error("HubSpot contact save failed:", writeResponse.status, errorText.slice(0, 500));
        return response({ ok: false, error: "HubSpot could not save this enquiry. Please try again." }, 502, origin);
      }

      const saved = await writeResponse.json();
      return response({
        ok: true,
        action: existing ? "updated" : "created",
        contactId: saved.id
      }, 200, origin);
    } catch (error) {
      console.error("HubSpot integration error:", error && error.message ? error.message : "unknown");
      return response({ ok: false, error: "Temporary enquiry service error. Please try again." }, 502, origin);
    }
  }
};
