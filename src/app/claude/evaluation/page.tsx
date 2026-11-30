import Link from 'next/link';

export default function ClaudeEvaluation() {
  const evals = [
    {
      name: 'TaleBrush',
      color: 'green',
      paper: 'Chung et al., CHI 2022',
      problem: 'Guiding AI story generation is hard: existing tools use simple turn-taking or text prompts that lack expressive, fine-grained control over narrative arcs.',
      table: [
        { name: 'Original (Fortune Sketching)', eff: 4, pre: 3, cog: 3, vis: 4, exp: 5, tot: 19, bold: true },
        { name: 'Emotion Palette', eff: 3, pre: 5, cog: 2, vis: 3, exp: 3, tot: 16 },
        { name: 'Story Beat Cards', eff: 5, pre: 2, cog: 5, vis: 4, exp: 4, tot: 20, bold: true },
        { name: 'Conversational Arc', eff: 5, pre: 2, cog: 5, vis: 5, exp: 3, tot: 20, bold: true },
      ],
      explanations: [
        {
          name: 'Original (Fortune Sketching)',
          text: 'The line sketching interaction directly maps spatial intuition to narrative structure. Drawing speed encodes variance tolerance. The visual canvas doubles as both input and output, minimizing context switching. However, it requires a degree of drawing skill and comfort with abstract 2D representations.',
        },
        {
          name: 'Emotion Palette',
          text: 'Provides the most precise, multi-dimensional emotional control (Joy, Tension, Sadness, Mystery independently per beat). But setting 20 slider values for a 5-sentence story is tedious (Low EFF) and the cognitive overhead of reasoning about 4 dimensions simultaneously is high (Low COG).',
        },
        {
          name: 'Story Beat Cards',
          text: 'Blazingly fast: click 4-6 cards and generate. Narrative archetypes (Crisis, Triumph, Betrayal) are universally understood, requiring zero abstract thinking. But the fixed card vocabulary limits precision—you can say "Crisis" but not "mild setback" (Low PRE).',
        },
        {
          name: 'Conversational Arc',
          text: 'The most natural input: "start happy, face a crisis, then triumph." Zero learning curve, works in any language. But the AI must interpret ambiguous language, so you lose direct spatial control over the fortune curve (Low PRE). Visual feedback only appears after generation.',
        },
      ],
      best: 'Story Beat Cards & Conversational Arc (tied)',
      bestDesc: 'For rapid story prototyping, Story Beat Cards wins on pure speed and learnability—narrative archetypes map perfectly to how writers think about plot structure. Conversational Arc ties by being the most accessible and natural input method. The Original Fortune Sketching remains best for writers who want fine-grained spatial control over the arc shape, making it ideal for iterative refinement. The Emotion Palette is the specialist tool—powerful for complex multi-emotional stories but too slow for quick exploration.',
    },
    {
      name: 'BubbleCursor',
      color: 'red',
      paper: 'Grossman & Balakrishnan, CHI 2005',
      problem: "Fitts's Law dictates that small, distant targets are slow to select. How can we improve target acquisition without changing the targets themselves?",
      table: [
        { name: 'Original (Dynamic Bubble)', eff: 5, pre: 5, cog: 3, vis: 2, exp: 4, tot: 19, bold: true },
        { name: 'Gravity Wells', eff: 5, pre: 4, cog: 5, vis: 5, exp: 5, tot: 24, bold: true },
        { name: 'Directional Cone', eff: 4, pre: 4, cog: 3, vis: 3, exp: 3, tot: 17 },
        { name: 'Proximity Glow', eff: 3, pre: 3, cog: 4, vis: 2, exp: 4, tot: 16 },
      ],
      explanations: [
        {
          name: 'Original (Dynamic Bubble)',
          text: 'The paper\'s approach: a circular cursor dynamically resizes based on Voronoi-like space partitioning to always capture exactly one target. Mathematically optimal (always maximizes effective width W). But the constantly morphing cursor is visually distracting (Low VIS) and can be initially confusing (Med COG). Performance is accurately modeled by Fitts\' Law using effective width.',
        },
        {
          name: 'Gravity Wells',
          text: 'Instead of the cursor expanding, nearby targets are magnetically pulled toward the cursor. Achieves the same Fitts\' Law benefit (reducing effective distance A) while keeping the cursor completely standard—visually invisible and cognitively effortless (Max VIS, Max COG). The tradeoff: targets shifting position can be disorienting in very dense layouts.',
        },
        {
          name: 'Directional Cone',
          text: 'A 60° cone extends in the direction of cursor movement, biasing selection toward targets along the movement path. Leverages trajectory prediction to reduce perpendicular false selections. But it requires motion to activate (useless when stationary) and the visible cone adds moderate visual clutter.',
        },
        {
          name: 'Proximity Glow',
          text: 'Targets grow and glow based on proximity—a distributed visual heat map rather than a cursor modification. Provides natural affordance feedback but in dense areas, multiple targets expand simultaneously, creating visual clutter. The lack of cursor modification means the technique is entirely passive—no motor benefit.',
        },
      ],
      best: 'Gravity Wells',
      bestDesc: 'Gravity Wells achieves the core insight of the original BubbleCursor—enlarging targets\' effective activation areas—but through the inverse mechanism: moving targets rather than moving the cursor boundary. This yields a visually clean, cognitively invisible interaction that feels "magical" to users. The original Dynamic Bubble remains the mathematically purest approach and is best when precision is paramount. The Directional Cone is a niche tool for trajectory-biased selection. Proximity Glow is the most informative but least actionable variant.',
    },
    {
      name: 'VideoDiff',
      color: 'blue',
      paper: 'Huh et al., CHI 2025',
      problem: 'Video editing is time-consuming and subjective. AI can generate edit suggestions, but comparing multiple alternatives is cognitively expensive—how do you help creators explore the space of possible edits efficiently?',
      table: [
        { name: 'Original (Staged Pipeline)', eff: 3, pre: 4, cog: 3, vis: 4, exp: 5, tot: 19, bold: true },
        { name: 'Storyboard Grid', eff: 4, pre: 3, cog: 4, vis: 5, exp: 3, tot: 19 },
        { name: 'Diff Heatmap', eff: 5, pre: 2, cog: 5, vis: 3, exp: 2, tot: 17 },
        { name: 'Conversational Refinement', eff: 3, pre: 5, cog: 4, vis: 4, exp: 5, tot: 21, bold: true },
      ],
      explanations: [
        {
          name: 'Original (Staged Pipeline)',
          text: 'Faithfully implements the paper\'s core design: source-anchored sections, dual timeline + transcript views, sort/pin controls. The staged pipeline (rough cut → B-roll → text) keeps each decision type isolated, reducing cognitive load per stage. But the full workflow is multi-step and the linear layout makes cross-alternative comparison require scrolling (Low EFF).',
        },
        {
          name: 'Storyboard Grid',
          text: 'Replaces the linear timeline with a spatial card grid. Each section becomes a visual card with icons for edit actions, leveraging spatial memory for quick pattern recognition (High VIS, High COG). But loses temporal ordering emphasis and requires tab-switching to compare alternatives (Low EXP, Low PRE).',
        },
        {
          name: 'Diff Heatmap',
          text: 'The fastest comparison tool: a sections × alternatives matrix with color-coded cells lets users spot agreement vs. divergence instantly (Max EFF, Max COG). The consensus column immediately highlights interesting editorial decisions. But shows minimal per-cell detail and doesn\'t support refinement (Low PRE, Low EXP).',
        },
        {
          name: 'Conversational Refinement',
          text: 'Replaces browse-and-select with iterative dialogue. Users describe their vision in natural language and refine through conversation, with version history and revert. The most precise and expressive: users can say exactly what they want (Max PRE, Max EXP). But loses the ability to compare multiple alternatives simultaneously, and each iteration requires an API call (Low EFF).',
        },
      ],
      best: 'Conversational Refinement',
      bestDesc: 'Conversational Refinement scores highest by turning the editing process into a natural dialogue that matches how creators actually think ("make it shorter," "add visuals to the middle"). While it sacrifices the original\'s multi-alternative comparison, it offers the most precise control and the richest expressiveness. The Original Staged Pipeline ties on total score and remains best for systematic exploration of a decision space. The Storyboard Grid is the best balance of quick visual scanning. The Diff Heatmap is the specialist tool for rapid cross-alternative comparison.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <Link href="/claude" className="text-violet-600 hover:underline font-bold mb-4 inline-block">← Back to Claude Prototypes</Link>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Claude Evaluation: Rubric & Rankings</h1>
          <p className="text-xl text-gray-600 mb-8">Detailed analysis of each re-vibed system and its design decision variants.</p>

          <div className="mb-6">
            <Link href="/claude/evaluation/synthetic-tlx" className="inline-block bg-violet-600 text-white font-bold px-6 py-3 rounded-full hover:bg-violet-700 transition-colors shadow-md text-sm">
              View Synthetic TLX Workload Analysis (TaleBrush) →
            </Link>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4">Evaluation Rubric (Scored 1-5, higher is better)</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-700">
              <li><strong>Efficiency (EFF):</strong> Speed of interaction and reduction of physical motor steps to accomplish the task.</li>
              <li><strong>Precision (PRE):</strong> Granularity of control and ability to specify exact outcomes without accidental errors.</li>
              <li><strong>Cognitive Load (COG):</strong> Ease of understanding; how little mental effort is required to use the system effectively.</li>
              <li><strong>Visual Unobtrusiveness (VIS):</strong> Minimization of screen clutter, visual distraction, and content occlusion.</li>
              <li><strong>Expressiveness (EXP):</strong> Richness and range of intentions the user can communicate through the interface.</li>
            </ul>
          </div>
        </header>

        <div className="space-y-12">
          {evals.map(sys => (
            <div key={sys.name} className="bg-white rounded-xl shadow-md border overflow-hidden">
              <div className={`p-6 text-white ${sys.color === 'green' ? 'bg-green-600' : sys.color === 'blue' ? 'bg-indigo-600' : 'bg-red-600'}`}>
                <h2 className="text-3xl font-bold">{sys.name}</h2>
                <p className="opacity-90 mt-1 text-sm">Paper: {sys.paper}</p>
                <p className="opacity-90 mt-2"><strong>The Problem:</strong> {sys.problem}</p>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Variant Rankings</h3>
                <div className="overflow-x-auto mb-6 border rounded-lg">
                  <table className="w-full text-left">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-3">Variation</th>
                        <th className="p-3 text-center">EFF</th>
                        <th className="p-3 text-center">PRE</th>
                        <th className="p-3 text-center">COG</th>
                        <th className="p-3 text-center">VIS</th>
                        <th className="p-3 text-center">EXP</th>
                        <th className="p-3 text-center bg-gray-200">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {sys.table.map(row => (
                        <tr key={row.name} className={`hover:bg-gray-50 ${row.bold ? `font-bold ${sys.color === 'green' ? 'bg-green-50 text-green-900' : sys.color === 'blue' ? 'bg-indigo-50 text-indigo-900' : 'bg-red-50 text-red-900'}` : ''}`}>
                          <td className="p-3">{row.name}</td>
                          <td className="p-3 text-center">{row.eff}</td>
                          <td className="p-3 text-center">{row.pre}</td>
                          <td className="p-3 text-center">{row.cog}</td>
                          <td className="p-3 text-center">{row.vis}</td>
                          <td className="p-3 text-center">{row.exp}</td>
                          <td className="p-3 text-center bg-gray-100">{row.tot}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h3 className="text-lg font-bold text-gray-800 mb-3">Design Decision Analysis</h3>
                <ul className="space-y-3 mb-8">
                  {sys.explanations.map(exp => (
                    <li key={exp.name} className="text-gray-700">
                      <span className="font-bold text-gray-900">{exp.name}:</span> {exp.text}
                    </li>
                  ))}
                </ul>

                <div className={`p-6 rounded-lg ${sys.color === 'green' ? 'bg-green-50 border border-green-200' : sys.color === 'blue' ? 'bg-indigo-50 border border-indigo-200' : 'bg-red-50 border border-red-200'}`}>
                  <h3 className={`text-lg font-bold mb-2 uppercase tracking-wide ${sys.color === 'green' ? 'text-green-800' : sys.color === 'blue' ? 'text-indigo-800' : 'text-red-800'}`}>
                    Holistic Best Decision
                  </h3>
                  <p className="text-2xl font-bold text-gray-900 mb-2">{sys.best}</p>
                  <p className="text-gray-700">{sys.bestDesc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
