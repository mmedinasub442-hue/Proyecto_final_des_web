import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { Link } from "./Router";
import { MessageCircle, X, Send } from "lucide-react";

type ButtonAction = { label: string; action: string };

type Msg = {
  role: "user" | "assistant";
  text: string;
  buttons?: ButtonAction[]; // <- NUEVO: soporta botones
};

type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  offer_price: number | null;
  is_on_offer: boolean;
  images: string[] | null;
  brand?: { name: string } | null;
  keywords?: string[] | null;
};

const WHATSAPP = "50244640892";
const PHONE = "+50277608350";
const WHATSAPP_MSG = (q: string) =>
  `Hola, tengo una consulta sobre este producto: "${q}". ¿Lo tienen disponible?`;

// --- Utilidades de normalización ---
const stripAccents = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const STOPWORDS = new Set([
  "de", "la", "el", "los", "las", "y", "para", "con", "en", "del", "al",
  "un", "una", "unos", "unas", "debe", "que"
]);

const SYNONYMS: Record<string, string> = {
  cadenas: "cadena",
  sprockets: "sprocket",
  piñones: "piñon",
  pastillas: "pastilla",
  frenos: "freno",
  llantas: "llanta",
  aceites: "aceite",
  motos: "moto",
  filtros: "filtro",
};

const singularize = (w: string) => {
  if (SYNONYMS[w]) return SYNONYMS[w];
  // reglas simples ES
  if (w.endsWith("es") && w.length > 3) return w.slice(0, -2);
  if (w.endsWith("s") && w.length > 3) return w.slice(0, -1);
  return w;
};

const tokenize = (q: string) => {
  const norm = stripAccents(q.toLowerCase());
  return norm
    .split(/[\s,.;:/\-]+/)
    .filter(Boolean)
    .filter((t) => !STOPWORDS.has(t))
    .map(singularize);
};

