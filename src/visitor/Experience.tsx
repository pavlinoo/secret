import { useEffect, useMemo, useRef, useState } from 'react';
import type { SiteContent, Stage } from '../lib/types';
import { STAGES } from '../lib/types';
import { fill } from '../lib/defaults';
import { themeStyle } from '../lib/theme';
import { FloatingHearts } from '../components/FloatingHearts';
import { Confetti } from '../components/Confetti';
import { MusicPlayer } from '../components/MusicPlayer';
import { StageQuestion } from './StageQuestion';
import { StageYes } from './StageYes';
import { StageMemories } from './StageMemories';
import { StagePromises } from './StagePromises';
import { StageLetter } from './StageLetter';
import { Lightbox } from './Lightbox';

export interface ExperienceProps {
  content: SiteContent;
  media: Record<string, string>;
  /** "preview" = rendered inside the admin dashboard */
  mode: 'visitor' | 'preview';
  stage?: Stage;
  onStageChange?: (s: Stage) => void;
}

/** The complete 5-stage visitor journey. Used by the public site AND the admin preview. */
export function Experience({ content: c, media, mode, stage: controlled, onStageChange }: ExperienceProps) {
  const [stage, setStage] = useState<Stage>(controlled ?? 'question');
  const [confettiKey, setConfettiKey] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (controlled && controlled !== stage) {
      setStage(controlled);
      setLightbox(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlled]);

  const go = (s: Stage) => {
    setStage(s);
    setLightbox(null);
    onStageChange?.(s);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  };

  const confettiColors = useMemo(
    () => [c.design.primary, c.design.secondary, c.design.accent, '#ffffff', c.design.bgTo],
    [c.design.primary, c.design.secondary, c.design.accent, c.design.bgTo],
  );

  const sayYes = () => {
    if (c.design.confetti) setConfettiKey((k) => k + 1);
    go('yes');
  };

  const stageIndex = STAGES.indexOf(stage);

  return (
    <div
      ref={rootRef}
      className={`love-bg @container relative h-full w-full overflow-hidden font-body ${c.design.pageTransitions ? '' : 'no-motion'}`}
      style={themeStyle(c.design)}
    >
      <FloatingHearts intensity={c.design.heartIntensity} sparkles={c.design.sparkles} />

      <div ref={scrollRef} className="scrollbar-thin relative z-10 h-full overflow-x-hidden overflow-y-auto">
        <div className="flex min-h-full flex-col">
          {stageIndex > 0 && (
            <nav aria-label="Progress" className="flex justify-center gap-2 pt-6">
              {STAGES.map((s, i) => (
                <span
                  key={s}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i <= stageIndex ? 'w-6 bg-primary' : 'w-1.5 bg-primary/25'
                  }`}
                />
              ))}
            </nav>
          )}

          <main key={stage} className={`flex-1 ${c.design.pageTransitions ? 'stage-in' : ''}`}>
            {stage === 'question' && (
              <StageQuestion
                c={c}
                heroUrl={c.question.heroImagePath ? media[c.question.heroImagePath] : undefined}
                onYes={sayYes}
              />
            )}
            {stage === 'yes' && <StageYes c={c} onNext={() => go('memories')} />}
            {stage === 'memories' && (
              <StageMemories
                c={c}
                media={media}
                isPreview={mode === 'preview'}
                onOpen={setLightbox}
                onNext={() => go('promises')}
              />
            )}
            {stage === 'promises' && <StagePromises c={c} onNext={() => go('letter')} />}
            {stage === 'letter' && <StageLetter c={c} onRestart={() => go('question')} />}
          </main>

          {c.settings.footerText.trim() && (
            <footer className="px-6 pt-4 pb-7 text-center text-xs tracking-wide text-accent/55">
              {fill(c.settings.footerText, c)}
            </footer>
          )}
        </div>
      </div>

      {lightbox !== null && stage === 'memories' && (
        <Lightbox c={c} media={media} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} />
      )}

      <Confetti fireKey={confettiKey} colors={confettiColors} />
      <MusicPlayer music={c.music} url={c.music.path ? media[c.music.path] : undefined} rootRef={rootRef} />
    </div>
  );
}
