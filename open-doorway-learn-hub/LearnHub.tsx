import React, { useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, Check } from 'lucide-react'

import flow from './icons/flow.svg'
import volume from './icons/volume.svg'
import cycle from './icons/cycle.svg'
import evolve from './icons/evolve.svg'
import layers from './icons/layers.svg'
import depth from './icons/depth.svg'
import matrix from './icons/matrix.svg'
import deploy from './icons/deploy.svg'
import scale from './icons/scale.svg'
import performance from './icons/performance.svg'
import value from './icons/value.svg'

const ICONS = { flow, volume, cycle, evolve, layers, depth, matrix, deploy, scale, performance, value }
type LearnIconName = keyof typeof ICONS

function IconImg({ name, size }: { name: LearnIconName; size: number }) {
  return <img src={ICONS[name]} alt="" width={size} height={size} draggable={false} style={{ width: size, height: size }} />
}

const HERO_MOTION: Record<string, string> = {
  flow: 'icon-spin',
  volume: 'icon-breathe',
  cycle: 'icon-spin',
  evolve: 'icon-sway',
}

type Props = Partial<typeof args> & {
  onBack?: () => void
  onStartModule?: (index: number) => void
}

export default function LearnHub(props: Props) {
  const { doneCount, animationsPaused } = { ...args, ...props }
  const [paused, setPaused] = useState(animationsPaused)
  const done = Math.max(0, Math.min(7, doneCount))

  return (
    <main className={`min-h-full w-full bg-white font-sans text-ink ${paused ? 'paused' : ''}`}>
      <div className="mx-auto w-full max-w-[780px] px-5 pb-24 pt-10 sm:px-6 sm:pt-14">
        {/* 1. Back link */}
        <button
          type="button"
          onClick={props.onBack}
          className="group -ml-1 inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-sm font-medium text-ink-soft transition-colors duration-150 hover:text-cobalt"
        >
          <ArrowLeft className="size-4 transition-transform duration-150 ease-out group-hover:-translate-x-0.5" />
          OpenBook
        </button>

        {/* 2. Hero */}
        <section className="mt-6 rounded-[32px] border border-ink bg-white px-6 pb-7 pt-9 text-ink sm:px-10 sm:pb-10 sm:pt-12">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-ink-mute">
            OpenBook / Learn
          </p>
          <h1 className="mt-5 max-w-[620px] text-[40px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[60px]">
            Understanding begins with empathy.
          </h1>
          <p className="mt-5 max-w-[500px] text-[17px] leading-[1.55] text-ink-soft sm:text-lg">
            Seven short modules. Each one asks you to guess first, then shows you the answer from your own numbers.
          </p>

          <div className="mt-9 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {HERO_ICONS.map((name, i) => (
              <div
                key={name}
                className="flex aspect-[5/4] items-center justify-center rounded-2xl bg-[#F4F4F4]"
              >
                <div className={HERO_MOTION[name]} style={{ animationDelay: `${i * -1.1}s` }}>
                  <IconImg name={name} size={88} />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="mt-6 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-ink px-4 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:bg-ink/5"
          >
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            {paused ? 'Play animations' : 'Pause animations'}
          </button>
        </section>

        {/* 3. Progress */}
        <section className="mt-12" aria-label="Progress">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-ink">
              {done} of 7 done
            </p>
            <p className="text-right text-sm text-ink-mute">
              Using the numbers you set in{' '}
              <a href="#" className="font-medium text-cobalt underline decoration-cobalt/30 underline-offset-4 transition-colors duration-150 hover:decoration-cobalt">
                Your numbers
              </a>
              .
            </p>
          </div>
          <div
            className="mt-3 h-1 w-full overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={7}
            aria-valuenow={done}
          >
            <div className="h-full rounded-full bg-cobalt" style={{ width: `${(done / 7) * 100}%` }} />
          </div>
        </section>

        {/* 4. Modules */}
        <ol className="mt-6 flex flex-col gap-3">
          {MODULES.map((m, i) => {
            const isDone = i < done
            return (
              <li key={m.title}>
                <button
                  type="button"
                  onClick={() => props.onStartModule?.(i)}
                  className="group flex w-full items-center gap-4 rounded-[24px] bg-lavender p-3 pr-5 text-left transition-colors duration-150 hover:bg-[#ECECF8] sm:gap-6 sm:p-3.5 sm:pr-7"
                >
                  <div className="flex size-[72px] shrink-0 items-center justify-center rounded-[18px] bg-white sm:size-[92px] sm:rounded-[20px]">
                    <div className="icon-float" style={{ animationDelay: `${i * -0.7}s` }}>
                      <div className="icon-hover">
                        <IconImg name={m.icon} size={64} />
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[18px] font-bold leading-tight tracking-[-0.01em] sm:text-[20px]">
                      {m.title}
                    </h2>
                    <p className="mt-1 text-[15px] leading-snug text-ink-soft">{m.description}</p>
                    <p className="mt-2 text-sm font-medium text-cobalt sm:hidden">
                      {isDone ? 'Done · Review' : '6 min · Start'}
                    </p>
                  </div>
                  <span className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-cobalt sm:inline-flex">
                    {isDone && <Check className="size-4" />}
                    {isDone ? 'Done · Review' : '6 min · Start'}
                    <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        {/* 5. Reward */}
        <section className="mt-12 rounded-[28px] bg-warm px-5 py-7 sm:px-9 sm:py-9">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-ink-mute">
            Your reward
          </p>
          <h2 className="mt-3 max-w-[560px] text-[22px] font-bold leading-[1.25] tracking-[-0.015em] sm:text-[26px]">
            Finish all seven, then two quick steps.{' '}
            <span className="text-ink-soft">
              Each one is there so the reward goes to people who actually learned it.
            </span>
          </h2>

          <ol className="mt-7 flex flex-col gap-2">
            {REWARD_STEPS.map((step, i) => (
              <li
                key={step.title}
                className="flex flex-col gap-1 rounded-2xl bg-white px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line font-mono text-[13px] text-ink">
                    {i + 1}
                  </span>
                  <span className="text-[16px] font-semibold leading-snug">{step.title}</span>
                </div>
                <span className="pl-12 text-sm text-ink-mute sm:pl-0 sm:text-right">
                  {i === 0 ? `${done} of 7` : step.meta}
                </span>
              </li>
            ))}
          </ol>

          <a
            href="#"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-cobalt underline decoration-cobalt/30 underline-offset-4 transition-colors duration-150 hover:decoration-cobalt"
          >
            How the reward stays fair
            <ArrowRight className="size-4" />
          </a>
        </section>
      </div>
    </main>
  )
}

export const args = {
  doneCount: 0,
  animationsPaused: false,
}

export const argTypes = {
  doneCount: { control: 'range', min: 0, max: 7, step: 1 },
  animationsPaused: { control: 'boolean' },
}

const HERO_ICONS: LearnIconName[] = ['flow', 'volume', 'cycle', 'evolve']

const MODULES: { title: string; description: string; icon: LearnIconName }[] = [
  { title: 'Understand your finances', description: 'What you really keep, and where it goes.', icon: 'layers' },
  { title: "Understand what you're borrowing", description: 'Rates, interest and what a loan really costs.', icon: 'depth' },
  { title: 'Know the complete cost', description: 'Everything owning adds besides the loan.', icon: 'matrix' },
  { title: 'Understand your trade-offs', description: 'What a bigger home costs the rest of your life.', icon: 'deploy' },
  { title: 'Understand your eligibility', description: 'Debt-to-income, credit and what lenders look at.', icon: 'scale' },
  { title: 'Prepare for uncertainty', description: 'Plan for the month nothing goes to plan.', icon: 'performance' },
  { title: 'Make an independent decision', description: 'Compare loans without sales pressure.', icon: 'value' },
]

const REWARD_STEPS = [
  { title: 'Finish the seven modules', meta: '0 of 7' },
  { title: 'Pass a short check, a day later', meta: 'Opens after the modules' },
  { title: 'A 10-minute call with a person', meta: 'A real advisor, no sales pitch' },
]
