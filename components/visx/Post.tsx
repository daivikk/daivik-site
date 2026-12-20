import { ChoicesVsQuality, Findings, ForecastGame, OpenEnded, SearchRace, SearchReplay, TrafficMap, TwoFormats } from './Figures';
import s from './visx.module.css';

const Logo = ({ name }: { name: string }) => (
  <img src={`/visx/${name}@1x.png`} srcSet={`/visx/${name}@2x.png 2x, /visx/${name}@3x.png 3x`} alt="" />
);

const PaperIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M16 13H8M16 17H8M10 9H8" />
  </svg>
);
const GitHubIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
  </svg>
);

// An empty link shows as "soon".
const LINKS: [string, string, JSX.Element][] = [
  ['Paper', 'https://drive.google.com/file/d/1hY6Dg9G9YxW3jazKVLA5HXFtHLB1IQmN/view', PaperIcon],
  ['arXiv', '', <img src="/visx/arxiv.svg" alt="" />],
  ['Code', '', GitHubIcon],
  ['Data', '', <img src="/visx/hf.svg" alt="" />],
];

export const byline = (
  <>
    <div>Daivik Patel<sup>1,2</sup>, Taiming Lu<sup>1</sup>, Sachin Konan<sup>1</sup>, Shrenik Patel<sup>3</sup>, Zhuang Liu<sup>1</sup></div>
    <div className={s.insts}>
      <span><Logo name="princeton" /><sup>1</sup>Princeton University</span>
      <span><Logo name="cambridge" /><sup>2</sup>University of Cambridge</span>
      <span><Logo name="oxford" /><sup>3</sup>University of Oxford</span>
    </div>
  </>
);

export const toc = [
  ['one-decision', 'One decision, two formats'],
  ['benchmark', 'How VisX works'],
  ['choices', 'Plots change the choice'],
  ['searches', 'Full searches end up close'],
  ['why', 'Why it depends on the task'],
  ['open-ended', 'When agents write the code'],
  ['conclusion', 'What this means'],
  ['citation', 'Citation'],
].map(([id, text]) => ({ id, text }));

