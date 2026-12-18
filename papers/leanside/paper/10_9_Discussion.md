# 9. Discussion

Discussion
In the previous section, we summarized students’ perceptions of
the system: whether they could accurately assess system perfor-
mance, when they were able to make progress, when they became
stuck or diverted, and how their confidence changed. Here, we
examine what explains these results. We distinguish findings that
stem from current technical limitations from findings shaped by
formally verified languages’ properties and our design choices.
We then discuss design implications for future formally verified
co-reasoning (FVCR) systems, including the limitation of formal
languages, the design strategies that may address them, and the
open challenges that remain. Table 1 summarizes five capabilities
that a co-reasoning system may need and compares our system
with the support provided by an LLM-based assistant and a formal
debugger.
9.1
What results stem from technical
limitations?
LeanSide was developed under the cost constraints of a classroom
deployment, so each verification was optimized for responsive-
ness and resource use. Recent commercial auto-formalizers [1]
report higher success rates in generating compiling proofs for cor-
rect Lean statements. Plugging stronger models into the pipeline
would likely improve accuracy by reducing false negatives, and
may also slightly reduce unfaithfulness. By contrast, we do not
expect stronger provers to substantially change error-message un-
derstandability or most student behaviors around making progress
or getting stuck, as these are more closely tied to the nature of
formal verification and our system design choices.
9.2
What could an FVCR system provide?
We view an FVCR system like LeanSide could contributes four re-
sources to a human-AI co-reasoning system: preserving the user’s
reasoning path, providing low-false-positive validity checks, pro-
ducing hallucination-free reasoning feedback, and helping users
iteratively make implicit reasoning explicit.
First, our findings show that LeanSide can help preserve user
agency through faithful representation. Although we observed
edge cases where the system unfaithfully auto-corrected step-level
mistakes, LeanSide usually followed the user’s reasoning at the
user’s granularity. This was not due to formal verification alone,
but our system design choice for step-by-step auto-formalization.
Prior work in human-AI collaboration has shown that LLM out-
puts can introduce useful directions, but can also unintentionally
distract users from their original initiative [34, 46]. Plausible but
misaligned outputs can pull users away from their original line
of reasoning, forcing them to monitor and repair the system or
follow its suggested direction [17, 62, 89]. An FVCR system can
reduce this risk by designing the system to always follow the user’s
reasoning path. In our system, the unit of preservation is the pre-
processed smallest progression unit: we do not require the system
to preserve lower-level decompositions inside that unit. This unit is
context-dependent and can be customized to the reasoning task. For
example, in a tax-reasoning system, the unit might be one claimed
inference: given a taxpayer’s income, deductions, filing status, or
transaction history, the system would preserve the user’s intended
application of a specific tax rule and then verify whether the stated
tax consequence follows.
Second, our findings also shows an FVCR system can help local-
ize errors through low-false-positive feedback. Hallucination
remains a persistent concern in high-stakes reasoning domains.
LLM feedback can be unreliable in these settings because it may
sound plausible while being logically wrong [8, 42, 88]. A formally
verified backend can instead provide a stronger basis for accepting
a step or conclusion when the translation is faithful. In our system,
verified steps helped students narrow down the issue: once a step
was verified, students gained confidence in its validity and could
focus on unverified steps to correct faulty logic or fill the gaps. This
process continued until all steps were verified, or until students
used their mathematical knowledge to judge that a remaining un-
verified step reflected prover failure rather than their own error, as
described in Section 7.2.
Third, an FVCR system can provide verified reasoning sug-
gestions. In our system, these traces appeared as continuation
hints and as informal comments in the Lean code panel explaining
how a step was proved. Both were natural-language explanations
grounded in verified reasoning, and both were proven to be useful
to students. Similar opportunities may arise in other reasoning
tasks where users need more than a validity check mark: they also
need natural-language explanations of why a step follows.
Finally, an FVCR system can help users make implicit reason-
ing explicit. In our study, students often entered high-level or
ambiguous reasoning, while the system returned less ambiguous
informalizations at the user’s granularity. By comparing their input
with these interpretations, students could notice ambiguity, clarify
assumptions, and make their reasoning more rigorous. This sug-
gests that formal verification can serve not only as a checker, but
also as a mirror for helping users refine high-level strategies into
precise reasoning.
9.3
LeanSide Limitations, and Design
Implications for Future FVCR Systems
LeanSide was designed to isolate how formal language can sup-
port students’ proof iteration. Some of its limitations therefore
come from deliberate design choices, which could help explain why
students became stuck or diverged.


