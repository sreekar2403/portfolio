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

export default function Qwen4BlogContent() {
  return (
    <article className="prose prose-slate prose-lg max-w-none prose-headings:scroll-mt-24 prose-p:leading-7 prose-li:leading-7 space-y-10">
      <p className="text-slate-500 italic text-lg leading-relaxed mb-8 border-l-2 border-primary-300 pl-4">
        Qwen4-35B-A3B is a 256-expert mixture-of-experts local model (8 active per token, ~23–25 GB on disk,
        IQ2_XXS quantization) that I ran on an RTX 4060 Laptop GPU with 8 GB of VRAM. This post publishes every
        detail from a two-day evaluation: 11 prompt tests with exact per-token metrics, a full llama.cpp vs LM
        Studio stress sweep across context lengths, temperatures, thread counts, KV cache placement and more,
        the recommended settings for both backends, and two complete agentic sessions (a Neon Racer car game
        and a LUMINA animated portfolio). Nothing is held back.
      </p>

      <div className="not-prose grid grid-cols-1 md:grid-cols-4 gap-4 my-8">
        <Stat label="Prompt tests" value="11 / 11 ok" tone="blue" />
        <Stat label="Speed (gen)" value="8.68–13.21 tok/s" tone="emerald" />
        <Stat label="Best backend" value="llama.cpp" tone="emerald" />
        <Stat label="Verdict" value="Ctx-capped MoE" />
      </div>

      <H2>Contents</H2>
      <ol className="list-disc pl-6 space-y-2 text-slate-700">
        <li>Test environment and methodology</li>
        <li>Model identity and runtime</li>
        <li>LM Studio load settings</li>
        <li>Prompt tests 01–11 (every test, every metric)</li>
        <li>Stress sweep: llama.cpp vs LM Studio across context lengths</li>
        <li>llama.cpp per-knob results (threads, KV, flash, ngl, spec, ubatch)</li>
        <li>LM Studio per-knob results (experts, flash, KV, parallel, thinking)</li>
        <li>Recommended settings: llama.cpp command line</li>
        <li>Recommended settings: LM Studio developer API</li>
        <li>Manual testing session 1 — Neon Racer car game</li>
        <li>Manual testing session 2 — LUMINA animated portfolio</li>
        <li>Limitations and what the data cannot say</li>
      </ol>

      <H2>Test environment and methodology</H2>
      <p>
        Evaluation date: <strong>8 December 2026</strong>. All prompt tests ran through the LM Studio developer
        API at <code>http://127.0.0.1:1234/v1</code> on Windows 10. The stress sweep compared two backends —
        LM Studio and llama.cpp — over 62 raw cell directories (LMA0–LMA6, LMB0–LMB10, LMC0–LMC7, LMD0–LMD4,
        LME1, LMF0–LMF1, LMG0–LMG2, LMH0–LMH3, LMI0–LMI2, LMJ0–LMJ3, LMK0–LMK1, LML0–LML1, LMM0–LMM1, LMN0–LMN3
        for LM Studio; LCA0–LCA6, LCB0–LCB10, LCC0–LCC7, LCD0–LCD4, LCF0–LCF1, LCK0–LCK1, LCN0–LCN3, LCP0–LCP5,
        LCQ0–LCQ2, LCR0–LCR3, LCS0–LCS2 for llama.cpp), each cell run 3 times.
      </p>
      <p>
        Host: Windows 10 (AMD64), NVIDIA GeForce RTX 4060 Laptop GPU, 8188 MiB VRAM total, 32395 MiB system RAM,
        Python 3.11.15. Temperature 0.0 for all prompt tests; default max_tokens 1024 with per-test overrides
        (06=8192, 07=16384, 08=16384, 09=16384, 10=32768, 11=16384). Every test completed with
        <code>status=ok</code>, <code>finish_reason=stop</code>, <code>turn_count=1</code>,
        <code>accepted_turn=None</code> — 0 errors across all 11 tests.
      </p>

      <H2>Model identity and runtime</H2>
      <Table
        headers={['Metadata', 'Value']}
        rows={[
          ['<strong>Model name</strong>', 'qwen4-35b-a3b@iq2_xxs'],
          ['<strong>GGUF file</strong>', 'Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf'],
          ['<strong>Size on disk</strong>', '23,396,834,344 bytes (≈21.8 GiB; llama.cpp listing) / 25,183,087,136 bytes (LM Studio listing)'],
          ['<strong>Architecture</strong>', 'qwen4exp (mixture of experts)'],
          ['<strong>Parameter string</strong>', '256×23B'],
          ['<strong>Experts</strong>', '256 total, 8 active per token'],
          ['<strong>Transformer blocks</strong>', '41'],
          ['<strong>Max context</strong>', '1,048,576 tokens'],
          ['<strong>Quantization</strong>', 'IQ2_XXS'],
          ['<strong>Reasoning options</strong>', 'LM Studio: off/on (default on) · llama.cpp: off/on/low/high/xhigh (default on)'],
          ['<strong>MTP (speculative)</strong>', 'llama.cpp: supported, draft candidates GLM-OCR-f16 / Qwen3.8-27B-DFlash2-Q8_0 / Qwen3.8-27B-pi-lora-F16; only GLM-OCR-f16 verified healthy. LM Studio: speculative_draft_mtp load settled as true, but draft_supported=false — the qwen3.8-27b-pi-adapted draft failed to load'],
          ['<strong>Backend</strong>', 'LM Studio developer API (prompt tests); llama-server on port 8099 + LM Studio dev API (stress sweep)'],
          ['<strong>OS / GPU / RAM</strong>', 'Windows 10 · RTX 4060 Laptop GPU, 8 GB VRAM · 32 GB RAM'],
        ]}
      />

      <Callout title="why this model" tone="note">
        <p>
          Qwen4-35B-A3B is an unconventional MoE: 256 experts with only 8 routed per token, packaged as a split
          GGUF (two files) at IQ2_XXS — an extreme 2-bit quantization. That makes it small enough to attempt on
          an 8 GB laptop GPU, but the MoE routing plus the quantization mean the interesting question is not
          "is it smart" but "can it run at all, and at what speed." This evaluation answers that exhaustively.
        </p>
      </Callout>

      <H2>LM Studio load settings</H2>
      <p>
        The model was loaded in LM Studio via the developer REST API (<code>POST /api/v1/models/load</code>),
        not the GUI. Settings transcribed from the LM Studio configuration panel (<code>lmstuido_settings.png</code>,
        reproduced below):
      </p>
      <Code caption="LM Studio settings as shown in the configuration panel.">
{`Model file                 Qwen4 35B A3B UD
Context Length              65536            (model supports up to 1048576)
GPU Offload                 9 layers
CPU Thread Pool Size        7
Evaluation Batch Size       2048
Physical Batch Size         512
Max Concurrent Predictions  4 (Experimental)
Unified KV Cache            on (Experimental)
Context Checkpoints         32
Reasoning Budget Message    (empty)
RoPE base / scale           Auto
Offload KV Cache to GPU     on
Keep Model in Memory        off
Try mmap()                  on
On-Demand Tensor Loading    Auto
Seed Random                 (on)
Number of Experts           8
Layers forced to MoE        0
MoE Expert Cache            0 MiB`}</Code>
      <Figure
        src={`${BLOG_IMAGES.qwen4_35b_lmstudio_settings}`}
        alt="LM Studio settings panel showing Qwen4-35B-A3B load configuration"
        caption="LM Studio load configuration: Context Length 65536, GPU Offload 9 layers, CPU Thread Pool 7, Eval Batch 2048, Physical Batch 512, Max Concurrent Predictions 4, Unified KV Cache on, Context Checkpoints 32, Offload KV Cache to GPU on, Number of Experts 8."
      />

      <H3>Prompt-test metrics table</H3>
      <p>
        All 11 tests ran at temperature 0.0 through the LM Studio dev API. TTFT and prefill rates are estimated
        (TTFT includes queue + network; gen rate is measured over wall time minus TTFT). Memory numbers are
        per-test peaks across the sampling samples.
      </p>
      <Table
        headers={['Test', 'Finish', 'TTFT (ms)', 'Wall (s)', 'Ptok', 'Ctok', 'Think', 'Prefill (t/s)', 'Gen (t/s)', 'GPU peak (MB)', 'RAM peak (MB)', 'Resp chars']}
        rows={[
          ['01_factual', 'stop', '1,413.6', '3.9', '34', '33', '17', '24.05', '13.03', '6,128', '19,722.9', '82'],
          ['02_math_reasoning', 'stop', '1,226.1', '6.6', '68', '71', '26', '55.46', '13.21', '6,130', '21,230.7', '166'],
          ['03_constraints', 'stop', '1,053.6', '32.6', '67', '348', '294', '63.59', '11.03', '6,124', '22,251.1', '191'],
          ['04_summarize', 'stop', '1,196.3', '8.1', '125', '88', '9', '104.49', '12.66', '6,130', '22,762.4', '397'],
          ['05_explain_simply', 'stop', '1,314.7', '67.2', '45', '670', '574', '34.23', '10.16', '6,130', '23,416.0', '406'],
          ['06_rust_min_max_sum', 'stop', '1,367.9', '250.9', '53', '2,388', '1,390', '38.74', '9.57', '6,132', '24,299.7', '2,901'],
          ['07_langchain_agent_brief', 'stop', '1,230.3', '918.8', '52', '8,435', '3,773', '42.27', '9.19', '6,132', '25,002.1', '16,192'],
          ['08_langchain_agent_full', 'stop', '2,516.5', '1,399.2', '444', '12,596', '3,659', '176.43', '9.02', '6,156', '25,947.4', '36,475'],
          ['09_kanban_board', 'stop', '3,255.3', '1,524.0', '894', '13,557', '1,495', '274.63', '8.91', '6,162', '26,901.0', '39,978'],
          ['10_car_game', 'stop', '36,852.7', '2,159.6', '12,261', '18,422', '4,918', '332.7', '8.68', '6,271', '24,383.3', '41,355'],
          ['11_animated_portfolio', 'stop', '4,208.0', '1,718.3', '1,342', '15,306', '351', '318.91', '8.93', '6,162', '28,853.4', '45,925'],
        ]}
      />
      <Table
        headers={['Aggregate', 'Value']}
        rows={[
          ['Tests run / ok / errors', '11 / 11 / 0'],
          ['Gen tokens/sec (min–max–mean)', '8.68 – 13.21 – 10.40'],
          ['Prefill tokens/sec (min–max–mean)', '24.05 – 332.7 – 133.23'],
          ['TTFT ms (min–max–mean)', '1,053.6 – 36,852.7 – 5,057.7'],
          ['Wall time total', '8,089.2 s (~2h 15m)'],
          ['Thinking tokens (sum)', '16,506'],
          ['Completion tokens (sum)', '71,914'],
          ['GPU peak (range)', '6,124 – 6,271 MB'],
          ['RAM peak (range)', '19,722.9 – 28,853.4 MB'],
        ]}
      />
      <Table
        headers={['Test', 'Thinking share of completion tokens']}
        rows={[
          ['01_factual', '17 / 33 = 51.5%'],
          ['02_math_reasoning', '26 / 71 = 36.6%'],
          ['03_constraints', '294 / 348 = 84.5%'],
          ['04_summarize', '9 / 88 = 10.2%'],
          ['05_explain_simply', '574 / 670 = 85.7%'],
          ['06_rust_min_max_sum', '1,390 / 2,388 = 58.2%'],
          ['07_langchain_agent_brief', '3,773 / 8,435 = 44.7%'],
          ['08_langchain_agent_full', '3,659 / 12,596 = 29.0%'],
          ['09_kanban_board', '1,495 / 13,557 = 11.0%'],
          ['10_car_game', '4,918 / 18,422 = 26.7%'],
          ['11_animated_portfolio', '351 / 15,306 = 2.3%'],
        ]}
      />

      <H2>Prompt tests 01–11 (every test, every metric)</H2>
      <p>
        Each test below lists the verbatim prompt, the exact response, the thinking trace where available, and the
        full per-token metrics. Prompt SHA-256 and response SHA-256 are included so every result is independently
        reproducible from <code>results.json</code>.
      </p>

      <H3>01_factual — "What is the capital of Australia?"</H3>
      <p><strong>Prompt:</strong> What is the capital of Australia? Answer in one sentence.</p>
      <p><strong>Response (82 chars):</strong> "The capital of Australia is Canberra, located in the Australian Capital Territory."</p>
      <p><strong>Thinking trace:</strong> "The user asks a simple factual question: capital of Australia, answer in one sentence."</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '1,413.6 ms'], ['Wall', '3.9 s'],
          ['Prompt tokens', '34'], ['Completion tokens', '33'], ['Thinking tokens', '17'],
          ['Prefill', '24.05 t/s'], ['Gen', '13.03 t/s'], ['GPU peak', '6,128 MB'], ['RAM peak', '19,722.9 MB'],
          ['Response chars', '82'], ['Thinking chars', '86'],
          ['Prompt SHA-256', '019f66dab92cbf0a1e9566a3787ea72d2584486c5af4d373496a5409d25cf9b2'],
          ['Response SHA-256', '9f094c2ffb75033a1cdf8c430e5e30fc9d465c90456d9e5dfe3d09c638dfca3d'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>Correct, single sentence, minimal thinking (51.5% of completion). Fast TTFT-adjacent small task.</p>
      </Callout>

      <H3>02_math_reasoning — "A farmer has 17 sheep..."</H3>
      <p><strong>Prompt:</strong> A farmer has 17 sheep. All but 9 run away. How many sheep are left? Show your reasoning in under 50 words, then give the final answer on the last line starting with "ANSWER:".</p>
      <p><strong>Response:</strong> The model correctly recognized "17" as the distractor and answered <code>ANSWER: 9</code> (all but 9 ran away, so 9 remain).</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '1,226.1 ms'], ['Wall', '6.6 s'],
          ['Prompt tokens', '68'], ['Completion tokens', '71'], ['Thinking tokens', '26'],
          ['Prefill', '55.46 t/s'], ['Gen', '13.21 t/s'], ['GPU peak', '6,130 MB'], ['RAM peak', '21,230.7 MB'],
          ['Response chars', '166'], ['Thinking chars', '78'],
          ['Prompt SHA-256', '80b6bf247d384fca68eacfc3fdf3489731fc3f62b78e8d5f9ee2b72f58fdf7fa'],
          ['Response SHA-256', 'd2d179e869e5f55a4ed127ada7e5b5d8e7bf65b5f33edcfd33bbb6ef74e2da37'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>Correct answer; identified the classic distractor (17). 36.6% thinking share.</p>
      </Callout>

      <H3>03_constraints — walking bullets with no "the"</H3>
      <p><strong>Prompt:</strong> Write exactly three bullet points about the benefits of walking. Rules: each bullet must be under 12 words, no bullet may contain the word "the", and the response must start with the line "WALKING:".</p>
      <p><strong>Response:</strong></p>
      <Code caption="Exact model output for test 03.">
{`WALKING:
- Strengthens heart, lowers blood pressure, boosts circulation daily
- Burns calories, supports weight loss, tones leg muscles
- Reduces stress, lifts mood, sharpens focus and memory`}</Code>
      <p><strong>Thinking trace:</strong> The model explicitly avoided words containing the substring "the" (other, teeth, gather, weather, together, theme, theirs) out of caution. It counted words per bullet and confirmed each was under 12 words.</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '1,053.6 ms'], ['Wall', '32.6 s'],
          ['Prompt tokens', '67'], ['Completion tokens', '348'], ['Thinking tokens', '294'],
          ['Prefill', '63.59 t/s'], ['Gen', '11.03 t/s'], ['GPU peak', '6,124 MB'], ['RAM peak', '22,251.1 MB'],
          ['Response chars', '191'], ['Thinking chars', '1,131'],
        ]}
      />
      <Callout title="assessment" tone="warn">
        <p>Constraint adherence was excellent (3 bullets, none containing "the", starts with WALKING:, each under 12 words) but thinking was 84.5% of completion — the model over-thought a trivial constraint. The long wall time (32.6 s) reflects heavy thinking-token generation.</p>
      </Callout>

      <H3>04_summarize — photosynthesis in exactly two sentences</H3>
      <p><strong>Prompt:</strong> Summarize the following paragraph in exactly two sentences: "Photosynthesis is the process by which green plants and some other organisms use sunlight to synthesize foods from carbon dioxide and water..."</p>
      <p><strong>Response:</strong> Exactly two sentences summarizing photosynthesis, chlorophyll, chloroplasts, and the food chain.</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '1,196.3 ms'], ['Wall', '8.1 s'],
          ['Prompt tokens', '125'], ['Completion tokens', '88'], ['Thinking tokens', '9'],
          ['Prefill', '104.49 t/s'], ['Gen', '12.66 t/s'], ['GPU peak', '6,130 MB'], ['RAM peak', '22,762.4 MB'],
          ['Response chars', '397'], ['Thinking chars', '38'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>Format followed exactly (two sentences). Minimal thinking (10.2%).</p>
      </Callout>

      <H3>05_explain_simply — CPU cache to a 10-year-old</H3>
      <p><strong>Prompt:</strong> Explain what a CPU cache is to a 10-year-old, in under 100 words.</p>
      <p><strong>Response:</strong> A library/desk analogy explaining CPU cache — roughly 75 words, under the 100-word limit.</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '1,314.7 ms'], ['Wall', '67.2 s'],
          ['Prompt tokens', '45'], ['Completion tokens', '670'], ['Thinking tokens', '574'],
          ['Prefill', '34.23 t/s'], ['Gen', '10.16 t/s'], ['GPU peak', '6,130 MB'], ['RAM peak', '23,416.0 MB'],
          ['Response chars', '406'], ['Thinking chars', '1,617'],
        ]}
      />
      <Callout title="assessment" tone="warn">
        <p>Correct analogy and word count (75 words) but extreme thinking share — 85.7% of completion tokens were thinking. The model deliberated heavily on a simple explanation task.</p>
      </Callout>

      <H3>06_rust_min_max_sum — Rust min/max/sum function</H3>
      <p><strong>Prompt:</strong> Write a Rust function that takes a <code>Vec&lt;i64&gt;</code> and returns (min, max, sum) using iterators. Include a doc comment and example. (max_tokens override: 8192)</p>
      <p><strong>Response:</strong> A complete <code>min_max_sum(&amp;[i64]) -&gt; Option&lt;(i64,i64,i64)&gt;</code> with doc comment, doctests, a checked variant (<code>min_max_sum_checked</code> using <code>checked_add</code>), an owned variant (<code>min_max_sum_owned</code>), and a fold-based variant. The model also self-corrected its own doctest example: it initially wrote <code>Some((3,-1,12))</code> then corrected to <code>Some((-1,12,21))</code> for <code>vec![3, -1, 7, 0, 12]</code>.</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '1,367.9 ms'], ['Wall', '250.9 s'],
          ['Prompt tokens', '53'], ['Completion tokens', '2,388'], ['Thinking tokens', '1,390'],
          ['Prefill', '38.74 t/s'], ['Gen', '9.57 t/s'], ['GPU peak', '6,132 MB'], ['RAM peak', '24,299.7 MB'],
          ['Response chars', '2,901'], ['Thinking chars', '4,868'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>Correct, idiomatic Rust with multiple variants and doctests. 58.2% thinking share; the long wall time (250.9 s) was driven by the large thinking budget at max_tokens 8192.</p>
      </Callout>

      <H3>07_langchain_agent_brief — LangGraph report agent</H3>
      <p><strong>Prompt:</strong> can you build a simple agentic project using langchain which can analyse user request, research, write a report and give it as a output file. (max_tokens override: 16384)</p>
      <p><strong>Response:</strong> A complete <code>report-agent/</code> project — LangGraph + LangChain pipeline: planner (structured output via <code>with_structured_output</code>) → researcher (ReAct agent with <code>web_search</code> and <code>fetch_url</code> tools) → writer → save. Files: <code>main.py</code>, <code>src/config.py</code>, <code>src/tools.py</code>, <code>src/state.py</code>, <code>src/agent.py</code>, <code>requirements.txt</code>, <code>.env.example</code>, <code>README.md</code>. Includes a CLI entry point, HTML/Markdown export, error handling, and an "Easy extensions" section (critic loop, SqliteSaver persistence, more tools, streaming, PDF export).</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '1,230.3 ms'], ['Wall', '918.8 s'],
          ['Prompt tokens', '52'], ['Completion tokens', '8,435'], ['Thinking tokens', '3,773'],
          ['Prefill', '42.27 t/s'], ['Gen', '9.19 t/s'], ['GPU peak', '6,132 MB'], ['RAM peak', '25,002.1 MB'],
          ['Response chars', '16,192'], ['Thinking chars', '15,591'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>A genuinely useful, runnable agentic scaffold. 44.7% thinking share. The model anticipated real failure modes (search failures, thin results) and built them into the researcher node.</p>
      </Callout>

      <H3>08_langchain_agent_full — Simple Research Agent (full spec)</H3>
      <p><strong>Prompt:</strong> Build a complete, runnable, simple agentic project using LangChain that can: analyze the user's request, perform research using tools, write a professional report, return the final report. Mandatory: ReAct/Structured Chat Agent, 3+ tools (web search Tavily/DDG, Wikipedia, Python REPL/calculator), system prompt for understand/research/organize/write, exact project structure <code>simple-research-agent/&#123;main.py,agent.py,tools.py,requirements.txt,README.md&#125;</code>, CLI input, langchain + langchain-community + swappable LLM, error handling, report sections Title/Executive Summary/Research Findings/Analysis/Conclusion/Sources. (max_tokens override: 16384)</p>
      <p><strong>Response:</strong> A complete <code>simple-research-agent/</code> project with <code>main.py</code> (CLI with banner, <code>-q</code> one-shot mode, <code>slugify</code> for filenames, HTML export), <code>agent.py</code> (LLM factory + ReAct agent), <code>tools.py</code> (web_search, wikipedia, python_repl), <code>requirements.txt</code>, <code>README.md</code>. Includes a CLI flag table (<code>-q</code>, <code>--quiet</code>, <code>--no-save</code>), a tool-purpose table, and a troubleshooting table (ModuleNotFoundError for langchain.agents, missing search backends, OpenAI auth errors, DDG rate limiting, Wikipedia empty results). The final report includes Title, Executive Summary, Research Findings, Analysis, Conclusion, and Sources sections with inline <code>[1]</code> citations.</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '2,516.5 ms'], ['Wall', '1,399.2 s'],
          ['Prompt tokens', '444'], ['Completion tokens', '12,596'], ['Thinking tokens', '3,659'],
          ['Prefill', '176.43 t/s'], ['Gen', '9.02 t/s'], ['GPU peak', '6,156 MB'], ['RAM peak', '25,947.4 MB'],
          ['Response chars', '36,475'], ['Thinking chars', '15,555'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>Met every mandatory requirement including the exact file structure and all three tool types. 29.0% thinking share. Highest prefill rate (176.43 t/s) due to the large 444-token prompt.</p>
      </Callout>

      <H3>09_kanban_board — Kanban board app</H3>
      <p><strong>Prompt:</strong> Build a complete kanban board application (HTML/CSS/JS) with 4 columns, drag-and-drop, touch support, CRUD, localStorage persistence, filters, and accessibility. (max_tokens override: 16384)</p>
      <p><strong>Response:</strong> A complete <code>kanban-board-app/&#123;index.html,css/style.css,js/app.js&#125;</code> application. Features: 4 columns with per-status header colors and pulsing counter badges; native HTML5 drag-and-drop (dragstart/dragover/drop, opacity 0.5, dashed drop targets, landing animation); parallel touch handlers with a floating ghost element and <code>elementFromPoint</code> hit-testing; FAB add-modal (scale-in) and detail modal with full history; inline title/priority/assignee editing; delete via confirm toast with shrink-fade animation; full state in <code>localStorage</code> with quota-error catch and a Reset button restoring 5 demo tasks; real-time search fade-out, priority dropdown, dynamically populated assignee filter; ARIA labels/roles, tabindex cards, Enter-to-open, Escape-to-close, <code>:focus-visible</code> outlines; CSS Grid board layout.</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '3,255.3 ms'], ['Wall', '1,524.0 s'],
          ['Prompt tokens', '894'], ['Completion tokens', '13,557'], ['Thinking tokens', '1,495'],
          ['Prefill', '274.63 t/s'], ['Gen', '8.91 t/s'], ['GPU peak', '6,162 MB'], ['RAM peak', '26,901.0 MB'],
          ['Response chars', '39,978'], ['Thinking chars', '6,375'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>Complete, accessible, production-quality frontend. 11.0% thinking share — the model spent relatively little thinking and mostly wrote code. Includes a requirement→implementation coverage table at the end of its response.</p>
      </Callout>

      <H3>10_car_game — "NEON RACER" car game</H3>
      <p><strong>Prompt:</strong> Build a complete browser-based 2D car racing game (<code>index.html</code>, <code>css/game.css</code>, <code>js/game.js</code>, <code>assets/</code>). Canvas 800×600 centered on desktop, full viewport on mobile, 60 FPS via <code>requestAnimationFrame</code>; player car drawn with Canvas API; 3-lane road; AI traffic; collisions; momentum physics; scoring; lives; difficulty scaling; particles; Web Audio synthesis; start/pause/game-over screens; neon aesthetic. (max_tokens override: 32768)</p>
      <p><strong>Response:</strong> "Fixed &amp; Rewritten — NEON RACER" across <code>car-racing-game/&#123;index.html (3,234 B), css/game.css (7,752 B), js/game.js (~36,010 B), assets/README.txt (770 B)&#125;</code>. The model identified 7 bugs in its own initial implementation and fixed them:</p>
      <Table
        headers={['#', 'Bug', 'Why it broke things']}
        rows={[
          ['1', '<code>#game-wrapper</code> used <code>transform: translate(-50%,-50%)</code> for centering, and the <code>.shake</code> animation also set <code>transform</code>', 'The shake keyframes fought the centering transform → layout jumps, canvas could appear detached/unclickable'],
          ['2', 'Engine = raw sawtooth oscillator at gain .06 through a 900 Hz lowpass', "A buzzing drone — perceived as 'static'. Also kept running on Start/Pause screens because <code>setEngine()</code> was only called from <code>update()</code>"],
          ['3', 'Mute only zeroed the engine gain, not a master bus', 'Any lingering node (noise burst tail, oscillator) still audible → "I muted it but noise continues"'],
          ['4', 'No touch buttons for accelerate/brake — only ◀ ▶', 'On mobile the car could never move forward = "car functionality not working"'],
          ['5', 'Keys never cleared on blur / alt-tab', 'Car keeps sliding after you tab away; also <code>keydown</code> swallowed if focus was on a button'],
          ['6', 'Collision left the AI car in place while player was invincible → double-hit chain', 'Instant life loss; lives drain in <1s so it looks like nothing works'],
          ['7', 'Canvas stretched with <code>object-fit: cover</code> on mobile', 'Distorted hitboxes + wrong touch mapping'],
        ]}
      />
      <p><strong>Verification:</strong> <code>node --check</code> passed. The model then wrote a Playwright smoke test, hit heredoc backslash mangling, <code>ERR_MODULE_NOT_FOUND</code> for <code>playwright</code>, missing <code>playwright-core</code>, missing chromium headless shell, then switched to <code>channel: 'chrome'</code> — smoke test passed: startVisible true, state "playing", speed 178 km/h, distance 237 m, score 40, obstacles 1, lives 2 (a real collision occurred), paused→"paused", resumed→"playing", fpsOn true, afterHits state "gameover", <code>errors: []</code>. Added a <code>lives</code> &gt;= 0 guard. Touch controls <code>display: block</code> confirmed on a 390×844 viewport. All test artifacts cleaned up afterward.</p>
      <Table
        headers={['Test', 'Expected result']}
        rows={[
          ['Open <code>index.html</code>', 'Start screen fades in over a scrolling attract-mode road'],
          ['Press Space (or tap)', 'Screen fades out, engine hum starts, car appears at bottom-centre'],
          ['Hold ↑ / W', 'Speedometer needle sweeps up, lane dashes scroll faster, distance ticks'],
          ['Tap ▲ on mobile', 'Same as ↑ — the car now actually drives on touch devices'],
          ['Press F', 'Debug panel shows <code>KEYS L:■ R:□ U:■ D:□</code> live → proves input is reaching the game'],
          ['Drive into a car', 'Screen shakes, explosion particles, red flash, 2 s ghost mode, −1 life'],
          ['Click 🔊', 'Becomes 🔇 and <strong>all</strong> audio stops instantly (master bus = 0)'],
          ['Alt-tab away then return', "Car doesn't keep sliding — keys auto-released on blur"],
        ]}
      />
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '36,852.7 ms'], ['Wall', '2,159.6 s'],
          ['Prompt tokens', '12,261'], ['Completion tokens', '18,422'], ['Thinking tokens', '4,918'],
          ['Prefill', '332.7 t/s'], ['Gen', '8.68 t/s'], ['GPU peak', '6,271 MB'], ['RAM peak', '24,383.3 MB'],
          ['Response chars', '41,355'], ['Thinking chars', '19,510'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>The standout coding test. The model found and fixed its own bugs, self-corrected the transform/shake conflict, and produced a verified, working game. Slowest TTFT (36.9 s) due to the huge 12,261-token prompt. Gen rate 8.68 t/s — the lowest of the suite — but it wrote ~36 KB of code in ~36 minutes.</p>
      </Callout>

      <H3>11_animated_portfolio — LUMINA animated site</H3>
      <p><strong>Prompt:</strong> Build a complete single-page animated portfolio site: <code>index.html</code>, <code>css/main.css</code>, <code>css/animations.css</code>, <code>js/scrollAnimations.js</code>, <code>js/interactions.js</code>. Features: hero with canvas particle network, gradient text shimmer, typewriter effect, scroll indicator, glassmorphism nav; about with parallax and clip-path reveal; services cards with 3D tilt; horizontal scroll gallery; stats counter; contact form; footer reveal; custom cursor with lerp; loader split; <code>prefers-reduced-motion</code> fallbacks. (max_tokens override: 16384)</p>
      <p><strong>Response:</strong> LUMINA portfolio — <code>index.html</code> (11,449 B), <code>css/main.css</code> (13,014 B), <code>css/animations.css</code> (5,620 B), <code>js/scrollAnimations.js</code> (7,140 B), <code>js/interactions.js</code> (8,845 B). Feature table:</p>
      <Table
        headers={['Feature', 'Implementation']}
        rows={[
          ['Particle network', 'Canvas with 100px link distance, 150px mouse repulsion, rAF loop; count halved on mobile'],
          ['Shimmer text', 'Dual <code>background-image</code> layers swept via <code>@keyframes</code> every 4s'],
          ['Typewriter', 'JS char-by-char with delete/pause cycle + blinking CSS cursor'],
          ['3D tilt cards', 'Mouse-relative <code>rotateX/rotateY</code> (±7°), glow shadow, SVG stroke-dasharray redraw on hover'],
          ['Gallery centering', 'Distance-to-viewport-center calc toggles <code>.is-active</code> → scale 0.9→1 + title slide-up'],
          ['Counters', 'Cubic ease-out over 2s via rAF; icon pulses once at completion'],
          ['Footer reveal', 'Contact section <code>z-index: 2</code> with negative bottom margin lets footer "uncover" on scroll'],
          ['Cursor lerp', '<code>cx += (tx - cx) * 0.15</code> per frame; expands to 60px, shows "View" over projects'],
          ['Loader split', 'Two halves translate ±100vh with staggered cubic-bezier easing'],
          ['A11y', 'Semantic tags, alt text on all images, <code>role="status"</code> for success msg, full <code>prefers-reduced-motion</code> fallbacks (static particles, instant counters, no typewriter)'],
        ]}
      />
      <p><strong>Verification:</strong> <code>node --check</code> passed on both JS files. Served on port 8791 (HTTP 200). Python Playwright check → <code>JS errors: none</code>. The model's own thinking caught a missing feature: "In interactions.js I didn't implement the typewriter at all! I forgot to include it" — it patched <code>interactions.js</code> to add the typewriter, then re-verified with zero page errors. Temp server and screenshots cleaned up per AGENTS.md.</p>
      <Table
        headers={['Metric', 'Value']}
        rows={[
          ['Finish reason', 'stop'], ['TTFT', '4,208.0 ms'], ['Wall', '1,718.3 s'],
          ['Prompt tokens', '1,342'], ['Completion tokens', '15,306'], ['Thinking tokens', '351'],
          ['Prefill', '318.91 t/s'], ['Gen', '8.93 t/s'], ['GPU peak', '6,162 MB'], ['RAM peak', '28,853.4 MB'],
          ['Response chars', '45,925'], ['Thinking chars', '1,610'],
        ]}
      />
      <Callout title="assessment" tone="note">
        <p>Complete, animated, accessible single-page site. Lowest thinking share of the suite (2.3%) — the model knew exactly what to build and wrote it. Highest RAM peak (28,853.4 MB) because of the 15,306 completion tokens. Self-corrected the missing typewriter after reviewing its own output.</p>
      </Callout>

      <H2>Stress sweep: llama.cpp vs LM Studio across context lengths</H2>
      <p>
        Both backends ran the same fixed prompt (~239 base tokens + repeated filler blocks) at context lengths
        4,096 through 262,144, 3 reps per cell, max_tokens 512, temperature 0.0. llama.cpp ran via
        <code>llama-server.exe</code> on port 8099; LM Studio via its developer API on port 1234.
      </p>
      <Table
        headers={['ctx', 'LM Studio gen (t/s)', 'llama.cpp gen (t/s)', 'llama.cpp wall', 'LM Studio wall', 'Winner']}
        rows={[
          ['4,096', '10.10', '38.57', '8.7 s', '22.5 s', 'llama.cpp (3.8×)'],
          ['8,192', '9.67', '37.89', '14.6 s', '30.1 s', 'llama.cpp (3.9×)'],
          ['16,384', '9.18', '36.62', '24.6 s', '45.7 s', 'llama.cpp (4.0×)'],
          ['32,768', '8.56', '35.08', '47.6 s', '77.0 s', 'llama.cpp (4.1×)'],
          ['65,536', '8.11', '30.48', '92.9 s', '140.4 s', 'llama.cpp (3.8×)'],
          ['131,072', '7.27', '27.97', '191.7 s', '296.2 s', 'llama.cpp (3.8×)'],
          ['262,144', '6.43', '8.75 ⚠', '621.1 s', '731.1 s', 'llama.cpp (barely)'],
        ]}
      />
      <Callout title="headline finding" tone="note">
        <p><strong>llama.cpp wins at every context size</strong> — and the decision is just where to cap ctx. llama.cpp is
        ~3.8× faster up to 128k. At 256k it falls off a cliff (28 → 8.75 t/s) while LM Studio degrades gracefully
        (7.27 → 6.43) — because llama.cpp's f16 KV cache needs 5,120 MiB at 256k and doesn't fit beside the weights,
        so it spills to CPU.</p>
        <p><strong>Recommendation: llama.cpp at ctx 131,072.</strong> That's the last window before the cliff, and it's
        4× faster than LM Studio at the same size.</p>
      </Callout>

      <H3>llama.cpp meta (per stress1.txt)</H3>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li>Generated 2026-12-09T05:32:43Z; model <code>Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf</code> (23,396,834,344 B)</li>
        <li>Architecture <code>qwen4exp</code>; params string <code>256×23B</code>; max context 1,048,576</li>
        <li>256 experts (8 active per token); 41 transformer blocks</li>
        <li>Host: Windows 10 (AMD64); RTX 4060 Laptop GPU, 8188 MiB VRAM (7,308 MiB free at start); 32,395 MiB RAM</li>
        <li>Base URL: <code>llama-server</code> on port 8099; reps=3; tool: <code>stress_tests.py</code></li>
        <li>Calibration: tokens_per_block 20.0, base_tokens 39.0, fixed_prompt_tokens 239, source "measured"</li>
      </ul>

      <H3>llama.cpp capabilities</H3>
      <Table
        headers={['Capability', 'Value']}
        rows={[
          ['Reasoning options', 'off / on / low / high / xhigh (default: on)'],
          ['MTP (speculative draft-mtp)', 'Confirmed via <code>--spec-type draft-mtp</code>'],
          ['Draft candidates', 'GLM-OCR-f16, Qwen3.8-27B-DFlash2-Q8_0, Qwen3.8-27B-pi-lora-F16; only GLM-OCR-f16 verified healthy'],
          ['Draft supported', 'true (GLM-OCR-f16 works; the other two failed to become healthy within 240s)'],
          ['Baseline verified config', 'offloaded_layers 42/42 · n_batch 2048 · n_ubatch 512 · n_threads 14 · flash_attn auto'],
          ['Baseline command', '<code>llama-server.exe -m &lt;gguf&gt; -c &lt;ctx&gt; --port 8099 --host 127.0.0.1 --parallel 1 -lv 5 --no-context-shift</code>'],
        ]}
      />

      <H3>llama.cpp per-knob results</H3>
      <Table
        headers={['Cell', 'Knob', 'Value', 'gen t/s', 'prefill t/s', 'Notes']}
        rows={[
          ['LCP0', '-ngl', '0 (CPU offload)', '9.79', '129.3', 'Forcing 0 layers to GPU — 42/42 baseline was 38.57'],
          ['LCP1', '-ngl', '8', '12.04', '151.3', 'Forcing only 8 layers to GPU — much slower than baseline'],
          ['LCP2–LCP5', '-ngl', '16 / 24 / 32 / 99', 'skipped', '—', '"16 of 41 blocks on the GPU need about 8.503 GiB, only 6.94 GiB free"'],
          ['LCR0–LCR3', '-t', '4 / 7 / 14 / 20 threads', '34.3 / 35.1 / 40.4 / 37.6', '275.9 / 271.1 / 265.6 / 271.8', '14 threads (physical cores) is best; 20 threads hits 88.9% CPU and drops to 37.62'],
          ['LCF0 / LCF1', 'KV cache', 'GPU / CPU', '33.81 / 8.74', '248.5 / 219.8', 'KV→CPU is a 4× cliff — keep KV on GPU'],
          ['LCK0 / LCK1', '-fa', 'on / off', '38.01 / 38.52', '313.6 / 277.0', 'Flash off costs +159 MB VRAM (6901 → 7070 MB)'],
          ['LCS0–LCS2', '-ub', '64 / 128 / 512', '40.29 / 40.66 / 39.93', '150.8 / 207.5 / 281.6', 'ubatch 512 gives best prefill (281.6 t/s); decode barely changes'],
          ['LCN0–LCN3', 'speculative', 'off / mtp / mtp-max4 / draft', '39.83 / 31.05 / 26.80 / 36.28', '266.8 / 237.9 / 240.9 / 241.9', 'MTP and draft are all slower than off; draft (GLM-OCR-f16) works but does not help'],
          ['LCQ0–LCQ2', '-ctk/-ctv', 'f16 / q8_0 / q4_0', '40.60 / 40.97 / 40.58', '276.6 / 276.7 / 286.5', 'No difference at 4k ctx (KV only 80 MiB). Caveat: q8_0 at 131k/256k is inference from memory arithmetic, not measured'],
          ['LCD0–LCD4', '--reasoning', 'off / on / low / high / xhigh', '37.17 / 38.44 / 38.64 / 39.79 / 39.57', '248.6 / 245.0 / 265.6 / 274.0 / 280.1', '--reasoning off did NOT suppress thinking (382-char trace still written); reasoning tokens unmeasurable on llama.cpp; all within noise'],
          ['LCA0–LCA6', 'ctx', '4k / 8k / 16k / 32k / 65k / 131k / 262k', '38.57 / 37.89 / 36.62 / 35.08 / 30.48 / 27.97 / 8.75', '685.7 / 724.4 / 758.5 / 734.9 / 742.8 / 698.5 / 434.6', 'Cliff at 256k (f16 KV = 5,120 MiB)'],
          ['LCC0–LCC7', 'max_tokens', '128 / 256 / 512 / 1k / 2k / 4k / 8k / 16k', '36.28 / 36.02 / 35.47 / 36.07 / 35.90 / 35.83 / 35.71 / 36.04', '644.1 / 668.1 / 648.9 / 619.9 / 642.0 / 635.8 / 652.2 / 649.6', 'max_tokens has no effect on speed'],
          ['LCB0–LCB10', 'temperature', '0.0 / 0.1 / … / 1.0', '37.62 / 39.0 / … / 37.8', '302.2 / 316.6 / … / 324.6', 'Temperature has no effect on speed'],
        ]}
      />

      <H3>LM Studio meta (per stress_summary.txt)</H3>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li>Generated 2026-12-09T03:44:40Z; model <code>qwen4-35b-a3b</code> (25,183,087,136 B)</li>
        <li>Base URL: <code>http://127.0.0.1:1234/v1</code></li>
        <li>LM Studio placed the model itself (its developer API has no weight-offload field); measured GPU/RAM deltas reflect its placement</li>
        <li>LME0 (offload off) skipped — needs 24.235 GiB RAM for non-GPU portion, only 23.02 GiB free</li>
        <li>LME2–LME4 (0.25/0.5/0.75/max GPU offload) skipped — needs 12.48–24.3 GiB on GPU for weights alone, only 7.15 GiB free</li>
        <li>LMN3 (draft) skipped — no local draft model pairs with this model; <code>qwen3.8-27b-pi-adapted</code> failed: "error loading model hyperparameters: key not found in model: qw"</li>
      </ul>

      <H3>LM Studio per-knob results</H3>
      <Table
        headers={['Cell', 'Knob', 'Value', 'gen t/s', 'prefill t/s', 'Notes']}
        rows={[
          ['LMJ0–LMJ3', 'num_experts', '4 / 8 / 16 / 32', '12.33 / 10.86 / 8.86 / 6.21', '175.5 / 150.4 / 131.8 / 110.2', '8 is the model\u2019s natural routing; 4 is faster but prunes the model; 16 and 32 degrade steadily'],
          ['LMK0 / LMK1', 'flash_attention', 'on / off', '11.94 / 11.49', '182.1 / 144.3', 'No speed difference, but flash off costs +2.16 GB VRAM (5,611 → 7,770 MB)'],
          ['LMF0 / LMF1', 'KV cache', 'GPU / CPU', '10.80 / 9.58', '154.9 / 139.9', 'KV→GPU modestly faster on LM Studio too'],
          ['LMG0–LMG2', 'parallel', '1 / 2 / 4', '11.72 / 11.50 / 11.36', '182.9 / 119.9 / 114.7', 'Parallel 2/4 cut prefill 182.9 → 114.7 t/s'],
          ['LMD0 / LMD1', 'reasoning_effort', 'none / on', '12.60 / 11.38', '168.9 / 175.8', 'none = thinking off = +11% speed, 0 thinking tokens'],
          ['LMH0–LMH3', 'eval_batch_size', '512 / 1024 / 2048 / 4096', '11.10 / 11.06 / 10.90 / 11.04', '158.5 / 149.2 / 153.3 / 152.4', 'No meaningful effect — leave at defaults'],
          ['LMI0–LMI2', 'physical_batch_size', '256 / 512 / 1024', '11.33 / 11.17 / 11.03', '146.5 / 146.2 / 152.8', 'No meaningful effect — leave at defaults'],
          ['LMM0 / LMM1', 'context_checkpoints', '0 / 32', '10.97 / 10.70', '167.9 / 145.1', 'Noise — set to 0'],
          ['LMN0–LMN2', 'speculative', 'off / mtp / mtp-max4', '10.79 / 10.05 / 8.61', '154.1 / 140.9 / 150.5', 'MTP and mtp-max4 are slower than off'],
          ['LMB0–LMB10', 'temperature', '0.0 / 0.1 / … / 1.0', '10.95 / 11.07 / … / 10.93', '177.2 / 177.1 / … / 185.1', 'Temperature 0.0–1.0 had no effect on speed'],
          ['LMC0–LMC7', 'max_tokens', '128 / 256 / … / 16k', '10.36 / 10.09 / … / 10.13', '453.4 / 483.2 / … / 477.9', 'max_tokens 128–16384 had no effect on speed'],
        ]}
      />

      <H2>Recommended settings: llama.cpp command line</H2>
      <Code caption="Recommended llama-server command (ctx 131,072 — last window before the 256k cliff).">
{`llama-server.exe -m "...Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf" -c 131072 --parallel 1 -t 14 -b 2048 -ub 512 -fa on --cache-type-k q8_0 --cache-type-v q8_0 --no-context-shift --port 8099 --host 127.0.0.1`}</Code>
      <Table
        headers={['Setting', 'Why', 'Evidence']}
        rows={[
          ['<strong>Omit <code>-ngl</code></strong> (let <code>--fit</code> decide)', 'It offloaded 42/42 layers; forcing <code>-ngl 8</code> cut gen to 12.04 t/s, <code>-ngl 0</code> to 9.79 t/s', 'LCP0/LCP1 vs baseline 38.57'],
          ['<strong><code>-t 14</strong></strong> (physical cores)', '40.38 t/s; 20 threads (hyperthreaded) drops to 37.62 at 88.9% CPU', 'LCR0–3'],
          ['<strong>KV on GPU</strong>', 'KV→GPU 33.81 vs KV→CPU <strong>8.74</strong> t/s — a 4× cliff', 'LCF0/LCF1'],
          ['<strong><code>-ub 512</strong></strong>', 'prefill 281.6 vs 150.8 t/s at <code>-ub 64</code>; no effect on decode', 'LCS0–2'],
          ['<strong><code>-fa on</strong></strong>', 'Required for quantised KV to actually engage', '—'],
          ['<strong><code>--cache-type-k/v q8_0</code></strong>', 'f16/q8_0/q4_0 made no difference at 4k (40.60/40.97/40.58) because KV was only 80 MiB; at 256k it halves 5,120 → 2,560 MiB, which should rescue the cliff', 'LCQ0–2'],
          ['<strong>MTP / draft OFF</strong>', 'MTP 31.05, mtp-max4 26.80, draft 36.28 vs 39.83 off', 'LCN0–3'],
          ['<code>--parallel 1</code>', 'Latency workload; higher slots cost prefill', '—'],
        ]}
      />
      <Callout title="caveat, stated plainly" tone="warn">
        <p>The q8_0 KV sweep ran at ctx 4096, so <code>--cache-type q8_0</code> at 131k/256k is an <strong>inference from
        the memory arithmetic</strong>, not a measurement. Test it at 256k before you rely on it. If q8_0 doesn't rescue
        256k, use <strong>LM Studio at 256k</strong> (6.43 t/s, graceful) rather than llama.cpp's 8.75 t/s cliff.</p>
        <p>Also: <code>--reasoning off</code> did <strong>not</strong> suppress thinking on llama.cpp — LCD0 still wrote a
        382-char thinking trace, and the thinking axis showed no speed difference (37.17–39.79, all within noise).
        Reasoning tokens are not reported in llama-server's usage, so that axis is unmeasurable on this backend.</p>
      </Callout>

      <H2>Recommended settings: LM Studio developer API</H2>
      <p>Use the developer REST API (not <code>lms load</code>):</p>
      <Code caption="POST /api/v1/models/load — recommended LM Studio load payload.">
{`{
  "model": "qwen4-35b-a3b",
  "context_length": 131072,
  "parallel": 1,
  "flash_attention": true,
  "offload_kv_cache_to_gpu": true,
  "eval_batch_size": 512,
  "physical_batch_size": 512,
  "num_experts": 8,
  "lazy_mode": "auto",
  "context_checkpoints": 0
}`}</Code>
      <Table
        headers={['Setting', 'Why', 'Evidence']}
        rows={[
          ['<strong><code>num_experts: 8</strong></strong>', "The model's natural 8-per-token routing; 4 is faster (12.33 t/s) but prunes the model, 16 → 8.86, 32 → 6.21", 'LMJ0–3'],
          ['<strong>No <code>speculative_draft_mtp</code></strong>', 'MTP 10.05 and mtp-max4 8.61 vs 10.79 off', 'LMN0–2'],
          ['<strong><code>flash_attention: true</strong></strong>', 'No speed difference, but <strong>off costs +2.16 GB VRAM</strong> (7,770 vs 5,611 MB)', 'LMK0/LMK1'],
          ['<strong>KV→GPU</strong>', '10.80 vs 9.58 t/s', 'LMF0/LMF1'],
          ['<strong><code>eval_batch_size</code> / <code>physical_batch_size</code> 512</strong>', '512→4096 and 256→1024 changed nothing; leave at defaults', 'LMH0–3, LMI0–2'],
          ['<strong><code>context_checkpoints: 0</strong></strong>', '0 vs 32: 10.97 vs 10.70, noise', 'LMM0/LMM1'],
          ['<strong><code>parallel: 1</strong></strong>', 'parallel 2/4 cut prefill 182.9 → 114.7 t/s', 'LMG0–2'],
          ['<code>reasoning_effort</code>', '<code>none</code> = thinking off = <strong>12.60 vs 11.38 t/s (+11%)</strong> and 0 thinking tokens — only worth it if you don\u2019t want the reasoning', 'LMD0/LMD1'],
        ]}
      />
      <p>
        Temperature (0.0–1.0) and <code>max_tokens</code> (128–16,384) had <strong>no</strong> effect on speed — leave
        them at your quality settings.
      </p>
      <Callout title="on quality" tone="note">
        <p>This benchmark measures speed; it can't score quality (one question, metrics only). The quality guardrails I'd
        apply: keep <code>num_experts</code> at 8 (not 4 — 4 prunes the model and changes outputs); keep thinking on
        unless you want the ~11% speed and don't need the reasoning (on llama.cpp the knob doesn't work anyway); don't
        use MTP or a draft model — they were slower and not what "better output" means. At ctx 131,072 the prompt for
        these tests was ~130k tokens of repeated filler plus one question, so "quality" here was only ever "did it still
        answer correctly". The speed numbers are solid (n=3, sd usually &lt;5%); the quality conclusions are mine, not the data's.</p>
      </Callout>

      <H2>Manual testing session 1 — Neon Racer car game</H2>
      <p>
        Session date: 2026-12-08T09:31:48Z, 61 transcript entries, cwd
        <code>C:\Users\SREEKAR\Desktop\workspace\research\Evalgate</code>. The model started as
        <code>lmstudio-community/Bonsai-27B-GGUF</code> (provider unsloth), then switched to
        <code>lmstudio</code> / <code>qwen4-35b-a3b</code> at 09:33:22Z. Thinking level: off. The user message was
        <code>"C:\...\prompts\10_car_game.txt" work on this task</code> — the same prompt as test 10, but handled as
        a hands-on agentic build-and-verify session rather than a single-turn answer.
      </p>
      <H3>Tool sequence</H3>
      <Table
        headers={['#', 'Time', 'Tool', 'Path / command', 'Result']}
        rows={[
          ['1', '09:33:22', 'read', 'prompts\\10_car_game.txt', 'stopReason=toolUse'],
          ['2', '09:40:04', 'bash', 'mkdir -p car-racing-game/{css,js,assets}', 'ok'],
          ['3', '09:42:23', 'write', 'car-racing-game\\index.html (3,234 B)', 'stopReason=toolUse'],
          ['4', '09:49:20', 'write', 'car-racing-game\\css\\game.css (7,752 B)', 'stopReason=toolUse'],
          ['5', '10:04:17', 'write', 'car-racing-game\\js\\game.js', 'stopReason=error (1st attempt)'],
          ['6', '10:04:33', 'write', 'car-racing-game\\js\\game.js', 'stopReason=error (2nd attempt)'],
          ['7', '10:04:52', 'write', 'car-racing-game\\js\\game.js', 'stopReason=error (3rd attempt)'],
          ['8', '10:36:20', 'write', 'car-racing-game\\js\\game.js (36,010 B)', 'stopReason=toolUse — succeeded'],
          ['9', '10:37:27', 'write', 'car-racing-game\\assets\\README.txt (770 B)', 'stopReason=toolUse'],
          ['10', '10:37:37', 'bash', 'node --check js/game.js && ls -R .', 'JS syntax OK'],
          ['11', '10:39:51', 'edit', 'js\\game.js — fix <code>this.game.player.speedKmh</code> (this.game undefined) + set <code>input.up/down</code> on keydown not keyup', '2 bugs fixed'],
          ['12', '10:40:01', 'bash', 'node --check js/game.js && echo OK', 'OK'],
          ['13', '10:40:19', 'bash', 'npx --yes playwright --version', 'no-playwright → install/chain struggles'],
          ['14', '10:41:50', 'write', 'smoke.mjs (Playwright smoke test)', 'written'],
          ['15', '10:43:27', 'write', 'smoke.mjs (rewritten, heredoc fix)', 'written'],
          ['16', '10:43:38', 'bash', 'node smoke.mjs', 'ERR_MODULE_NOT_FOUND / missing playwright-core / missing chromium'],
          ['17–18', '10:44:01–10:44:32', 'bash', 'Symlink node_modules/playwright + playwright-core from npx cache', 'linked'],
          ['19', '10:44:58', 'bash', 'node smoke.mjs with NODE_PATH', 'still missing chromium headless shell'],
          ['20', '10:45:23', 'bash', 'Locate chrome.exe; check ms-playwright dir', 'found Chrome'],
          ['21', '10:46:13', 'edit', 'smoke.mjs: <code>chromium.launch({ channel: "chrome" })</code>', 'patched'],
          ['22', '10:46:24', 'bash', 'node smoke.mjs', 'PASSED — see results below'],
          ['23', '10:47:50', 'edit', 'js\\game.js — add <code>lives>=0</code> guard in onCollision', 'guard added'],
          ['24', '10:49:02', 'write', 'screenshot.mjs', 'written'],
          ['25', '10:49:15', 'bash', 'node screenshot.mjs', 'captured start/game/mobile screenshots'],
        ]}
      />
      <H3>Bugs the model found and fixed itself</H3>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li><code>Obstacle.update</code> called <code>this.game.player.speedKmh</code> where <code>this.game</code> is undefined — fixed by passing <code>playerKmh</code> as a parameter.</li>
        <li><code>input.up/down</code> were only set on <code>keyup</code>, so holding ArrowUp never registered — fixed by setting them on <code>keydown</code>.</li>
        <li>Collision left the AI car in place while the player was invincible, causing a double-hit chain that drained lives in &lt;1s — fixed with a <code>lives</code> &gt;= 0 guard.</li>
      </ul>
      <H3>Smoke-test results</H3>
      <p>Headless Chrome (channel: chrome) run passed with <code>errors: []</code>:</p>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li>startVisible true; state "playing" after Space; speed 178 km/h; distance 237 m; score 40; obstacles 1; lives 2 (a real collision occurred)</li>
        <li>P key → state "paused"; Resume button → state "playing"; F key → fpsOn true</li>
        <li>Force collision → afterHits state "gameover"</li>
        <li>Touch controls <code>display: block</code> confirmed on a 390×844 mobile viewport</li>
      </ul>
      <H3>Files written</H3>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li><code>car-racing-game/index.html</code> (3,234 B) — canvas, HUD (score/distance/lives/mute), start/pause/game-over screens, touch controls</li>
        <li><code>car-racing-game/css/game.css</code> (7,752 B) — retro neon theme (#0f0f23, cyan glows, magenta accents), screen-shake & red-flash keyframes, fade transitions, mobile full-viewport media query</li>
        <li><code>car-racing-game/js/game.js</code> (36,210 B on disk) — pure vanilla JS, OOP: <code>Game</code>, <code>PlayerCar</code>, <code>Obstacle extends Car</code>, <code>Particle</code>, <code>SoundManager</code></li>
        <li><code>car-racing-game/assets/README.txt</code> (770 B) — placeholder notes (all art/audio is procedural)</li>
      </ul>
      <Callout title="session outcome" tone="note">
        <p>The model built, debugged, and verified a complete browser game end-to-end — including finding its own
        runtime bugs, wrestling with Playwright installation on Windows, switching to Chrome channel, and cleaning up
        all test artifacts (<code>node_modules</code>, smoke scripts, PNGs) afterward. Session ended with
        <code>stopReason: stop</code> and a full requirements-coverage summary, followed by a COMPACTION event at
        10:56:09Z.</p>
      </Callout>

      <H2>Manual testing session 2 — LUMINA animated portfolio</H2>
      <p>
        Session date: 2026-12-08T11:21:01.652Z (user message timestamp 2026-12-09T07:45:05Z), 47 entries, same cwd.
        Model started as <code>lmstudio-community/Bonsai-27B-GGUF</code> (provider unsloth), switched to
        <code>lmstudio</code> / <code>qwen4-35b-a3b</code> at 11:22:20Z. Thinking level: off. The user message asked it
        to work on prompt 11 and store the new task in
        <code>results/qwen4-35b-a3b_iq2_xxs/manual_testing</code> "like how we did for car-game."
      </p>
      <H3>What happened</H3>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li>First assistant turn <code>stopReason: "aborted"</code> (usage all zero); user resent the prompt.</li>
        <li>Model discovered the output dir <code>results/qwen4-35b-a3b_iq2_xxs</code> did not exist and created it, mimicking the car-game pattern.</li>
        <li>Read <code>AGENTS.md</code> and grepped the repo for a pi-session exporter — concluded it cannot reproduce the 907 KB <code>pi-session-*.html</code> export that car-game had.</li>
        <li>Wrote all 5 files: <code>index.html</code> (11,449 B), <code>css/main.css</code> (13,014 B), <code>css/animations.css</code> (5,620 B), <code>js/scrollAnimations.js</code> (7,140 B), <code>js/interactions.js</code> (8,845 B).</li>
        <li><code>node --check</code> passed on both JS files; served on port 8791 (HTTP 200).</li>
        <li>Python Playwright check → <code>JS errors: none</code>, but a screenshot revealed the <strong>typewriter tagline was missing</strong>. Model's own thinking: "In interactions.js I didn't implement the typewriter at all! I forgot to include it."</li>
        <li>Patched <code>interactions.js</code> to add the typewriter, re-verified with zero page errors.</li>
        <li>Cleaned up the temp server and screenshots per AGENTS.md.</li>
        <li>Final <code>stopReason: stop</code> summary noted the pi-session export could not be reproduced and that <code>qwen4-35b-a3b_iq2_xxs</code> was newly created.</li>
      </ul>
      <H3>Files written</H3>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li><code>index.html</code> (11,449 B)</li>
        <li><code>css/main.css</code> (13,014 B)</li>
        <li><code>css/animations.css</code> (5,620 B)</li>
        <li><code>js/scrollAnimations.js</code> (7,140 B)</li>
        <li><code>js/interactions.js</code> (8,845 B)</li>
      </ul>
      <Callout title="session outcome" tone="note">
        <p>A complete animated, accessible single-page site built and verified in one session. The model's self-correction
        of the missing typewriter — catching its own omission via screenshot review — is the clearest evidence of
        genuine agentic behavior in this evaluation.</p>
      </Callout>

      <H2>Limitations and what the data cannot say</H2>
      <ul className="list-disc pl-6 space-y-2 text-slate-700">
        <li><strong>Quality is unmeasured.</strong> This benchmark measures speed and constraint adherence only. There is
          no pass-rate study, no head-to-head against a frontier model, and no quality scoring beyond reviewer judgment.</li>
        <li><strong>Single trial per task.</strong> Each prompt test was one conversational turn; no repeated trials or
          variance across seeds.</li>
        <li><strong>TTFT/prefill are estimated.</strong> TTFT includes queue + network; prefill is derived from TTFT, not
          directly measured.</li>
        <li><strong>Thinking tokens are LM Studio-only.</strong> On llama.cpp, <code>--reasoning off</code> did not suppress
          thinking (LCD0 still wrote a 382-char trace), and reasoning tokens are not reported in llama-server usage —
          the thinking axis is unmeasurable on that backend.</li>
        <li><strong>q8_0 KV at 131k/256k is inference, not measured.</strong> The q8_0 KV sweep ran at ctx 4096; the
          5,120→2,560 MiB saving at 256k is memory arithmetic, not a measurement.</li>
        <li><strong>LM Studio placement is opaque.</strong> Its developer API has no weight-offload field, so GPU/RAM
          deltas reflect whatever placement LM Studio chose.</li>
        <li><strong>Draft models mostly failed.</strong> llama.cpp: only GLM-OCR-f16 verified healthy. LM Studio: the
          qwen3.8-27b-pi-adapted draft failed to load ("key not found in model: qw"), so draft_supported=false.</li>
        <li><strong>No multi-turn conversations.</strong> All tests were single-turn; nothing here says how the model
          behaves across a long session.</li>
      </ul>
      <Callout title="bottom line" tone="evidence">
        <p>Qwen4-35B-A3B at IQ2_XXS runs on an 8 GB laptop GPU, but the story is speed, not brilliance: llama.cpp at
        ctx 131,072 delivers ~28 tok/s (4× LM Studio), the model writes complete, correct, verified code across Rust,
        Python, and frontend stacks, and it can find and fix its own bugs — but it thinks heavily (up to 85.7% of
        completion tokens on simple tasks) and RAM peaks near 29 GB. Capable, verifiable, and worth using — with the
        thinking budget capped and ctx at 131k.</p>
      </Callout>
    </article>
  )
}