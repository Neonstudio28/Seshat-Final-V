import { useEffect, useMemo, useState } from 'react'
import './InteractiveDemo.css'

type StageId = 'source' | 'fit' | 'draft' | 'agent' | 'ready' | 'print'
type CheckId = 'time' | 'reading' | 'mix' | 'coverage'

type DemoQuestion = {
  id: string
  number: string
  type: string
  standard: string
  prompt: string
  options?: string[]
  revisionNote?: string
}

const stageOrder: StageId[] = ['source', 'fit', 'draft', 'agent', 'ready', 'print']

const stages: Array<{
  id: StageId
  kicker: string
  label: string
  description: string
}> = [
  {
    id: 'source',
    kicker: '01',
    label: 'Source',
    description: 'Lesson notes ground the worksheet.',
  },
  {
    id: 'fit',
    kicker: '02',
    label: 'Class fit',
    description: 'Class limits stay editable.',
  },
  {
    id: 'draft',
    kicker: '03',
    label: 'Draft',
    description: 'The first board is checked.',
  },
  {
    id: 'agent',
    kicker: '04',
    label: 'WebMCP',
    description: 'The agent revises the live board.',
  },
  {
    id: 'ready',
    kicker: '05',
    label: 'Ready',
    description: 'All four checks pass.',
  },
  {
    id: 'print',
    kicker: '06',
    label: 'Print output',
    description: 'Only the worksheet remains.',
  },
]

const initialQuestions: DemoQuestion[] = [
  {
    id: 'q1',
    number: '01',
    type: 'Multiple choice',
    standard: 'CCSS 4.NF.5',
    prompt:
      'Which fraction with a denominator of 100 is equivalent to 3/10? Use a place-value chart to justify the conversion, explain why the tenths digit changes the decimal representation, and describe how you would check your answer with a hundredths grid.',
    options: ['A  3/100', 'B  13/100', 'C  30/100', 'D  300/100'],
  },
  {
    id: 'q2',
    number: '02',
    type: 'Short answer',
    standard: 'CCSS 4.NF.5',
    prompt: 'Mina shaded 3/10 of a grid. Rewrite 3/10 with a denominator of 100 and explain how you know.',
  },
  {
    id: 'q3',
    number: '03',
    type: 'Multiple choice',
    standard: 'CCSS 4.NF.7',
    prompt: 'Which decimal is greater than 0.48 but less than 0.60?',
    options: ['A  0.40', 'B  0.50', 'C  0.68', 'D  0.84'],
  },
  {
    id: 'q4',
    number: '04',
    type: 'Short answer',
    standard: 'CCSS 4.NF.6',
    prompt: 'Write 64/100 as a decimal. Then explain what the last digit in 0.64 represents.',
  },
  {
    id: 'q5',
    number: '05',
    type: 'Extended response',
    standard: 'CCSS 4.NF.7',
    prompt:
      'Three students recorded 0.64, 0.60, and 0.58. Order the values from least to greatest and explain your comparison using place value.',
  },
  {
    id: 'q6',
    number: '06',
    type: 'Extended response',
    standard: 'CCSS 4.NF.5',
    prompt:
      'Draw two models to prove that 3/10 and 30/100 are equivalent fractions. Label each model and describe what stays the same.',
  },
]

const revisedQuestions: DemoQuestion[] = [
  {
    id: 'q1',
    number: '01',
    type: 'Multiple choice',
    standard: 'CCSS 4.NF.5',
    prompt: 'Which fraction with a denominator of 100 is equivalent to 3/10?',
    options: ['A  3/100', 'B  13/100', 'C  30/100', 'D  300/100'],
    revisionNote: 'Shortened by the revision agent',
  },
  initialQuestions[1],
  initialQuestions[2],
  initialQuestions[3],
  initialQuestions[4],
  {
    id: 'q6',
    number: '06',
    type: 'Short answer',
    standard: 'CCSS 4.NF.5',
    prompt: 'Draw one model to prove that 3/10 and 30/100 are equivalent fractions.',
    revisionNote: 'Extended response swapped to short answer',
  },
]

const sourceText =
  'Students compared decimals to hundredths using place-value charts. Key ideas: 0.64 is sixty-four hundredths, 0.60 and 0.6 are equivalent, and comparisons begin with the tenths digit.'

const defaultAgentRequest = 'Swap the extended response for a short answer and shorten question 1.'

