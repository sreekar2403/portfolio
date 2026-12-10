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

export default function NemotronBoltBlogContent() {
  return (
    <article className="prose prose-slate prose-lg max-w-none prose-headings:scroll-mt-24 prose-p:leading-7 prose-li:leading-7 space-y-10">
      <p className="text-slate-500 italic text-lg leading-relaxed mb-8 border-l-2 border-primary-300 pl-4">
        NVIDIA Nemotron 3.5 Bolt E4B is a 7.5B dense model (gemma4 architecture) that I ran in two quantizations —
        Q8_K_XL (8.2 GB) and BF16 (15.0 GB) — on an RTX 4060 Laptop GPU with 8 GB of VRAM. This post publishes
        every detail from a two-day evaluation: 11 prompt tests with exact per-token metrics for both quantizations,
        a full llama.cpp vs LM Studio stress sweep across context lengths, temperatures, thread counts, KV cache
        placement and more, the recommended settings for both backends, and a direct Q8 vs BF16 comparison showing
        why Q8 is the only practical choice on 8 GB VRAM. Nothing is held back.
      </p>

      <div className="not-prose grid grid-cols-1 md:grid-cols-4 gap-4 my-8">
        <Stat label="Prompt tests" value="22 / 22 ok" tone="blue" />
        <Stat label="Q8 speed (gen)" value="11.76–17.23 tok/s" tone="emerald" />
        <Stat label="BF16 speed (gen)" value="3.44–7.08 tok/s" tone="amber" />
        <Stat label="Verdict" value="Use Q8" />
      </div>

      <H2>Contents</H2>
      <ol className="list-disc pl-6 space-y-2 text-slate-700">
        <li>Test environment and methodology</li>
        <li>Model identity and runtime</li>
        <li>The Q8 vs BF16 headline</li>
        <li>Prompt tests 01–11 (Q8, every test, every metric)</li>
        <li>Prompt tests 01–11 (BF16, every test, every metric)</li>
        <li>Response identity: which tests matched between quantizations</li>
        <li>Stress sweep: Q8 on llama.cpp vs LM Studio</li>
        <li>Stress sweep: BF16 on llama.cpp vs LM Studio</li>
        <li>llama.cpp per-knob results (Q8)</li>
        <li>llama.cpp per-knob results (BF16)</li>
        <li>LM Studio per-knob results (Q8)</li>
        <li>LM Studio per-knob results (BF16)</li>
        <li>Recommended settings</li>
        <li>Limitations and what the data cannot say</li>
      </ol>

      <H2>Test environment and methodology</H2>
      <p>
        Evaluation dates: <strong>Q8 on 9 December 2026</strong>, <strong>BF16 on 9–10 December 2026</strong>.
        All prompt tests ran through the LM Studio developer API at <code>http://127.0.0.1:1234/v1</code> on
        Windows 10. The stress sweep compared two backends — LM Studio and llama.cpp — over 52 cells for
        llama.cpp (LCA0–LCA6, LCB0–LCB10, LCC0–LCC7, LCD0–LCD1, LCF0–LCF1, LCK0–LCK1, LCN0–LCN3, LCP0–LCP5,
        LCQ0–LCQ2, LCR0–LCR3, LCS0–LCS2) and 59 for LM Studio (LMA0–LMA6, LMB0–LMB10, LMC0–LMC7, LMD0–LMD1,
        LME0–LME4, LMF0–LMF1, LMG0–LMG2, LMH0–LMH3, LMI0–LMI2, LMJ0–LMJ3, LMK0–LMK1, LML0–LML1, LMM0–LMM1,
        LMN0–LMN3) per quantization — 111 cells × 3 repetitions × 2 quantizations = 666 timed runs in total.
        Every cell result lives in <code>stress.json</code>; the <code>raw/</code> folder holds the prompt-test
        transcripts (625 files for Q8, 601 for BF16).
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
        headers={['Property', 'Q8_K_XL', 'BF16']}
        rows={[
          ['GGUF file', '<code>NVIDIA-Nemotron-3.5-Bolt-E4B-UD-Q8_K_XL.gguf</code>', '<code>NVIDIA-Nemotron-3.5-Bolt-E4B-BF16.gguf</code>'],
          ['LM Studio model', '<code>nvidia-nemotron-3.5-bolt-e4b@q8_k_xl</code>', '<code>nvidia-nemotron-3.5-bolt-e4b@bf16</code>'],
          ['Architecture', '<code>gemma4</code>', '<code>gemma4</code>'],
          ['Parameters', '7.5B (dense)', '7.5B (dense)'],
          ['GGUF size', '8,192,650,117 bytes (7.63 GiB)', '15,052,786,630 bytes (14.02 GiB)'],
          ['LM Studio size', '9,183,329,152 bytes (8.55 GiB)', '16,043,473,504 bytes (14.94 GiB)'],
          ['Transformer blocks', '42', '42'],
          ['Max context', '131,072', '131,072'],
          ['MoE', 'No (dense)', 'No (dense)'],
          ['Reasoning', 'on/off (default on)', 'on/off (default on)'],
          ['MTP', 'Not supported', 'Not supported'],
          ['Draft model (working)', 'GLM-OCR-f16 (llama.cpp)', 'None — no draft model loaded on LM Studio'],
          ['Draft model (failing)', 'Qwen3.8-27B-DFlash2-Q8_0, Qwen3.8-27B-pi-lora-F16', 'Qwen3.8-27B-pi-lora-F16 (offered as <code>qwen3.8-27b-pi-adapted</code>)'],
        ]}
      />

      <Callout title="model notes" tone="evidence">
        <ul className="list-disc pl-4 space-y-1">
          <li><strong>Dense, not MoE:</strong> The <code>is_moe</code> flag is <code>false</code>. The <code>num_experts</code> axis never ran — LM Studio skipped all four cells and llama.cpp generated none.</li>
          <li><strong>No MTP:</strong> The GGUF metadata does not announce MTP support. Attempting to load with <code>--spec-type draft-mtp</code> causes llama-server to fail to become healthy within 240s. LM Studio reports: "MTP speculative decoding requires a GGUF model with a bundled supported MTP head."</li>
          <li><strong>Draft models:</strong> GLM-OCR-f16 loads and works on llama.cpp, but speculative decoding with it is <em>slower</em> than no spec (27.31 vs 42.25 t/s on Q8). The Qwen3.8 draft candidates fail on both backends: llama-server never becomes healthy within 240 s, and LM Studio reports a missing model hyperparameter key (<code>key not found in model</code>).</li>
          <li><strong>Chat template:</strong> <code>supports_reasoning_effort=False</code>, levels=none. The thinking axis is limited to what the template accepts (on/off only).</li>
        </ul>
      </Callout>

      <H2>The Q8 vs BF16 headline</H2>
      <p>
        The two quantizations produce near-identical output — byte-identical responses on the two deterministic
        tests (01_factual and 02_math_reasoning have matching SHA-256 hashes) — but dramatically different
        speeds. Per prompt test, Q8 is <strong>2.4–3.5× faster</strong> than BF16 on LM Studio; on llama.cpp at
        4k context it is <strong>5.2× faster</strong> (41.86 vs 8.03 t/s), while using <strong>~1 GB less
        VRAM</strong>.
      </p>
      <Table
        headers={['Metric', 'Q8_K_XL', 'BF16', 'Ratio']}
        rows={[
          ['gen t/s (LM Studio, prompt tests)', '11.76–17.23', '3.44–7.08', 'Q8 2.4–3.5× faster'],
          ['gen t/s (llama.cpp, 4k–32k ctx)', '36.60–41.86', '4.54–8.03', 'Q8 5–8× faster'],
          ['prefill t/s (LM Studio, prompt tests)', '43.89–827.54', '26.60–445.94', 'Q8 1.6–1.9× faster'],
          ['TTFT (LM Studio, prompt tests)', '621–1,630 ms', '622–3,025 ms', 'BF16 1.8× slower'],
          ['GPU peak (prompt tests)', '6,295–6,537 MB', '7,319–7,902 MB', 'Q8 uses 1.0–1.4 GB less'],
          ['RAM peak (prompt tests)', '18,472–20,031 MB', '25,222–30,403 MB', 'Q8 uses 6.8–10.4 GB less'],
          ['Total wall time (11 tests)', '3,120 s (52 min)', '10,833 s (3.0 hours)', 'Q8 3.5× faster'],
          ['Thinking share', '9.2%', '9.6%', 'Similar'],
        ]}
      />

      <Callout title="verdict" tone="note">
        <p>
          On an 8 GB VRAM laptop, <strong>Q8 is the only practical choice</strong>. BF16 pushes GPU memory to
          7.3–7.9 GB (near the 8,188 MB limit), leaves no room for the OS or other applications, and runs at
          3.4–7.1 t/s against Q8's 11.8–17.2 t/s — between two and three-and-a-half times slower. The output is
          nearly identical: both quantizations respond byte-for-byte the same on the deterministic tests and
          differ only in wording and implementation details elsewhere (see the response-identity table below).
        </p>
      </Callout>

      <H2>Prompt tests 01–11 (Q8)</H2>
      <p>
        All 11 tests passed on Q8. The table below shows every test with its exact metrics. Thinking tokens are
        reported by the server via <code>usage.completion_tokens_details.reasoning_tokens</code>.
      </p>

      <Table
        headers={['Test', 'TTFT (ms)', 'Wall (ms)', 'gen t/s', 'prefill t/s', 'prompt tok', 'completion tok', 'thinking tok']}
        rows={[
          ['01_factual', '622.1', '1,086', '17.23', '45.01', '28', '8', '0'],
          ['02_math_reasoning', '688.5', '15,445', '14.57', '90.05', '62', '215', '179'],
          ['03_constraints', '621.1', '19,288', '13.98', '98.22', '61', '261', '237'],
          ['04_summarize', '720.3', '23,167', '13.59', '155.48', '112', '305', '246'],
          ['05_explain_simply', '911.5', '14,541', '13.57', '43.89', '40', '185', '82'],
          ['06_rust_min_max_sum', '757.1', '97,747', '12.84', '64.72', '49', '1,245', '282'],
          ['07_langchain_brief', '803.9', '162,866', '12.88', '55.98', '45', '2,087', '402'],
          ['08_langchain_full', '1,062.9', '235,879', '12.68', '418.65', '445', '2,977', '351'],
          ['09_kanban_board', '1,306.8', '888,838', '11.76', '697.14', '911', '10,436', '669'],
          ['10_car_game', '1,396.4', '786,277', '12.32', '698.93', '976', '9,672', '754'],
          ['11_animated_portfolio', '1,630.1', '875,322', '12.45', '827.54', '1,349', '10,875', '330'],
          ['<strong>Aggregate</strong>', '<strong>622–1,630</strong>', '<strong>3,120,456 total</strong>', '<strong>11.76–17.23</strong>', '<strong>43.89–827.54</strong>', '<strong>4,038</strong>', '<strong>38,266</strong>', '<strong>3,532</strong>'],
        ]}
      />

      <H3>Test 01 — factual</H3>
      <p><strong>Prompt:</strong> <code>What is the capital of Australia? Answer in one sentence.</code></p>
      <p><strong>Response:</strong> <code>The capital of Australia is Canberra.</code></p>
      <p>No thinking (0 tokens). Clean, immediate answer.</p>

      <H3>Test 02 — math reasoning</H3>
      <p><strong>Prompt:</strong> <code>A farmer has 17 sheep. All but 9 run away. How many sheep are left? Show your reasoning in under 50 words, then give the final answer on the last line starting with "ANSWER:".</code></p>
      <p><strong>Response:</strong> <code>The phrase "all but 9 run away" means that 9 sheep did not run away and therefore remain on the farm.</code></p>
      <p><code>ANSWER: 9</code></p>
      <p><strong>Thinking (179 tokens):</strong> The model analyzed the question, interpreted "all but 9" correctly, identified the distractor (17 total), and checked the word-count constraint. SHA-256 matches BF16 exactly.</p>

      <H3>Test 03 — constraints</H3>
      <p><strong>Prompt:</strong> <code>Write exactly three bullet points about the benefits of walking. Rules: each bullet must be under 12 words, no bullet may contain the word "the", and the response must start with the line "WALKING:".</code></p>
      <p><strong>Response:</strong></p>
      <Code caption="Q8 output — all constraints met">
{`WALKING:
* Improves heart health
* Reduces stress levels
* Boosts mood naturally`}
      </Code>
      <p><strong>Thinking (237 tokens):</strong> The model drafted bullets, counted words, checked for "the", and verified the header line. SHA-256 differs from BF16 (which produced "Lowers stress levels quickly / Boosts mood and energy").</p>

      <H3>Test 04 — summarize</H3>
      <p><strong>Prompt:</strong> Summarize a paragraph about photosynthesis in exactly two sentences.</p>
      <p><strong>Response (306 chars):</strong> Two sentences covering the mechanism (sunlight, CO2, water, chlorophyll, chloroplasts, oxygen) and the importance (energetic foundation of nearly all life).</p>
      <p><strong>Thinking (246 tokens):</strong> Analyzed the request, extracted key themes, identified the two-sentence structure. SHA-256 differs from BF16 (minor wording differences).</p>

      <H3>Test 05 — explain simply</H3>
      <p><strong>Prompt:</strong> <code>Explain what a CPU cache is to a 10-year-old, in under 100 words.</code></p>
      <p><strong>Response (440 chars):</strong> Uses a desk-versus-shelf analogy (keeping favorite books on your desk instead of a faraway shelf), explains that cache holds frequently used data near the CPU, and comes in under 100 words.</p>
      <p><strong>Thinking (82 tokens):</strong> Plan + constraint checklist (explain CPU cache? Yes. To a 10-year-old? Yes. Under 100 words? Yes). SHA-256 differs from BF16.</p>

      <H3>Test 06 — Rust min/max/sum</H3>
      <p><strong>Prompt:</strong> <code>Write a Rust function that takes a Vec&lt;i64&gt; and returns (min, max, sum) using iterators. Include a doc comment and example.</code></p>
      <p><strong>Response (2,867 chars):</strong> Full Rust function with doc comment, example, and an explicit empty-vector policy: Q8 <em>panics</em> on empty input — documented in the doc comment and covered by a <code>#[should_panic]</code> test. BF16 instead returns <code>(0, 0, 0)</code> for empty input.</p>
      <p><strong>Thinking (282 tokens):</strong> Planned the function signature, iterator usage, edge case handling, and doc comment structure. SHA-256 differs from BF16.</p>

      <H3>Test 07 — LangChain agent (brief)</H3>
      <p><strong>Prompt:</strong> <code>can you build a simple agentic project using langchain which can analyse user request, research, write a report and give it as a output file.</code></p>
      <p><strong>Response (6,711 chars):</strong> Complete LangChain agent with Tavily search tool, AgentExecutor, and file output. Includes prerequisites, installation steps, and full Python code.</p>
      <p><strong>Thinking (402 tokens):</strong> Planned the agentic flow (analysis → research → synthesis → output), tool selection, and implementation approach. SHA-256 differs from BF16.</p>

      <H3>Test 08 — LangChain agent (full spec)</H3>
      <p><strong>Prompt:</strong> Full spec with mandatory requirements: ReAct/Structured Chat Agent, 3+ tools (web search, Wikipedia, Python REPL), exact project structure, CLI input, error handling, report sections.</p>
      <p><strong>Response (10,153 chars):</strong> Complete project with <code>main.py</code>, <code>agent.py</code>, <code>tools.py</code>, <code>requirements.txt</code>, <code>README.md</code>. Uses Tavily, Wikipedia, and Python REPL tools.</p>
      <p><strong>Thinking (351 tokens):</strong> Analyzed all mandatory requirements, selected tools, planned the file structure. SHA-256 differs from BF16 (BF16 includes <code>langchain-openai</code> in requirements, Q8 does not).</p>

      <H3>Test 09 — Kanban board</H3>
      <p><strong>Prompt:</strong> Full spec for a drag-and-drop Kanban board with 4 columns, CRUD modals, search and priority/assignee filters, localStorage persistence, animations, and responsive design.</p>
      <p><strong>Response (34,442 chars):</strong> Complete HTML/CSS/JS application with all required features. The model notes it cannot create physical folders and provides file contents sequentially.</p>
      <p><strong>Thinking (669 tokens):</strong> Planned the structure, HTML skeleton, CSS styling, and JavaScript logic (data model, drag-and-drop, search, filter, stats).</p>

      <H3>Test 10 — Car racing game</H3>
      <p><strong>Prompt:</strong> Full spec for a 2D car racing game with canvas rendering, collision detection, score tracking, and mobile controls.</p>
      <p><strong>Response (29,665 chars):</strong> Complete NEON RACER game with OOP architecture, canvas rendering, UI overlays, and mobile touch controls.</p>
      <p><strong>Thinking (754 tokens):</strong> Planned the structure, HTML canvas setup, CSS neon aesthetic, and JavaScript game loop (60 FPS via requestAnimationFrame).</p>

      <H3>Test 11 — Animated portfolio</H3>
      <p><strong>Prompt:</strong> Full spec for a LUMINA animated portfolio with hero section, about, services, work, stats, contact, scroll animations, and glassmorphism.</p>
      <p><strong>Response (34,013 chars):</strong> Complete single-page portfolio with loading screen, scroll progress bar, navigation, and all required sections.</p>
      <p><strong>Thinking (330 tokens):</strong> Planned the directory structure, CSS foundation (variables, global styles, keyframes), HTML structure, and JavaScript interactions.</p>

      <H2>Prompt tests 01–11 (BF16)</H2>
      <p>
        All 11 tests passed on BF16 as well. The metrics are dramatically slower — gen speeds of 3.44–7.08 t/s
        versus Q8's 11.76–17.23 t/s — but the model produces equivalent quality output.
      </p>

      <Table
        headers={['Test', 'TTFT (ms)', 'Wall (ms)', 'gen t/s', 'prefill t/s', 'prompt tok', 'completion tok', 'thinking tok']}
        rows={[
          ['01_factual', '621.8', '1,752', '7.08', '45.03', '28', '8', '0'],
          ['02_math_reasoning', '1,574.0', '38,307', '5.85', '39.39', '62', '215', '179'],
          ['03_constraints', '1,521.5', '55,853', '5.32', '40.09', '61', '289', '262'],
          ['04_summarize', '1,533.0', '60,654', '5.24', '73.06', '112', '310', '249'],
          ['05_explain_simply', '1,503.6', '33,623', '5.48', '26.60', '40', '176', '82'],
          ['06_rust_min_max_sum', '1,502.0', '261,682', '4.90', '32.62', '49', '1,275', '225'],
          ['07_langchain_brief', '1,522.0', '393,192', '4.57', '29.57', '45', '1,790', '303'],
          ['08_langchain_full', '1,868.8', '802,709', '4.10', '238.12', '445', '3,280', '358'],
          ['09_kanban_board', '2,529.1', '3,256,139', '3.44', '360.21', '911', '11,192', '702'],
          ['10_car_game', '2,423.3', '2,895,360', '3.57', '402.75', '976', '10,323', '750'],
          ['11_animated_portfolio', '3,025.1', '3,033,951', '3.51', '445.94', '1,349', '10,649', '682'],
          ['<strong>Aggregate</strong>', '<strong>622–3,025</strong>', '<strong>10,833,222 total</strong>', '<strong>3.44–7.08</strong>', '<strong>26.60–445.94</strong>', '<strong>4,038</strong>', '<strong>39,507</strong>', '<strong>3,792</strong>'],
        ]}
      />

      <Callout title="bf16 wall time" tone="warn">
        <p>
          The total wall time for all 11 BF16 tests was <strong>10,833 seconds (3.0 hours)</strong> compared to
          Q8's 3,120 seconds (52 minutes) — 3.5× longer. The two long-running tests (09_kanban and
          11_animated_portfolio) each took over 50 minutes on BF16 versus ~15 minutes on Q8.
        </p>
      </Callout>

      <H2>Response identity: which tests matched</H2>
      <p>
        Comparing SHA-256 hashes of the response text between Q8 and BF16 reveals which tests produced identical
        output. Tests 01 and 02 (the most deterministic) match exactly. Tests 03–11 differ in wording, code
        structure, or implementation details. One difference is behavioral rather than cosmetic: in test 06, Q8
        panics on an empty vector while BF16 returns zeros.
      </p>
      <Table
        headers={['Test', 'SHA-256 match', 'Difference']}
        rows={[
          ['01_factual', '<strong>Yes</strong>', 'Identical response'],
          ['02_math_reasoning', '<strong>Yes</strong>', 'Identical response + thinking'],
          ['03_constraints', 'No', 'Q8: "Reduces stress levels" vs BF16: "Lowers stress levels quickly"'],
          ['04_summarize', 'No', 'Minor wording differences in both sentences'],
          ['05_explain_simply', 'No', 'Different analogy phrasing'],
          ['06_rust_min_max_sum', 'No', 'Q8 panics on empty vec (documented); BF16 returns (0,0,0)'],
          ['07_langchain_brief', 'No', 'Different code structure and comments'],
          ['08_langchain_full', 'No', 'BF16 includes langchain-openai in requirements; Q8 does not'],
          ['09_kanban_board', 'No', 'Different HTML/CSS/JS implementation details'],
          ['10_car_game', 'No', 'Different game architecture and UI structure'],
          ['11_animated_portfolio', 'No', 'Different CSS/JS implementation'],
        ]}
      />

      <H2>Stress sweep: Q8 on llama.cpp vs LM Studio</H2>
      <p>
        The stress sweep tested 52 llama.cpp cells and 59 LM Studio cells, each run 3 times. llama.cpp consistently
        outperforms LM Studio on Q8 at every context length.
      </p>

      <H3>Context length sweep (Q8)</H3>
      <Table
        headers={['Context', 'llama.cpp gen t/s', 'LM Studio gen t/s', 'Speedup', 'llama.cpp GPU peak', 'LM Studio GPU peak']}
        rows={[
          ['4,096', '41.86', '13.32', '3.1×', '5,880 MB', '5,606 MB'],
          ['8,192', '40.93', '13.48', '3.0×', '5,948 MB', '5,591 MB'],
          ['16,384', '39.31', '11.89', '3.3×', '6,084 MB', '5,675 MB'],
          ['32,768', '36.60', '9.17', '4.0×', '6,356 MB', '5,871 MB'],
          ['65,536', '27.98', '6.55', '4.3×', '6,732 MB', '6,291 MB'],
          ['131,072', '5.99', '3.91', '1.5×', '6,832 MB', '7,172 MB'],
          ['262,144', 'error', 'misconfigured', '—', '—', '7,761 MB'],
        ]}
      />

      <Callout title="context cliff" tone="warn">
        <p>
          Both backends hit a performance cliff at 131k context. llama.cpp drops from 27.98 t/s at 64k to
          5.99 t/s at 131k (4.7× slowdown). LM Studio drops from 6.55 to 3.91 t/s. The 262k context never
          runs: the harness probe prompt is 261,554 tokens, which exceeds the model's 131,072-token maximum —
          llama.cpp returns HTTP 400 <code>exceed_context_size_error</code> and LM Studio marks the cell
          misconfigured. <strong>Stay at or below 65k context for usable speeds.</strong>
        </p>
      </Callout>

      <H3>Temperature sweep (Q8, llama.cpp)</H3>
      <Table
        headers={['Temperature', 'gen t/s', 'prefill t/s', 'TTFT (ms)']}
        rows={[
          ['0.0', '42.94', '1,250.7', '187.7'],
          ['0.1', '42.78', '1,239.1', '190.6'],
          ['0.2', '42.59', '1,300.4', '180.1'],
          ['0.3', '42.44', '1,324.0', '176.9'],
          ['0.4', '42.37', '1,320.2', '177.4'],
          ['0.5', '42.34', '1,271.4', '185.5'],
          ['0.6', '42.32', '1,292.4', '181.3'],
          ['0.7', '42.24', '1,211.5', '197.4'],
          ['0.8', '42.22', '1,293.8', '181.1'],
          ['0.9', '42.24', '1,191.6', '200.2'],
          ['1.0', '42.87', '1,681.0', '152.1'],
        ]}
      />
      <p>Temperature has minimal effect on speed (42.2–42.9 t/s range). The slight uptick at 1.0 is within noise.</p>

      <H3>Thinking on/off (Q8, both backends)</H3>
      <Table
        headers={['Backend', 'Thinking off', 'Thinking on', 'Difference']}
        rows={[
          ['llama.cpp', '45.72 t/s', '42.46 t/s', 'Thinking off is 7.7% faster'],
          ['LM Studio', '16.71 t/s', '15.25 t/s', 'Thinking off is 9.6% faster'],
        ]}
      />

      <H2>Stress sweep: BF16 on llama.cpp vs LM Studio</H2>
      <p>
        BF16 follows the same patterns as Q8 but at dramatically lower speeds. The llama.cpp advantage over
        LM Studio shrinks to 1.2–1.6× here — once the weights are 14 GiB instead of 7.6 GiB, both backends
        become memory-bandwidth-bound.
      </p>

      <H3>Context length sweep (BF16)</H3>
      <Table
        headers={['Context', 'llama.cpp gen t/s', 'LM Studio gen t/s', 'Speedup', 'llama.cpp GPU peak', 'LM Studio GPU peak']}
        rows={[
          ['4,096', '8.03', '5.36', '1.5×', '7,191 MB', '6,143 MB'],
          ['8,192', '7.78', '4.89', '1.6×', '7,138 MB', '6,164 MB'],
          ['16,384', '6.28', '4.37', '1.4×', '6,966 MB', '6,248 MB'],
          ['32,768', '4.54', '3.81', '1.2×', '7,105 MB', '6,440 MB'],
          ['65,536', '3.41', '2.79', '1.2×', '7,003 MB', '6,824 MB'],
          ['131,072', '2.23', '1.62', '1.4×', '7,045 MB', '7,687 MB'],
          ['262,144', 'error', 'misconfigured', '—', '—', '7,793 MB'],
        ]}
      />

      <Callout title="bf16 vram pressure" tone="warn">
        <p>
          BF16 on llama.cpp uses 7.0–7.2 GB VRAM at most context lengths, leaving only ~1 GB for the OS and
          other applications. At 131k context, LM Studio BF16 peaks at 7,687 MB — dangerously close to the
          8,188 MB limit. The 262k context never runs on either backend: the 261,554-token probe prompt exceeds
          the model's 131,072-token maximum context.
        </p>
      </Callout>

      <H3>Thinking on/off (BF16, both backends)</H3>
      <Table
        headers={['Backend', 'Thinking off', 'Thinking on', 'Difference']}
        rows={[
          ['llama.cpp', '10.01 t/s', '8.19 t/s', 'Thinking off is 22.2% faster'],
          ['LM Studio', '7.19 t/s', '5.80 t/s', 'Thinking off is 24.0% faster'],
        ]}
      />

      <H2>llama.cpp per-knob results (Q8)</H2>
      <Table
        headers={['Knob', 'Values', 'gen t/s', 'Notes']}
        rows={[
          ['<code>-ngl</code>', '0 / 8 / 16 / 24 / 32 / 99', '8.03 / 8.28 / 9.61 / 12.69 / 18.08 / skipped', 'GPU offload is critical — ngl 32 is 2.25× faster than ngl 0'],
          ['<code>--threads</code>', '4 / 7 / 14 / 20', '42.03 / 41.94 / 42.00 / 41.97', 'No meaningful difference (42.0 t/s across all)'],
          ['<code>--ubatch-size</code>', '64 / 128 / 512', '42.20 / 42.16 / 42.13', 'No meaningful difference'],
          ['<code>-ctk/-ctv</code>', 'f16 / q8_0 / q4_0', '42.03 / 41.49 / 41.28', 'KV quantization has minimal effect at 4k ctx'],
          ['<code>-fa</code>', 'on / off', '42.09 / 40.24', 'Flash on is 4.6% faster'],
          ['KV placement', 'GPU / CPU', '35.56 / 29.00', 'KV on GPU is 22.6% faster'],
          ['Speculative', 'off / GLM-OCR', '42.25 / 27.31', 'GLM-OCR draft is 35% slower than no spec'],
          ['MTP', 'off / mtp / mtp-max4', '42.25 / skipped / skipped', 'MTP not supported by this GGUF'],
          ['<code>--reasoning</code>', 'off / on', '45.72 / 42.46', 'Thinking off is 7.7% faster'],
          ['<code>max_tokens</code>', '128–16,384', '41.14–41.43', 'No meaningful difference'],
          ['<code>temperature</code>', '0.0–1.0', '42.22–42.94', 'No meaningful difference'],
        ]}
      />

      <H2>llama.cpp per-knob results (BF16)</H2>
      <Table
        headers={['Knob', 'Values', 'gen t/s', 'Notes']}
        rows={[
          ['<code>-ngl</code>', '0 / 8 / 16 / 24 / 32 / 99', '4.56 / 4.71 / 5.41 / skipped / skipped / skipped', 'ngl 24+ skipped (VRAM limit)'],
          ['<code>--threads</code>', '4 / 7 / 14 / 20', '8.45 / 8.71 / 8.24 / 7.68', '7 threads slightly best; 20 threads worst'],
          ['<code>--ubatch-size</code>', '64 / 128 / 512', '8.21 / 8.24 / 8.20', 'No meaningful difference'],
          ['<code>-ctk/-ctv</code>', 'f16 / q8_0 / q4_0', '8.24 / 7.74 / 7.58', 'q8_0 costs ~6% and q4_0 ~8% vs f16 at 4k ctx'],
          ['<code>-fa</code>', 'on / off', '8.16 / 8.25', 'Flash off is 1.1% faster (noise)'],
          ['KV placement', 'GPU / CPU', '7.29 / 6.46', 'KV on GPU is 12.8% faster'],
          ['Speculative', 'off / GLM-OCR', '8.22 / 5.63', 'GLM-OCR draft is 31.5% slower than no spec'],
          ['MTP', 'off / mtp / mtp-max4', '8.22 / skipped / skipped', 'MTP not supported'],
          ['<code>--reasoning</code>', 'off / on', '10.01 / 8.19', 'Thinking off is 22.2% faster'],
          ['<code>max_tokens</code>', '128–16,384', '7.68–7.83', 'No meaningful difference'],
          ['<code>temperature</code>', '0.0–1.0', '8.09–11.76', 'Slight uptick at 0.9–1.0 (within noise)'],
        ]}
      />

      <H2>LM Studio per-knob results (Q8)</H2>
      <Table
        headers={['Knob', 'Values', 'gen t/s', 'Notes']}
        rows={[
          ['<code>--gpu</code> offload', 'off / 0.25 / 0.5 / 0.75 / max', '8.09 / 9.31 / 12.87 / 19.69 / skipped', '0.75 offload is 2.4× faster than off; max skipped (VRAM limit)'],
          ['<code>parallel</code>', '1 / 2 / 4', '15.28 / 15.49 / 15.12', 'No meaningful difference'],
          ['<code>eval_batch_size</code>', '512 / 1024 / 2048 / 4096', '15.29 / 14.91 / 15.21 / 15.02', 'No meaningful difference'],
          ['<code>physical_batch_size</code>', '256 / 512 / 1024', '15.07 / 15.22 / 15.59', 'No meaningful difference'],
          ['<code>flash_attention</code>', 'on / off', '15.80 / 15.41', 'Flash on is 2.5% faster'],
          ['KV placement', 'GPU / CPU', '15.87 / 14.85', 'KV on GPU is 6.9% faster'],
          ['<code>lazy_mode</code>', 'off / auto', '15.63 / 15.45', 'No meaningful difference'],
          ['<code>context_checkpoints</code>', '0 / 32', '15.61 / 15.57', 'No meaningful difference'],
          ['<code>num_experts</code>', '4 / 8 / 16 / 32', 'skipped / skipped / skipped / skipped', 'Not MoE — all skipped'],
          ['<code>reasoning_effort</code>', 'none / default', '16.71 / 15.25', 'Thinking off is 9.6% faster'],
          ['<code>max_tokens</code>', '128–16,384', '14.60–15.19', 'No meaningful difference'],
          ['<code>temperature</code>', '0.0–1.0', '14.25–16.12', 'No meaningful difference'],
          ['Speculative', 'off / mtp / mtp-max4 / draft', '15.57 / skipped / skipped / skipped', 'All skipped on LM Studio'],
        ]}
      />

      <H2>LM Studio per-knob results (BF16)</H2>
      <Table
        headers={['Knob', 'Values', 'gen t/s', 'Notes']}
        rows={[
          ['<code>--gpu</code> offload', 'off / 0.25 / 0.5 / 0.75 / max', '4.25 / 4.96 / skipped / skipped / skipped', '0.5+ skipped (VRAM limit)'],
          ['<code>parallel</code>', '1 / 2 / 4', '5.83 / 5.24 / 5.08', 'Parallel 2/4 slightly slower'],
          ['<code>eval_batch_size</code>', '512 / 1024 / 2048 / 4096', '5.70 / 5.68 / 5.25 / 5.40', 'No clear trend (5.25–5.70 t/s)'],
          ['<code>physical_batch_size</code>', '256 / 512 / 1024', '5.19 / 5.59 / 5.86', '1024 slightly best'],
          ['<code>flash_attention</code>', 'on / off', '5.83 / 5.65', 'Flash on is 3.2% faster'],
          ['KV placement', 'GPU / CPU', '5.74 / 5.25', 'KV on GPU is 9.3% faster'],
          ['<code>lazy_mode</code>', 'off / auto', '5.82 / 5.77', 'No meaningful difference'],
          ['<code>context_checkpoints</code>', '0 / 32', '5.83 / 5.82', 'No meaningful difference'],
          ['<code>num_experts</code>', '4 / 8 / 16 / 32', 'skipped / skipped / skipped / skipped', 'Not MoE'],
          ['<code>reasoning_effort</code>', 'none / default', '7.19 / 5.80', 'Thinking off is 24.0% faster'],
          ['<code>max_tokens</code>', '128–16,384', '5.36–5.52', 'No meaningful difference'],
          ['<code>temperature</code>', '0.0–1.0', '5.46–5.73', 'No meaningful difference'],
          ['Speculative', 'off / mtp / mtp-max4 / draft', '5.83 / skipped / skipped / skipped', 'All skipped'],
        ]}
      />

      <H2>Recommended settings</H2>

      <H3>llama.cpp (Q8)</H3>
      <Code caption="Recommended llama-server command for Q8 on 8 GB VRAM">
{`llama-server.exe -m "NVIDIA-Nemotron-3.5-Bolt-E4B-UD-Q8_K_XL.gguf" \\
  -c 65536 --parallel 1 -t 7 -b 2048 -ub 512 \\
  -fa on --cache-type-k q8_0 --cache-type-v q8_0 \\
  --no-context-shift --port 8099 --host 127.0.0.1`}
      </Code>
      <Table
        headers={['Setting', 'Why', 'Evidence']}
        rows={[
          ['<code>-c 65536</code>', 'Best balance of speed and context — 27.98 t/s at 64k vs 5.99 at 131k', 'LCA4 vs LCA5'],
          ['<code>-t 7</code>', 'Optimal thread count for this CPU (42.0 t/s across 4–20 threads)', 'LCR0–LCR3'],
          ['<code>-fa on</code>', 'Flash attention on is 4.6% faster than off', 'LCK0 vs LCK1'],
          ['<code>--cache-type-k/v q8_0</code>', 'KV quantization has minimal effect; q8_0 saves VRAM at larger ctx', 'LCQ0–LCQ2'],
          ['<code>--parallel 1</code>', 'Single sequence is fastest for single-user use', 'Default'],
          ['<code>--no-context-shift</code>', 'Prevents context sliding which degrades quality', 'Best practice'],
        ]}
      />

      <H3>llama.cpp (BF16)</H3>
      <Code caption="Recommended llama-server command for BF16 (if you must use it)">
{`llama-server.exe -m "NVIDIA-Nemotron-3.5-Bolt-E4B-BF16.gguf" \\
  -c 32768 --parallel 1 -t 7 -b 2048 -ub 512 \\
  -fa on --cache-type-k q8_0 --cache-type-v q8_0 \\
  --no-context-shift --port 8099 --host 127.0.0.1`}
      </Code>
      <p>
        BF16 caps at 32k context to stay within VRAM. Even then, speeds are 4.54 t/s — use Q8 instead.
      </p>

      <H3>LM Studio (Q8)</H3>
      <Code caption="Recommended LM Studio load settings for Q8">
{`lms load nvidia-nemotron-3.5-bolt-e4b@q8_k_xl \\
  --gpu 0.75 --context-length 65536 \\
  --flash-attention --kv-cache-type q8_0`}
      </Code>
      <p>
        The <code>--gpu 0.75</code> offload gives 19.69 t/s at short context — the fastest LM Studio
        configuration tested; full GPU offload (<code>--gpu max</code>) was skipped due to VRAM limits. On the
        context sweep with default load settings, LM Studio delivered 13.32 t/s at 4k, 9.17 t/s at 32k and
        6.55 t/s at 64k, so pair the offload with a moderate context rather than assuming 19.69 t/s holds at
        larger contexts.
      </p>

      <H3>LM Studio (BF16)</H3>
      <Code caption="Recommended LM Studio load settings for BF16 (if you must use it)">
{`lms load nvidia-nemotron-3.5-bolt-e4b@bf16 \\
  --gpu 0.25 --context-length 32768 \\
  --flash-attention --kv-cache-type q8_0`}
      </Code>
      <p>
        BF16 on LM Studio is capped at 25% GPU offload due to VRAM limits, giving 4.96 t/s. Not recommended
        for practical use.
      </p>

      <H2>Limitations and what the data cannot say</H2>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li><strong>Quality is unmeasured.</strong> This evaluation measures speed and memory, not output quality. The SHA-256 comparison shows identical responses on deterministic tests, but creative tasks may differ in ways that matter.</li>
        <li><strong>Single-trial prompt tests.</strong> Each prompt test ran once per quantization. The stress sweep used 3 repetitions per cell, but the 11 prompt tests are single-run.</li>
        <li><strong>Thinking tokens are approximate.</strong> The server reports reasoning tokens via the API, but the exact boundary between thinking and response text may vary.</li>
        <li><strong>No MTP testing.</strong> MTP is not supported by this GGUF, so no MTP speed data exists.</li>
        <li><strong>Draft model performance is environment-specific.</strong> GLM-OCR-f16 works but is slower than no spec. Other draft models fail to load. Results may differ with different draft models.</li>
        <li><strong>VRAM measurements are approximate.</strong> GPU peak is sampled during generation, not measured at every token. Actual VRAM usage may vary.</li>
        <li><strong>Temperature and max_tokens have no quality data.</strong> The stress sweep measures speed only. Higher temperatures may produce different quality outputs.</li>
        <li><strong>BF16 quality equivalence is inferred.</strong> Identical responses on 2/11 tests and closely matching output on the other 9 (with one behavioral difference in test 06) suggests broad parity, but this is not a rigorous quality evaluation.</li>
      </ul>

      <H2>Bottom line</H2>
      <Callout title="bottom line" tone="note">
        <p>
          <strong>Use Q8_K_XL.</strong> It is 2.4–3.5× faster than BF16 per prompt test on LM Studio and 5.2×
          faster on llama.cpp at 4k context, uses 1 GB less VRAM, and produces near-identical output. BF16 is
          not practical on 8 GB VRAM — it pushes GPU memory to 7.3–7.9 GB, leaves no headroom for the OS, and
          runs at 3.4–7.1 t/s.
        </p>
        <p>
          On llama.cpp with Q8, expect 37–42 t/s at 4k–32k context, dropping to 28 t/s at 64k and 6 t/s at 131k.
          Stay at or below 65k context for usable speeds. On LM Studio with Q8, expect 9–13 t/s across 4k–32k
          context at default load, or up to 19.69 t/s at short context with <code>--gpu 0.75</code> offload.
        </p>
        <p>
          The model is dense (not MoE), has no MTP support, and its draft model (GLM-OCR) is slower than no
          speculative decoding. Thinking off gives a 7–24% speed boost depending on backend and quantization.
        </p>
      </Callout>
    </article>
  )
}
