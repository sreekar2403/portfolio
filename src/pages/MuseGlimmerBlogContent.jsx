const BASE = import.meta.env.BASE_URL || '/'

function Stat({ label, value, tone = 'slate', compact = false }) {
  const toneClass = tone === 'emerald'
    ? 'border-emerald-200 bg-emerald-50/60'
    : tone === 'amber'
      ? 'border-amber-200 bg-amber-50/60'
      : tone === 'violet'
        ? 'border-violet-200 bg-violet-50/60'
        : tone === 'blue'
          ? 'border-primary-200 bg-primary-50/60'
          : 'border-slate-200 bg-slate-50'
  const valueClass = tone === 'emerald'
    ? 'text-emerald-700'
    : tone === 'amber'
      ? 'text-amber-700'
      : tone === 'violet'
        ? 'text-violet-700'
        : tone === 'blue'
          ? 'text-primary-700'
          : 'text-slate-900'
  return (
    <div className={`rounded-xl border p-4 ${toneClass}`}>
      <div className="text-xs font-mono uppercase tracking-[0.18em] text-slate-500">{label}</div>
      <div className={`mt-2 font-bold ${compact ? 'text-lg' : 'text-2xl'} ${valueClass}`}>{value}</div>
    </div>
  )
}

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

function Callout({ title, children, tone = 'note' }) {
  const tones = {
    note: 'border-violet-200 bg-violet-50/50',
    warn: 'border-amber-300 bg-amber-50/60',
    evidence: 'border-slate-300 bg-slate-100/70',
  }
  const titleTone = tone === 'warn' ? 'text-amber-800' : tone === 'evidence' ? 'text-slate-700' : 'text-violet-700'
  return (
    <div className={`not-prose my-8 rounded-xl border p-5 ${tones[tone]}`}>
      <p className={`!mt-0 !mb-2 font-mono text-xs uppercase tracking-[0.16em] ${titleTone}`}>{title}</p>
      <div className="text-sm leading-relaxed text-slate-700 space-y-3">{children}</div>
    </div>
  )
}

function Code({ children, caption }) {
  return (
    <div className="not-prose my-6">
      <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 text-xs overflow-x-auto font-mono leading-relaxed whitespace-pre-wrap">
        {children}
      </pre>
      {caption && (
        <p className="mt-2 font-mono text-xs text-slate-500">{caption}</p>
      )}
    </div>
  )
}

