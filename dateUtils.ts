
export const getWeekNumberAndYear = (date: Date): { weekNumber: number; year: number } => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    // Set to nearest Thursday: current date + 4 - current day number
    // Sunday is 0, so we use || 7 to make it 7
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const year = d.getUTCFullYear();
    // Get first day of year
    const yearStart = new Date(Date.UTC(year, 0, 1));
    // Calculate full weeks to nearest Thursday
    const weekNumber = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    return { weekNumber, year };
};

export const getWeekInfo = (date: Date): { weekNumber: number; year: number; startDate: string; endDate: string } => {
  const { weekNumber, year } = getWeekNumberAndYear(date);

  const firstDayOfWeek = new Date(date);
  // Adjust to Monday of the current week
  firstDayOfWeek.setDate(date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1));
  const lastDayOfWeek = new Date(firstDayOfWeek);
  lastDayOfWeek.setDate(firstDayOfWeek.getDate() + 4);

  const formatDate = (d: Date) => `${d.getDate()}.${d.getMonth() + 1}.`;
  
  return {
    weekNumber,
    year,
    startDate: formatDate(firstDayOfWeek),
    endDate: formatDate(lastDayOfWeek),
  };
};

export const getCurrentWeekId = (): string => {
  const { weekNumber, year } = getWeekNumberAndYear(new Date());
  // Pad week number with a leading zero if it's a single digit
  const weekString = String(weekNumber).padStart(2, '0');
  return `${year}-${weekString}`;
};


export const formatUpdateTime = (date: Date | null): string => {
  if (!date) return 'nikdy';
  return date.toLocaleString('cs-CZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};