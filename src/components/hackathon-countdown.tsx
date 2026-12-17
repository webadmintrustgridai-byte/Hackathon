import { useEffect, useState } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const diff = Math.max(0, Math.floor((new Date(targetIso).getTime() - Date.now()) / 1000));
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  return {
    days: Math.floor(diff / 86400),
    hours: Math.floor((diff % 86400) / 3600),
    minutes: Math.floor((diff % 3600) / 60),
    seconds: diff % 60,
    isExpired: false,
  };
}

// Generic countdown to any single ISO timestamp — used for hackathon schedule milestones.
export function HackathonCountdown({ label, targetIso, className = "" }: { label: string; targetIso: string; className?: string }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(targetIso));

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(calculateTimeLeft(targetIso)), 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  if (timeLeft.isExpired) return null;

  return (
    <div className={`panel p-4 ${className}`}>
      <p className="label-mono text-primary">{label}</p>
      <div className="mt-2 grid grid-cols-4 gap-2 text-center">
        {[
          ["Days", timeLeft.days],
          ["Hrs", timeLeft.hours],
          ["Min", timeLeft.minutes],
          ["Sec", timeLeft.seconds],
        ].map(([unit, value]) => (
          <div key={unit}>
            <p className="font-mono text-2xl font-bold text-foreground">{String(value).padStart(2, "0")}</p>
            <p className="label-mono">{unit}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
