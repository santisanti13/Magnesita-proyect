import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { query, latitude, longitude } = await req.json();
    const apiKey = Deno.env.get("GOOGLE_API_KEY");

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "API key not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    let contents = `Encuentra parques de calistenia, barras de dominadas o parques de street workout en: ${query}. Dame una lista detallada con sus nombres y qué tipo de equipamiento tienen si es posible.`;

    const toolConfig: any = {};

    if (latitude && longitude) {
      if (
        query.toLowerCase().includes("cerca") ||
        query.toLowerCase().includes("near") ||
        query === "Ubicación actual"
      ) {
        contents =
          "Encuentra parques de calistenia y street workout lo más cerca posible de mi ubicación actual.";
      }
      toolConfig.retrievalConfig = {
        latLng: {
          latitude: latitude,
          longitude: longitude,
        },
      };
    }

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: contents,
              },
            ],
          },
        ],
        tools: [
          {
            googleMaps: {},
          },
        ],
        toolConfig: toolConfig,
        systemInstruction:
          "Eres un experto en calistenia y fitness. Tu objetivo es ayudar a los usuarios a encontrar los mejores lugares para entrenar al aire libre en España. Sé conciso y útil.",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return new Response(JSON.stringify({ error: "Failed to search parks" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No se encontraron resultados.";
    const chunks = data.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const mapsChunks = chunks.filter((c: any) => c.maps !== undefined);

    return new Response(
      JSON.stringify({
        text,
        locations: mapsChunks,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
