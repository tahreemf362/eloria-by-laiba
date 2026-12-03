import React, { useState } from 'react';
import { CircleCheck, ArrowRight, Sparkles } from 'lucide-react';

interface FitRoomPageProps {
  navigate: (path: string) => void;
}

export const FitRoomPage: React.FC<FitRoomPageProps> = ({ navigate }) => {
  const [bustInput, setBustInput] = useState<string>('');
  const [waistInput, setWaistInput] = useState<string>('');
  const [calcResult, setCalcResult] = useState<string | null>(null);

  const calculateSize = (e: React.FormEvent) => {
    e.preventDefault();
    const bust = parseFloat(bustInput);
    if (!bust || isNaN(bust)) {
      setCalcResult('Please enter your bust measurement in inches.');
      return;
    }

    if (bust <= 35) setCalcResult('Recommended Size: XS (Extra Small)');
    else if (bust <= 37.5) setCalcResult('Recommended Size: S (Small)');
    else if (bust <= 40.5) setCalcResult('Recommended Size: M (Medium) — Most common');
    else if (bust <= 43.5) setCalcResult('Recommended Size: L (Large)');
    else if (bust <= 47) setCalcResult('Recommended Size: XL (Extra Large)');
    else setCalcResult('Recommended: Custom Tailored (Choose "Custom measurements" in Design Your Own)');
  };

  return (
    <div className="bg-[#683854] text-white">
      {/* Hero Section */}
      <section className="mx-auto grid max-w-[1440px] lg:grid-cols-[1.05fr_.95fr] border-b border-white/15">
        <div className="flex min-h-[560px] flex-col justify-center px-7 py-16 sm:px-14 lg:px-20">
          <p className="text-xs uppercase tracking-[.25em] text-white/85 font-medium">
            The Fit Room
          </p>
          <h1 className="mt-5 font-serif text-[clamp(2.8rem,6.5vw,5.8rem)] font-semibold leading-[1.02] text-white">
            Measure once.
            <br />
            <em className="font-light text-white/90">Feel good all day.</em>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/85">
            A better fit begins with six simple measurements. Wear light clothing, stand naturally and ask someone to help where possible.
          </p>
        </div>

        <div className="min-h-[540px] bg-[#4a2239] p-8 sm:p-14">
          <div className="flex h-full flex-col justify-between border border-white/20 p-7 text-white sm:p-10">
            <p className="text-xs uppercase tracking-[.2em] text-white/80">
              Before you begin
            </p>
            <div className="space-y-5 my-6">
              <p className="flex items-center gap-3 font-serif text-xl sm:text-2xl text-white">
                <CircleCheck size={20} className="text-white shrink-0" />
                Use a soft measuring tape
              </p>
              <p className="flex items-center gap-3 font-serif text-xl sm:text-2xl text-white">
                <CircleCheck size={20} className="text-white shrink-0" />
                Keep the tape level—not tight
              </p>
              <p className="flex items-center gap-3 font-serif text-xl sm:text-2xl text-white">
                <CircleCheck size={20} className="text-white shrink-0" />
                Record in inches
              </p>
              <p className="flex items-center gap-3 font-serif text-xl sm:text-2xl text-white">
                <CircleCheck size={20} className="text-white shrink-0" />
                Measure twice before sending
              </p>
            </div>
            <p className="text-sm leading-6 text-white/85">
              No measuring tape? Send us the measurements of a similar garment that fits you well.
            </p>
          </div>
        </div>
      </section>

      {/* Six-Point Guide */}
      <section className="mx-auto max-w-[1100px] px-6 py-20 lg:py-28">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[.2em] text-white/85 font-medium">
            Your six-point fit
          </p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-white">
            A simple measurement guide
          </h2>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="bg-[#582d46] border border-white/15 p-7">
            <span className="text-xs text-white/80 font-semibold">01</span>
            <h3 className="mt-4 font-serif text-2xl font-semibold text-white">Bust</h3>
            <p className="mt-3 text-sm leading-6 text-white/85">
              Around the fullest part, keeping the tape comfortably level.
            </p>
          </div>

          <div className="bg-[#582d46] border border-white/15 p-7">
            <span className="text-xs text-white/80 font-semibold">02</span>
            <h3 className="mt-4 font-serif text-2xl font-semibold text-white">Waist</h3>
            <p className="mt-3 text-sm leading-6 text-white/85">
              Around your natural waist—do not pull the tape too tightly.
            </p>
          </div>

          <div className="bg-[#582d46] border border-white/15 p-7">
            <span className="text-xs text-white/80 font-semibold">03</span>
            <h3 className="mt-4 font-serif text-2xl font-semibold text-white">Shoulder</h3>
            <p className="mt-3 text-sm leading-6 text-white/85">
              From one shoulder edge to the other across the back.
            </p>
          </div>

          <div className="bg-[#582d46] border border-white/15 p-7">
            <span className="text-xs text-white/80 font-semibold">04</span>
            <h3 className="mt-4 font-serif text-2xl font-semibold text-white">Frock length</h3>
            <p className="mt-3 text-sm leading-6 text-white/85">
              From the highest shoulder point to your preferred finished length.
            </p>
          </div>

          <div className="bg-[#582d46] border border-white/15 p-7">
            <span className="text-xs text-white/80 font-semibold">05</span>
            <h3 className="mt-4 font-serif text-2xl font-semibold text-white">Sleeve</h3>
            <p className="mt-3 text-sm leading-6 text-white/85">
              From shoulder edge to wrist, with the arm slightly relaxed.
            </p>
          </div>

          <div className="bg-[#582d46] border border-white/15 p-7">
            <span className="text-xs text-white/80 font-semibold">06</span>
            <h3 className="mt-4 font-serif text-2xl font-semibold text-white">Armhole</h3>
            <p className="mt-3 text-sm leading-6 text-white/85">
              Around the shoulder joint with enough room to move comfortably.
            </p>
          </div>
        </div>

        {/* Quick Size Calculator */}
        <div className="mt-14 rounded-lg border border-white/20 bg-[#582d46] p-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-white font-semibold">
            <Sparkles size={16} /> Instant Size Estimator
          </div>
          <h3 className="mt-2 font-serif text-2xl font-semibold text-white">
            Not sure between two sizes?
          </h3>
          <p className="mt-1 text-sm text-white/85">
            Enter your bust measurement in inches to see our standard recommendation.
          </p>

          <form onSubmit={calculateSize} className="mt-6 flex flex-wrap items-end gap-4">
            <label className="grid gap-1 text-xs font-medium text-white">
              Bust (inches)
              <input
                type="number"
                step="0.5"
                placeholder="e.g. 38"
                value={bustInput}
                onChange={(e) => setBustInput(e.target.value)}
                className="h-11 w-36 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
              />
            </label>

            <label className="grid gap-1 text-xs font-medium text-white">
              Waist (optional inches)
              <input
                type="number"
                step="0.5"
                placeholder="e.g. 32"
                value={waistInput}
                onChange={(e) => setWaistInput(e.target.value)}
                className="h-11 w-36 border border-white/25 bg-[#4d253d] px-3 text-sm text-white placeholder:text-white/60 outline-none focus:border-white"
              />
            </label>

            <button
              type="submit"
              className="h-11 bg-[#451d35] border border-white/30 px-5 text-sm font-medium text-white transition hover:bg-[#38152a]"
            >
              Calculate Size
            </button>
          </form>

          {calcResult && (
            <div className="mt-4 rounded bg-[#4a2239] border border-white/20 p-4 text-sm font-medium text-white">
              {calcResult}
            </div>
          )}
        </div>

        {/* Co-Create CTA Box */}
        <div className="mt-12 flex flex-col items-center bg-[#582d46] border border-white/15 p-10 text-center">
          <h3 className="font-serif text-3xl font-semibold text-white">
            Still unsure about your fit?
          </h3>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/85">
            Choose “Not sure” in the design room and we’ll guide you through the measurements personally.
          </p>
          <button
            onClick={() => navigate('/design-your-own')}
            className="mt-6 flex items-center gap-2 border-b border-white pb-1 text-sm font-medium text-white hover:opacity-80"
          >
            Visit the co-create room <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
};
