import { useEffect, useState } from "react";
import {
  adminApi,
  groupServicesByCategory,
  type ServiceItem,
  type WorkingHour,
} from "../services/api";

const DAYS_OF_WEEK = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

const SLUG = "studio-da-ana";

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function AdminPanel() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Formulário de novo serviço
  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [priceReais, setPriceReais] = useState("");
  const [savingService, setSavingService] = useState(false);
  const [savingHours, setSavingHours] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [svcList, whList] = await Promise.all([
          adminApi.listServices(SLUG),
          adminApi.getWorkingHours(SLUG),
        ]);
        setServices(svcList);

        // Garante os 7 dias da semana na tela mesmo se algum ainda não estiver no banco
        const byDay = new Map(whList.map((h) => [h.dayOfWeek, h]));
        const fullWeek: WorkingHour[] = DAYS_OF_WEEK.map((_, idx) => {
          const existing = byDay.get(idx);
          return (
            existing ?? {
              dayOfWeek: idx,
              startTime: "09:00",
              endTime: "18:00",
              breakStart: null,
              breakEnd: null,
              active: idx !== 0,
            }
          );
        });
        setWorkingHours(fullWeek);
      } catch (err) {
        setFeedback({
          type: "err",
          text: err instanceof Error ? err.message : "Erro ao carregar dados.",
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const parsedPrice = Number(priceReais.replace(",", "."));
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setFeedback({ type: "err", text: "Informe um valor válido." });
      return;
    }

    try {
      setSavingService(true);
      const created = await adminApi.createService(SLUG, {
        category: category.trim() || "Geral",
        name: name.trim(),
        description: description.trim() || undefined,
        durationMinutes: Number(durationMinutes),
        priceCents: Math.round(parsedPrice * 100),
      });
      setServices((prev) => [...prev, created]);
      setCategory("");
      setName("");
      setDescription("");
      setDurationMinutes(30);
      setPriceReais("");
      setFeedback({
        type: "ok",
        text: `Serviço "${created.name}" adicionado em ${created.category}!`,
      });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Erro ao salvar serviço.",
      });
    } finally {
      setSavingService(false);
    }
  }

  async function handleDeactivate(serviceId: string, serviceName: string) {
    try {
      await adminApi.deactivateService(SLUG, serviceId);
      setServices((prev) => prev.filter((s) => s.id !== serviceId));
      setFeedback({ type: "ok", text: `Serviço "${serviceName}" desativado.` });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Erro ao desativar serviço.",
      });
    }
  }

  function updateHour(dayOfWeek: number, patch: Partial<WorkingHour>) {
    setWorkingHours((prev) =>
      prev.map((h) => (h.dayOfWeek === dayOfWeek ? { ...h, ...patch } : h)),
    );
  }

  async function handleSaveHours() {
    setFeedback(null);
    try {
      setSavingHours(true);
      const saved = await adminApi.saveWorkingHours(SLUG, workingHours);
      const byDay = new Map(saved.map((h) => [h.dayOfWeek, h]));
      setWorkingHours((prev) => prev.map((h) => byDay.get(h.dayOfWeek) ?? h));
      setFeedback({ type: "ok", text: "Horários de funcionamento salvos!" });
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Erro ao salvar horários.",
      });
    } finally {
      setSavingHours(false);
    }
  }

  const grouped = groupServicesByCategory(services);
  const categories = Object.keys(grouped);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-600">
        Carregando painel...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Painel do Profissional
            </h1>
            <p className="text-sm text-slate-500">
              Gerencie suas categorias, serviços, valores e horários de
              atendimento.
            </p>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
            /{SLUG}
          </span>
        </header>

        {feedback && (
          <div
            className={`px-4 py-3 rounded-lg text-sm font-medium ${
              feedback.type === "ok"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* --- CADASTRO DE SERVIÇO --- */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Adicionar novo serviço</h2>
          <form
            onSubmit={handleAddService}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Categoria (ex.: Sobrancelha, Cílios, Unhas)
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Sobrancelha"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nome do serviço
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Design com Henna"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Duração (minutos)
              </label>
              <input
                type="number"
                min={10}
                step={5}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Valor (R$)
              </label>
              <input
                type="text"
                required
                value={priceReais}
                onChange={(e) => setPriceReais(e.target.value)}
                placeholder="60,00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Descrição (opcional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detalhes rápidos sobre o procedimento"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={savingService}
                className="px-5 py-2 rounded-lg bg-[#0066FF] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition"
              >
                {savingService ? "Salvando..." : "Adicionar serviço"}
              </button>
            </div>
          </form>
        </section>

        {/* --- LISTA DE SERVIÇOS POR CATEGORIA --- */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-semibold">Seus serviços cadastrados</h2>
          {categories.length === 0 ? (
            <p className="text-sm text-slate-500">
              Nenhum serviço cadastrado ainda.
            </p>
          ) : (
            categories.map((cat) => (
              <div key={cat} className="space-y-2">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#0066FF]">
                  {cat}
                </h3>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {grouped[cat].map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 p-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.durationMinutes} min ·{" "}
                          {formatPrice(item.priceCents)}
                          {item.description ? ` — ${item.description}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeactivate(item.id, item.name)}
                        className="text-xs text-red-600 hover:underline font-medium"
                      >
                        Desativar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>

        {/* --- HORÁRIOS DE FUNCIONAMENTO --- */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Dias e horários de funcionamento
            </h2>
            <button
              type="button"
              onClick={handleSaveHours}
              disabled={savingHours}
              className="px-4 py-2 rounded-lg bg-[#0066FF] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition"
            >
              {savingHours ? "Salvando..." : "Salvar horários"}
            </button>
          </div>

          <div className="space-y-2">
            {workingHours.map((wh) => (
              <div
                key={wh.dayOfWeek}
                className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-slate-50"
              >
                <label className="flex items-center gap-2 min-w-[150px] text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={wh.active}
                    onChange={(e) =>
                      updateHour(wh.dayOfWeek, { active: e.target.checked })
                    }
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  {DAYS_OF_WEEK[wh.dayOfWeek]}
                </label>

                <div
                  className={`flex items-center gap-2 ${!wh.active ? "opacity-40 pointer-events-none" : ""}`}
                >
                  <input
                    type="time"
                    value={wh.startTime.slice(0, 5)}
                    onChange={(e) =>
                      updateHour(wh.dayOfWeek, { startTime: e.target.value })
                    }
                    className="rounded border border-slate-300 px-2 py-1 text-sm bg-white"
                  />
                  <span className="text-xs text-slate-500">até</span>
                  <input
                    type="time"
                    value={wh.endTime.slice(0, 5)}
                    onChange={(e) =>
                      updateHour(wh.dayOfWeek, { endTime: e.target.value })
                    }
                    className="rounded border border-slate-300 px-2 py-1 text-sm bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
