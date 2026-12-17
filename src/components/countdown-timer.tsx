import { useEffect, useState } from "react";
const HACKATHON_DEADLINE_ISO = "2026-09-04T22:00:00+05:30";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  isExpired: boolean;
}

export function CountdownTimer({ className = "" }: { className?: string }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft());

  function calculateTimeLeft(): TimeLeft {
    const target = new Date(HACKATHON_DEADLINE_ISO).getTime();
    const now = Date.now();
    const diff = Math.max(0, Math.floor((target - now) / 1000));

    if (diff <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalSeconds: 0,
        isExpired: true
      };
    }

    const days = Math.floor(diff / (24 * 3600));
    const hours = Math.floor((diff % (24 * 3600)) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;

    return {
      days,
      hours,
      minutes,
      seconds,
      totalSeconds: diff,
      isExpired: false
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (num: number) => String(num).padStart(2, "0");
  const hoursRemaining = timeLeft.totalSeconds / 3600;

  if (timeLeft.isExpired) {
    return (
      <div className={`panel p-6 border-destructive/40 bg-destructive/5 text-center ${className}`}>
        <span className="label-mono font-bold text-destructive">SUBMISSIONS CLOSED</span>
        <h3 className="mt-2 text-xl font-bold text-foreground">The hackathon submission deadline has passed</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          September 4, 2026 at 10:00 PM IST (Asia/Kolkata)
        </p>
      </div>
    );
  }

  return (
    <div className={`panel p-6 sm:p-8 bg-card border-border/80 shadow-xs ${className}`}>
      {/* Top Banner Alert depending on hours left */}
      {hoursRemaining < 3 ? (
        <div className="mb-4 rounded-sm bg-destructive/15 border border-destructive/30 px-3 py-1.5 text-center text-xs font-semibold text-destructive animate-pulse">
          ⚠️ Submission Closing Soon — Submit your final deliverables!
        </div>
      ) : hoursRemaining < 12 ? (
        <div className="mb-4 rounded-sm bg-level-orange/15 border border-level-orange/30 px-3 py-1.5 text-center text-xs font-semibold text-level-orange">
          ⏰ Final 12 Hours — Complete Your Submission
        </div>
      ) : null}

      <div className="text-center">
        <p className="label-mono text-primary tracking-widest">SUBMISSION DEADLINE</p>
        <h2 className="mt-1 text-xs font-mono uppercase text-muted-foreground tracking-wider sm:text-sm">
          64-HOUR HACKATHON SPRINT
        </h2>

        {/* Digit Display */}
        <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4 max-w-xl mx-auto">
          <div className="flex flex-col items-center justify-center rounded-md border border-border bg-surface px-2 py-3 sm:py-4">
            <span className="font-mono text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {pad(timeLeft.days)}
            </span>
            <span className="label-mono mt-1 text-[10px]">DAYS</span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-md border border-border bg-surface px-2 py-3 sm:py-4">
            <span className="font-mono text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {pad(timeLeft.hours)}
            </span>
            <span className="label-mono mt-1 text-[10px]">HOURS</span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-md border border-border bg-surface px-2 py-3 sm:py-4">
            <span className="font-mono text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
              {pad(timeLeft.minutes)}
            </span>
            <span className="label-mono mt-1 text-[10px]">MINUTES</span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-md border border-border bg-surface px-2 py-3 sm:py-4">
            <span className="font-mono text-2xl font-bold tracking-tight text-foreground sm:text-4xl text-primary">
              {pad(timeLeft.seconds)}
            </span>
            <span className="label-mono mt-1 text-[10px]">SECONDS</span>
          </div>
        </div>

        <p className="mt-4 font-mono text-xs text-muted-foreground">
          Friday, September 4, 2026 · 10:00 PM IST (Asia/Kolkata)
        </p>
      </div>
    </div>
  );
}
