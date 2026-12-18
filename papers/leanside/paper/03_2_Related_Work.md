# 2. Related Work

Related Work
In this section, we first discuss relevant HCI literature on co-reasoning
systems. We then turn to recent advances and limitations in auto-
formalization, which lays the background and motivation of our
works but have largely been discussed outside HCI in the mathe-
matics, AI and education communities.
2.1
Challenges of human-AI collaboration in
reasoning tasks
The recent popularity of LLMs has renewed the aspiration of using
natural language to collaborate with machines on reasoning tasks.
LLM based system has long being discussed about the problems of
hallucinations and user agency preservation.
In LLM-assisted reasoning, fluent explanations can make in-
correct conclusions particularly difficult to reject [42], users may
become more confident after accepting incorrect advice [8], and
erroneous LLM-generated information can directly lead to incorrect
decisions [88]. In logical reasoning tasks, programmers [67] and
domain scientists [70] could both fail to detect errors in generated
code. Prior interfaces address this problem by exposing inconsis-
tencies [12], highlighting suspected hallucinations [45], or making
generated behavior executable and inspectable [20]. In our sys-
tem, we take another route to reducing hallucinations by using a
formally verified backend.
Prior work has also long raised concerns about preserving user
agency in such collaboration. Although current interfaces appear
to support fully free-form natural-language input, users, especially
novices, can struggle to articulate their thoughts into effective in-
formal reasoning input for the system [38, 67, 112]. In human-AI
collaboration for programming, users also face difficulty inspecting
whether generated code interpreted and implements their intended
reasoning [114] and debugging prompts systematically [38, 112,
114]. Prior work links these challenges to failures of shared under-
standing: plausible but misaligned LLM outputs can pull users away
from their original reasoning and require costly monitoring and
repair [17, 62, 89]. In programming, long LLM generated sugges-
tions can disrupt programmers’ flow [5], while inspecting, verify-
ing, and editing them imposes additional interaction costs [62]. In
decision-making, automated suggestions can reduce users’ initia-
tive [46], and LLM recommendations can leave less room for users’
independent reasoning [78]. Across broader domains, LLM-based
collaboration can also weaken users’ sense of ownership [19] or
redirect their thinking toward the model’s suggestions [34].


LeanSide: A Formally Verified Co-Reasoning System for Natural-language Proofs
Make Lean 
accessible through 
informal proof 
language
Overall Goal
Validate and 
improve proof 
correctness through 
system feedback
ser study 
evaluation goal 
How do students 
  make progress on 
    their proof with the
       system feedbacks
           and when do they get 
               stuck?
Transparency for 
system 
interpretation
Express reasoning 
in familiar language 
and granularity
System affordance
Low threshold and 
high ceiling for 
feedback
Design goals
Expressiveness via 
wide wall
System 
     performance 
          evaluation
