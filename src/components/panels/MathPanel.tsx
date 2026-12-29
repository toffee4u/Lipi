import React, { useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Plus } from '../icons';
import { useLipiStore } from '../../store/useLipiStore';

type MathSubject = 'All' | 'Eng. Math' | 'Physics' | 'BEE / ECE' | 'Chem';

const EQUATION_TEMPLATES: Array<{ label: string; subject: Exclude<MathSubject, 'All'>; latex: string }> = [
  // Engineering Mathematics
  { label: 'Laplace', subject: 'Eng. Math', latex: '\\mathcal{L}\\{f(t)\\} = \\int_0^{\\infty} e^{-st} f(t)\\,dt' },
  { label: 'Fourier', subject: 'Eng. Math', latex: 'F(\\omega) = \\int_{-\\infty}^{\\infty} f(t)e^{-j\\omega t}\\,dt' },
  { label: 'Taylor', subject: 'Eng. Math', latex: 'f(x) = \\sum_{n=0}^{\\infty} \\frac{f^{(n)}(a)}{n!}(x-a)^n' },
  { label: 'Cauchy-Riemann', subject: 'Eng. Math', latex: '\\frac{\\partial u}{\\partial x} = \\frac{\\partial v}{\\partial y}, \\quad \\frac{\\partial u}{\\partial y} = -\\frac{\\partial v}{\\partial x}' },
  { label: 'Eigenvalues', subject: 'Eng. Math', latex: '\\det(A - \\lambda I) = 0' },
  { label: 'Stokes', subject: 'Eng. Math', latex: '\\oint_C \\vec{F}\\cdot d\\vec{r} = \\iint_S (\\nabla \\times \\vec{F})\\cdot d\\vec{S}' },
  { label: 'Gauss Div', subject: 'Eng. Math', latex: '\\iint_S \\vec{F}\\cdot d\\vec{S} = \\iiint_V (\\nabla \\cdot \\vec{F})\\,dV' },
  { label: 'Normal PDF', subject: 'Eng. Math', latex: 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}' },
  { label: 'Integral', subject: 'Eng. Math', latex: '\\int_{0}^{\\pi} \\sin(x)\\,dx = 2' },
  { label: 'Matrix', subject: 'Eng. Math', latex: 'A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}' },
  { label: 'Quadratic', subject: 'Eng. Math', latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
  // Physics
  { label: 'Schrödinger', subject: 'Physics', latex: '-\\frac{\\hbar^2}{2m}\\frac{d^2\\psi}{dx^2} + V\\psi = E\\psi' },
  { label: 'Maxwell', subject: 'Physics', latex: '\\nabla \\times \\vec{E} = -\\frac{\\partial \\vec{B}}{\\partial t}' },
  { label: 'de Broglie', subject: 'Physics', latex: '\\lambda = \\frac{h}{p} = \\frac{h}{mv}' },
  { label: 'Kinematics', subject: 'Physics', latex: 's = ut + \\frac{1}{2}at^2' },
  { label: 'Coulomb', subject: 'Physics', latex: 'F = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q_1 q_2}{r^2}' },
  { label: 'Thin Lens', subject: 'Physics', latex: '\\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u}' },
  { label: 'Snell Law', subject: 'Physics', latex: 'n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2' },
  // BEE / ECE
  { label: 'Impedance', subject: 'BEE / ECE', latex: 'Z = \\sqrt{R^2 + (X_L - X_C)^2}' },
  { label: 'Resonance', subject: 'BEE / ECE', latex: 'f_0 = \\frac{1}{2\\pi\\sqrt{LC}}' },
  { label: 'Shockley', subject: 'BEE / ECE', latex: 'I = I_S \\left(e^{\\frac{qV}{nkT}} - 1\\right)' },
  { label: 'Op-Amp Gain', subject: 'BEE / ECE', latex: 'A_v = -\\frac{R_f}{R_{in}}' },
  { label: 'Transfer Fn', subject: 'BEE / ECE', latex: 'T(s) = \\frac{G(s)}{1 + G(s)H(s)}' },
  // Chemistry
  { label: 'Nernst', subject: 'Chem', latex: 'E = E^\\circ - \\frac{0.0591}{n}\\log_{10} Q' },
  { label: 'Arrhenius', subject: 'Chem', latex: 'k = A e^{-E_a / RT}' },
  { label: 'Ideal Gas', subject: 'Chem', latex: 'PV = nRT' },
  { label: 'Reaction', subject: 'Chem', latex: '2H_2 + O_2 \\rightarrow 2H_2O' },
];

const SUBJECTS: MathSubject[] = ['All', 'Eng. Math', 'Physics', 'BEE / ECE', 'Chem'];

export const MathPanel: React.FC = () => {
  const { insertIntoSource, addObject, activePageIndex, setMobileSheet, setMobileTab, showToast } = useLipiStore();
  const [latex, setLatex] = useState('\\mathcal{L}\\{f(t)\\} = \\int_0^{\\infty} e^{-st} f(t)\\,dt');
  const [subject, setSubject] = useState<MathSubject>('All');

  const rendered = useMemo(() => {
    try {
      const html = katex.renderToString(latex, {
        displayMode: true,
        throwOnError: true,
        strict: false,
        trust: false,
      });
      return { ok: true, html, error: '' };
    } catch (err) {
      return { ok: false, html: '', error: (err as Error).message };
    }
  }, [latex]);

  const templates = EQUATION_TEMPLATES.filter((t) => subject === 'All' || t.subject === subject);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="section-group">
        <p className="section-group-title">Equation Studio</p>
        <textarea
          className="textarea-sm"
          rows={3}
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          placeholder="Type LaTeX equation…"
          aria-label="LaTeX equation input"
        />

        {rendered.ok ? (
          <div className="lipi-katex-box" dangerouslySetInnerHTML={{ __html: rendered.html }} />
        ) : (
          <div style={{ padding: 10, borderRadius: 8, background: 'var(--error-bg)', color: 'var(--error)', fontSize: 11.5 }}>
            {rendered.error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={!rendered.ok}
            onClick={() => {
              insertIntoSource(`$$ ${latex} $$`);
              showToast('Inserted block equation.', 'success');
              if (window.innerWidth < 1024) {
                setMobileSheet(null);
                setMobileTab('preview');
              }
            }}
          >
            <Plus size={12} /> Block
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={!rendered.ok}
            onClick={() => {
              insertIntoSource(`$${latex}$`);
              showToast('Inserted inline equation.', 'success');
            }}
          >
            Inline $…$
          </button>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          disabled={!rendered.ok}
          onClick={() => {
            addObject({
              type: 'equation',
              pageIndex: activePageIndex,
              name: 'Equation object',
              x: 110,
              y: 260,
              width: 340,
              height: 92,
              rotation: 0,
              locked: false,
              visible: true,
              latex,
              fontSize: 24,
            });
            showToast('Placed on Visual Canvas.', 'success');
          }}
        >
          Place on Canvas
        </button>
      </div>

      <div className="section-group">
        <p className="section-group-title">B.Tech Formula Bank ({templates.length})</p>
        <div className="chip-scroll-row" role="tablist" aria-label="Formula subjects">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={subject === s}
              className={`chip ${subject === s ? 'active' : ''}`}
              onClick={() => setSubject(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="chip-grid">
          {templates.map((tpl) => (
            <button key={`${tpl.subject}-${tpl.label}`} type="button" className="chip" onClick={() => setLatex(tpl.latex)}>
              {tpl.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
