import { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  Copy,
  Check,
  MessageCircle,
  Sparkles,
  UserCheck,
  LayoutDashboard,
  Scissors,
  Settings,
} from "lucide-react";
import { PROFESSIONAL_MOCK } from "./data/mockData";
import { MonthCalendar } from "./components/MonthCalendar";
import { AdminPanel } from "./pages/AdminPanel";
import {
  publicApi,
  adminApi,
  groupServicesByCategory,
  type ProfessionalProfile,
  type ServiceItem,
  type AppointmentItem,
} from "./services/api";

export function App() {
  const isProfessionalPreview =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    window.location.pathname === "/professional-preview";
  const [viewMode, setViewMode] = useState<"CLIENT" | "PRO">(
    isProfessionalPreview ? "PRO" : "CLIENT",
  );
  const [selectedDate, setSelectedDate] = useState("2026-12-16");
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null,
  );
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [proTab, setProTab] = useState<
    "AGENDA" | "SERVICOS" | "BLOQUEIOS" | "CONFIG"
  >("AGENDA");

  const SLUG = "studio-da-ana";
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Formulário rápido de confirmação do cliente
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);

  // Carrega perfil do profissional e serviços
  useEffect(() => {
    async function loadProfile() {
      try {
        setLoadingProfile(true);
        const data = await publicApi.getProfile(SLUG);
        setProfile(data);
        if (data.services.length > 0) {
          setSelectedService(data.services[0]);
        }
      } catch {
        setBookingMessage({
          type: "error",
          text: "Erro ao carregar perfil do profissional.",
        });
      } finally {
        setLoadingProfile(false);
      }
    }

    loadProfile();
  }, []);

  // Recarrega horários disponíveis quando a data ou serviço selecionado muda
  useEffect(() => {
    if (!selectedService || !selectedDate) return;

    async function loadAvailability() {
      try {
        setLoadingSlots(true);
        setSelectedTime(null);
        const slots = await publicApi.getAvailability(
          SLUG,
          selectedService!.id,
          selectedDate,
        );
        setAvailableSlots(slots);
      } catch {
        setAvailableSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    }

    loadAvailability();
  }, [selectedService, selectedDate]);

  // Carrega os agendamentos reais da aba Agenda (PRO)
  useEffect(() => {
    if (viewMode !== "PRO" || proTab !== "AGENDA" || !selectedDate) return;

    async function loadAppointments() {
      try {
        setLoadingAppointments(true);
        const data = await adminApi.getAppointments(SLUG, selectedDate);
        setAppointments(data);
      } catch {
        setAppointments([]);
      } finally {
        setLoadingAppointments(false);
      }
    }

    loadAppointments();
  }, [viewMode, proTab, selectedDate]);

  // Envia o agendamento para o backend
  async function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !selectedTime) return;

    try {
      setBookingLoading(true);
      setBookingMessage(null);
      await publicApi.createAppointment(SLUG, {
        serviceId: selectedService.id,
        appointmentDate: selectedDate,
        startTime: selectedTime.slice(0, 5), // envia apenas HH:mm
        clientName: clientName.trim(),
        clientPhone: clientPhone.replace(/\D/g, ""), // envia apenas os dígitos do telefone
      });
      setBookingMessage({
        type: "ok",
        text: `Agendamento confirmado para ${selectedService.name} em ${formatSelectedDateLabel(selectedDate)} às ${selectedTime}.`,
      });
      setClientName("");
      setClientPhone("");
      setSelectedTime(null);

      // Atualiza os horários livres imediatamente para o slot recém-agendado sumir da lista
      const updatedSlots = await publicApi.getAvailability(
        SLUG,
        selectedService.id,
        selectedDate,
      );
      setAvailableSlots(updatedSlots);
    } catch (error) {
      setBookingMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Erro ao confirmar agendamento. Tente novamente.",
      });
    } finally {
      setBookingLoading(false);
    }
  }

  const groupedServices = groupServicesByCategory(profile?.services ?? []);
  const serviceCategories = Object.keys(groupedServices);

  const formatSelectedDateLabel = (date: string) =>
    new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(`${date}T12:00:00`));

  const formatPrice = (cents: number) =>
    (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/${PROFESSIONAL_MOCK.slug}`,
      );
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      {import.meta.env.DEV && (
        <div className="sticky top-0 z-50 flex items-center justify-between gap-3 bg-slate-900 px-4 py-2 text-xs text-white">
          <span className="text-slate-300">Modo de visualização:</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setViewMode("CLIENT")}
              aria-pressed={viewMode === "CLIENT"}
              className={`rounded-full px-3 py-1.5 font-medium transition ${
                viewMode === "CLIENT"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Cliente
            </button>
            <button
              type="button"
              onClick={() => setViewMode("PRO")}
              aria-pressed={viewMode === "PRO"}
              className={`rounded-full px-3 py-1.5 font-medium transition ${
                viewMode === "PRO"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Profissional
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VISÃO 1: PERFIL SOCIAL PÚBLICO (O QUE A CLIENTE VÊ NO INSTAGRAM)  */}
      {/* ================================================================= */}
      {viewMode === "CLIENT" && (
        <main className="max-w-2xl mx-auto px-4 pt-6 space-y-5">
          {/* Card Perfil Estilo Rede Social */}
          <section className="bg-white rounded-3xl p-6 shadow-xs border border-slate-100 text-center relative">
            <div className="relative inline-block">
              <img
                src={PROFESSIONAL_MOCK.avatarUrl}
                alt={PROFESSIONAL_MOCK.name}
                className="w-24 h-24 rounded-full object-cover ring-4 ring-blue-50 mx-auto"
              />
              <span
                title="Agenda aberta"
                className="w-4 h-4 bg-emerald-500 border-2 border-white rounded-full absolute bottom-1 right-1"
              />
            </div>

            <h1 className="text-xl font-bold text-slate-800 mt-3">
              {PROFESSIONAL_MOCK.name}
            </h1>
            <p className="text-xs font-semibold text-blue-600 mt-0.5">
              {PROFESSIONAL_MOCK.role}
            </p>
            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              {PROFESSIONAL_MOCK.bio}
            </p>

            {/* Vitrine de Trabalhos */}
            <div className="grid grid-cols-3 gap-2 mt-5">
              {PROFESSIONAL_MOCK.portfolio.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Trabalho ${index + 1}`}
                  className="w-full h-24 sm:h-28 object-cover rounded-2xl"
                />
              ))}
            </div>
          </section>

          {/* Passo 1: Escolha do Serviço */}
          <section className="bg-white rounded-3xl p-5 shadow-xs border border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-800">
                1. Escolha o procedimento
              </h2>
            </div>

            {loadingProfile ? (
              <p className="text-sm text-slate-400">Carregando serviços...</p>
            ) : serviceCategories.length === 0 ? (
              <p className="text-sm text-slate-400">
                Nenhum serviço disponível no momento.
              </p>
            ) : (
              <div className="space-y-4">
                {serviceCategories.map((cat) => (
                  <div key={cat} className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-blue-600">
                      {cat}
                    </h3>
                    {groupedServices[cat].map((service) => {
                      const isSelected = selectedService?.id === service.id;
                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => {
                            setSelectedService(service);
                            setBookingMessage(null);
                          }}
                          className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-4 ${
                            isSelected
                              ? "border-blue-600 bg-blue-50/50"
                              : "border-slate-100 hover:border-slate-200 bg-slate-50/50"
                          }`}
                        >
                          <div>
                            <p className="font-bold text-slate-800 text-sm">
                              {service.name}
                            </p>
                            {service.description && (
                              <p className="text-xs text-slate-500 mt-0.5">
                                {service.description}
                              </p>
                            )}
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400 mt-2">
                              <Clock className="w-3.5 h-3.5" />{" "}
                              {service.durationMinutes} min
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-bold text-blue-600 text-sm">
                              {formatPrice(service.priceCents)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Passo 2: Data e Horários Livres */}
          <MonthCalendar
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />

          <section className="bg-white rounded-3xl p-5 shadow-xs border border-slate-100 space-y-4">
            <h2 className="text-base font-bold text-slate-800">
              Horários disponíveis ({formatSelectedDateLabel(selectedDate)})
            </h2>

            {bookingMessage && (
              <div
                className={`px-4 py-3 rounded-2xl text-sm font-medium ${
                  bookingMessage.type === "ok"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {bookingMessage.text}
              </div>
            )}

            {loadingSlots ? (
              <p className="text-sm text-slate-400">
                Buscando horários livres...
              </p>
            ) : availableSlots.length === 0 ? (
              <p className="text-sm text-slate-400">
                Não há horários livres para este dia. Escolha outra data acima.
              </p>
            ) : (
              <div className="grid grid-cols-4 gap-2.5">
                {availableSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setSelectedTime(slot);
                      setBookingMessage(null);
                    }}
                    className={`py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                      selectedTime === slot
                        ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                        : "bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}

            {selectedService && selectedTime && (
              <form
                onSubmit={handleConfirmBooking}
                className="pt-4 border-t border-slate-100 space-y-3"
              >
                <p className="text-sm font-bold text-slate-800">
                  Seus dados para confirmar {selectedService.name} às{" "}
                  {selectedTime}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="WhatsApp (ex.: 21999999999)"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-blue-200 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-5 h-5" />
                  {bookingLoading
                    ? "Confirmando..."
                    : `Confirmar ${selectedService.name} às ${selectedTime}`}
                </button>
              </form>
            )}
          </section>
        </main>
      )}

      {/* ================================================================= */}
      {/* VISÃO 2: PAINEL DA PROFISSIONAL                                   */}
      {/* ================================================================= */}
      {viewMode === "PRO" && (
        <div className="max-w-6xl mx-auto px-4 pt-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Sidebar Esquerda (Desktop) */}
          <aside className="md:col-span-3 space-y-5 h-fit">
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-100">
              <div className="text-center pb-6 border-b border-slate-100">
                <img
                  src={PROFESSIONAL_MOCK.avatarUrl}
                  alt={PROFESSIONAL_MOCK.name}
                  className="w-20 h-20 rounded-full object-cover ring-4 ring-blue-50 mx-auto"
                />
                <h2 className="font-bold text-slate-800 mt-3">
                  {PROFESSIONAL_MOCK.name}
                </h2>
                <p className="text-xs text-slate-400">Estúdio de Cílios</p>
              </div>

              <nav className="mt-6 space-y-1.5">
                <button
                  type="button"
                  onClick={() => setProTab("AGENDA")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition cursor-pointer ${
                    proTab === "AGENDA"
                      ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-100"
                      : "text-slate-600 hover:bg-slate-50 font-medium"
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" /> Agenda
                </button>
                <button
                  type="button"
                  onClick={() => setProTab("SERVICOS")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition cursor-pointer ${
                    proTab === "SERVICOS"
                      ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-100"
                      : "text-slate-600 hover:bg-slate-50 font-medium"
                  }`}
                >
                  <Scissors className="w-4 h-4" /> Serviços
                </button>
                <button
                  type="button"
                  onClick={() => setProTab("BLOQUEIOS")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition cursor-pointer ${
                    proTab === "BLOQUEIOS"
                      ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-100"
                      : "text-slate-600 hover:bg-slate-50 font-medium"
                  }`}
                >
                  <Calendar className="w-4 h-4" /> Bloqueios
                </button>
                <button
                  type="button"
                  onClick={() => setProTab("CONFIG")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition cursor-pointer ${
                    proTab === "CONFIG"
                      ? "bg-blue-600 text-white font-semibold shadow-md shadow-blue-100"
                      : "text-slate-600 hover:bg-slate-50 font-medium"
                  }`}
                >
                  <Settings className="w-4 h-4" /> Configurações
                </button>
              </nav>
            </div>

            {/* Card Azul de Destaque */}
            <div className="bg-linear-to-br from-blue-600 to-blue-500 rounded-3xl p-5 text-white flex flex-col justify-between shadow-lg shadow-blue-200">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
                  Link da Bio
                </span>
                <h3 className="text-lg font-bold mt-3 leading-snug">
                  Compartilhe sua agenda no Instagram
                </h3>
                <p className="text-xs text-blue-100 mt-1.5">
                  Suas clientes visualizam seus trabalhos e agendam sozinhas.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="mt-5 w-full bg-white text-blue-600 font-bold text-sm py-3 px-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-blue-50 transition cursor-pointer"
              >
                {copiedLink ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copiedLink ? "Link copiado!" : "Copiar meu link"}
              </button>
            </div>
          </aside>

          {/* Área Central */}
          <main className="md:col-span-9 space-y-5">
            {proTab === "AGENDA" && (
              <>
                <MonthCalendar
                  selectedDate={selectedDate}
                  onSelectDate={setSelectedDate}
                />

                {/* Lista de Agendamentos Reais do Dia */}
                <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-100 space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-blue-600" />
                        Agenda do Dia ({formatSelectedDateLabel(selectedDate)})
                      </h3>
                      <span className="text-xs font-semibold text-slate-400">
                        {appointments.length}{" "}
                        {appointments.length === 1 ? "cliente" : "clientes"}
                      </span>
                    </div>

                    {loadingAppointments ? (
                      <p className="text-sm text-slate-400">
                        Carregando agendamentos...
                      </p>
                    ) : appointments.length === 0 ? (
                      <p className="text-sm text-slate-400">
                        Nenhum agendamento para este dia.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {appointments.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100"
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="border-l-4 border-blue-600 pl-3">
                                <p className="text-sm font-bold text-slate-800">
                                  {item.startTime.slice(0, 5)}
                                </p>
                                <p className="text-xs text-slate-400">
                                  às {item.endTime?.slice(0, 5)}
                                </p>
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-800">
                                  {item.clientName}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {item.serviceName}
                                </p>
                              </div>
                            </div>
                            <a
                              href={`https://wa.me/55${item.clientPhone.replace(/\D/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Chamar no WhatsApp"
                              className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {(proTab === "SERVICOS" || proTab === "CONFIG") && <AdminPanel />}
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
