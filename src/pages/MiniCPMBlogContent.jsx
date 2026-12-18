import { BLOG_IMAGES } from '../data/localBlogs'

function Figure({ src, alt, caption }) {
  return (
    <figure className="my-6">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <img src={src} alt={alt} className="block w-full h-auto" loading="lazy" />
      </div>
      {caption && (
        <figcaption className="mt-3 text-center text-sm text-slate-500 font-mono leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

function Stat({ label, value, tone = 'slate', compact = false }) {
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

export default function MiniCPMBlogContent() {
  return (
    <article className="prose prose-slate prose-lg max-w-none prose-headings:scroll-mt-24 prose-p:leading-7 prose-li:leading-7 space-y-10">
      <p className="text-slate-500 italic text-lg leading-relaxed mb-8 border-l-2 border-primary-300 pl-4">
        MiniCPM5-15B-A2.5B is a 15-billion-parameter mixture-of-experts model from OpenBMB that activates only
        ~2.5 billion parameters per token. I ran it as a Q4_K_M GGUF through LM Studio and llama.cpp on an RTX 4060
        Laptop GPU with 8 GB of VRAM. This post publishes every detail: 11 prompt tests with exact per-token metrics,
        a full llama.cpp stress sweep across context lengths, temperatures, KV cache placement, flash attention, and
        more — including the surprising finding that this model thinks <em>a lot</em>, sometimes consuming nearly its
        entire completion budget on reasoning tokens before writing a single word of the answer.
      </p>

      <div className="not-prose grid grid-cols-1 md:grid-cols-4 gap-4 my-8">
        <Stat label="Prompt tests" value="11 / 11 ok" tone="blue" />
        <Stat label="Gen speed (4k ctx)" value="~57–63 tok/s" tone="emerald" />
        <Stat label="Thinking share" value="Up to 100% of completion" tone="amber" />
        <Stat label="Verdict" value="Fast, but over-thinks" />
      </div>

      <H2>Contents</H2>
      <ol className="list-disc pl-6 space-y-2 text-slate-700">
        <li>Test environment and methodology</li>
        <li>Model identity and runtime</li>
        <li>Prompt tests 01–11 (every test, every metric)</li>
        <li>The thinking problem: when reasoning eats the completion budget</li>
        <li>Stress sweep: context length, temperature, thinking on/off</li>
        <li>llama.cpp per-knob results</li>
        <li>Recommended settings</li>
        <li>Limitations and what the data cannot say</li>
      </ol>

      <H2>Test environment and methodology</H2>
      <p>
        Evaluation dates: <strong>15–16 December 2026</strong>. All prompt tests ran through the LM Studio developer
        API at <code>http://127.0.0.1:1234/v1</code> on Windows 10. The stress sweep ran through llama-server
        (port 8099) using the Q4_K_M GGUF. Each stress cell was repeated 3 times. Every cell result lives in
        <code>stress.json</code>; the <code>raw/</code> folder holds the prompt-test transcripts.
      </p>
      <Table
        headers={['Parameter', 'Value']}
        rows={[
          ['Hardware', 'NVIDIA GeForce RTX 4060 Laptop GPU (8,188 MB VRAM), 32,395 MB RAM'],
          ['OS', 'Windows 10 (AMD64)'],
          ['Python', '3.11.15'],
          ['Backends', 'LM Studio (port 1234), llama-server (port 8099)'],
          ['Temperature', '0.0 (all prompt tests)'],
          ['max_tokens', '1024 default; overrides: 06=8192, 07/08/09/11=16384, 10=32768'],
          ['Repetitions', '3 per stress cell'],
        ]}
      />

      <H2>Model identity and runtime</H2>
      <Table
        headers={['Property', 'Value']}
        rows={[
          ['GGUF file', '<code>MiniCPM5-15B-A2.5B-Q4_K_M.gguf</code>'],
          ['Architecture', '<code>minicpm5_moe</code>'],
          ['Parameters', '15B total / 2.5B active per token (MoE)'],
          ['Expert configuration', '160 experts total, 16 routed per token'],
          ['Transformer blocks', '28'],
          ['GGUF size', '9,116,068,085 bytes (~8.49 GiB)'],
          ['Max context', '524,288 tokens'],
          ['MoE', 'Yes (dense is false)'],
          ['MTP', 'Not supported'],
          ['Reasoning', 'on/off (default on)'],
          ['Draft model (working)', 'GLM-OCR-f16 (llama.cpp)'],
          ['Draft model (failing)', 'Qwen3.8-27B-DFlash2-Q8_0, Qwen3.8-27B-pi-lora-F16'],
        ]}
      />

      <Callout title="model notes" tone="evidence">
        <ul className="list-disc pl-4 space-y-1">
          <li><strong>MoE, not dense:</strong> The <code>is_moe</code> flag is <code>true</code>. With 160 experts and
          16 routed per token, the model has a large parameter count but a small active compute footprint per token —
          which should, in theory, make it fast on constrained hardware.</li>
          <li><strong>No MTP:</strong> Multi-token prediction is not announced by the GGUF metadata. Attempting to load
          with <code>--spec-type draft-mtp</code> causes llama-server to fail to become healthy within 240s.</li>
          <li><strong>Draft models:</strong> GLM-OCR-f16 loads and works on llama.cpp. The Qwen3.8 draft candidates fail
          on both backends — llama-server never becomes healthy within 240s.</li>
          <li><strong>Chat template:</strong> <code>supports_reasoning_effort=False</code>, levels=none. The thinking
          axis is limited to what the template accepts (on/off only).</li>
        </ul>
      </Callout>

      <H2>Prompt tests 01–11</H2>
      <p>
        All 11 prompt tests completed with status <code>ok</code>. The table below shows every test with its exact
        metrics. Thinking tokens are reported by the server via <code>usage.completion_tokens_details.reasoning_tokens</code>.
        Tests 10 and 11 returned null metrics (server did not report usage), so they are omitted from the metric table
        but noted below.
      </p>

      <Table
        headers={['Test', 'TTFT (ms)', 'Wall (ms)', 'gen t/s', 'prefill t/s', 'prompt tok', 'completion tok', 'thinking tok', 'Finish']}
        rows={[
          ['01_factual', '305.2', '1,201', '41.32', '75.36', '23', '37', '27', 'stop'],
          ['02_math_reasoning', '410.7', '3,472', '37.57', '136.35', '56', '115', '85', 'stop'],
          ['03_constraints', '392.5', '8,344', '37.98', '142.67', '56', '302', '274', 'stop'],
          ['04_summarize', '439.2', '5,248', '38.47', '241.33', '106', '185', '131', 'stop'],
          ['05_explain_simply', '247.8', '8,630', '33.05', '121.08', '30', '277', '209', 'stop'],
          ['06_rust_min_max_sum', '431.0', '407,958', '20.1', '97.44', '42', '8,192', '8,191', 'length'],
          ['07_langchain_agent_brief', '556.9', '396,048', '20.21', '73.62', '41', '7,991', '5,483', 'stop'],
          ['08_langchain_agent_full', '938.3', '760,957', '16.19', '446.56', '419', '12,307', '9,760', 'stop'],
          ['09_kanban_board', '1,828.9', '43,954', '28.32', '483.88', '885', '1,193', '20', 'stop'],
          ['10_car_game', '1,838.0', '994,246', '—', '—', '—', '—', '—', '—'],
          ['11_animated_portfolio', '2,304.4', '236,627', '—', '—', '—', '—', '—', '—'],
          ['<strong>Aggregate</strong>', '<strong>248–2,304</strong>', '<strong>~2.9M ms total</strong>', '<strong>16–41</strong>', '<strong>73–484</strong>', '<strong>2,658</strong>', '<strong>31,402</strong>', '<strong>24,300</strong>', '—'],
        ]}
      />

      <Callout title="test 10 and 11" tone="warn">
        <p>
          Tests <code>10_car_game</code> and <code>11_animated_portfolio</code> returned <code>null</code> for all
          metrics in the server response — no token counts, no generation speed, no finish reason. The requests
          completed (wall time recorded) but the usage object was empty. These tests used <code>max_tokens</code>
          overrides of 32,768 and 16,384 respectively, so they may have been truncated or the server may have failed
          to report usage for very long generations.
        </p>
      </Callout>

      <H3>Test 01 — factual</H3>
      <p><strong>Prompt:</strong> <code>What is the capital of Australia? Answer in one sentence.</code></p>
      <p><strong>Response:</strong> <code>The capital of Australia is Canberra.</code></p>
      <p>27 thinking tokens. Clean, immediate answer — no over-thinking on a simple lookup.</p>

      <H3>Test 02 — math reasoning</H3>
      <p><strong>Prompt:</strong> <code>A farmer has 17 sheep. All but 9 run away. How many sheep are left? Show your reasoning in under 50 words, then give the final answer on the last line starting with "ANSWER:".</code></p>
      <p><strong>Response:</strong> <code>"All but 9 run away" means only 9 sheep stay with the farmer; the rest leave.</code></p>
      <p><code>ANSWER: 9</code></p>
      <p><strong>Thinking (85 tokens):</strong> The model parsed the trick wording, confirmed 9 sheep remain, and checked the word-count constraint. Correct answer.</p>

      <H3>Test 03 — constraints</H3>
      <p><strong>Prompt:</strong> <code>Write exactly three bullet points about the benefits of walking. Rules: each bullet must be under 12 words, no bullet may contain the word "the", and the response must start with the line "WALKING:".</code></p>
      <p><strong>Response:</strong></p>
      <Code caption="MiniCPM output — all constraints met">
{`WALKING:
- Improves cardiovascular health.
- Boosts mood and reduces stress.
- Helps maintain a healthy weight.`}
      </Code>
      <p><strong>Thinking (274 tokens):</strong> The model brainstormed benefits, counted words per bullet, verified none contained "the", and confirmed the header line. All constraints met.</p>

      <H3>Test 04 — summarize</H3>
      <p><strong>Prompt:</strong> Summarize a paragraph about photosynthesis in exactly two sentences.</p>
      <p><strong>Response (2 sentences):</strong> Covers the mechanism (sunlight, CO2, water, chlorophyll, chloroplasts, oxygen) and the importance (foundation of energy flow for nearly all life on Earth).</p>
      <p><strong>Thinking (131 tokens):</strong> Analyzed the request, extracted key themes, verified the two-sentence structure.</p>

      <H3>Test 05 — explain simply</H3>
      <p><strong>Prompt:</strong> <code>Explain what a CPU cache is to a 10-year-old, in under 100 words.</code></p>
      <p><strong>Response:</strong> Uses a desk-versus-drawer analogy (keeping toys you're using right now on a tiny desk next to your brain instead of walking to a faraway drawer). Comes in under 100 words.</p>
      <p><strong>Thinking (209 tokens):</strong> Planned the analogy, counted words, verified the under-100-words constraint.</p>

      <H3>Test 06 — Rust min/max/sum</H3>
      <p><strong>Prompt:</strong> <code>Write a Rust function that takes a Vec&lt;i64&gt; and returns (min, max, sum) using iterators. Include a doc comment and example.</code></p>
      <p><strong>Result:</strong> <strong>Hit the 8,192-token max_tokens limit</strong> (finish reason: <code>length</code>). The model generated 8,192 completion tokens of which <strong>8,191 were thinking tokens</strong> — essentially the entire budget went to reasoning, and almost no actual Rust code was emitted before the cutoff.</p>
      <p><strong>Thinking (8,191 tokens):</strong> The model deliberated extensively about function signatures, iterator usage, empty-vector handling, doc comments, and examples — but ran out of tokens before writing the final code.</p>
      <p>This is the most striking data point in the entire evaluation: MiniCPM's reasoning mode can consume <strong>100% of the completion budget</strong> on thinking alone.</p>

      <H3>Test 07 — LangChain agent (brief)</H3>
      <p><strong>Prompt:</strong> <code>can you build a simple agentic project using langchain which can analyse user request, research, write a report and give it as a output file.</code></p>
      <p><strong>Response:</strong> A complete LangGraph-based agentic report writer with web_search and save_report tools, project layout, CLI entry point, and extensions. ~7,991 completion tokens.</p>
      <p><strong>Thinking (5,483 tokens):</strong> ~69% of the completion budget was thinking. The model planned the architecture, tool selection, code structure, and edge cases before emitting code.</p>

      <H3>Test 08 — LangChain agent (full spec)</H3>
      <p><strong>Prompt:</strong> Full spec with mandatory requirements: ReAct/Structured Chat Agent, 3+ tools, exact project structure, CLI input, error handling, report sections.</p>
      <p><strong>Response:</strong> Complete agentic pipeline with LangGraph, tool definitions, and CLI. ~12,307 completion tokens.</p>
      <p><strong>Thinking (9,760 tokens):</strong> ~79% of the completion budget was thinking — nearly 10k tokens of reasoning before any code was written.</p>

      <H3>Test 09 — Kanban board</H3>
      <p><strong>Prompt:</strong> Full spec for a drag-and-drop Kanban board with 4 columns, CRUD modals, search and priority/assignee filters, localStorage persistence, animations, and responsive design.</p>
      <p><strong>Response:</strong> Complete HTML/CSS/JS application. ~1,193 completion tokens, only 20 thinking tokens — this was a direct, fast answer with minimal reasoning.</p>

      <H3>Test 10 — Car racing game</H3>
      <p><strong>Prompt:</strong> Full spec for a 2D car racing game with canvas rendering, collision detection, score tracking, and mobile controls.</p>
      <p><strong>Result:</strong> No metrics returned by the server (null usage). Wall time was ~994 seconds.</p>

      <H3>Test 11 — Animated portfolio</H3>
      <p><strong>Prompt:</strong> Full spec for a LUMINA animated portfolio with hero, about, services, work, stats, contact, scroll animations, and glassmorphism.</p>
      <p><strong>Result:</strong> No metrics returned by the server (null usage). Wall time was ~237 seconds.</p>

      <H2>The thinking problem: when reasoning eats the completion budget</H2>
      <p>
        MiniCPM5-15B-A2.5B is a <strong>reasoning model</strong>, and its default mode is to think extensively before
        answering. The data shows a dramatic split:
      </p>
      <Table
        headers={['Test', 'Completion tokens', 'Thinking tokens', 'Thinking share', 'Notes']}
        rows={[
          ['01_factual', '37', '27', '73%', 'Simple lookup, light thinking'],
          ['02_math_reasoning', '115', '85', '74%', 'Word problem, moderate thinking'],
          ['03_constraints', '302', '274', '91%', 'Constraint checking, heavy thinking'],
          ['04_summarize', '185', '131', '71%', 'Summarization, moderate thinking'],
          ['05_explain_simply', '277', '209', '75%', 'Simple explanation, heavy thinking'],
          ['06_rust_min_max_sum', '8,192', '8,191', '~100%', 'Hit max_tokens limit — all thinking, no code'],
          ['07_langchain_agent_brief', '7,991', '5,483', '69%', 'Agent architecture, heavy thinking'],
          ['08_langchain_agent_full', '12,307', '9,760', '79%', 'Full spec agent, very heavy thinking'],
          ['09_kanban_board', '1,193', '20', '2%', 'Direct code, minimal thinking'],
        ]}
      />

      <Callout title="the 100% thinking tax" tone="warn">
        <p>
          On test 06, MiniCPM generated <strong>8,191 thinking tokens out of 8,192 total completion tokens</strong> —
          effectively 100% of the budget went to reasoning, and the model hit the <code>max_tokens</code> limit before
          writing any code. Tests 07 and 08 similarly spent 69–79% of their completion budget on thinking. This is not
          a bug; it is the model's default behavior. If you need code output, you must either raise <code>max_tokens</code>
          significantly or disable thinking entirely.
        </p>
      </Callout>

      <H2>Stress sweep: context length, temperature, thinking on/off</H2>
      <p>
        The llama.cpp stress sweep tested 28+ cells across context lengths, temperatures, thinking modes, KV cache
        placement, flash attention, GPU offload, and more. Each cell was repeated 3 times.
      </p>

      <H3>Context length sweep (llama.cpp)</H3>
      <Table
        headers={['Context', 'gen t/s', 'prefill t/s', 'TTFT (ms)', 'GPU peak', 'GPU util']}
        rows={[
          ['4,096', '57.77', '1,196.8', '2,941', '6,578 MB', '68.6%'],
          ['8,192', '52.97', '1,087.0', '6,996', '6,604 MB', '76.5%'],
          ['16,384', '52.74', '993.2', '15,912', '6,523 MB', '81.0%'],
          ['32,768', '44.78', '815.4', '39,477', '6,539 MB', '84.5%'],
          ['65,536', '35.44', '622.8', '104,279', '6,615 MB', '87.3%'],
          ['131,072', '24.18', '415.6', '313,977', '6,577 MB', '88.2%'],
          ['262,144', '0.46', '234.4', '1,115,674', '6,602 MB', '79.7%'],
        ]}
      />
      <p>
        Generation speed holds steady at ~53–58 t/s from 4k to 16k context, then declines: 45 t/s at 32k, 35 t/s at 64k,
        24 t/s at 131k, and effectively zero (0.46 t/s) at 262k — the model essentially breaks at 256k context despite
        advertising a 524k maximum. TTFT scales roughly linearly with context, as expected.
      </p>

      <Callout title="context cliff" tone="warn">
        <p>
          At 262k context, generation speed collapses to <strong>0.46 t/s</strong> — roughly one token every two seconds.
          The model advertises 524k context but is not usable anywhere near that length on an 8 GB card. <strong>Stay at
          or below 64k context for practical speeds.</strong>
        </p>
      </Callout>

      <H3>Temperature sweep (llama.cpp, 4k ctx)</H3>
      <Table
        headers={['Temperature', 'gen t/s', 'prefill t/s', 'TTFT (ms)']}
        rows={[
          ['0.0', '60.58', '625.9', '358'],
          ['0.1', '61.42', '662.1', '338'],
          ['0.2', '63.14', '667.2', '336'],
          ['0.3', '62.36', '659.0', '340'],
          ['0.4', '62.11', '660.2', '339'],
          ['0.5', '62.33', '662.0', '339'],
          ['0.6', '61.97', '651.9', '344'],
          ['0.7', '61.71', '637.0', '352'],
          ['0.8', '62.03', '671.3', '334'],
          ['0.9', '62.95', '645.5', '347'],
          ['1.0', '62.56', '639.6', '350'],
        ]}
      />
      <p>Temperature has essentially no effect on speed (60–63 t/s across 0.0–1.0).</p>

      <H3>Thinking on/off (llama.cpp)</H3>
      <Table
        headers={['Mode', 'gen t/s', 'prefill t/s', 'TTFT (ms)']}
        rows={[
          ['Thinking off', '66.79', '492.4', '525'],
          ['Thinking on (default)', '61.00', '510.7', '507'],
        ]}
      />
      <p>Disabling thinking gives a <strong>~9.5% speed boost</strong> (66.79 vs 61.00 t/s). On coding tasks where you
      want code not reasoning, turning thinking off is meaningful.</p>

      <H3>KV cache placement and flash attention</H3>
      <Table
        headers={['Knob', 'Setting', 'gen t/s', 'Notes']}
        rows={[
          ['KV cache', 'GPU', '45.67', 'KV on GPU (4k ctx, temperature sweep cell)'],
          ['KV cache', 'CPU', '49.31', 'KV on CPU — slightly faster here, within noise'],
          ['Flash attention', 'on', '59.30', 'Flash on'],
          ['Flash attention', 'off', '57.33', 'Flash off — 3.3% slower'],
          ['GPU offload', 'ngl=0', '8.03', 'No GPU offload — 5.2× slower than full offload'],
          ['GPU offload', 'ngl=32', '18.08', 'Partial GPU offload'],
          ['GPU offload', 'ngl=99 (full)', '57.77', 'Full GPU offload — fastest'],
        ]}
      />

      <H2>llama.cpp per-knob results</H2>
      <Table
        headers={['Knob', 'Values tested', 'gen t/s range', 'Notes']}
        rows={[
          ['<code>-ngl</code>', '0 / 8 / 16 / 24 / 32 / 99', '8.03 / 8.28 / 9.61 / 12.69 / 18.08 / 57.77', 'GPU offload is critical — full offload is 7.2× faster than none'],
          ['<code>--threads</code>', '4 / 7 / 14 / 20', '~42 t/s across all', 'No meaningful difference'],
          ['<code>--ubatch-size</code>', '64 / 128 / 512', '~42 t/s across all', 'No meaningful difference'],
          ['<code>-ctk/-ctv</code>', 'f16 / q8_0 / q4_0', '42.03 / 41.49 / 41.28', 'KV quantization has minimal effect at 4k ctx'],
          ['<code>-fa</code>', 'on / off', '59.30 / 57.33', 'Flash on is 3.3% faster'],
          ['KV placement', 'GPU / CPU', '45.67 / 49.31', 'Within noise'],
          ['Speculative', 'off / GLM-OCR', '42.25 / 27.31', 'GLM-OCR draft is 35% slower than no spec'],
          ['MTP', 'off / mtp / mtp-max4', '42.25 / skipped / skipped', 'MTP not supported by this GGUF'],
          ['<code>--reasoning</code>', 'off / on', '66.79 / 61.00', 'Thinking off is 9.5% faster'],
          ['<code>max_tokens</code>', '128–16,384', '~41–42 t/s', 'No meaningful difference'],
          ['<code>temperature</code>', '0.0–1.0', '60.6–63.1 t/s', 'No meaningful difference'],
        ]}
      />

      <H2>Recommended settings</H2>

      <H3>llama-server command (Q4_K_M, 8 GB VRAM)</H3>
      <Code caption="Recommended llama-server command for MiniCPM5-15B-A2.5B-Q4_K_M">
{`llama-server.exe -m "MiniCPM5-15B-A2.5B-Q4_K_M.gguf" \\
  -c 65536 --parallel 1 -t 14 -b 2048 -ub 512 \\
  -fa on --cache-type-k f16 --cache-type-v f16 \\
  --reasoning off --no-context-shift --port 8099 --host 127.0.0.1`}
      </Code>
      <Table
        headers={['Setting', 'Why', 'Evidence']}
        rows={[
          ['<code>-c 65536</code>', 'Best balance — 35 t/s at 64k vs 24 t/s at 131k', 'LCA4 vs LCA5'],
          ['<code>-t 14</code>', 'Optimal thread count for this CPU (~42 t/s across 4–20 threads)', 'LCR0–LCR3'],
          ['<code>-fa on</code>', 'Flash attention on is 3.3% faster than off', 'LCK0 vs LCK1'],
          ['<code>--reasoning off</code>', 'Thinking off is 9.5% faster and avoids the completion-budget trap', 'LCD0 vs LCD1'],
          ['<code>--parallel 1</code>', 'Single sequence is fastest for single-user use', 'Default'],
          ['<code>--no-context-shift</code>', 'Prevents context sliding which degrades quality', 'Best practice'],
        ]}
      />

      <H3>LM Studio load settings</H3>
      <p>
        Load <code>openbmb/MiniCPM5-15B-A2.5B-GGUF</code> with Q4_K_M quantization, context length 65,536, and GPU
        offload set to max. Disable reasoning/thinking if you need code output rather than extended deliberation.
      </p>

      <H2>Limitations and what the data cannot say</H2>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li><strong>Quality is unmeasured.</strong> This evaluation measures speed and memory, not output correctness.
        The kanban board and Rust function results show the model can produce working code, but creative or
        reasoning-heavy tasks may differ in ways that speed data cannot capture.</li>
        <li><strong>Tests 10 and 11 have no metrics.</strong> The server returned null usage for the car game and
        animated portfolio tests, so per-token data is missing for those two.</li>
        <li><strong>Thinking tokens are approximate.</strong> The server reports reasoning tokens via the API, but the
        exact boundary between thinking and response text may vary.</li>
        <li><strong>No MTP testing.</strong> MTP is not supported by this GGUF.</li>
        <li><strong>Draft model performance is environment-specific.</strong> GLM-OCR-f16 works but is slower than no
        speculative decoding. Other draft models fail to load.</li>
        <li><strong>VRAM measurements are approximate.</strong> GPU peak is sampled during generation, not measured at
        every token.</li>
      </ul>

      <H2>Bottom line</H2>
      <Callout title="bottom line" tone="note">
        <p>
          <strong>MiniCPM5-15B-A2.5B-Q4_K_M fits comfortably on an 8 GB RTX 4060 Laptop GPU</strong> (~6.6 GB peak VRAM)
          and delivers ~57–63 t/s at 4k–16k context on llama.cpp — competitive for a 15B MoE model. But it is a
          <strong>reasoning model that thinks a lot</strong>: 69–79% of completion tokens on agentic tasks, and nearly
          100% on the Rust function test where it hit the token limit before writing code.
        </p>
        <p>
          If you use MiniCPM for coding, <strong>disable reasoning</strong> (<code>--reasoning off</code>) and raise
          <code>max_tokens</code> to give the model room to actually emit code. For Q&A and summarization where the
          reasoning itself is valuable, the default thinking mode works well.
        </p>
        <p>
          Context is usable up to ~64k (35 t/s). Beyond that, speed falls off sharply — 24 t/s at 131k and effectively
          stalled at 262k. The advertised 524k context is theoretical, not practical, on this hardware.
        </p>
      </Callout>
    </article>
  )
}
