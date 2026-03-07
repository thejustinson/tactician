'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

// ── CONSTANTS & UTILS ──
const PIECES: Record<string, string> = {
  'K': '♔', 'Q': '♕', 'R': '♖', 'B': '♗', 'N': '♘', 'P': '♙',
  'k': '♚', 'q': '♛', 'r': '♜', 'b': '♝', 'n': '♞', 'p': '♟'
};

function parseFen(fen: string): (string | null)[][] {
  const rows = fen.split(' ')[0].split('/');
  const board: (string | null)[][] = [];
  for (const row of rows) {
    const r: (string | null)[] = [];
    for (const ch of row) {
      if (isNaN(Number(ch))) r.push(ch);
      else for (let i = 0; i < Number(ch); i++) r.push(null);
    }
    board.push(r);
  }
  return board;
}

// Hero Board sequence
const heroPositions = [
  '6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1',  // back rank mate
  '4R1k1/5ppp/8/8/8/8/8/6K1 b - - 1 1',  // after Re8#
];
const importantSquares = [60, 4, 62, 6, 56, 63]; // e1, e8, g1, g8 etc

export default function Home() {
  const [hovering, setHovering] = useState(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const [activeSquare, setActiveSquare] = useState<number>(-1);

  // Marquee Data
  const marqueeData = [
    { stat: '12', label: 'Curated Puzzles' },
    { stat: '3', label: 'Difficulty Tiers' },
    { stat: '∞', label: 'Alternate Lines' },
    { stat: '3', label: 'Attempts Per Puzzle' },
    { stat: '100%', label: 'Browser Native' },
    { stat: '0', label: 'Account Required' },
  ];

  // ── CURSOR EFFECT ──
  useEffect(() => {
    let mx = 0, my = 0, cx = 0, cy = 0;
    let animationFrameId: number;

    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (cursorDotRef.current) {
        cursorDotRef.current.style.left = mx + 'px';
        cursorDotRef.current.style.top = my + 'px';
      }
    };

    const animateCursor = () => {
      cx += (mx - cx) * 0.12;
      cy += (my - cy) * 0.12;
      if (cursorRef.current) {
        cursorRef.current.style.left = cx + 'px';
        cursorRef.current.style.top = cy + 'px';
      }
      animationFrameId = requestAnimationFrame(animateCursor);
    };

    window.addEventListener('mousemove', onMouseMove);
    animationFrameId = requestAnimationFrame(animateCursor);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // ── HOVER LOGIC ──
  useEffect(() => {
    const interactables = document.querySelectorAll('a, button, .step, .diff-tier, .feature');

    const onEnter = () => setHovering(true);
    const onLeave = () => setHovering(false);

    interactables.forEach(el => {
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
    });

    return () => {
      interactables.forEach(el => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      });
    };
  }, []);

  // ── HERO BOARD ANIMATION ──
  useEffect(() => {
    let highlightIdx = 0;
    const interval = setInterval(() => {
      setActiveSquare(importantSquares[highlightIdx % importantSquares.length]);
      highlightIdx++;
    }, 1400);

    // Initial state
    setActiveSquare(importantSquares[0]);
    highlightIdx++;

    return () => clearInterval(interval);
  }, []);

  // ── SCROLL REVEAL ──
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const renderHeroBoard = (fen: string) => {
    const board = parseFen(fen);
    const squares = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const light = (r + c) % 2 === 0;
        const pos = r * 8 + c;
        const p = board[r][c];
        squares.push(
          <div
            key={pos}
            className={`hsq ${light ? 'hl' : 'hd'} ${activeSquare === pos ? 'active-sq' : ''}`}
            data-pos={pos}
          >
            {p && (
              <span className={`hp ${p === p.toUpperCase() ? 'wp' : 'bp'}`}>
                {PIECES[p]}
              </span>
            )}
          </div>
        );
      }
    }
    return squares;
  };

  const renderDiffBoard = () => {
    const board = parseFen('k7/8/8/2K5/8/8/8/R7');
    const squares = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        squares.push(
          <div key={r * 8 + c} className={`dsq ${(r + c) % 2 === 0 ? 'dl' : 'dd'}`}>
            {p && (
              <span className={`dp ${p === p.toUpperCase() ? 'wp2' : 'bp2'}`}>
                {PIECES[p]}
              </span>
            )}
          </div>
        );
      }
    }
    return squares;
  };

  return (
    <>
      <div id="cursor" ref={cursorRef} className={hovering ? 'hovering' : ''}></div>
      <div id="cursor-dot" ref={cursorDotRef}></div>

      {/* NAV */}
      <nav>
        <div className="nav-logo">Tacti<em>cian</em></div>
        <ul className="nav-links">
          <li><Link href="#how">Method</Link></li>
          <li><Link href="#difficulty">Difficulty</Link></li>
          <li><Link href="#features">Features</Link></li>
        </ul>
        <Link href="/chess-puzzles" className="nav-cta">Train Now</Link>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-left">
          <p className="hero-eyebrow">♟ Chess Puzzle Trainer</p>
          <h1 className="hero-title">
            Think<br />
            <span className="italic">like a</span><br />
            <span className="gold">Grandmaster.</span>
          </h1>
          <p className="hero-body">
            Tactician trains pattern recognition through curated checkmate puzzles — Mate in 1, 2, and 3. Any winning line works. The board is honest. The clock is yours.
          </p>
          <div className="hero-actions">
            <Link href="/chess-puzzles" className="btn-primary">Start Training</Link>
            <Link href="#how" className="btn-secondary">See the method</Link>
          </div>
        </div>

        <div className="hero-right">
          <div className="board-container">
            <div className="board-glow"></div>
            <div className="board-labels" id="board-ranks">
              {[8, 7, 6, 5, 4, 3, 2, 1].map(r => (
                <div key={r} className="board-label">{r}</div>
              ))}
            </div>
            <div id="hero-board">
              {renderHeroBoard(heroPositions[0])}
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee-wrap">
        <div className="marquee-track" id="marquee-track">
          {[0, 1].map((pass) => (
            <React.Fragment key={pass}>
              {marqueeData.map((item, i) => (
                <div key={`${pass}-${i}`} className="marquee-item">
                  <span className="marquee-stat">{item.stat}</span>
                  <span className="marquee-label">{item.label}</span>
                  <span className="marquee-sep"></span>
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section className="how-section" id="how">
        <p className="section-eyebrow reveal">The Method</p>
        <h2 className="section-title reveal reveal-delay-1">Chess mastery is<br /><em>pattern recognition</em></h2>
        <div className="steps-grid">
          <div className="step reveal">
            <div className="step-num">01</div>
            <div className="step-title">Choose a difficulty</div>
            <p className="step-body">Mate in 1, 2, or 3. Each tier demands progressively deeper calculation — from instinct to full tactical vision.</p>
          </div>
          <div className="step reveal reveal-delay-1">
            <div className="step-num">02</div>
            <div className="step-title">Play your move</div>
            <p className="step-body">Any legal move is accepted. The board is live — pieces animate, the opponent responds with best play. There&apos;s no hand-holding.</p>
          </div>
          <div className="step reveal reveal-delay-2">
            <div className="step-num">03</div>
            <div className="step-title">Checkmate or retry</div>
            <p className="step-body">Didn&apos;t mate within the stipulation? You lose an attempt and reset. Three failures and the solution is revealed. Three attempts, no more.</p>
          </div>
        </div>
      </section>

      {/* <div className="section-rule">
        <div className="rule-line"></div>
        <div className="rule-diamond"></div>
        <div className="rule-text">Difficulty</div>
        <div className="rule-diamond"></div>
        <div className="rule-line"></div>
      </div> */}

      {/* DIFFICULTY */}
      <section className="diff-section" id="difficulty">
        <div className="diff-left">
          <p className="section-eyebrow reveal">Three Tiers</p>
          <h2 className="section-title reveal reveal-delay-1">Escalating<br /><em>pressure</em></h2>
          <p className="diff-body reveal reveal-delay-2">
            Begin with single-move mates that sharpen your eye for immediate threats. Advance to two and three-move combinations that demand you see several moves ahead — and trust your calculation.
          </p>
          <div className="diff-tiers reveal reveal-delay-3">
            <div className="diff-tier">
              <div className="diff-icon">♔</div>
              <div className="diff-info">
                <div className="diff-name">Mate in 1</div>
                <div className="diff-desc">One move. No excuses. Pure instinct.</div>
              </div>
              <div className="diff-badge-right">4 Puzzles</div>
            </div>
            <div className="diff-tier">
              <div className="diff-icon">♕</div>
              <div className="diff-info">
                <div className="diff-name">Mate in 2</div>
                <div className="diff-desc">Force the king into a corner in two precise moves.</div>
              </div>
              <div className="diff-badge-right">4 Puzzles</div>
            </div>
            <div className="diff-tier">
              <div className="diff-icon">♖</div>
              <div className="diff-info">
                <div className="diff-name">Mate in 3</div>
                <div className="diff-desc">A full tactical sequence. Visualise before you move.</div>
              </div>
              <div className="diff-badge-right">4 Puzzles</div>
            </div>
          </div>
        </div>
        <div className="diff-right reveal">
          <p className="diff-board-label">Rook Corridor — Mate in 3</p>
          <div id="diff-board">
            {renderDiffBoard()}
          </div>
        </div>
      </section>

      {/* <div className="section-rule">
        <div className="rule-line"></div>
        <div className="rule-diamond"></div>
        <div className="rule-text">Features</div>
        <div className="rule-diamond"></div>
        <div className="rule-line"></div>
      </div> */}

      {/* FEATURES */}
      <section className="features-section" id="features">
        <p className="section-eyebrow reveal">Built with Intent</p>
        <h2 className="section-title reveal reveal-delay-1" style={{ maxWidth: '100%' }}>No fluff. Just chess.</h2>
        <div className="features-grid">
          <div className="feature reveal">
            {/* <span className="feature-icon">⚡</span> */}
            <div className="feature-title">Flexible Winning Lines</div>
            <p className="feature-body">Any legal route to checkmate is accepted. Find a brilliant alternative — it counts. The engine validates, not dictates.</p>
          </div>
          <div className="feature reveal reveal-delay-1">
            {/* <span className="feature-icon">🎯</span> */}
            <div className="feature-title">3-Attempt Discipline</div>
            <p className="feature-body">Three tries per puzzle. Fail to mate in the stipulated moves and the board resets. Exhaust all three and the solution is revealed.</p>
          </div>
          <div className="feature reveal reveal-delay-2">
            {/* <span className="feature-icon">♟</span> */}
            <div className="feature-title">Live Opponent Engine</div>
            <p className="feature-body">The computer plays real responses — following the reference line when you&apos;re on-book, and minimax best-play when you diverge.</p>
          </div>
          <div className="feature reveal reveal-delay-3">
            {/* <span className="feature-icon">📈</span> */}
            <div className="feature-title">Progress Tracking</div>
            <p className="feature-body">Attempted, solved, success rate, streak — all tracked locally and persisted across sessions. Your progress is yours.</p>
          </div>
        </div>
      </section>

      {/* PULL QUOTE */}
      <div className="pull-section reveal">
        <div className="pull-rule"></div>
        <div>
          <p className="pull-quote">&quot;Every chess master was once a beginner who decided to <strong>see one move further</strong> than everyone else.&quot;</p>
          <p className="pull-attr">— Training Philosophy</p>
        </div>
      </div>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-bg"></div>
        <div className="cta-pieces">♜ ♛ ♚</div>
        <div className="cta-content">
          <p className="cta-eyebrow reveal">Ready?</p>
          <h2 className="cta-title reveal reveal-delay-1">Your next<br /><em>move</em> awaits.</h2>
          <p className="cta-sub reveal reveal-delay-2">Twelve puzzles. Three tiers. No tutorials. Open the board and start calculating.</p>
          <Link href="/chess-puzzles" className="cta-btn reveal reveal-delay-3">Open Tactician</Link>
          <p className="cta-note reveal reveal-delay-4">Free · No account required · Progress saved locally</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-logo">Tacti<em>cian</em></div>
        <p className="footer-note">Chess Puzzle Trainer · Built for pattern recognition</p>
        <ul className="footer-links">
          <li><Link href="/chess-puzzles">Open App</Link></li>
          <li><Link href="#how">Method</Link></li>
          <li><Link href="#features">Features</Link></li>
        </ul>
      </footer>
    </>
  );
}