export default function VisXPost() {
  return (
    <>
      <p className={s.links}>
        {LINKS.map(([name, url, icon]) => url
          ? <a key={name} href={url} target="_blank" rel="noopener noreferrer">{icon}{name}</a>
          : <span key={name}>{icon}{name} <small>soon</small></span>)}
      </p>

      <div className={s.tldr}>
        <b>TL;DR</b> We gave three frontier AI agents the same experimental results as tables or as plots, then let them do research. Plots change which experiment an agent runs next, but its choices are just as good either way, at the 71st percentile. Plots sometimes get an agent to a strong result sooner. By the end of a search, both agents reach the top 5% in 77% of pairs.
      </div>

      <p>Your training run just finished. You have sixty rows of numbers, one per epoch. Before you decide what to run next, you do what most scientists do and plot them.</p>

      <p>Now an AI agent is running the experiment. Should you give it the plot?</p>

      <p>Some systems already do. Their agents train a model, look at the result, decide what to try next, and repeat. They get plots because plots are what we would want. We wanted to know whether the agents need them.</p>

      <Findings />

      <h2 id="one-decision">One decision, two formats</h2>

      <p>Here is one moment from our benchmark. Claude Opus 5 is tuning ConvNeXt, an image classifier, and has 15 finished experiments to learn from. We ask what it wants to run next. Half the time it sees the results as tables (<strong>Text</strong>). The other half it sees the same numbers drawn as plots (<strong>Vision</strong>).</p>

      <TwoFormats />

      <p>With tables, the agent compares final accuracies and lowers the weight decay. With plots, it notices that the curves are still climbing and raises the learning rate. The two experiments are different, and they land within half a point of each other.</p>

      <p>Most of what we found looks like this example.</p>

      <h2 id="benchmark">How VisX works</h2>

      <p>VisX covers seven tuning tasks: one in image classification, three in time-series forecasting, and three in reinforcement learning. We ran all 1,572 configurations in advance, so when an agent picks an experiment, it gets the stored result right away.</p>

      <p>This lets us do two things. We can put an agent back in the exact same moment many times and change only the format. We also know how good every possible choice was, which the agent never sees.</p>

      <p>We tested GPT-5.6 Sol, Claude Opus 5, and Grok 4.6.</p>

      <h2 id="choices">Plots change the choice, not its quality</h2>

      <p>Agents are a little random. Ask one the same question twice, in the same format, and half the time it picks a different experiment. So the fair test is whether switching formats makes answers differ <em>more</em> than that. It does, for all three models.</p>

      <ChoicesVsQuality />

      <p>The reasons change as well. With plots, agents talk more about the shape of a curve and point to specific past runs. With tables, they quote exact numbers more often. None of this makes the chosen experiments better on average.</p>

      <h2 id="searches">Full searches end up close</h2>

      <p>A single choice could still matter later, because every result shapes the next decision. So we also ran 210 pairs of complete searches. Both agents in a pair start from the same configuration and run 15 more experiments, one with tables and one with plots.</p>

      <p>Here is one of those pairs. Press play to watch both agents work.</p>

      <SearchReplay />

      <p>With tables, the agent mostly changes one setting at a time and climbs slowly. With plots, it sees a model that is still underfitting and loosens three settings at once. It finds the best of all 504 configurations on experiment 4. The agent with tables finds the very same one on experiment 16, its last. By then the agent with plots is testing weaker settings to confirm its answer, which costs it nothing, because a search is scored by the best result it finds.</p>

      <p>Plots won that race, but they don&rsquo;t always. Here is the average over all 210 pairs.</p>

      <SearchRace />

      <p>They try different things along the way and often arrive at the same place. In more than 40% of pairs, both agents find the same best configuration, and in 77% both end up in the top 5%.</p>

      <p>Plots can get an agent there sooner. Averaged over the seven tasks, Sol and Opus reach strong configurations earlier with plots, while Grok shows almost no difference. The average hides a lot, though. Plots help most in Traffic and Freeway. In Pedestrian, tables are faster for two of the three models.</p>

      <h2 id="why">Why it depends on the task</h2>

      <p>We read through the agents&rsquo; reasoning in two forecasting tasks to understand the split.</p>

      <p><strong>In Traffic, tables make agents give up too early.</strong> The agent chooses a forecasting model and a way to prepare the data. LightGBM does badly with one preparation, called diff24, and is the best model in the whole task with another, called level.</p>

      <TrafficMap />

      <p>Agents reading tables saw the bad number and often dropped LightGBM entirely. 12 of 15 ruled it out before trying it with level. Only 1 of 15 agents reading plots did. To them the error curves looked alike, so they kept testing it and found strong configurations sooner.</p>

      <p><strong>In Pedestrian, plots hide small differences.</strong> The top configurations are close together here, so progress comes from noticing small gains. See how you do.</p>

      <ForecastGame />

      <p>After a close comparison, where two results differ by 2&ndash;5%, agents reading tables carried the better setting forward 84% of the time. Agents reading plots did so 53% of the time. Across all forecasting searches, agents misread a comparison in 7.9% of decisions with plots and 2.2% with tables.</p>

      <p>The same habit explains both tasks. Seeing two curves as &ldquo;about the same&rdquo; keeps an agent exploring, which helps when its first impression was wrong. It also makes the agent miss gains that are small and real.</p>

      <h2 id="open-ended">When agents write the code</h2>

      <p>Picking from a list is a narrow kind of research. So we also let GPT-5.6 Sol edit training code directly in two language-model projects, NanoGPT and Autoresearch, where it can change whatever it likes.</p>

      <OpenEnded />

      <p>Plots again changed what the agent tried and did not give it better models. Tables came out ahead in most pairs, but with only 11 pairs the difference is too uncertain to call.</p>

      <h2 id="conclusion">What this means for AI scientists</h2>

      <p>So, should you give your agent the plot? For the kind of results we tested, you don&rsquo;t have to. Plots change what AI scientists try, but today&rsquo;s agents don&rsquo;t depend on them to do good research.</p>

      <p>Our plots contain the same numbers as our tables. Some evidence only exists as an image, like a microscope slide, and there the answer could be different. It could also change when agents decide for themselves what to plot. We would like to see both tested.</p>

      <p>If you are building an AI scientist, adding plots will change its behavior. Check that it changes the results too.</p>

      <p>A good scientist looks at a plot and knows what it rules out, what is still uncertain, and what to run next. Agents can already make the plot. The judgment is the part left to build.</p>

      <h2 id="citation">Citation</h2>
      <pre><code>{`@article{patel2026visx,
  title  = {VisX: Do AI Scientists Need Visualization?},
  author = {Patel, Daivik and Lu, Taiming and Konan, Sachin and
            Patel, Shrenik and Liu, Zhuang},
  year   = {2026}
}`}</code></pre>
    </>
  );
}
