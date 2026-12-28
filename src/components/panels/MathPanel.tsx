import React, { useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Plus } from 'lucide-react';
import { useLipiStore } from '../../store/useLipiStore';

const EQUATION_TEMPLATES = [
  { label: 'Fraction', latex: '\\frac{a + b}{c - d}' },
  { label: 'Quadratic', latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
  { label: 'Integral', latex: '\\int_{0}^{\\pi} \\sin(x)\\,dx = 2' },
  { label: 'Summation', latex: '\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}' },
  { label: 'Limit', latex: '\\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n = e' },
  { label: 'Matrix', latex: 'A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}' },
  { label: 'Determinant', latex: '\\det(A) = \\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix} = ad - bc' },
  { label: 'Piecewise', latex: 'f(x) = \\begin{cases} x^2 & x \\geq 0 \\\\ -x & x < 0 \\end{cases}' },
  { label: 'Derivative', latex: '\\frac{df}{dx} = \\lim_{h \\to 0} \\frac{f(x+h)-f(x)}{h}' },
  { label: 'Stokes', latex: '\\oint_C \\vec{F} \\cdot d\\vec{r} = \\iint_S (\\nabla \\times \\vec{F}) \\cdot d\\vec{S}' },
  { label: 'Kinematics', latex: 's = ut + \\frac{1}{2}at^2' },
  { label: 'Coulomb', latex: 'F = \\frac{1}{4\\pi\\varepsilon_0} \\frac{q_1 q_2}{r^2}' },
  { label: 'Shockley', latex: 'I = I_S \\left(e^{\\frac{qV}{nkT}} - 1\\right)' },
  { label: 'Chemistry', latex: '2H_2 + O_2 \\rightarrow 2H_2O' },
  { label: 'Units', latex: 'E = 9.81\\,\\text{m/s}^2 \\times 5\\,\\text{kg}' },
];

export const MathPanel: React.FC = () => {
  const { insertIntoSource, addObject, activePageIndex, showToast } = useLipiStore();
  const [latex, setLatex] = useState('\\int_{0}^{\\pi} \\frac{\\sin(x) + \\sqrt{x^2 + 1}}{2\\alpha}\\,dx');

  const rendered = useMemo(() => {
    try {
      const html = katex.renderToString(latex, {
        displayMode: true,
        throwOnError: true,
        strict: false,
        trust: false, // Never allow unsafe LaTeX URLs/commands
      });
      return { ok: true, html, error: '' };
    } catch (err) {
      return { ok: false, html: '', error: (err as Error).message };
    }
  }, [latex]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="section-group">
        <p className="section-group-title">Equation Editor</p>
        <textarea
          className="textarea-sm"
          rows={4}
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          placeholder="Type LaTeX equation…"
          aria-label="LaTeX equation input"
        />

        {rendered.ok ? (
          <div className="lipi-katex-box" dangerouslySetInnerHTML={{ __html: rendered.html }} />
        ) : (
          <div style={{ padding: 10, borderRadius: 6, background: 'var(--error-bg)', color: 'var(--error)', fontSize: 11.5 }}>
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
              showToast('Inserted block equation into document.', 'success');
            }}
          >
            <Plus size={12} /> Block Equation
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
            showToast('Placed draggable equation on Visual Canvas.', 'success');
          }}
        >
          Place on Visual Canvas
        </button>
      </div>

      <div className="section-group">
        <p className="section-group-title">Templates</p>
        <div className="chip-grid">
          {EQUATION_TEMPLATES.map((tpl) => (
            <button key={tpl.label} type="button" className="chip" onClick={() => setLatex(tpl.latex)}>
              {tpl.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