faithfulness and 
accuracy
Interpret incomplete, 
incorrect, and ambiguous 
informal reasoning
Implementation 
challenges
Preserve the 
student's reasoning 
path faithfully
Judge correctness 
at the course 
granularity.
Responsive
-ness
Figure 2: This figure summarizes the system’s goals, affordances, design goals, and implementation requirements.
Consequently, interfaces have begun to externalize the system’s
interpretation to bring mutual understanding back to the conver-
sation. Liu et al. [53] frame natural-language programming as an
abstraction-matching problem and help users inspect and repair
mismatches between their goals and the system’s interpretation,
closely paralleling our design. SOVITE [48] aims to build mutual
understanding with the users by displaying the system’s inferred
intents through GUI screenshots. These works motivate our focus
on making the system’s interpretation inspectable.
2.2
Lean and auto-formalization
Interactive theorem provers such as Lean [18], Isabelle [74], and
Rocq [6] provide machine-checked environments for formalizing
mathematics. However, they remain difficult for non-experts: they
require a steep learning curve and a level of granularity far below
ordinary mathematical writing [82], creating an accessibility gap
between formal verification and how students and mathematicians
normally write proofs.
Auto-formalization aims to narrow this gap by translating natural-
language mathematics into formal language. Recent work has fo-
cused mainly on statement auto-formalization, which translates
informal theorems into Lean propositions [4, 21, 36, 50, 55–58,
76, 102, 105, 106, 111], and automated theorem proving, which
starts from a formal proposition and generates compiled formal
proofs [51, 107, 110].
A smaller body of work explores whole-proof auto-formalization [10,
32, 37, 63, 73, 90, 97], raising the issue of faithfulness: whether
the formal proof preserves the content and organization of the
informal reasoning. Existing work operationalizes faithfulness in
several ways, including semantic similarity between informal and
formal steps [50, 57], bidirectional equivalence between formal can-
didates [55, 76], structural fidelity of intermediate claims and proof
dependencies [10, 73], and robustness to paraphrases or invalid
steps, where systems must avoid silently changing or repairing the
user’s meaning [16, 61]. At the proof level, ProofFlow represents
proof structure as a dependency graph [10].
However, most auto-formalization benchmarks still assume pol-
ished, textbook-style, one-shot inputs. ProofNet pairs textbook
problems with a single natural-language proof and Lean state-
ment [4]; miniF2F and Lean Workbook focus on theorem or prob-
lem statements rather than human proof revision [111, 113]; and
several widely used datasets are constructed from formal corpora
rather than situated human proof writing, such as MMA and Her-
ald [21, 36], TheoremLlama’s OBT data [97], and MUSTARD [32].
Student proofs in learning contexts are often more fragmented,
nonlinear, implicit, and loosely structured than these benchmarks
assume [26, 104]. Moreover, when students work with a human
tutor or tutoring system, they often expect iteration, making their
proofs more likely to be incomplete, incorrect, or expressed only
as high-level ideas [7, 94]. We therefore study auto-formalization
not as one-shot translation of finished proofs, but as a co-reasoning
process through which students introduce, revise, repair, and clarify
mathematical ideas while the formal state evolves with the interac-
tion.
2.3
Making formal verification accessible
Prior work has explored multiply ways to make formal verifica-
tion more accessible to both expert and non-experts. In mathe-
matics education, several studies have tried to make formal lan-
guages accessible by teaching them directly in mathematics class-
rooms [27, 29, 31, 33, 93]. Students benefit from faster feedback
loops, but these tools still pose pedagogical challenges: Lean error
messages can be insufficient for students [27], and proof-assistant
feedback may signal that a problem exists without explaining
why [2]. Hazel Prover addresses this challenge through design
criteria for educational proof assistants, including pedagogical feed-
back, error tolerance, scaffolding, easy interaction, and classroom
deployability [41]. These criteria offer an educational perspective
complementary to our focus.
Other systems lower the barrier through visualization and con-
trolled natural language. These include visualizing unsolved Lean
goals [65], de-automating automatically generated proofs [80], sup-
porting controlled-natural-language proofs [60, 101], and using
domain-specific visualizations to teach formal methods [66]. These
tools make formal systems easier to inspect and use, but still only
allowed a subset of utterances.
A related line of work studies human-AI collaboration for proof
formalization. Lea supports mathematician-in-the-loop Lean de-
velopment [95], while LLMStep [100] and Lean Copilot [87] assist
formalization with tactic suggestion, proof search, and premise


Guo et al.
selection. These systems primarily support experts producing for-
mal proofs, rather than non-experts seeking verified feedback on
natural-language reasoning.
Formal verification has also been applied beyond mathematics,
including tax, legal [39, 77], and medical reasoning [28, 85]. These
works demonstrate the potential of utilizing machine-checkable rea-
soning in high-stakes domains, but primarily focus on the technical
realization rather than learning how people engage with formally
verified feedback through informal-language interfaces.
Our work is related to all of these efforts, but moves beyond
expert-facing tools by using a natural-language interface and ex-
amining how people interact with such systems in practice.
