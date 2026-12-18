import { ChoicesVsQuality, ForecastGame, OpenEnded, SearchRace, TrafficMap, TwoFormats } from './Figures';
import s from './visx.module.css';

const PAPER = 'https://drive.google.com/file/d/1hY6Dg9G9YxW3jazKVLA5HXFtHLB1IQmN/view';

export const toc = [
  ['one-decision', 'One decision, two formats'],
  ['benchmark', 'How VisX works'],
  ['choices', 'Plots change the choice'],
  ['searches', 'Full searches end up close'],
  ['why', 'Why it depends on the task'],
  ['open-ended', 'When agents write the code'],
  ['conclusion', 'So, do they need it?'],
  ['citation', 'Citation'],
].map(([id, text]) => ({ id, text }));

export default function VisXPost() {
  return (
    <>
      <p className={s.links}><a href={PAPER} target="_blank" rel="noopener noreferrer">Read the paper</a></p>

      <div className={s.tldr}>
        <b>TL;DR</b> We gave AI agents the same experimental results as tables or as plots, then let them do research. Plots change which experiment an agent runs next, but the experiments it picks are no better. By the end of a search, agents with tables and agents with plots find similarly good results.
      </div>

      <p>One of the first things you learn as a scientist is to plot your data. A column of sixty loss values is hard to read. Draw it as a curve and you can see at a glance whether the model is still improving.</p>

      <p>AI agents now run experiments too. They train a model, read the result, decide what to try next, and repeat. Some of these systems already give their agents plots, since plots are what we would want. We wanted to know whether the agents need them.</p>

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

      <h2 id="conclusion">So, do AI scientists need visualization?</h2>

      <p>For the kind of results we tested, not yet. Plots change what AI scientists try, but today&rsquo;s agents don&rsquo;t depend on them to do good research.</p>

      <p>Our plots contain the same numbers as our tables. Some evidence only exists as an image, like a microscope slide, and there the answer could be different. It could also change when agents decide for themselves what to plot. We would like to see both tested.</p>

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