function checkLabel(id: CheckId) {
  return {
    time: 'Completion time',
    reading: 'Reading level',
    mix: 'Question balance',
    coverage: 'Standards coverage',
  }[id]
}

function checkIcon(id: CheckId) {
  return {
    time: 'time',
    reading: 'inspect-eye',
    mix: 'quality-checklist',
    coverage: 'privacy-shield',
  }[id]
}

function Icon({ name }: { name: string }) {
  return <span className={`id-icon id-icon--${name}`} aria-hidden="true" />
}

function QuestionCard({ question, printMode = false }: { question: DemoQuestion; printMode?: boolean }) {
  return (
    <article className={`id-question ${printMode ? 'id-question--print' : ''}`}>
      <div className="id-question__meta">
        <span className="id-question__number">{question.number}</span>
        <span>{question.type}</span>
        <span>{question.standard}</span>
      </div>
      {!printMode ? <span className="id-question__grip" aria-hidden="true">⋮⋮</span> : null}
      <p>{question.prompt}</p>
      {question.options ? (
        <div className="id-question__options">
          {question.options.map((option) => <span key={option}>{option}</span>)}
        </div>
      ) : null}
      {question.revisionNote && !printMode ? <small>{question.revisionNote}</small> : null}
    </article>
  )
}

export default function InteractiveDemo() {
  const [stageIndex, setStageIndex] = useState(0)
  const [timeLimit, setTimeLimit] = useState(15)
  const [agentApplied, setAgentApplied] = useState(false)
  const [agentRequest, setAgentRequest] = useState(defaultAgentRequest)
  const [openCheck, setOpenCheck] = useState<CheckId | null>('time')
  const [showEvidence, setShowEvidence] = useState(false)

  const stage = stages[stageIndex]
  const draftVisible = stageIndex >= stageOrder.indexOf('draft')
  const revised = agentApplied || stageIndex >= stageOrder.indexOf('ready')
  const printMode = stage.id === 'print'
  const questions = revised ? revisedQuestions : initialQuestions

  useEffect(() => {
    document.body.classList.toggle('interactive-demo-printing', printMode)
    return () => document.body.classList.remove('interactive-demo-printing')
  }, [printMode])

  const checks = useMemo(() => {
    const estimate = revised ? 14.2 : 15.6
    const timePass = estimate <= timeLimit && estimate >= timeLimit * 0.7
    const items: Array<{
      id: CheckId
      value: string
      target: string
      detail: string
      pass: boolean
      meter: number
    }> = [
      {
        id: 'time',
        value: `${estimate.toFixed(1)} min`,
        target: `target ${timeLimit} min`,
        detail: timePass
          ? 'Inside the independent-practice window.'
          : estimate > timeLimit
            ? `${(estimate - timeLimit).toFixed(1)} minutes over the limit.`
            : 'Too short for the independent-practice window.',
        pass: timePass,
        meter: Math.min(100, (estimate / Math.max(timeLimit, 1)) * 100),
      },
      {
        id: 'reading',
        value: revised ? 'Grade 4.2' : 'Grade 4.1',
        target: 'range 3.3–4.7',
        detail: 'Accessible for Grade 4 readers.',
        pass: true,
        meter: 52,
      },
      {
        id: 'mix',
        value: revised ? '2 · 3 · 1' : '2 · 2 · 2',
        target: 'target 40 · 40 · 20',
        detail: revised ? 'Short, multiple-choice, and extended responses fit the target.' : 'Extended response is overrepresented.',
        pass: revised,
        meter: revised ? 88 : 58,
      },
      {
        id: 'coverage',
        value: '2 of 2',
        target: 'required standards',
        detail: 'Every selected standard is represented.',
        pass: true,
        meter: 100,
      },
    ]
    return items
  }, [revised, timeLimit])

  const satisfiedCount = checks.filter((check) => check.pass).length

  const goToStage = (nextStage: StageId) => {
    setStageIndex(stageOrder.indexOf(nextStage))
  }

  const runAgent = () => {
    setAgentApplied(true)
    setStageIndex(stageOrder.indexOf('ready'))
  }

  const resetDemo = () => {
    setStageIndex(0)
    setAgentApplied(false)
    setAgentRequest(defaultAgentRequest)
    setTimeLimit(15)
    setOpenCheck('time')
    setShowEvidence(false)
  }

  return (
    <section className="interactive-demo" aria-labelledby="interactive-demo-title">
      <div className="interactive-demo__intro">
        <div>
          <h1 id="interactive-demo-title">A teacher’s worksheet, from source to print.</h1>
          <p>Grade 4 material becomes a checked, revised, printable worksheet.</p>
        </div>
      </div>

      <div className="interactive-demo__steps" aria-label="Demo stages">
        {stages.map((item, index) => (
          <button
            type="button"
            key={item.id}
            className={index === stageIndex ? 'is-active' : ''}
            aria-current={index === stageIndex ? 'step' : undefined}
            onClick={() => setStageIndex(index)}
          >
            <span>{item.kicker}</span>
            <strong>{item.label}</strong>
          </button>
        ))}
      </div>

      <div className={`interactive-demo__shell interactive-demo__shell--${stage.id}`}>
        <header className="id-topbar">
          <div className="id-brand">
            <img src="/sheshat-logo-transparent.webp" alt="Sheshat" />
            <span>Grade 4 Mathematics workspace</span>
          </div>
          <div className="id-topbar__status" aria-label="Workspace status">
            <span>Autosaved workspace</span>
            <span className="id-webmcp"><Icon name="agent" /> WebMCP tools registered</span>
            <button type="button" onClick={() => goToStage('print')}>
              <Icon name="print" /> Print worksheet
            </button>
          </div>
        </header>

        <div className="id-grid">
          <aside className="id-panel id-panel--source" aria-label="Source and class fit controls">
            <section className="id-card">
              <div className="id-card__heading">
                <span>01 · Source</span>
                <strong>Class material</strong>
                <Icon name="document" />
              </div>
              <div className="id-source-note">
                <Icon name="document" />
                <p>{showEvidence ? sourceText : `${sourceText.slice(0, 132)}…`}</p>
              </div>
              <button type="button" className="id-text-button" onClick={() => setShowEvidence((visible) => !visible)}>
                {showEvidence ? 'Hide full evidence' : 'Inspect pasted evidence'}
              </button>
            </section>

            <section className="id-card">
              <div className="id-card__heading">
                <span>02 · Parameters</span>
                <strong>Class fit</strong>
                <Icon name="quality-checklist" />
              </div>
              <dl className="id-parameters">
                <div><dt>Grade</dt><dd>Grade 4</dd></div>
                <div><dt>Subject</dt><dd>Mathematics</dd></div>
                <div><dt>Topic</dt><dd>Comparing decimals to hundredths</dd></div>
              </dl>
              <div className="id-stepper">
                <span>Completion time</span>
                <div>
                  <button type="button" aria-label="Decrease time limit" onClick={() => setTimeLimit((value) => Math.max(10, value - 1))}>−</button>
                  <output aria-live="polite">{timeLimit} min</output>
                  <button type="button" aria-label="Increase time limit" onClick={() => setTimeLimit((value) => Math.min(25, value + 1))}>+</button>
                </div>
              </div>
              <div className="id-standards">
                <span>Required standards</span>
                <code>CCSS 4.NF.6, CCSS 4.NF.7</code>
              </div>
              <div className="id-mix-inputs" aria-label="Question mix target">
                <span><b>40</b>MC</span>
                <span><b>40</b>Short</span>
                <span><b>20</b>Extended</span>
              </div>
              <button type="button" className="id-primary-action" onClick={() => goToStage('draft')}>
                Generate source-grounded draft
              </button>
            </section>
          </aside>

          <main className="id-board" aria-label="Interactive worksheet board">
            <div className="id-board__header">
              <div>
                <span>Shared worksheet board</span>
                <strong>{draftVisible ? `${questions.length} questions · ${printMode ? 'print preview' : 'editing live'}` : 'ready for source-grounded drafting'}</strong>
              </div>
              <button type="button" onClick={resetDemo}>Reset demo</button>
            </div>

            <article className={`id-paper ${printMode ? 'id-paper--print' : ''}`}>
              <h2>Comparing decimals to hundredths Practice</h2>
              <p className="id-paper__subline"><span>Independent practice</span><span>Grade 4 Mathematics</span><span>Comparing decimals to hundredths</span><span>Source-grounded</span><span>Name ______________</span><span>Date __________</span></p>

              {draftVisible ? (
                <div className="id-question-list">
                  {questions.map((question) => <QuestionCard key={question.id} question={question} printMode={printMode} />)}
                </div>
              ) : (
                <div className="id-empty-draft">
                  <Icon name="document" />
                  <h3>Worksheet draft waiting</h3>
                  <p>The source, standards, reading target, time window, and question mix are already loaded.</p>
                  <button type="button" onClick={() => goToStage('draft')}>Generate the six-question draft</button>
                </div>
              )}
            </article>

            <form
              className={`id-agent-console ${stage.id === 'agent' ? 'is-focused' : ''}`}
              onSubmit={(event) => {
                event.preventDefault()
                runAgent()
              }}
            >
              <div className="id-agent-console__label">
                <Icon name="agent" />
                <div>
                  <label htmlFor="interactive-demo-agent-request">Revision agent</label>
                  <span>Uses the same WebMCP tools and board state</span>
                </div>
              </div>
              <input
                id="interactive-demo-agent-request"
                value={agentRequest}
                onChange={(event) => setAgentRequest(event.target.value)}
              />
              <button type="submit" disabled={revised}>{revised ? 'Revision applied' : 'Run WebMCP agent'}</button>
            </form>
          </main>

          <aside className="id-panel id-panel--checks" aria-label="Live fit checks">
            <section className="id-card id-fit-card">
              <div className="id-card__heading id-fit-card__heading">
                <span>Live constraints</span>
                <strong>Fit check</strong>
                <output aria-live="polite">{satisfiedCount}/4</output>
              </div>
              <div className="id-checks">
                {checks.map((check) => (
                  <div className={`id-check ${check.pass ? 'is-passing' : 'is-warning'}`} key={check.id}>
                    <button
                      type="button"
                      aria-expanded={openCheck === check.id}
                      onClick={() => setOpenCheck(openCheck === check.id ? null : check.id)}
                    >
                      <Icon name={checkIcon(check.id)} />
                      <span>{checkLabel(check.id)}</span>
                      <i aria-hidden="true">{check.pass ? '✓' : '!'}</i>
                    </button>
                    <div className="id-check__value"><strong>{check.value}</strong><span>{check.target}</span></div>
                    <div className="id-meter" aria-hidden="true"><span style={{ transform: `scaleX(${check.meter / 100})` }} /></div>
                    {openCheck === check.id ? <p>{check.detail}</p> : null}
                  </div>
                ))}
              </div>
              <div className={`id-ready-box ${satisfiedCount === 4 ? 'is-ready' : ''}`}>
                <Icon name="quality-checklist" />
                <div>
                  <strong>{satisfiedCount === 4 ? 'Ready for class' : 'Draft in progress'}</strong>
                  <span>{satisfiedCount === 4 ? '4/4 checks pass.' : 'Resolve every check to finish.'}</span>
                </div>
              </div>
            </section>

            <section className="id-card id-activity-card">
              <div className="id-card__heading">
                <span>Shared history</span>
                <strong>Activity</strong>
                <Icon name="collaboration" />
              </div>
              <ol>
                <li className={revised ? 'is-new' : ''}>
                  <Icon name="agent" />
                  <div><strong>{revised ? 'Agent revised question types' : 'Generated source-grounded draft'}</strong><span>{revised ? 'edit_question + swap_question through WebMCP' : 'equivalent tenths & hundredths · decimal comparison'}</span></div>
                </li>
                <li>
                  <Icon name="database-local" />
                  <div><strong>Autosaved workspace</strong><span>Same visible state persisted locally</span></div>
                </li>
                <li>
                  <Icon name="document" />
                  <div><strong>Added source material</strong><span>Pasted lesson notes · Grade 4 Mathematics</span></div>
                </li>
              </ol>
            </section>
          </aside>
        </div>

        <div className="id-stagebar">
          <div>
            <span>{stage.kicker} · {stage.label}</span>
            <strong>{stage.description}</strong>
          </div>
          <div className="id-stagebar__actions">
            <button type="button" disabled={stageIndex === 0} onClick={() => setStageIndex((index) => Math.max(0, index - 1))}>Back</button>
            {stage.id === 'agent' ? (
              <button type="button" className="is-primary" onClick={runAgent}>Apply agent revision</button>
            ) : stage.id === 'print' ? (
              <button type="button" className="is-primary" onClick={() => window.print()}>Open print dialog</button>
            ) : (
              <button
                type="button"
                className="is-primary"
                onClick={() => setStageIndex((index) => Math.min(stages.length - 1, index + 1))}
              >
                {stage.id === 'ready' ? 'See print output' : 'Continue'}
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="interactive-demo__note">
        The demo uses preloaded worksheet data and runs entirely in the browser.
      </p>
    </section>
  )
}
