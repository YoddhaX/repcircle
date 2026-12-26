export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function generateInviteCode(prefix = "REP"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getTodayISODate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysISODate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function calculateStreaks(dates: string[]): { currentStreak: number; bestStreak: number } {
  if (dates.length === 0) return { currentStreak: 0, bestStreak: 0 };

  const uniqueSorted = Array.from(new Set(dates)).sort((a, b) => (a > b ? -1 : 1));
  const today = getTodayISODate();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = yesterdayDate.toISOString().slice(0, 10);

  let currentStreak = 0;
  if (uniqueSorted[0] === today || uniqueSorted[0] === yesterday) {
    let expected = new Date(uniqueSorted[0] + "T00:00:00Z");
    for (const d of uniqueSorted) {
      const iso = expected.toISOString().slice(0, 10);
      if (d === iso) {
        currentStreak++;
        expected.setUTCDate(expected.getUTCDate() - 1);
      } else {
        break;
      }
    }
  }

  // Best streak across all dates
  const asc = [...uniqueSorted].reverse();
  let bestStreak = 0;
  let running = 0;
  let prev: Date | null = null;
  for (const d of asc) {
    const curr = new Date(d + "T00:00:00Z");
    if (prev) {
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      running = diffDays === 1 ? running + 1 : 1;
    } else {
      running = 1;
    }
    if (running > bestStreak) bestStreak = running;
    prev = curr;
  }

  return { currentStreak, bestStreak };
}
