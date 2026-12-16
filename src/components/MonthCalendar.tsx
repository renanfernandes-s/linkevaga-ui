import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthCalendarProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

interface CalendarDay {
  day: number;
  date: string;
  isCurrentMonth: boolean;
  isWeekend: boolean;
  hasAvailability: boolean;
}

// Grade de Dezembro de 2026 (Iniciando na Terça-feira, dia 1)
const DECEMBER_2026_DAYS: CalendarDay[] = [
  { day: 29, date: '2026-11-29', isCurrentMonth: false, isWeekend: true, hasAvailability: false },
  { day: 30, date: '2026-11-30', isCurrentMonth: false, isWeekend: false, hasAvailability: false },
  { day: 1, date: '2026-12-01', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 2, date: '2026-12-02', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 3, date: '2026-12-03', isCurrentMonth: true, isWeekend: false, hasAvailability: false },
  { day: 4, date: '2026-12-04', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 5, date: '2026-12-05', isCurrentMonth: true, isWeekend: true, hasAvailability: true },
  { day: 6, date: '2026-12-06', isCurrentMonth: true, isWeekend: true, hasAvailability: false },
  { day: 7, date: '2026-12-07', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 8, date: '2026-12-08', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 9, date: '2026-12-09', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 10, date: '2026-12-10', isCurrentMonth: true, isWeekend: false, hasAvailability: false },
  { day: 11, date: '2026-12-11', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 12, date: '2026-12-12', isCurrentMonth: true, isWeekend: true, hasAvailability: true },
  { day: 13, date: '2026-12-13', isCurrentMonth: true, isWeekend: true, hasAvailability: false },
  { day: 14, date: '2026-12-14', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 15, date: '2026-12-15', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 16, date: '2026-12-16', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 17, date: '2026-12-17', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 18, date: '2026-12-18', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 19, date: '2026-12-19', isCurrentMonth: true, isWeekend: true, hasAvailability: true },
  { day: 20, date: '2026-12-20', isCurrentMonth: true, isWeekend: true, hasAvailability: false },
  { day: 21, date: '2026-12-21', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 22, date: '2026-12-22', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 23, date: '2026-12-23', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 24, date: '2026-12-24', isCurrentMonth: true, isWeekend: false, hasAvailability: false },
  { day: 25, date: '2026-12-25', isCurrentMonth: true, isWeekend: false, hasAvailability: false },
  { day: 26, date: '2026-12-26', isCurrentMonth: true, isWeekend: true, hasAvailability: true },
  { day: 27, date: '2026-12-27', isCurrentMonth: true, isWeekend: true, hasAvailability: false },
  { day: 28, date: '2026-12-28', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 29, date: '2026-12-29', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 30, date: '2026-12-30', isCurrentMonth: true, isWeekend: false, hasAvailability: true },
  { day: 31, date: '2026-12-31', isCurrentMonth: true, isWeekend: false, hasAvailability: false },
  { day: 1, date: '2027-01-01', isCurrentMonth: false, isWeekend: false, hasAvailability: false },
  { day: 2, date: '2027-01-02', isCurrentMonth: false, isWeekend: true, hasAvailability: false },
];

const WEEK_HEADERS = [
  { label: 'Dom', isWeekend: true },
  { label: 'Seg', isWeekend: false },
  { label: 'Ter', isWeekend: false },
  { label: 'Qua', isWeekend: false },
  { label: 'Qui', isWeekend: false },
  { label: 'Sex', isWeekend: false },
  { label: 'Sáb', isWeekend: true },
];

export function MonthCalendar({ selectedDate, onSelectDate }: Readonly<MonthCalendarProps>) { 
  return (
    <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-100 border-b-4 border-b-blue-600">
      {/* Cabeçalho estilo da sua imagem */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-200">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div className="border-l-2 border-slate-200 pl-3">
            <h2 className="text-xl font-extrabold text-slate-900 leading-none">
              Dezembro
            </h2>
            <span className="text-sm font-bold text-blue-600">2026</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cabeçalho dos dias da semana (Pílulas Dom a Sáb) */}
      <div className="grid grid-cols-7 gap-1.5 mb-2">
        {WEEK_HEADERS.map((item) => (
          <div
            key={item.label}
            className={`py-2 rounded-xl text-center text-xs font-bold text-white ${
              item.isWeekend ? 'bg-blue-600' : 'bg-slate-900'
            }`}
          >
            {item.label}
          </div>
        ))}
      </div>

      {/* Grade de dias do mês */}
      <div className="grid grid-cols-7 gap-1.5">
        {DECEMBER_2026_DAYS.map((item) => {
          const isSelected = item.date === selectedDate;

          let cardStyle = 'bg-slate-50/80 text-slate-900 hover:bg-blue-50';
          if (!item.isCurrentMonth) {
            cardStyle = 'bg-slate-50/40 text-slate-300 cursor-default';
          } else if (isSelected) {
            cardStyle = 'bg-blue-600 text-white shadow-md shadow-blue-200 scale-[1.03]';
          } else if (item.isWeekend) {
            cardStyle = 'bg-blue-50/90 text-blue-600 hover:bg-blue-100';
          }

          return (
            <button
              key={item.date}
              type="button"
              disabled={!item.isCurrentMonth}
              onClick={() => onSelectDate(item.date)}
              className={`h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center font-bold text-sm sm:text-base transition cursor-pointer relative ${cardStyle}`}
            >
              <span>{item.day}</span>
              {item.isCurrentMonth && item.hasAvailability && (
                <span
                  className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                    isSelected ? 'bg-white' : 'bg-blue-500'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}