function uniqBy<T>(arr: T[], key: (x: T) => string) {
  const map = new Map<string, T>();
  for (const item of arr) map.set(key(item), item);
  return Array.from(map.values());
}

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      text:
        "¡Hola! Soy tu asesor TRX Motors 🏍️. Cuéntame qué necesitas (ej. “pastillas de freno Pulsar NS200” o “aceite 20W50”).",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, open]);

  const quickSuggestions = useMemo(
    () => ["Aceite 20W-50", "Pastillas de freno", "Filtro de aire", "Cadena moto"],
    []
  );

  const sendUser = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    handleSearch(text.trim());
  };

  const handleSearch = async (raw: string) => {
    // ---- INTENTOS DE CONVERSACIÓN (NO SON BÚSQUEDAS) ----
const confirmationPhrases = [
  "si", "sí", "sii", "dale", "ok", "va",
  "separa", "separamelo", "separalo", "separarlo",
  "opciones", "alternativas", "similar", "similares",
  "mas opciones", "más opciones",
  "ayuda", "explicame", "explicar"
];

const full = raw.toLowerCase().trim();

if (confirmationPhrases.includes(full)) {
  setMsgs(m => [
    ...m,
    {
      role: "assistant",
      text:
        "¡Perfecto! 💡\n\nPodemos separarte la cadena según:\n\n" +
        "✅ Tipo de paso (420, 428, 428H)\n" +
        "✅ Cantidad de eslabones (110, 118, 120)\n" +
        "✅ Calidad o marca disponible\n\n" +
        "¿Qué deseas? Por ejemplo: *Cadena 428H 120 eslabones* o *mostrame las 420*"
    }
  ]);
  setLoading(false);
  return;
}

    setLoading(true);
    const qFull = stripAccents(raw.toLowerCase());
    const tokens = tokenize(raw);

    // 1) Búsqueda por la consulta completa (name/sku)
    let results: Product[] = [];
    {
      const q1 = supabase
        .from("products")
        .select("id, slug, name, price, offer_price, is_on_offer, images, brand:brands(name), keywords")
        .eq("status", "Publicado")
        .or(`name.ilike.%${qFull}%,sku.ilike.%${qFull}%`)
        .limit(12);
      const { data } = await q1;
      if (data) results = data as Product[];
    }

    // 2) Si vacío, buscar por tokens (OR por cada token en name/sku)
    if ((!results || results.length === 0) && tokens.length > 0) {
      const orClauses: string[] = [];
      for (const t of tokens) {
        const term = stripAccents(t);
        orClauses.push(`name.ilike.%${term}%`);
        orClauses.push(`sku.ilike.%${term}%`);
      }
      const q2 = supabase
        .from("products")
        .select("id, slug, name, price, offer_price, is_on_offer, images, brand:brands(name), keywords")
        .eq("status", "Publicado")
        .or(orClauses.join(","))
        .limit(18);
      const { data } = await q2;
      if (data) results = uniqBy([...(results || []), ...(data as Product[])], (x) => x.id);
    }

    // 3) Si aún vacío, intentar por keywords (por token) y combinar
    if ((!results || results.length === 0) && tokens.length > 0) {
      let kwResults: Product[] = [];
      for (const t of tokens) {
        const { data } = await supabase
          .from("products")
          .select("id, slug, name, price, offer_price, is_on_offer, images, brand:brands(name), keywords")
          .eq("status", "Publicado")
          .contains("keywords", [t])  // requiere que 'keywords' sea text[]
          .limit(10);
        if (data) {
          kwResults = uniqBy([...kwResults, ...(data as Product[])], (x) => x.id);
        }
      }
      results = uniqBy([...(results || []), ...kwResults], (x) => x.id);
    }

    // Log a search_logs (no rompemos si falla)
    try {
      await supabase.from("search_logs").insert({
        query: raw,
        results_count: results?.length ?? 0,
        source: "chatbot",
      });
    } catch {}

    // ---- Rama SIN resultados → mensaje + BOTONES ----
    if (!results || results.length === 0) {
      setMsgs((m) => [
        ...m,
        {
          role: "assistant",
          text:
            `No encontré "${raw}" en el catálogo ahora mismo.\n\n` +
            `Puedes comunicarte directamente con un asesor:`,
          buttons: [
            { label: "📞 Llamar al asesor", action: `tel:${PHONE}` },
            {
              label: "💬 WhatsApp",
              action: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(WHATSAPP_MSG(raw))}`,
            },
          ],
        },
      ]);
      setLoading(false);
      return;
    }

    // ---- Rama CON resultados → lista amigable ----
    {
      const head = `Encontré ${results.length} opción(es) que podrían servirte:`;
      const lines = results.slice(0, 8).map((p) => {
        const price = p.is_on_offer && p.offer_price != null
          ? `Q${p.offer_price.toFixed(2)} (antes Q${p.price.toFixed(2)})`
          : `Q${p.price.toFixed(2)}`;
        const brand = p.brand?.name ? ` • ${p.brand.name}` : "";
        return `• ${p.name}${brand} — ${price} — /producto/${p.slug}`;
      });

      setMsgs((m) => [
        ...m,
        {
          role: "assistant",
          text:
            head +
            "\n\n" +
            lines.join("\n") +
            (results.length > 8 ? `\n\nMostrando 8 de ${results.length}. Puedes afinar la búsqueda (ej. “cadena ns200”).` : "") +
            "\n\n¿Quieres que te lo separemos o te doy alternativas similares?",
        },
      ]);
    }

    setLoading(false);
  };

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 rounded-full p-4 bg-red-600 text-white shadow-xl hover:bg-red-700 transition-colors"
        aria-label="Abrir asesor de ventas"
      >
        <MessageCircle size={22} />
      </button>

      {/* Panel de chat */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[80vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-gray-900 to-red-700 text-white">
              <div>
                <div className="font-semibold">Asesor TRX Motors</div>
                <div className="text-xs text-white/80">
                  ¿En qué te ayudo hoy?
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-2 hover:bg-white/10 rounded-lg"
                aria-label="Cerrar"
              >
                <X size={18} />
              </button>
            </div>

            {/* Mensajes */}
            <div className="p-3 space-y-2 overflow-y-auto">
              {msgs.map((m, i) => (
                <Bubble key={i} role={m.role} text={m.text} buttons={m.buttons} />
              ))}
              {loading && <Typing />}
              <div ref={endRef} />
            </div>

            {/* Sugerencias rápidas */}
            <div className="px-3 pb-2 flex flex-wrap gap-2">
              {quickSuggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => sendUser(s)}
                  className="text-xs px-3 py-1 rounded-full border border-gray-300 hover:bg-gray-50"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-200">
              <div className="flex items-center bg-gray-50 rounded-lg overflow-hidden">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      sendUser(input);
                    }
                  }}
                  placeholder="Describe tu repuesto o modelo…"
                  className="flex-1 bg-transparent px-3 py-2 focus:outline-none"
                />
                <button
                  onClick={() => sendUser(input)}
                  className="px-3 py-2 text-red-600 hover:text-red-700"
                  aria-label="Enviar"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Renderiza burbujas y (opcional) botones de acción para el asistente */
function Bubble({
  role,
  text,
  buttons,
}: {
  role: "user" | "assistant";
  text: string;
  buttons?: ButtonAction[];
}) {
  // Convierte rutas /producto/... en Links SPA
  const parts = text.split(/(\/producto\/[a-z0-9-]+)/gi);
  return (
    <div className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap px-3 py-2 rounded-2xl text-sm ${
          role === "user"
            ? "bg-red-600 text-white rounded-br-none"
            : "bg-gray-100 text-gray-900 rounded-bl-none"
        }`}
      >
        {parts.map((chunk, i) =>
          /^\/producto\//.test(chunk) ? (
            <Link
              key={i}
              href={chunk}
              className="underline text-red-700 font-medium"
            >
              {chunk}
            </Link>
          ) : (
            <span key={i}>{chunk}</span>
          )
        )}

        {/* Botones de acción (solo en mensajes del asistente que los tengan) */}
        {buttons?.length ? <ActionButtons buttons={buttons} /> : null}
      </div>
    </div>
  );
}

function ActionButtons({ buttons }: { buttons: ButtonAction[] }) {
  return (
    <div className="flex flex-col gap-2 mt-2">
      {buttons.map((b, i) => (
        <a
          key={i}
          href={b.action}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center px-4 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition"
        >
          {b.label}
        </a>
      ))}
    </div>
  );
}

function Typing() {
  return (
    <div className="flex justify-start">
      <div className="bg-gray-100 text-gray-900 px-3 py-2 rounded-2xl rounded-bl-none text-sm">
        <span className="inline-flex gap-1 items-center">
          <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.2s]" />
          <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" />
          <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:0.2s]" />
        </span>
      </div>
    </div>
  );
}
