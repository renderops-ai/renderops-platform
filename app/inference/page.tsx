import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Model Inference | RenderOps",
  description: "Run model inference through RenderOps. Test requests in the playground and connect your application through an API.",
};

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

const steps = [
  {
    number: "01",
    name: "Test",
    title: "Get the response right.",
    body: "Try prompts against a live model and adjust generation settings in the playground before you connect your application.",
    detail: "PROMPT → MODEL → OUTPUT",
  },
  {
    number: "02",
    name: "Serve",
    title: "Put an endpoint behind your app.",
    body: "Send model requests through an API and return the output to your product. Keep the integration simple as the workload grows.",
    detail: "APP → API → RESPONSE",
  },
  {
    number: "03",
    name: "Operate",
    title: "Build for real traffic.",
    body: "Keep model serving close to your application infrastructure as requests move from experiments to production use.",
    detail: "MODEL → TRAFFIC → ITERATION",
  },
];

function FlowVisual() {
  return (
    <div className={styles.flowVisual} aria-label="Illustration of an application request flowing through an inference endpoint to a model response">
      <div className={styles.visualTopline}>
        <span>MODEL SERVING / REQUEST PATH</span>
        <span className={styles.visualExample}>ILLUSTRATIVE FLOW</span>
      </div>
      <div className={styles.flowCanvas}>
        <div className={styles.flowGrid} aria-hidden="true" />
        <div className={styles.flowRow}>
          <div className={styles.flowNode}>
            <span className={styles.nodeIndex}>01 / REQUEST</span>
            <span className={styles.nodeIcon}>⌘</span>
            <strong>Application</strong>
            <small>Input + parameters</small>
          </div>
          <div className={styles.flowConnector} aria-hidden="true"><span /></div>
          <div className={`${styles.flowNode} ${styles.flowNodeActive}`}>
            <span className={styles.nodeIndex}>02 / INFERENCE</span>
            <span className={styles.nodeCore}><i /><i /><i /><i /></span>
            <strong>Model endpoint</strong>
            <small>Model execution</small>
          </div>
          <div className={styles.flowConnector} aria-hidden="true"><span /></div>
          <div className={styles.flowNode}>
            <span className={styles.nodeIndex}>03 / OUTPUT</span>
            <span className={styles.nodeIcon}>↳</span>
            <strong>Response</strong>
            <small>Delivered to your app</small>
          </div>
        </div>
      </div>
      <div className={styles.visualBottomline}>
        <span><span className={styles.cyanDot} /> REQUEST → MODEL → RESPONSE</span>
        <span>RENDEROPS / INFERENCE</span>
      </div>
    </div>
  );
}

function HeroVisual() {
  return (
    <div className={styles.heroVisual} aria-hidden="true">
      <div className={styles.visualRing} />
      <div className={styles.visualRingInner} />
      <div className={styles.visualAxisHorizontal} />
      <div className={styles.visualAxisVertical} />
      <div className={styles.visualPacketA}>01 / REQUEST <span>→</span></div>
      <div className={styles.visualCore}>
        <div className={styles.coreTop}><span>RENDEROPS / INFERENCE</span><span>●</span></div>
        <div className={styles.coreMark}><i /><i /><i /><i /></div>
        <div className={styles.coreBottom}><span>MODEL ENDPOINT</span><span>◈</span></div>
      </div>
      <div className={styles.visualPacketB}><span>→</span> 02 / RESPONSE</div>
    </div>
  );
}