LeanSide: A Formally Verified Co-Reasoning System for Natural-language Proofs
Table 1: Capabilities of different reasoning systems.
Capability
LLM-based assistant
Formal debugger
Lean-backed system
Low-threshold interaction
✓
×
✓
Preserve faithfulness and user agency
Not deterministic
✓
✓
Validity check for informal reasoning
Not deterministic
×
✓
Verified reasoning explanations
Not deterministic
×
✓
Provide high-level conceptual guidance
✓
×
×
First, Lean error messages can reflect overly-granular reason-
ing, which can confuse users. The limited understandability of
step-level error messages illustrates this limitation. When students
wrote a statement as a single assertion, they often treated it as not
requiring further explanation in the course context. Lean errors,
however, often reflected failures in lower-level proof obligations,
making the feedback more granular than the student’s step and
harder to interpret. This mismatch is difficult to solve through
the Lean backbone alone. Complementary methods, such as sam-
pling counterexamples or using an LLM to generate higher-level
pedagogical and tutor-like feedback, can help produce more use-
ful explanations (formal verification could also be used to check
whether the LLM generated feedback before showing it to users).
The second limitation is that Lean may not follow the same
strategic trace as human intuition. In our study, students found
the system useful for narrowing down local issues, but less able to
guide them toward the right overall strategy. When a student fol-
lowed an unproductive path, several mathematically correct steps
could appear before the first incorrect step; the system flagged
only the incorrect step, leaving the student to identify where the
proof had diverged strategically. This reflects a mismatch between
formal verification and human proof reasoning: Lean and search-
based provers do not necessarily follow the intuitive order in which
humans understand a proof, and may produce proofs that are coun-
terintuitive or difficult to read [82]. Strategic hint generation, such
as tree-search-based methods studied in existing tutoring systems,
could therefore complement the formal verification backbone.
Together, what FVCR systems can provide and where they are
limited offers guidance for future co-reasoning tool designers on
when to use an FVCR system. It also suggests that, when using
a formal verification system as the backbone, task-specific auxil-
iary components can add useful “meat” around formal verification,
varying by domain and interaction need.
9.4
Open design challenges: faithfulness
checking and auto-detecting contextual
granularity
One open design challenge is faithfulness checking. In figure 12,
we summarize users’ inspection of a collaborative system into two
categories (1) inspecting whether the system’s interpretation of the
presented task is faithful, and (2) inspecting whether the system’s
execution matches the user’s intent, which could be correspond to
gulf of execution and evaluation [69]. We view inspection in FVCR
systems as a special case of this broader inspection problem, one
that emphasizes (1) while placing less burden on (2).
Figure 12: This figure compares two inspection scenarios:
a general inspection scenario and inspection in an FVCR
system. In the general scenario, users must inspect both in-
terpretation and execution; in an FVCR system, the emphasis
is primarily on inspecting interpretation.
In LeanSide, the side-by-side comparison between user input
and system interpretation in the informalization panel makes faith-
fulness inspection explicit. The open design challenge is how to
make these checks lightweight enough to avoid tedious interaction,
while still keeping them visible enough to hold users’ attention.
We observed that students paid more attention to steps marked
gray with error messages than to steps marked green, they did not
always check whether the system had correctly interpreted what
they meant in each sentence before everything is green.
To address this issue, our current design requires users to click
“this is what I meant” or “not what I meant” for every informalized
cell before submitting the assignment. If a user clicks “not what I
meant,” the step returns to gray and the student must clarify and
re-verify the proof. However, this design has limitations. Students
usually checked every step only after resolving all error messages
and preparing to submit the assignment. As a result, participants
sometimes ignored unfaithful interpretations during intermediate
iterations. However, an unfaithful earlier step could prevent later
causally related steps from being verified, increasing the likelihood
of inaccurate judgments and error messages for the later step. This
is one reason participants became stuck or moved in the wrong
direction, as discussed in Section 8.3.
We considered two alternative designs. First, after each verifi-
cation, the system could require students to confirm “this is what
I meant” or “not what I meant” before showing indicators and er-
ror messages. However, because informalizations often differ from
the student’s original wording even when they are faithful, this
interaction could become tedious. In addition, if a student clicked
“not what I meant,” the system would need to regenerate the Lean
interpretation, adding waiting time while leaving open the possi-
bility that the new interpretation would still be unfaithful. Second,


Guo et al.
Figure 13: Follow up questions asked by the system when a
student’s step is ambiguous
similar to existing LLM interfaces, the system could ask follow-up
questions when the student’s input is ambiguous. We implemented
this feature in the interface shown in Figure 13, but because it adds
complexity beyond the scope of the present study, we leave its
evaluation to future work.
Another open design challenge is auto-detecting contextual
granularity. Human users, such as students, often learn the accept-
able granularity of reasoning from surrounding context, including
lectures, peer discussion, and grading expectations, without anyone
stating it explicitly. By contrast, LeanSide required substantial effort
to construct a mini-lemma library that encoded this granularity,
through rubric lemmas and side lemmas. Even with an automated
pipeline, experts still had to inspect whether the specified granu-
larity was appropriate. In mathematics education, this granularity
is relatively visible because rubrics exist for each problem; in many
other reasoning tasks, it may be far more implicit. A key open chal-
lenge for co-reasoning systems is therefore how they can learn the
user’s expected granularity for communicating reasoning.
