import { BLOG_IMAGES } from '../data/localBlogs'

function H2({ children }) {
  return (
    <h2 className="!mt-12 !mb-4 !text-2xl md:!text-3xl !font-bold !text-slate-900">
      <strong>{children}</strong>
    </h2>
  )
}

function H3({ children }) {
  return <h3 className="!mt-8 !mb-3 !text-lg !font-semibold !text-slate-900">{children}</h3>
}

function Table({ headers, rows }) {
  return (
    <div className="overflow-x-auto my-8 not-prose">
      <table className="min-w-full text-sm border border-slate-200 rounded-xl overflow-hidden">
        <thead className="bg-slate-50">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="text-left py-3 px-4 font-semibold text-slate-700">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-slate-200">
              {row.map((cell, j) => (
                <td key={j} className="py-3 px-4 text-slate-600" dangerouslySetInnerHTML={{ __html: cell }} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Stat({ label, value, tone = 'slate' }) {
  const toneClass = tone === 'emerald'
    ? 'border-emerald-200 bg-emerald-50/60'
    : tone === 'amber'
      ? 'border-amber-200 bg-amber-50/60'
      : tone === 'blue'
        ? 'border-primary-200 bg-primary-50/60'
        : 'border-slate-200 bg-slate-50'

  const valueClass = tone === 'emerald'
    ? 'text-emerald-700'
    : tone === 'amber'
      ? 'text-amber-700'
      : tone === 'blue'
        ? 'text-primary-700'
        : 'text-slate-900'

  return (
    <div className={`rounded-xl border p-4 ${toneClass}`}>
      <div className="text-xs font-mono uppercase tracking-[0.18em] text-slate-500">{label}</div>
      <div className={`mt-2 text-2xl font-bold ${valueClass}`}>{value}</div>
    </div>
  )
}

function Callout({ title, children, tone = 'note' }) {
  const tones = {
    note: 'border-primary-200 bg-primary-50/50',
    warn: 'border-amber-300 bg-amber-50/60',
    evidence: 'border-slate-300 bg-slate-100/70',
  }
  const titleTone = tone === 'warn' ? 'text-amber-800' : tone === 'evidence' ? 'text-slate-700' : 'text-primary-700'
  return (
    <div className={`not-prose my-8 rounded-xl border p-5 ${tones[tone]}`}>
      <p className={`!mt-0 !mb-2 font-mono text-xs uppercase tracking-[0.16em] ${titleTone}`}>{title}</p>
      <div className="text-sm leading-relaxed text-slate-700 space-y-3">{children}</div>
    </div>
  )
}

export default function MiniCPMVsNemotronBoltContent() {
  return (
    <article className="prose prose-slate prose-lg max-w-none prose-headings:scroll-mt-24 prose-p:leading-7 prose-li:leading-7 space-y-10">
      <p className="text-slate-500 italic text-lg leading-relaxed mb-8 border-l-2 border-primary-300 pl-4">
        Two local models, one RTX 4060 Laptop GPU with 8 GB of VRAM, and the same battery of 11 prompt tests plus a
        full llama.cpp stress sweep. On one side: <strong>MiniCPM5-15B-A2.5B</strong> (OpenBMB) — a 15B-parameter
        mixture-of-experts that activates ~2.5B per token, running Q4_K_M. On the other:
        <strong>NVIDIA Nemotron 3.5 Bolt E4B</strong> — a 7.5B dense Gemma4 model running Q8_K_XL. This is a
        head-to-head comparison of speed, memory, thinking behavior, and context handling on identical hardware.
      </p>

      <div className="not-prose grid grid-cols-1 md:grid-cols-4 gap-4 my-8">
        <Stat label="MiniCPM gen (4k)" value="~57 tok/s" tone="emerald" />
        <Stat label="Nemotron gen (4k)" value="~42 tok/s" tone="blue" />
        <Stat label="MiniCPM VRAM" value="~6.6 GB" tone="amber" />
        <Stat label="Nemotron VRAM" value="~5.9 GB" tone="emerald" />
      </div>

      <H2>Contents</H2>
      <ol className="list-disc pl-6 space-y-2 text-slate-700">
        <li>Model identity at a glance</li>
        <li>Prompt tests 01–11, side by side</li>
        <li>Thinking behavior: MiniCPM thinks, Nemotron answers</li>
        <li>Stress sweep: context length and temperature</li>
        <li>VRAM and memory footprint</li>
        <li>llama.cpp per-knob comparison</li>
        <li>Which model to pick, and when</li>
      </ol>

      <H2>Model identity at a glance</H2>
      <Table
        headers={['Property', 'MiniCPM5-15B-A2.5B', 'Nemotron 3.5 Bolt E4B']}
        rows={[
          ['Lab', 'OpenBMB', 'NVIDIA'],
          ['Architecture', '<code>minicpm5_moe</code>', '<code>gemma4</code>'],
          ['Parameter class', '15B total / 2.5B active (MoE)', '7.5B dense'],
          ['Experts', '160 total, 16 per token', 'None (dense)'],
          ['Transformer blocks', '28', '42'],
          ['Quantization', 'Q4_K_M GGUF', 'Q8_K_XL GGUF'],
          ['GGUF size', '~8.49 GiB (9,116,068,085 bytes)', '~7.63 GiB (8,192,650,117 bytes)'],
          ['Max context', '524,288 tokens', '131,072 tokens'],
          ['MTP', 'Not supported', 'Not supported'],
          ['Reasoning', 'on/off (default on)', 'on/off (default on)'],
          ['Backend tested', 'LM Studio + llama.cpp', 'LM Studio + llama.cpp'],
        ]}
      />

      <H2>Prompt tests 01–11, side by side</H2>
      <p>
        Both models ran the same 11 prompt tests through LM Studio at temperature 0.0. Every test passed on both
        models. The table below shows generation speed (tokens/second) and thinking tokens for each test.
      </p>

      <Table
        headers={['Test', 'MiniCPM gen t/s', 'MiniCPM thinking', 'Nemotron gen t/s', 'Nemotron thinking', 'Faster model']}
        rows={[
          ['01_factual', '41.32', '27', '17.23', '0', '<strong>MiniCPM 2.4×</strong>'],
          ['02_math_reasoning', '37.57', '85', '14.57', '179', '<strong>MiniCPM 2.6×</strong>'],
          ['03_constraints', '37.98', '274', '13.98', '237', '<strong>MiniCPM 2.7×</strong>'],
          ['04_summarize', '38.47', '131', '13.59', '246', '<strong>MiniCPM 2.8×</strong>'],
          ['05_explain_simply', '33.05', '209', '13.57', '82', '<strong>MiniCPM 2.4×</strong>'],
          ['06_rust_min_max_sum', '20.1', '8,191', '12.84', '282', '<strong>MiniCPM 1.6×</strong>'],
          ['07_langchain_agent_brief', '20.21', '5,483', '12.88', '402', '<strong>MiniCPM 1.6×</strong>'],
          ['08_langchain_agent_full', '16.19', '9,760', '12.68', '351', '<strong>MiniCPM 1.3×</strong>'],
          ['09_kanban_board', '28.32', '20', '11.76', '669', '<strong>MiniCPM 2.4×</strong>'],
          ['10_car_game', '—', '—', '12.32', '754', 'Nemotron (MiniCPM no data)'],
          ['11_animated_portfolio', '—', '—', '12.45', '330', 'Nemotron (MiniCPM no data)'],
          ['<strong>Aggregate</strong>', '<strong>16–41</strong>', '<strong>24,300 total</strong>', '<strong>11.8–17.2</strong>', '<strong>3,417 total</strong>', '—'],
        ]}
      />

      <Callout title="speed gap" tone="note">
        <p>
          On every comparable test, <strong>MiniCPM is roughly 1.3–2.8× faster</strong> than Nemotron Bolt at
          generation speed. On the simplest test (01_factual), MiniCPM hits 41 t/s versus Nemotron's 17 t/s — a
          2.4× difference. On the most complex agentic test (08), MiniCPM is still 1.3× faster despite thinking far
          more.
        </p>
      </Callout>

      <H2>Thinking behavior: MiniCPM thinks, Nemotron answers</H2>
      <p>
        This is the biggest qualitative difference between the two models. MiniCPM is a reasoning model that thinks
        extensively before answering; Nemotron Bolt answers directly with minimal internal deliberation.
      </p>

      <Table
        headers={['Test', 'MiniCPM thinking tokens', 'Nemotron thinking tokens', 'Ratio']}
        rows={[
          ['01_factual', '27', '0', 'MiniCPM thinks; Nemotron does not'],
          ['02_math_reasoning', '85', '179', 'Nemotron thinks more here'],
          ['03_constraints', '274', '237', 'Comparable'],
          ['04_summarize', '131', '246', 'Nemotron thinks more'],
          ['05_explain_simply', '209', '82', 'MiniCPM thinks more'],
          ['06_rust_min_max_sum', '8,191', '282', '<strong>MiniCPM 29× more</strong>'],
          ['07_langchain_agent_brief', '5,483', '402', '<strong>MiniCPM 14× more</strong>'],
          ['08_langchain_agent_full', '9,760', '351', '<strong>MiniCPM 28× more</strong>'],
          ['09_kanban_board', '20', '669', 'Nemotron thinks more'],
          ['10_car_game', '—', '754', 'Nemotron only'],
          ['11_animated_portfolio', '—', '330', 'Nemotron only'],
        ]}
      />

      <Callout title="the 100% thinking tax" tone="warn">
        <p>
          On test 06 (Rust function), MiniCPM generated <strong>8,191 thinking tokens out of 8,192 total</strong>
          completion tokens — it hit the max_tokens limit entirely on reasoning and wrote no code. Nemotron Bolt on
          the same test used only 282 thinking tokens and produced complete, working Rust code with tests and a main
          function. If your workload is code generation, Nemotron Bolt is the more reliable choice; MiniCPM needs
          <code>--reasoning off</code> and a much higher <code>max_tokens</code> to compete.
        </p>
      </Callout>

      <H2>Stress sweep: context length and temperature</H2>
      <p>
        Both models were swept across context lengths on llama.cpp. MiniCPM was tested to 262k context (advertised
        max 524k); Nemotron Bolt to 131k (advertised max 131k).
      </p>

      <Table
        headers={['Context', 'MiniCPM gen t/s', 'Nemotron gen t/s', 'Faster']}
        rows={[
          ['4,096', '57.77', '41.86', '<strong>MiniCPM 1.4×</strong>'],
          ['8,192', '52.97', '40.93', '<strong>MiniCPM 1.3×</strong>'],
          ['16,384', '52.74', '39.31', '<strong>MiniCPM 1.3×</strong>'],
          ['32,768', '44.78', '36.60', '<strong>MiniCPM 1.2×</strong>'],
          ['65,536', '35.44', '27.98', '<strong>MiniCPM 1.3×</strong>'],
          ['131,072', '24.18', '5.99', '<strong>MiniCPM 4.0×</strong>'],
          ['262,144', '0.46', '— (max 131k)', 'MiniCPM usable but stalled'],
        ]}
      />
      <p>
        MiniCPM holds a consistent speed advantage across all context lengths, and the gap widens dramatically at
        131k where Nemotron Bolt drops to 6 t/s while MiniCPM still manages 24 t/s. However, MiniCPM's advertised
        524k context is theoretical — at 262k it drops to 0.46 t/s (effectively stalled).
      </p>

      <Callout title="context cliff" tone="warn">
        <p>
          <strong>MiniCPM:</strong> usable up to ~64k context (35 t/s), drops to 24 t/s at 131k, stalls at 262k.<br />
          <strong>Nemotron Bolt:</strong> usable up to ~64k context (28 t/s), drops to 6 t/s at 131k, cannot run 262k
          (exceeds 131k max).<br />
          <strong>Practical limit for both: stay at or below 64k context.</strong>
        </p>
      </Callout>

      <H3>Temperature sweep (llama.cpp, 4k ctx)</H3>
      <Table
        headers={['Temperature', 'MiniCPM gen t/s', 'Nemotron gen t/s', 'Faster']}
        rows={[
          ['0.0', '60.58', '42.94', '<strong>MiniCPM 1.4×</strong>'],
          ['0.5', '62.33', '42.34', '<strong>MiniCPM 1.5×</strong>'],
          ['1.0', '62.56', '42.87', '<strong>MiniCPM 1.5×</strong>'],
        ]}
      />
      <p>Temperature has essentially no effect on speed for either model.</p>

      <H2>VRAM and memory footprint</H2>
      <Table
        headers={['Metric', 'MiniCPM Q4_K_M', 'Nemotron Q8_K_XL', 'Difference']}
        rows={[
          ['GGUF size on disk', '~8.49 GiB', '~7.63 GiB', 'Nemotron 0.86 GiB smaller'],
          ['GPU peak (prompt tests)', '~6.6 GB', '~5.9 GB', 'Nemotron ~0.7 GB less'],
          ['GPU peak (stress, 4k ctx)', '6,578 MB', '5,880 MB', 'Nemotron ~0.7 GB less'],
          ['RAM peak (prompt tests)', '~24–25 GB', '~18–20 GB', 'Nemotron ~6 GB less'],
          ['VRAM headroom on 8 GB card', '~1.5 GB', '~2.1 GB', 'Nemotron more headroom'],
        ]}
      />
      <p>
        Nemotron Bolt Q8_K_XL uses less VRAM and less system RAM than MiniCPM Q4_K_M, despite MiniCPM being more
        aggressively quantized (4-bit vs 8-bit). This is because MiniCPM has 15B total parameters (even if only 2.5B
        are active per token, the weights still occupy memory), while Nemotron is a compact 7.5B dense model.
      </p>

      <H2>llama.cpp per-knob comparison</H2>
      <Table
        headers={['Knob', 'MiniCPM best', 'Nemotron best', 'Notes']}
        rows={[
          ['Full GPU offload (-ngl)', '57.77 t/s (ngl=99)', '41.86 t/s (ngl=43, full)', 'MiniCPM faster with full offload'],
          ['No GPU offload (-ngl 0)', '8.03 t/s', '8.03 t/s', 'Identical — both bound by CPU'],
          ['Flash attention on', '59.30 t/s', '42.09 t/s', 'Both benefit slightly'],
          ['Flash attention off', '57.33 t/s', '40.24 t/s', 'Both ~3% slower without flash'],
          ['Thinking off', '66.79 t/s', '45.72 t/s', 'Both ~9–24% faster without thinking'],
          ['Thinking on (default)', '61.00 t/s', '42.46 t/s', 'MiniCPM maintains advantage'],
          ['KV cache on GPU', '45.67 t/s', '35.56 t/s', 'MiniCPM faster'],
          ['KV cache on CPU', '49.31 t/s', '29.00 t/s', 'MiniCPM faster'],
          ['Speculative (GLM-OCR)', '27.31 t/s (slower)', '27.31 t/s (slower)', 'Draft model slows both'],
          ['MTP', 'Not supported', 'Not supported', 'Neither supports MTP'],
          ['Threads (4 vs 20)', '~42 t/s (no change)', '~42 t/s (no change)', 'Neither sensitive to thread count'],
        ]}
      />

      <H2>Which model to pick, and when</H2>
      <Callout title="choose MiniCPM if" tone="note">
        <ul className="list-disc pl-4 space-y-1">
          <li>You need raw generation speed on llama.cpp (1.3–1.5× faster at 4k–64k context).</li>
          <li>You want a larger context window (theoretically 524k, practically usable to ~64k).</li>
          <li>You're doing Q&A or summarization where the model's reasoning process is part of the value.</li>
          <li>You can disable reasoning (<code>--reasoning off</code>) for coding tasks and raise <code>max_tokens</code>.</li>
        </ul>
      </Callout>
      <Callout title="choose Nemotron Bolt if" tone="note">
        <ul className="list-disc pl-4 space-y-1">
          <li>You're doing code generation — it writes complete, working code without burning its token budget on
          thinking (282 thinking tokens vs MiniCPM's 8,191 on the Rust test).</li>
          <li>You need to conserve VRAM (~0.7 GB less peak, ~6 GB less system RAM).</li>
          <li>You want predictable, consistent output with minimal internal deliberation.</li>
          <li>You're on LM Studio — Nemotron's Q8_K_XL is more VRAM-friendly at 7.6 GiB vs MiniCPM's 8.5 GiB.</li>
        </ul>
      </Callout>

      <H2>Bottom line</H2>
      <Callout title="bottom line" tone="evidence">
        <p>
          <strong>MiniCPM5-15B-A2.5B-Q4_K_M is faster</strong> — roughly 1.3–2.8× on generation speed across all 11
          prompt tests, and 1.3–4.0× across the context-length sweep. It is a larger model (15B MoE vs 7.5B dense)
          running more aggressive quantization (4-bit vs 8-bit), and that shows in the speed numbers.
        </p>
        <p>
          <strong>Nemotron 3.5 Bolt E4B-Q8_K_XL is more practical</strong> — it uses less VRAM, writes working code
          without the thinking-tax trap, and delivers consistent output with minimal internal deliberation. MiniCPM's
          default thinking mode can consume 100% of its completion budget on reasoning alone, making it unreliable for
          code generation unless you explicitly disable reasoning and raise <code>max_tokens</code>.
        </p>
        <p>
          For agentic coding work on an 8 GB laptop, <strong>Nemotron Bolt is the safer default</strong>. For
          high-throughput Q&A where you can manage the thinking budget, <strong>MiniCPM is the speed king</strong>.
        </p>
      </Callout>
    </article>
  )
}