export default function InferencePage() {
  return (
    <div className={`${styles.page} dark-vars`}>
      <Navbar />
      <main>
        <section className={styles.hero}>
          <div className={styles.heroGlow} aria-hidden="true" />
          <div className={styles.container}>
            <div className={styles.heroIntro}>
              <div className={styles.eyebrow}><span className={styles.cyanDot} /> RENDEROPS / MODEL INFERENCE</div>
              <div className={styles.heroLayout}>
                <div className={styles.heroCopy}>
                  <h1>Inference.<br /><span>Built to serve.</span></h1>
                  <p>Run model inference through a straightforward API. Test requests in the playground, then bring model responses into your application.</p>
                  <div className={styles.heroActions}>
                    <Link className={styles.primaryButton} href="/playground">Try a model <Arrow diagonal /></Link>
                    <Link className={styles.textLink} href="#workflow">Explore the platform <Arrow /></Link>
                  </div>
                  <div className={styles.heroPills}>
                    <span>◇ Model endpoints</span>
                    <span>↗ Streaming responses</span>
                    <span>◈ Playground</span>
                  </div>
                </div>
                <div className={styles.heroArt}>
                  <HeroVisual />
                </div>
              </div>
            </div>
            <div className={styles.heroVisualLabel}>Model request lifecycle</div>
            <FlowVisual />
            <div className={styles.heroFoot}><span>01 / PRODUCTION MODEL SERVING</span><span>SCROLL TO EXPLORE ↓</span></div>
          </div>
        </section>

        <section id="workflow" className={styles.workflow}>
          <div className={styles.container}>
            <div className={styles.sectionHeading}>
              <div className={styles.sectionLabel}>01 / THE PLATFORM</div>
              <div>
                <h2>Test. Serve. <span>Operate.</span></h2>
                <p>Move from a first request to application traffic with a clear path for every model response.</p>
              </div>
            </div>
            <div className={styles.stepGrid}>
              {steps.map((step) => (
                <article key={step.number} className={styles.stepCard}>
                  <div className={styles.stepTop}><span>{step.number} / {step.name}</span><span aria-hidden="true">↗</span></div>
                  <div className={styles.stepGlyph} aria-hidden="true">
                    {step.number === "01" ? <span className={styles.promptGlyph}>_ <i /></span> : step.number === "02" ? <span className={styles.routeGlyph}><i /><i /><i /></span> : <span className={styles.signalGlyph}><i /><i /><i /><i /><i /></span>}
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                  <div className={styles.stepDetail}>{step.detail}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.detailSection}>
          <div className={styles.container}>
            <div className={styles.detailGrid}>
              <div className={styles.detailCopy}>
                <div className={styles.sectionLabel}>02 / DEVELOPER EXPERIENCE</div>
                <h2>Test the model <span>before you ship.</span></h2>
                <p>Use the playground to send a real request, inspect the response, and tune generation settings. Start with the model behavior your product needs.</p>
                <Link href="/playground" className={styles.outlineButton}>Try the playground <Arrow diagonal /></Link>
              </div>
              <div className={styles.preview} aria-label="Illustration of a model request and response in the playground">
                <div className={styles.previewHeader}><span><span className={styles.cyanDot} /> PLAYGROUND</span><span>REQUEST / RESPONSE</span></div>
                <div className={styles.previewBody}>
                  <div className={styles.previewPrompt}><span>INPUT</span><p>Customer: I can&apos;t sign in after resetting my password. Summarize the issue.</p></div>
                  <div className={styles.previewResponse}><span>MODEL RESPONSE</span><p>The customer cannot access their account after a password reset.<span className={styles.previewCursor} /> </p></div>
                </div>
                <div className={styles.previewFooter}><span>ILLUSTRATIVE EXAMPLE</span><span>↗ TRY A REAL REQUEST</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.cta}>
          <div className={styles.container}>
            <div className={styles.ctaBox}>
              <div className={styles.ctaLabel}><span className={styles.cyanDot} /> START WITH A REQUEST</div>
              <h2>Run your first <span>model request.</span></h2>
              <p>Try inference in the RenderOps playground.</p>
              <Link className={styles.primaryButton} href="/playground">Open playground <Arrow diagonal /></Link>
              <div className={styles.ctaCorner} aria-hidden="true">R / OPS</div>
            </div>
          </div>
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={styles.container}>
          <span>© 2026 RenderOps</span>
          <div><Link href="/">Home</Link><Link href="/docs">Docs</Link><Link href="/playground">Playground</Link></div>
          <span>MODEL SERVING FOR BUILDERS</span>
        </div>
      </footer>
    </div>
  );
}