/* Horizontal bar chart (SVG, data-only — every value is labelled) */
function BarChart({ title, unit, data, color = '#7c3aed', suffix = '' }) {
  const max = Math.max(...data.map((d) => d.value))
  const W = 760
  const rowH = 34
  const labelW = 150
  const valW = 110
  const chartW = W - labelW - valW
  const H = data.length * rowH + 8
  return (
    <figure className="not-prose my-8">
      <div className="rounded-xl border border-slate-200 bg-white p-4 md:p-5">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-500 mb-3">
          {title} · {unit}
        </p>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={title}>
          {data.map((d, i) => {
            const bw = Math.max(2, (d.value / max) * chartW)
            const y = i * rowH + 4
            return (
              <g key={i}>
                <text x={labelW - 10} y={y + 17} textAnchor="end" fontSize="13" fill="#475569" fontFamily="monospace">
                  {d.label}
                </text>
                <rect x={labelW} y={y + 3} width={chartW} height={16} rx={4} fill="#f1f5f9" />
                <rect x={labelW} y={y + 3} width={bw} height={16} rx={4} fill={d.color || color} opacity={d.opacity ?? 0.9} />
                <text x={labelW + bw + 10} y={y + 17} fontSize="13" fontWeight="600" fill="#0f172a" fontFamily="monospace">
                  {d.display ?? `${d.value}${suffix}`}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </figure>
  )
}

/* Stacked thinking-vs-answer chart */
function ThinkingStack({ data }) {
  const W = 760
  const rowH = 34
  const labelW = 150
  const valW = 90
  const chartW = W - labelW - valW
  const H = data.length * rowH + 8
  return (
    <figure className="not-prose my-8">
      <div className="rounded-xl border border-slate-200 bg-white p-4 md:p-5">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-slate-500 mb-1">
          Completion tokens: thinking (violet) vs visible answer (slate)
        </p>
        <p className="font-mono text-[11px] text-slate-400 mb-3">
          Accepted turn per test · label = thinking share of completion
        </p>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Thinking share per test">
          {data.map((d, i) => {
            const total = d.thinking + d.answer
            const tw = (d.thinking / total) * chartW
            const aw = chartW - tw
            const y = i * rowH + 4
            return (
              <g key={i}>
                <text x={labelW - 10} y={y + 17} textAnchor="end" fontSize="13" fill="#475569" fontFamily="monospace">
                  {d.label}
                </text>
                <rect x={labelW} y={y + 3} width={tw} height={16} rx={4} fill="#7c3aed" opacity={0.9} />
                <rect x={labelW + tw} y={y + 3} width={aw} height={16} rx={4} fill="#cbd5e1" />
                <text x={labelW + chartW + 10} y={y + 17} fontSize="13" fontWeight="600" fill="#0f172a" fontFamily="monospace">
                  {`${Math.round((d.thinking / total) * 100)}%`}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </figure>
  )
}

/* Live demo embed of a model-generated artifact (extracted verbatim from the raw outputs) */
function DemoFrame({ title, src, height = 620, note }) {
  return (
    <figure className="not-prose my-8">
      <div className="rounded-xl border border-slate-300 overflow-hidden bg-slate-950 shadow-lg">
        <div className="flex items-center justify-between gap-3 bg-slate-900 px-4 py-2.5">
          <span className="font-mono text-xs text-slate-300 truncate">{title}</span>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="shrink-0 font-mono text-xs text-violet-300 hover:text-violet-200 underline underline-offset-2"
          >
            Open fullscreen ↗
          </a>
        </div>
        <iframe
          title={title}
          src={src}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-modals"
          className="block w-full bg-black"
          style={{ height }}
        />
      </div>
      {note && (
        <figcaption className="mt-3 text-center text-sm text-slate-500 font-mono leading-relaxed">{note}</figcaption>
      )}
    </figure>
  )
}

const RUST_CODE = [
  '/// Computes the minimum, maximum, and sum of the values in `numbers`.',
  '///',
  '/// Returns `None` if `numbers` is empty, since there is no minimum or maximum.',
  '/// Otherwise, returns `Some((min, max, sum))`.',
  '///',
  '/// # Examples',
  '///',
  '/// let result = min_max_sum(vec![3, 1, 4, 1, 5, 9, 2, 6]);',
  '/// assert_eq!(result, Some((1, 9, 31)));',
  '///',
  '/// // Empty input has no min/max',
  '/// assert_eq!(min_max_sum(vec![]), None);',
  'pub fn min_max_sum(numbers: Vec<i64>) -> Option<(i64, i64, i64)> {',
  '    let min = numbers.iter().copied().min()?;',
  '    let max = numbers.iter().copied().max()?;',
  '    let sum: i64 = numbers.iter().copied().sum();',
  '',
  '    Some((min, max, sum))',
  '}',
].join('\n')

export default function MuseGlimmerBlogContent() {
  return (
    <article className="prose prose-slate prose-lg max-w-none prose-headings:scroll-mt-24 prose-p:leading-7 prose-li:leading-7 space-y-10">
      <p className="text-slate-500 italic text-lg leading-relaxed mb-8 border-l-2 border-violet-300 pl-4">
        Muse Glimmer 1.5 (Meta, <code>meta/muse-glimmer-1.5</code> in LM Studio; GGUF{' '}
        <code>Muse-Glimmer-1.5-30B-INT4-Q4_K</code> in llama.cpp) is a <strong>dense 28B</strong> reasoning model run
        quantized to INT4 on an RTX 4060 Laptop GPU with 8 GB of VRAM. This post publishes everything: all 11 prompt
        tests with exact per-token metrics including the failed first attempts and rescue turns, a full 56-cell
        llama.cpp stress sweep, and the three web artifacts the model produced — with the car game and the LUMINA
        portfolio embedded below as <strong>live, playable demos</strong>, extracted byte-for-byte from its raw
        output. The headline finding is not speed (a flat ~2.9 tok/s everywhere) but the <em>thinking tax</em>: on
        small token budgets the model spent 93–99.9% of its completion thinking and emitted nothing at all — and on
        large budgets, given one explicit instruction not to draft in its head, it shipped complete apps.
      </p>

      <div className="not-prose grid grid-cols-1 md:grid-cols-4 gap-4 my-8">
        <Stat label="Prompt tests (final)" value="11 / 11 ok" tone="violet" />
        <Stat label="Generation speed" value="2.64–2.97 tok/s" tone="amber" />
        <Stat label="Thinking share, attempts" value="84–99.9% of completion" tone="amber" />
        <Stat label="Verdict" value="Correct, complete, very slow" compact />
      </div>

      <H2>Contents</H2>
      <ol className="list-disc pl-6 space-y-2 text-slate-700">
        <li>Test environment and methodology</li>
        <li>Model identity and runtime behaviour</li>
        <li>Prompt tests 01–11 with exact metrics (including failed attempts)</li>
        <li>The thinking tax: four truncations and the rescue-turn pattern</li>
        <li>Deep dive: the car game and the LUMINA portfolio (live demos)</li>
        <li>Observations: correctness, code quality, and artifact audits</li>
        <li>Stress sweep (llama.cpp): context, temperature, thinking effort, every knob</li>
        <li>Recommended settings for both backends</li>
        <li>Limitations and what the data cannot say</li>
      </ol>

      <H2>Test environment and methodology</H2>
      <p>
        Prompt tests ran on <strong>22 December 2026</strong> through the LM Studio developer API
        (<code>http://127.0.0.1:1234/v1</code>, model <code>meta/muse-glimmer-1.5</code>). The stress sweep ran on{' '}
        <strong>21 December 2026</strong> through a spawned llama-server (port 8099) using the INT4-Q4_K GGUF, 3
        repetitions per cell, 56 cells total. Every number in this post comes from <code>results.json</code>,{' '}
        <code>stress.json</code>, and the <code>raw/</code> transcripts in the Evalgate results folder — nothing is
        estimated by me.
      </p>
      <Table
        headers={['Parameter', 'Value']}
        rows={[
          ['Hardware', 'NVIDIA GeForce RTX 4060 Laptop GPU (8,188 MB VRAM), 32,395 MB system RAM'],
          ['OS / Python', 'Windows 10 (AMD64) · Python 3.11.15'],
          ['Prompt backend', 'LM Studio, temperature 0.0, default max_tokens 1024'],
          ['max_tokens overrides', '04/05 = 4096 · 06 = 8192 · 07/08 = 16384 · 09/10/11 = 32768'],
          ['Stress backend', 'llama-server (llama.cpp), port 8099, --no-context-shift, 3 reps/cell'],
          ['gen t/s definition', 'estimated from (wall time − TTFT), i.e. thinking tokens count as generation'],
          ['prefill t/s definition', 'estimated from TTFT (includes queue + network)'],
          ['Thinking tokens', 'LM Studio reports them (reasoning_tokens); llama.cpp stress does not split them out'],
          ['Stress calibration', '365 fixed prompt tokens; probe blocks measured at 20 tokens/block'],
        ]}
      />
      <p>
        One methodological note matters for everything below: because <code>gen t/s</code> is derived from wall time,
        a model that thinks for 8 minutes and answers in one sentence still reports ~2.9 tok/s. The speed numbers
        here measure <em>token throughput including reasoning</em>, not time-to-useful-answer. Time-to-answer is the
        wall column, and it is brutal.
      </p>

      <H2>Model identity and runtime</H2>
      <Table
        headers={['Property', 'Value']}
        rows={[
          ['GGUF file', '<code>Muse-Glimmer-1.5-30B-INT4-Q4_K.gguf</code>'],
          ['Architecture', '<code>muse-glimmer</code> · 52 transformer blocks'],
          ['Parameters', '28B, <strong>dense</strong> (<code>is_moe: false</code>, no experts)'],
          ['GGUF size', '15,686,294,306 bytes (~14.61 GiB)'],
          ['Advertised context', '1,048,576 tokens (1M) — see the stress sweep for what that means in practice'],
          ['Reasoning levels', 'off / on / low / medium / high / xhigh (default: on)'],
          ['Chat template', 'supports reasoning effort: low, medium, high, xhigh'],
          ['MTP', 'No usable MTP head — server never healthy within 240 s (see spec sweep)'],
          ['Draft model (working)', 'GLM-OCR-f16 (loads; slower — see spec sweep)'],
          ['Draft models (failing)', 'Qwen3.8-27B-DFlash2-Q8_0, Qwen3.8-27B-pi-lora-F16 (never healthy)'],
        ]}
      />
      <Callout title="dense 28B on 8 GB — the defining constraint" tone="evidence">
        <p>
          At INT4 the weights alone are ~14.6 GiB against 8,188 MB of VRAM, so both backends spill most of the model
          to system RAM. LM Studio peaks at <strong>7,846–7,942 MB GPU</strong> across the prompt tests (within
          ~250 MB of the physical limit) with 27–30 GB RAM in use, while llama.cpp’s <code>--fit</code> split peaks
          at 6.6–6.9 GB. Mean GPU utilisation sits at only 23–28% in LM Studio (peaks of 85–100%) — the GPU is
          frequently idle waiting on the CPU/RAM side of the split. That, more than anything, is why generation is
          pinned near 2.9 tok/s no matter which knob you turn.
        </p>
      </Callout>

      <H2>Prompt tests 01–11: every test, every attempt</H2>
      <p>
        All 11 tests eventually completed with status <code>ok</code> and a final answer. But four of them (04, 05,
        09, 11) failed their first attempt by exhausting the token budget inside their own thinking, and needed a
        second, rescue turn. The table below shows the <strong>accepted (final) turn</strong> for each test; the
        failed attempts are documented in the thinking-tax section and in each test’s notes.
      </p>

      <Table
        headers={['Test', 'TTFT (ms)', 'Wall (s)', 'gen t/s', 'prefill t/s', 'Prompt tok', 'Completion tok', 'Thinking tok', 'Finish']}
        rows={[
          ['01_factual', '3,102', '100.7', '2.90', '52.87', '164', '283', '266', 'stop'],
          ['02_math_reasoning', '2,758', '189.7', '2.94', '71.07', '196', '549', '516', 'stop'],
          ['03_constraints', '2,526', '307.3', '2.97', '78.00', '197', '905', '857', 'stop'],
          ['04_summarize', '3,675', '249.8', '2.90', '97.14', '357', '713', '639', 'stop (turn 2)'],
          ['05_explain_simply', '4,827', '296.5', '2.91', '47.86', '231', '848', '760', 'stop (turn 2)'],
          ['06_rust_min_max_sum', '2,878', '1,010.2', '2.87', '63.60', '183', '2,891', '2,675', 'stop'],
          ['07_langchain_agent_brief', '2,909', '1,931.5', '2.79', '62.56', '182', '5,383', '3,694', 'stop'],
          ['08_langchain_agent_full', '3,810', '4,391.0', '2.65', '144.36', '550', '11,605', '5,592', 'stop'],
          ['09_kanban_board', '7,139', '1,994.2', '2.73', '150.03', '1,071', '5,421', '42', 'stop (turn 2)'],
          ['10_car_game', '5,856', '7,004.3', '2.64', '177.08', '1,037', '18,507', '6,439', 'stop'],
          ['11_animated_portfolio', '9,302', '3,812.6', '2.67', '157.60', '1,466', '10,136', '37', 'stop (turn 2)'],
        ]}
      />
      <p>
        Totals for the accepted turns alone: <strong>57,241 completion tokens</strong>, of which{' '}
        <strong>21,517 (37.6%) were thinking tokens</strong>, and <strong>21,288 seconds (5 h 55 min)</strong> of
        wall time. Including the four failed first attempts (350.7 s + 349.4 s + 6,161.6 s + 6,160.2 s), the full
        prompt suite consumed <strong>34,310 seconds — 9 hours 32 minutes</strong> — of continuous generation. The
        car game alone took 1 h 57 min in a single turn.
      </p>

      <BarChart
        title="Generation speed per prompt test (accepted turn)"
        unit="tok/s incl. thinking"
        data={[
          { label: '01 factual', value: 2.9, display: '2.90' },
          { label: '02 math', value: 2.94, display: '2.94' },
          { label: '03 constraints', value: 2.97, display: '2.97' },
          { label: '04 summarize', value: 2.9, display: '2.90' },
          { label: '05 explain', value: 2.91, display: '2.91' },
          { label: '06 rust', value: 2.87, display: '2.87' },
          { label: '07 langchain brief', value: 2.79, display: '2.79' },
          { label: '08 langchain full', value: 2.65, display: '2.65' },
          { label: '09 kanban', value: 2.73, display: '2.73' },
          { label: '10 car game', value: 2.64, display: '2.64' },
          { label: '11 portfolio', value: 2.67, display: '2.67' },
        ]}
      />
      <p>
        The spread is only <strong>2.64–2.97 tok/s (±6%)</strong> across an 11-word answer and a 40,000-character
        game. Throughput is a hardware constant here (dense 28B spilling off an 8 GB card), not a workload variable.
        What changes by orders of magnitude is how many tokens the model chooses to spend before — and while —
        answering, which is the wall-time column.
      </p>

      <BarChart
        title="Wall time per prompt test (accepted turn)"
        unit="minutes"
        color="#0f766e"
        data={[
          { label: '01 factual', value: 1.68, display: '1.7 min' },
          { label: '02 math', value: 3.16, display: '3.2 min' },
          { label: '03 constraints', value: 5.12, display: '5.1 min' },
          { label: '04 summarize', value: 4.16, display: '4.2 min' },
          { label: '05 explain', value: 4.94, display: '4.9 min' },
          { label: '06 rust', value: 16.84, display: '16.8 min' },
          { label: '07 langchain brief', value: 32.19, display: '32.2 min' },
          { label: '08 langchain full', value: 73.18, display: '73.2 min' },
          { label: '09 kanban', value: 33.24, display: '33.2 min' },
          { label: '10 car game', value: 116.74, display: '116.7 min' },
          { label: '11 portfolio', value: 63.54, display: '63.5 min' },
        ]}
      />

      <H3>Test 01 — factual</H3>
      <p><strong>Prompt:</strong> <code>What is the capital of Australia? Answer in one sentence.</code></p>
      <p><strong>Response:</strong> <code>The capital of Australia is Canberra.</code> Correct, exactly one sentence.</p>
      <p>
        <strong>Thinking (266 tokens, 1,276 chars):</strong> the internal trace re-derives the answer, then spends
        most of its length re-checking that the output must be one sentence with no preamble — for a five-word
        answer. Total cost: 283 completion tokens and 100.7 seconds to say "Canberra".
      </p>

      <H3>Test 02 — math reasoning</H3>
      <p><strong>Prompt:</strong> the 17-sheep trick question; reasoning under 50 words, final line starting with <code>ANSWER:</code>.</p>
      <Code caption="Muse Glimmer output — correct answer, format obeyed">
        {`All but 9 run away means 9 stay behind. Therefore 9 sheep are left.\n\nANSWER: 9`}
      </Code>
      <p><strong>Thinking (516 tokens):</strong> parses "all but 9", counts its own draft words twice, and confirms the ANSWER: format. Correct.</p>

      <H3>Test 03 — constraints</H3>
      <p><strong>Prompt:</strong> exactly three bullets about walking benefits; each under 12 words; no bullet may contain "the"; response must start with <code>WALKING:</code>.</p>
      <Code caption="Muse Glimmer output — all four constraints met">
        {`WALKING:\n- Improves heart health and lowers blood pressure\n- Boosts mood, reduces stress, sharpens mental clarity\n- Strengthens muscles, bones, joints while burning calories`}
      </Code>
      <p><strong>Thinking (857 tokens):</strong> drafts bullets, counts words per bullet, and explicitly worries about the substring "the" hiding inside other words. All constraints met — but 857 of 905 completion tokens (94.7%) were thinking.</p>

      <H3>Test 04 — summarize</H3>
      <p>
        <strong>Prompt:</strong> summarize the four-sentence photosynthesis paragraph in exactly two sentences
        (max_tokens 4096). <strong>Attempt 1 failed:</strong> 1,024 completion tokens (955 thinking, 93.3%), finish{' '}
        <code>length</code>, cut off mid-second-sentence after 350.7 s. <strong>Turn 2</strong> (rescue prompt noting
        the truncation) produced the complete two sentences in 713 tokens (639 thinking) — correct and faithful:
      </p>
      <Code caption="Muse Glimmer output (turn 2)">
        {`Photosynthesis is the process by which green plants and some other organisms use sunlight, chlorophyll, and chloroplasts primarily in leaves to synthesize food from carbon dioxide and water, releasing oxygen as a byproduct. Nearly all life on Earth depends on photosynthesis or chemosynthesis as the foundation of energy flow in the food chain.`}
      </Code>

      <H3>Test 05 — explain simply</H3>
      <p>
        <strong>Prompt:</strong> explain a CPU cache to a 10-year-old in under 100 words (max_tokens 4096).{' '}
        <strong>Attempt 1 failed:</strong> 1,024 tokens (1,012 thinking, <strong>98.8%</strong>), finish <code>length</code>,
        visible answer = 15 characters ("Your computer's") after 349.4 s. <strong>Turn 2</strong> produced the full
        explanation (848 tokens, 760 thinking) — a desk-vs-bookshelf analogy in 68 words:
      </p>
      <Code caption="Muse Glimmer output (turn 2)">
        {`Imagine your brain is the CPU, super fast at thinking. Your desk is the cache — a small, close-by spot where you keep the books you use most often. Your bookshelf in another room is the main memory — bigger, but slower to walk to. The cache helps you work faster because you don't have to keep running to the bookshelf for the same book over and over.`}
      </Code>

      <H3>Test 06 — Rust min/max/sum</H3>
      <p><strong>Prompt:</strong> a Rust function taking <code>Vec&lt;i64&gt;</code> returning (min, max, sum) with iterators, doc comment and example (max_tokens 8192).</p>
      <p>
        Unlike MiniCPM (which burned all 8,192 tokens thinking and emitted no code), Muse Glimmer finished in one
        turn: 2,891 completion tokens (2,675 thinking, 92.5% — but the budget was enough). Note the idiomatic
        handling of the empty-vector edge case via <code>Option</code> and the <code>?</code> operator, and a
        doctest that actually asserts both branches:
      </p>
      <Code caption="Muse Glimmer output — complete and correct">{RUST_CODE}</Code>
      <p>The example math checks out: 3+1+4+1+5+9+2+6 = 31, min 1, max 9. Cost: 16.8 minutes of wall time for a 23-line function.</p>

      <H3>Test 07 — LangChain agent (brief)</H3>
      <p><strong>Prompt:</strong> <code>can you build a simple agentic project using langchain which can analyse user request, research, write a report and give it as a output file.</code></p>
      <p>
        <strong>Response:</strong> a complete LangGraph multi-agent project — Analyst → Researcher (DuckDuckGo) →
        Writer → Markdown file in <code>reports/</code> — with full project layout
        (<code>research_agent/main.py</code>, <code>agents/prompts.py</code>, <code>agents/workflow.py</code>,
        <code>tools/search_tool.py</code>, <code>tools/file_tool.py</code>), requirements, <code>.env</code>, run
        instructions with sample terminal output, and an extension menu (PDF export, Tavily, Streamlit UI,
        Groq/Ollama). 5,383 completion tokens (3,694 thinking, 68.6%), one turn, correct and runnable-shaped —
        though it silently chooses a LangGraph multi-agent design where the prompt said "simple".
      </p>

      <H3>Test 08 — LangChain agent (full spec)</H3>
      <p>
        <strong>Prompt:</strong> the strict variant — ReAct/Structured Chat agent, 3+ tools (web search, Wikipedia,
        Python REPL/calculator), exact 5-file structure (<code>simple-research-agent/main.py, agent.py, tools.py,
        requirements.txt, README.md</code>), CLI, error handling, and a 6-section report format. Output format
        mandated <code>=== file ===</code> fenced blocks for every file.
      </p>
      <p>
        <strong>Response:</strong> all five files complete and correctly labelled, ReAct agent with the three
        required tools, system prompt covering decompose → research → organise → write, CLI supporting
        <code> python main.py "query"</code>, <code>--interactive</code>, and <code>--output report.md</code>, plus
        an <code>.env</code> provider switch (OpenAI ↔ Ollama, temperature 0.1). 11,605 completion tokens (5,592
        thinking), finished cleanly in one turn after 73.2 minutes.
      </p>

      <H3>Test 09 — Kanban board</H3>
      <p>
        <strong>Prompt:</strong> drag-and-drop Kanban app (<code>kanban-board-app/index.html, css/style.css,
        js/app.js</code>): 4 colour-coded columns with live counters, native HTML5 drag-and-drop plus touch,
        full CRUD (FAB modal create, detail modal with history, inline edits, confirmed delete), localStorage
        persistence with a 5-task reset, search/priority/assignee filters, animations, responsive stacking, ARIA.
      </p>
      <p>
        <strong>Attempt 1 failed catastrophically:</strong> 16,384 completion tokens, of which{' '}
        <strong>16,364 (99.88%) were thinking</strong> — visible answer: <strong>zero characters</strong> after
        102.7 minutes. The rescue turn ("Do not draft the whole application in your thinking this time") flipped the
        behaviour completely: 5,421 completion tokens with only <strong>42 thinking tokens (0.8%)</strong>, and the
        full three files (18,912 chars) shipped in 33.2 minutes. The complete board is embedded live below —
        drag a card, add one with the + button; it persists in your browser.
      </p>
      <DemoFrame
        title="kanban-board-app — generated by Muse Glimmer 1.5 (turn 2), live"
        src={`${BASE}blog/muse_glimmer_15/kanban-board-app/index.html`}
        height={560}
        note="Verbatim files from the turn-2 response. localStorage persistence is scoped to this embedded origin's iframe storage."
      />

      <H3>Test 10 — Car racing game ("NEON RACER")</H3>
      <p>
        <strong>Prompt:</strong> complete browser car game (<code>car-racing-game/index.html, css/game.css,
        js/game.js, assets/</code>): 800×600 canvas, 60 FPS requestAnimationFrame, procedural Canvas cars, 3-lane
        scrolling road with trees, canvas speedometer, AI traffic with brake-light glow and 10px-tolerance
        collisions, momentum + smooth lane-sliding with block check, +10/s survival and +50/pass scoring, 3 lives
        with 2s ghost mode and screen shake, difficulty every 500m capped at 3000m, wind/explosion particles,
        Web Audio synthesized engine/screech/crash/ding, start/pause/game-over screens, touch controls,
        localStorage high score, neon <code>#0f0f23</code> styling, OOP Car/PlayerCar/Obstacle/Particle/Game.
      </p>
      <p>
        <strong>Result: succeeded in a single turn</strong> — the only large build that did. 18,507 completion
        tokens (6,439 thinking, 34.8%), 40,491 visible characters, 116.7 minutes. Files: <code>index.html</code>{' '}
        (3,787 B), <code>css/game.css</code> (6,637 B), <code>js/game.js</code> (28,219 B),{' '}
        <code>assets/README.md</code> (479 B). It ends with honest run instructions and a feature inventory that
        matches the code. <strong>Play it:</strong> Space or tap START RACE, arrows/WASD to drive, P pause, F FPS,
        M mute; on-screen buttons work on touch.
      </p>
      <DemoFrame
        title="NEON RACER — car-racing-game by Muse Glimmer 1.5, live demo"
        src={`${BASE}blog/muse_glimmer_15/car-game/index.html`}
        height={640}
        note="Verbatim files from the raw response (single turn). Click inside first so keyboard controls land on the game, not the page."
      />

      <H3>Test 11 — Animated portfolio ("LUMINA")</H3>
      <p>
        <strong>Prompt:</strong> single-page animated portfolio for fictional agency LUMINA (5 files): canvas
        particle constellation with mouse repulsion, 6rem gradient-shimmer title, typewriter tagline, glassmorphism
        nav, parallax "01" about with clip-path text reveals, 3D-tilt service cards with SVG draw-on-hover,
        horizontal scroll-snap work gallery, animated stat counters, floating-label contact form with morphing
        submit button, sticky-reveal footer, lerped custom cursor, split-screen loader, scroll progress bar,
        responsive rules and <code>prefers-reduced-motion</code> fallbacks. No libraries.
      </p>
      <p>
        <strong>Attempt 1 failed the same way as the Kanban board:</strong> 16,384 tokens, 16,374 thinking
        (99.94%), zero visible characters, 102.7 minutes gone. <strong>Turn 2</strong> with the same rescue
        instruction: 10,136 completion tokens with just <strong>37 thinking tokens</strong>, all five files
        complete (31,605 chars) in 63.5 minutes. Files: <code>index.html</code> (10,517 B),{' '}
        <code>css/main.css</code> (11,920 B), <code>css/animations.css</code> (1,467 B),{' '}
        <code>js/scrollAnimations.js</code> (2,953 B), <code>js/interactions.js</code> (4,259 B). Sections:
        hero, about, services, work, contact. Scroll through it live below — note the honest exception: the about
        team photo is the one external asset (an Unsplash URL placeholder) in an otherwise self-contained build.
        One flaw surfaced in my browser check (left as-is, since this demo is the model&apos;s verbatim output): the
        sticky footer reveal misfires — the footer logo and social row bleed through into the viewport mid-scroll
        over the services section instead of staying hidden until the end.
      </p>
      <DemoFrame
        title="LUMINA — lumina-animated-site by Muse Glimmer 1.5 (turn 2), live"
        src={`${BASE}blog/muse_glimmer_15/lumina-animated-site/index.html`}
        height={640}
        note="Verbatim files from the turn-2 response. Scroll inside the frame for counters, reveals and the contact form."
      />

      <H2>The thinking tax: four truncations and the rescue pattern</H2>
      <p>
        Muse Glimmer’s default reasoning mode is <em>exhaustive</em>: it re-derives trivial answers, enumerates
        interpretations, counts its own words, and second-guesses formatting — inside the thinking channel, where
        every token competes with the visible answer for the same budget. On the accepted turns of the small tests
        it spent 89–95% of completion tokens thinking. On four first attempts, thinking consumed the{' '}
        <em>entire</em> budget and the visible answer was truncated or empty:
      </p>
      <Table
        headers={['Attempt', 'Budget', 'Completion tok', 'Thinking tok', 'Thinking share', 'Visible answer', 'Finish']}
        rows={[
          ['04_summarize · turn 1', '4,096 (hit at 1,024*)', '1,024', '955', '93.3%', '340 chars, cut mid-sentence', 'length'],
          ['05_explain_simply · turn 1', '4,096 (hit at 1,024*)', '1,024', '1,012', '98.8%', '15 chars ("Your computer\'s")', 'length'],
          ['09_kanban_board · turn 1', '32,768 (hit at 16,384*)', '16,384', '16,364', '99.88%', '0 chars', 'length'],
          ['11_animated_portfolio · turn 1', '32,768 (hit at 16,384*)', '16,384', '16,374', '99.94%', '0 chars', 'length'],
        ]}
      />
      <p className="text-sm text-slate-500 -mt-4">
        *Turn-1 caps as recorded in the harness (the 1024 default / 16384 first-turn caps); the stage overrides raised
        later turns. Wall cost of the four failures: 12,022 seconds (~3 h 20 min) for zero usable output.
      </p>

      <ThinkingStack
        data={[
          { label: '01 factual', thinking: 266, answer: 17 },
          { label: '02 math', thinking: 516, answer: 33 },
          { label: '03 constraints', thinking: 857, answer: 48 },
          { label: '04 summarize', thinking: 639, answer: 74 },
          { label: '05 explain', thinking: 760, answer: 88 },
          { label: '06 rust', thinking: 2675, answer: 216 },
          { label: '07 langchain brief', thinking: 3694, answer: 1689 },
          { label: '08 langchain full', thinking: 5592, answer: 6013 },
          { label: '09 kanban', thinking: 42, answer: 5379 },
          { label: '10 car game', thinking: 6439, answer: 12068 },
          { label: '11 portfolio', thinking: 37, answer: 10099 },
        ]}
      />
      <p>
        The rescue turns are the most interesting behavioural data in this evaluation. Told explicitly that its
        reasoning had consumed the budget and instructed <em>"Do not draft the whole application in your thinking
        this time"</em>, the model collapsed its thinking from 16,364 → 42 tokens (Kanban) and 16,374 → 37 tokens
        (portfolio) and emitted the entire application as its visible answer. The capability was there all along —
        the default reasoning depth was simply pointed at the wrong target. Test 10 proves the complementary point:
        with a 32,768 budget and no truncation history it needed no rescue, thinking a measured 34.8% and shipping
        everything in one pass.
      </p>
      <Callout title="the budget rule this model teaches" tone="warn">
        <p>
          For Muse Glimmer 1.5, <strong>required budget ≈ thinking appetite + answer</strong>, and the thinking
          appetite on build tasks is ~16k tokens at default effort. Either give it a very large{' '}
          <code>max_tokens</code> (32k worked), explicitly instruct it not to draft in its thinking (worked
          instantly), or drop the reasoning effort — the stress sweep below shows <code>low</code> effort finishing
          the same probe in 67 total tokens vs ~850 at high/xhigh. What does <em>not</em> work is asking nicely with
          a small budget: tests 04 and 05 show 1,024 tokens is exhausted by pure deliberation on questions whose
          answers are under 100 words.
        </p>
      </Callout>

      <H2>Observations</H2>
      <ol className="list-disc pl-6 space-y-3 text-slate-700">
        <li>
          <strong>Correctness is perfect on the small tests.</strong> Canberra (one sentence, no preamble), the
          sheep trick (ANSWER: 9 with sub-50-word reasoning), the walking constraints (header, 3 bullets, 7 words
          each, no "the"), a faithful 2-sentence summary, and a 68-word CPU-cache analogy a child could follow —
          every final answer is right and format-clean. The failures are purely budgetary, never factual.
        </li>
        <li>
          <strong>Spec fidelity scales with prompt strictness.</strong> The brief LangChain prompt (07) got a
          sensible-but-substituted architecture (LangGraph multi-agent instead of a simple chain). The strict
          prompt (08) got exact compliance: mandated directory layout, mandated file labels, all three mandated
          tools, all six mandated report sections, run instructions for three invocation modes.
        </li>
        <li>
          <strong>Code quality is genuinely good where it lands.</strong> The Rust function is idiomatic
          (iterator chains, <code>Option</code> + <code>?</code> for the empty case, doctest covering both
          branches). The car game is organised OOP with delta-time, lane-change blocking, ghost-mode invincibility
          and synthesized Web Audio — not placeholder code. The portfolio implements IntersectionObserver reveals,
          lerped cursor, scroll progress and reduced-motion handling as specified.
        </li>
        <li>
          <strong>Artifact integrity audit (my check, not the model&apos;s claim):</strong> I extracted all three
          web builds verbatim and cross-checked them — every <code>getElementById</code> reference resolves to an
          element in the HTML (car game 28/28, LUMINA 9/9, Kanban 17/17), every JS-toggled CSS class exists in the
          stylesheets, and all JS files pass <code>node --check</code>. The car game and Kanban board have zero
          external dependencies; LUMINA has exactly one (an Unsplash placeholder photo in About).
        </li>
        <li>
          <strong>Speed is a wall, not a slope.</strong> 2.64–2.97 tok/s across every prompt test and nearly every
          stress cell. The only knobs that move generation speed materially are context length (down, past 16k)
          and partially GPU offload (up, ≤24 layers). Everything else trades tokens or memory, not speed.
        </li>
        <li>
          <strong>Memory tells the real story.</strong> LM Studio holds the model at 7.85–7.94 GB GPU peak —
          essentially the whole card — with mean GPU utilisation of just 23–28%. The bottleneck is the RAM↔GPU
          spill of a 14.6 GiB dense model on 8 GB of VRAM, which is why no setting rescues decode speed.
        </li>
        <li>
          <strong>Wall-clock is the user experience.</strong> 100 seconds for "Canberra", 16.8 minutes for a
          23-line Rust function, 1 h 57 min for the car game, 3 h 20 min burned on truncated first attempts. At
          default reasoning effort this is a batch/offline model, not an interactive one — unless you use the
          rescue instruction or low effort, which collapse thinking to near-zero.
        </li>
      </ol>

      <H2>Stress sweep (llama.cpp): 56 cells, 3 reps each</H2>
      <p>
        The llama.cpp sweep (21 Dec 2026) probed context length, temperature, max_tokens, thinking effort, KV
        placement, flash attention, speculative decoding, GPU layers, KV quantization, threads and ubatch. 52
        cells completed <code>ok</code> (3/3 reps each); 4 were skipped for recorded reasons (2× MTP, 2× GPU-layer
        overflow). Two honest caveats up front: llama.cpp does not report a thinking/answer token split, so stress
        "completion tokens" are totals; and most cells cap completion at 512 tokens, which the thinking-first model
        routinely spends entirely before any visible answer — the stress reps’ raw files contain thinking text with
        zero-length visible responses in the capped cells. The sweep therefore measures <em>throughput and
        endurance</em>, not answer quality.
      </p>

      <H3>Context length: the 1M claim vs the 8 GB reality</H3>
      <Table
        headers={['Context', 'Prompt tok', 'gen t/s', 'prefill t/s', 'TTFT', 'Wall (512 tok)', 'GPU peak', 'KV cache']}
        rows={[
          ['4,096', '3,505', '2.79', '260.66', '13.4 s', '3.3 min', '6,619 MB', '52 MiB'],
          ['8,192', '7,605', '2.72', '274.01', '27.8 s', '3.6 min', '6,793 MB', '104 MiB'],
          ['16,384', '15,805', '2.56', '277.80', '56.9 s', '4.3 min', '6,863 MB', '208 MiB'],
          ['32,768', '32,185', '2.19', '268.80', '2.0 min', '5.9 min', '6,707 MB', '416 MiB'],
          ['65,536', '64,945', '1.58', '255.63', '4.2 min', '9.6 min', '6,898 MB', '832 MiB'],
          ['131,072', '130,485', '0.79', '226.56', '9.6 min', '20.0 min', '6,677 MB', '1,664 MiB'],
          ['262,144', '261,565', '0.44', '187.32', '23.3 min', '42.4 min', '6,901 MB', '3,328 MiB'],
        ]}
      />
      <BarChart
        title="Decode speed vs context length (llama.cpp stress)"
        unit="gen tok/s"
        color="#b45309"
        data={[
          { label: '4,096', value: 2.79, display: '2.79' },
          { label: '8,192', value: 2.72, display: '2.72' },
          { label: '16,384', value: 2.56, display: '2.56' },
          { label: '32,768', value: 2.19, display: '2.19' },
          { label: '65,536', value: 1.58, display: '1.58' },
          { label: '131,072', value: 0.79, display: '0.79' },
          { label: '262,144', value: 0.44, display: '0.44' },
        ]}
      />
      <p>
        The model advertises 1,048,576 tokens of context and the sweep never got near it — it stopped at 262,144,
        where a single 512-token probe needed <strong>23.3 minutes of prefill (1,396 s TTFT)</strong> and then
        decoded at <strong>0.44 tok/s</strong> (one token every 2.3 s). Prefill stays superficially healthy
        (187–278 tok/s) even as decode collapses — the KV cache growth (52 MiB at 4k → 3,328 MiB at 256k) plus the
        permanent RAM spill strangle generation long before prefill notices. Verdict: <strong>16k context is the
        practical ceiling</strong> (2.56 tok/s), 32k is tolerable (2.19), and everything beyond is theoretical.
      </p>

      <H3>Temperature: a flat line</H3>
      <Table
        headers={['Temperature', 'gen t/s', 'prefill t/s', 'TTFT (ms)', 'Mean completion tok']}
        rows={[
          ['0.0', '2.96', '125.24', '2,915', '512'], ['0.1', '2.96', '125.75', '2,903', '512'],
          ['0.2', '2.97', '124.69', '2,928', '512'], ['0.3', '2.98', '117.33', '3,139', '512'],
          ['0.4', '2.97', '124.22', '2,939', '512'], ['0.5', '2.97', '125.56', '2,907', '512'],
          ['0.6', '2.96', '123.73', '2,951', '512'], ['0.7', '2.96', '124.97', '2,921', '512'],
          ['0.8', '2.96', '125.28', '2,914', '512'], ['0.9', '2.97', '124.18', '2,940', '497'],
          ['1.0', '2.96', '125.50', '2,909', '487'],
        ]}
      />
      <p>
        Generation speed is 2.96–2.98 tok/s at every temperature from 0.0 to 1.0. The only temperature effect in the
        data: at 0.9–1.0 the model occasionally stops before the 512 cap (mean 497 / 487 tokens, 2/3 reps
        untruncated vs 3/3 at lower temperatures). Choose temperature for output character, not speed — there is no
        speed difference to buy.
      </p>

      <H3>Thinking effort: the one knob that changes everything</H3>
      <Table
        headers={['Reasoning setting', 'gen t/s', 'prefill t/s', 'TTFT (ms)', 'Mean wall', 'Mean completion tok']}
        rows={[
          ['<code>--reasoning-effort low</code>', '3.25', '116.73', '3,153', '23.7 s', '67'],
          ['<code>--reasoning-effort medium</code>', '3.04', '118.01', '3,131', '93.9 s', '276'],
          ['<code>--reasoning-effort high</code>', '2.96', '115.34', '3,205', '273.8 s', '802'],
          ['<code>--reasoning-effort xhigh</code>', '2.97', '118.27', '3,109', '293.0 s', '863'],
          ['<code>--reasoning on</code> (default)', '2.97', '118.55', '3,103', '276.4 s', '813'],
          ['<code>--reasoning off</code>', '2.97', '117.65', '3,125', '302.2 s', '888'],
        ]}
      />
      <BarChart
        title="Total completion tokens vs reasoning effort (same probe prompt)"
        unit="tokens (mean of 3)"
        color="#7c3aed"
        data={[
          { label: 'low', value: 67, display: '67' },
          { label: 'medium', value: 276, display: '276' },
          { label: 'high', value: 802, display: '802' },
          { label: 'xhigh', value: 863, display: '863' },
          { label: 'on (default)', value: 813, display: '813' },
          { label: 'off', value: 888, display: '888' },
        ]}
      />
      <p>
        Decode speed barely moves (2.96–3.25 tok/s), but <strong>completion length swings 13×</strong>: at{' '}
        <code>low</code> the model finishes the probe in 67 tokens and 23.7 seconds; at <code>high</code>/<code>
        xhigh</code>/<code>on</code> it deliberates for ~800–860 tokens and ~4.6–4.9 minutes. The odd row is{' '}
        <code>off</code>: disabling reasoning does <em>not</em> shorten output here (888 tokens, slowest wall of
        the sweep) — the visible answer itself is verbose on this probe, so "off" buys nothing on this prompt. The
        actionable contrast is <code>low</code> (and <code>medium</code> at 276 tokens): effort is a{' '}
        <em>length</em> dial, and it is the only dial that meaningfully changes time-to-answer. Quality at each
        effort level is <strong>not</strong> measured by this sweep — see Limitations.
      </p>

      <H3>max_tokens sweep (32k context, 2,045-token prompt)</H3>
      <Table
        headers={['max_tokens', 'gen t/s', 'Mean wall', 'Mean completion tok', 'Truncated reps']}
        rows={[
          ['128', '2.83', '53.9 s', '128', '3/3'], ['256', '2.78', '100.5 s', '256', '3/3'],
          ['512', '2.75', '194.5 s', '512', '3/3'], ['1,024', '2.77', '331.2 s', '895', '2/3'],
          ['2,048', '2.74', '423.8 s', '1,137', '0/3'], ['4,096', '2.72', '817.1 s', '2,191', '1/3'],
          ['8,192', '2.74', '448.4 s', '1,202', '0/3'], ['16,384', '2.74', '429.7 s', '1,153', '0/3'],
        ]}
      />
      <p>
        Speed is flat (2.72–2.83 tok/s) regardless of cap — caps only truncate. Two cells deserve a note: at 4,096
        one rep wandered to 2,191 tokens (817 s wall, 1/3 truncated), while 8,192/16,384 settled near ~1,150–1,200
        tokens with no truncation. Natural completion on this probe is ~1.1–1.2k tokens at default effort; budgets
        below that are truncation machines, exactly as tests 04/05 demonstrated in LM Studio.
      </p>

      <H3>GPU offload (-ngl): the fit default wins by surviving</H3>
      <Table
        headers={['-ngl', 'gen t/s', 'prefill t/s', 'TTFT (ms)', 'GPU peak', 'Layers offloaded', 'Status']}
        rows={[
          ['0', '2.40', '84.56', '4,358', '1,029 MB', '0/53', 'ok'],
          ['8', '2.49', '95.77', '3,860', '3,577 MB', '8/53', 'ok'],
          ['16', '2.67', '107.95', '3,407', '5,685 MB', '16/53', 'ok'],
          ['24', '3.29', '120.62', '3,166', '7,721 MB', '24/53', 'ok'],
          ['32', '—', '—', '—', '—', '—', 'skipped: needs ~8.99 GiB, 7.06 GiB free'],
          ['99 (full)', '—', '—', '—', '—', '—', 'skipped: needs ~14.61 GiB, 7.06 GiB free'],
        ]}
      />
      <p>
        Manual offload is a trap on this card: <code>-ngl 32</code> and full offload are skipped by the harness
        because the weights don’t fit, and <code>-ngl 24</code> — the fastest manual setting at 3.29 tok/s — peaks
        at 7,721 MB, leaving almost no headroom. The default (<code>--fit</code>) path verified as 53/53 layers
        with tensor-level splitting, peaked at ~6.6–6.9 GB, and matches the 2.9–3.0 tok/s band everywhere else in
        the sweep. <strong>Recommendation: don’t set -ngl at all</strong> on 8 GB; use the fit default. (CPU-only,
        ngl=0, still manages 2.40 tok/s — only 18% below the GPU-assisted rate — confirming how RAM-bound this
        model is on this machine.)
      </p>

      <H3>KV cache placement, flash attention, KV quantization</H3>
      <Table
        headers={['Knob', 'Setting', 'gen t/s', 'prefill t/s', 'TTFT (ms)', 'GPU peak', 'Note']}
        rows={[
          ['KV placement', 'GPU', '2.87', '120.96', '3,020', '6,900 MB', '65k-ctx cell — within noise of CPU'],
          ['KV placement', 'CPU', '2.94', '110.67', '3,504', '6,783 MB', '65k-ctx cell'],
          ['Flash attention', 'on (auto/CUDA)', '2.95', '125.29', '2,913', '6,740 MB', ''],
          ['Flash attention', 'off', '3.00', '111.80', '3,301', '6,948 MB', '+12% prefill with flash on'],
          ['-ctk/-ctv', 'f16', '2.95', '119.45', '3,079', '6,725 MB', 'KV 52.00 MiB @4k'],
          ['-ctk/-ctv', 'q8_0', '2.98', '119.00', '3,091', '6,715 MB', 'KV 27.62 MiB @4k'],
          ['-ctk/-ctv', 'q4_0', '3.01', '118.24', '3,111', '6,699 MB', 'KV 14.62 MiB @4k'],
        ]}
      />
      <p>
        Flash attention buys ~12% prefill (125.3 vs 111.8 tok/s) at equal decode speed — leave it on/auto. KV
        quantization is free memory: q4_0 shrinks the 4k-context KV cache by 72% (52.0 → 14.6 MiB) with no speed
        cost (2.95 → 3.01 tok/s); at 256k context that saving scales to ~2.4 GB. KV→GPU vs KV→CPU placement is a
        wash (2.87 vs 2.94 tok/s, CPU marginally ahead, inside noise).
      </p>

      <H3>Speculative decoding and MTP: nothing helps</H3>
      <Table
        headers={['Mode', 'gen t/s', 'prefill t/s', 'GPU peak', 'Status']}
        rows={[
          ['Off (default)', '2.99', '118.21', '6,750 MB', 'ok'],
          ['Draft: GLM-OCR-f16', '2.62', '105.76', '5,417 MB', 'ok — 12% <em>slower</em> than off'],
          ['Draft-MTP', '—', '—', '—', 'skipped: no usable MTP head (240 s timeout)'],
          ['Draft-MTP (max 4)', '—', '—', '—', 'skipped: same'],
        ]}
      />
      <p>
        The only working draft model makes generation <strong>slower</strong> (2.62 vs 2.99 tok/s) — its
        acceptance rate on this model can’t pay for the verification passes. MTP is not announced by the GGUF and
        both MTP cells were skipped after the server failed to become healthy within 240 s. The other local draft
        candidates (Qwen3.8-27B-DFlash2-Q8_0, Qwen3.8-27B-pi-lora-F16) likewise never loaded. On this hardware
        with this GGUF: speculative decoding is off, full stop.
      </p>

      <H3>Threads and ubatch: small prefill wins, flat decode</H3>
      <Table
        headers={['Knob', 'Value', 'gen t/s', 'prefill t/s', 'TTFT (ms)', 'CPU util (mean)']}
        rows={[
          ['--threads', '4', '2.93', '107.75', '3,411', '23.6%'],
          ['--threads', '7', '3.23', '117.69', '3,138', '39.0%'],
          ['--threads', '14 (default)', '2.98', '118.38', '3,108', '75.6%'],
          ['--threads', '20', '2.92', '103.70', '3,555', '99.9%'],
          ['--ubatch-size', '64', '3.03', '53.08', '7,117', '75.5%'],
          ['--ubatch-size', '128', '3.05', '89.01', '4,295', '75.4%'],
          ['--ubatch-size', '512 (default)', '2.98', '117.46', '3,134', '75.7%'],
        ]}
      />
      <p>
        Decode speed doesn’t care about threads (2.92–3.23 tok/s); CPU cost does — 7 threads is both the fastest
        decode cell (3.23) and half the CPU load of the 14-thread default (39% vs 76% mean), while 20 threads
        saturates a core budget (99.9%) for nothing. Ubatch only moves prefill: 512 is 2.2× the prefill rate of 64
        (117.5 vs 53.1 tok/s) and cuts TTFT from 7.1 s to 3.1 s on the small probe. Use <code>-t 7 -ub 512</code>.
      </p>

      <H3>Per-knob summary</H3>
      <Table
        headers={['Knob', 'Values tested', 'Effect on gen speed', 'Verdict']}
        rows={[
          ['<code>-c</code> (context)', '4,096 → 262,144', '2.79 → 0.44 tok/s', 'Hard cliff past 16k; stay ≤16k (32k max)'],
          ['<code>--temperature</code>', '0.0 → 1.0', '2.96–2.98 tok/s (flat)', 'Pick for character, not speed'],
          ['<code>--reasoning</code> / effort', 'off/on/low/med/high/xhigh', '2.96–3.25 tok/s; tokens 67→888', 'Effort is a length dial — low for drafts'],
          ['<code>max_tokens</code>', '128 → 16,384 @32k', '2.72–2.83 tok/s (flat)', 'Budget below ~1.2k truncates thinking-first answers'],
          ['<code>-ngl</code>', '0/8/16/24/32/99', '2.40–3.29 tok/s; 32/99 skipped', 'Leave unset (fit default)'],
          ['KV placement', 'GPU / CPU', '2.87 / 2.94 tok/s', 'Within noise — either'],
          ['<code>-fa</code>', 'on / off', 'decode flat; prefill +12% on', 'On'],
          ['<code>-ctk/-ctv</code>', 'f16 / q8_0 / q4_0', '2.95–3.01 tok/s', 'q8_0 (half the KV, no cost)'],
          ['Speculative', 'off / GLM-OCR / MTP', '2.99 / 2.62 / skipped', 'Off'],
          ['<code>--threads</code>', '4 / 7 / 14 / 20', '2.92–3.23 tok/s', '7 (fastest + half the CPU)'],
          ['<code>--ubatch-size</code>', '64 / 128 / 512', 'decode flat; prefill 53→117 tok/s', '512'],
        ]}
      />

      <H2>Recommended settings</H2>
      <H3>llama-server (INT4-Q4_K GGUF, 8 GB VRAM)</H3>
      <Code caption="Recommended llama-server command for Muse-Glimmer-1.5-30B-INT4-Q4_K">
        {`llama-server.exe -m "Muse-Glimmer-1.5-30B-INT4-Q4_K.gguf" \\\n  -c 16384 --parallel 1 -t 7 -b 2048 -ub 512 \\\n  -fa on --cache-type-k q8_0 --cache-type-v q8_0 \\\n  --reasoning-effort low --no-context-shift --port 8099 --host 127.0.0.1`}
      </Code>
      <Table
        headers={['Setting', 'Why', 'Evidence']}
        rows={[
          ['<code>-c 16384</code>', 'Last context with healthy decode (2.56 tok/s); 32k drops to 2.19, 256k to 0.44', 'LCA2 vs LCA3/LCA6'],
          ['<code>--reasoning-effort low</code>', 'Probe finishes in 67 tokens / 23.7 s vs ~850 tokens / ~290 s at high — a length dial, not a speed dial', 'LCD2 vs LCD4/LCD5'],
          ['<code>-t 7</code>', 'Fastest decode cell (3.23 tok/s) at 39% mean CPU vs 76% at the 14-thread default', 'LCR1 vs LCR2'],
          ['<code>-ub 512</code>', '2.2× prefill of ubatch 64 (117.5 vs 53.1 tok/s)', 'LCS2 vs LCS0'],
          ['<code>-ctk/-ctv q8_0</code>', 'KV cache halves (52 → 27.6 MiB @4k; ~1.7 GB saved @256k) at equal speed', 'LCQ1 vs LCQ0'],
          ['<code>-fa on</code>', '+12% prefill, decode unchanged', 'LCK0 vs LCK1'],
          ['no <code>-ngl</code>', '32/full offload don’t fit (8.99 / 14.61 GiB needed); fit peaks ~6.6–6.9 GB', 'LCP4/LCP5 skipped'],
          ['speculative off', 'GLM-OCR draft is 12% slower; MTP unavailable', 'LCN3 vs LCN0'],
          ['generous <code>max_tokens</code>', 'At default effort the model thinks ~16k tokens before emitting build artifacts — budget accordingly or instruct it not to draft in thinking', '09/11 turn 1 vs turn 2'],
        ]}
      />
      <H3>LM Studio</H3>
      <p>
        Load <code>meta/muse-glimmer-1.5</code> (INT4-Q4_K) with context length <strong>16,384</strong> (32,768
        only if you accept 2.19 tok/s), GPU offload at maximum/fit, and — critically — either set the reasoning
        effort to <strong>low</strong> for code generation or add the sentence that saved tests 09 and 11:{' '}
        <em>"Do not draft the whole application in your thinking; produce the files as your visible answer."</em>{' '}
        Expect ~7.9 GB peak VRAM and ~2.9 tok/s either way; budget wall-clock in minutes, not seconds.
      </p>

      <H2>Limitations and what the data cannot say</H2>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li><strong>Quality at each reasoning effort is unmeasured.</strong> The stress sweep proves <code>low</code> effort is 13× shorter; it does not prove the shorter output is equally good. The prompt tests only ran default effort (plus the rescue-instruction variant).</li>
        <li><strong>Capped stress cells measure thinking endurance, not answers.</strong> With a 512-token cap, most stress reps contain thinking text and a zero-length visible response. Throughput conclusions stand; quality conclusions cannot be drawn from those cells.</li>
        <li><strong>One machine, one quantization.</strong> All numbers are INT4-Q4_K on an RTX 4060 Laptop (8 GB) with heavy RAM spill. A larger-VRAM card would change every speed number (though not the thinking-token behaviour).</li>
        <li><strong>Artifact audits are structural plus a browser smoke check, not a full playtest.</strong> I verified ID/class resolution, JS syntax, and file completeness, then loaded all three builds in headless Chromium: the car game start screen and Kanban board render correctly, and LUMINA&apos;s loader completes — but LUMINA&apos;s sticky footer reveal misfires, showing through mid-scroll over the services section. The demos above are the model&apos;s verbatim files with that flaw included; I did not playtest the car game for balance or check every responsive breakpoint.</li>
        <li><strong>gen t/s includes thinking.</strong> Cross-model comparisons against non-reasoning models should use wall time / visible tokens instead; on that basis Muse Glimmer’s <em>visible-answer</em> throughput on the small tests is far below 2.9 tok/s.</li>
        <li><strong>LUMINA ships one external image</strong> (Unsplash placeholder in About). Everything else in all three artifacts is self-contained vanilla code.</li>
      </ul>

      <H2>Bottom line</H2>
      <Callout title="bottom line" tone="note">
        <p>
          <strong>Muse Glimmer 1.5 is a correct, spec-faithful, genuinely capable dense 28B model trapped behind two
          numbers: ~2.9 tok/s and a thinking appetite of up to 16k tokens before it writes anything.</strong> On
          final answers it went 11/11 — trivia, constraint puzzles, idiomatic Rust, a strict-spec LangChain
          project, and three complete web applications, two of them playable live above. But four of those eleven
          needed rescue turns after the model thought itself into an empty response, and the unrescued suite cost
          9.5 hours of wall time.
        </p>
        <p>
          Used correctly it is perfectly serviceable offline: cap context at 16k, drop reasoning effort to{' '}
          <code>low</code> (or instruct it not to draft in its thinking), give build tasks a 32k budget, and let it
          run for minutes at a time. Used naively at defaults with interactive expectations, it will spend two
          minutes thinking about the capital of Australia — and occasionally think for 102 minutes and ship nothing
          at all.
        </p>
      </Callout>
    </article>
  )
}
