# 4. Implementation

Implementation
To support expressiveness, validation, and proof iteration, the sys-
tem must meet four implementation challenges:
• Interpret free-form reasoning. The system must be able
to interpret student reasoning even when it is incorrect,
ambiguous, or incomplete.


LeanSide: A Formally Verified Co-Reasoning System for Natural-language Proofs
Feature 1: Input support
F1.1: Image to Latex
Feature 5: 
Ambiguity Resolution
Feature 4: Next step hint
Appear when every step is correct but the proof 
is incomplete
F2.2: example of declaration
F2.1: example of correct assertion
LeanSide Compiler
F2.3: example of wrong assertion
Feature 2: Informalization visualization
Feature 3: Lean 
code panel
Click “See Lean Code >” 
to open this panel
Figure 3: The User Interface. Students use the system by uploading handwritten proofs, or typing in. In this snapshot, a student
has already uploaded an image of their proof and completed the verification process. The resulting feedback is displayed.
• Preserve the student’s reasoning path faithfully. The
system must faithfully auto-formalize and informalize stu-
dent reasoning. This differs from common auto-formalization
settings, where the primary goal is to produce compiled
Lean code for a target theorem. In our system, silently re-
pairing a flawed argument or altering the proof path would
undermine the student’s ability to see whether their own
reasoning was understood and verified.
• Judge accurately at the course granularity. The system
must accurately determine whether each proof step is valid.
In an educational setting, correctness also depends on gran-
ularity: a proof may be formally valid but pedagogically
unacceptable if it skips an instructor-defined intermediate
step. The system therefore needs to identify both incorrect
steps and steps whose reasoning gap is too large for the
course context.
• Responsiveness. The system must return feedback quickly
enough to support an interactive co-reasoning loop. Com-
mercial auto-formalization systems that handle research-
level mathematics can be slow [44], while proof tutoring
requires students to revise, resubmit, and compare feed-
back repeatedly. The system therefore balances verification
quality with latency suitable for real-time interaction.
4.1
System pipeline
The system consists of two main components: an auto-formalizer,
which translates students’ proof attempts into Lean and attempts to
compile them, and an informalizer, which translates the generated
Lean code and compiler feedback back into natural language for
students. The auto-formalizer includes three modules: a natural-
language pre-processor, a proof scaffolder, and a prover. All the
modules are LLM-based. Figure 4 explains the detailed architecture
of the system.
4.1.1
Natural-language pre-processor. The natural-language pre-
processor is the first module in the auto-formalizer. It takes students’
original natural-language input, either typed directly into the sys-
tem or entered through Optical Character Recognition (OCR). This
module builds on the pre-processing system of Guo et al. [26]. It has
two goals: (1) to resolve ambiguity in the natural-language proof
so that the proof can be more reliably translated into Lean, and (2)
to parse the proof into the smallest progression units. We define
a smallest progression unit as a minimal, self-contained statement,
at the level of content expressed by the student, that includes one
antecedent, one consequent, and evidence(s).
Our system resolves three common ambiguities in student proofs
through a three-stage chain adapted from Guo et al. [26]:
• Referential ambiguity. The system first identifies referen-
tially ambiguous terms whose intended referents are un-
clear and predicts those referents. At this stage, the proof
remains a single piece of text and is not yet parsed into
steps.
• Action-type ambiguity. The system then parses the proof
according to action type, where the ambiguity is whether
a step functions as an assertion or a declaration. Asser-
tions progress the proof by deriving new information from
known results, hypotheses, or unsolved goals, while declara-
tions set up necessary context without directly progressing
the proof [26, 84]. Based on student proofs in practice, we
further divide declarations into five subtypes: introducing
new variables, stating the proof goal, declaring a proof
strategy, repeating known facts from the question or ear-
lier proof, and declaring completion by restating the final
conclusion. The proof is segmented whenever the action
type changes.
• Antecedent-consequent-evidence ambiguity. Finally, the sys-
tem parses continuous assertions into the smallest progres-
sion units and predicts the antecedent, consequent, and
evidence for each unit. This step addresses ambiguities
where students write multiple assertions continuously and
leave some of these components implicit.
To support transparency, the interface displays the results of
these ambiguity-resolution steps as described in Section 3.3.
4.1.2
Proof Scaffolder. This module takes the pre-processor output
and converts each smallest progression unit into a self-contained


Guo et al.
Mini Lemma 
Library
Lemma 
Prover
Free-form NL proof
Let M = ||x||_∞
Disambiguated NL proof
Step 1: Declaration
Let M = ||x||_∞
Lean statements with sorry
set M := s.sup' hs (fun i => |x i|) 
with hM
Lemma 
Prover
M = |x_j| for some index j
lemma step_2 (M : ℝ) (hM : M = 
s.sup' hs (fun i => |x i|)): ∃ j ∈ 
s, M = |x j| := by sorry
Step 2: Assertion
M = |x_j| for some index j
Let S = ||x||_1
Step 3: Decleration
Let S = ||x||_1
|x_j| ≤ S
set S := ∑ i ∈ s, |x i|
lemma step_4 (M : ℝ) (hM : M = 
s.sup' hs (fun i => |x i|)) (S : ℝ) 
(hS : S = ∑ i ∈ s, |x i|) :|x j| ≤ 
S := by sorry
Step 4: Assertion
|x_j| ≤ S
Proof 
assembler
 Pre-processor 
Proof Scaffolder
Proof of Step 2 lemma
lemma step_2 (M : ℝ) (hM : M = 
s.sup' hs (fun i => |x i|)): ∃ j ∈ 
s, M = |x j| := by 
    Proof_filled_in
Proof of Step 4 lemma
lemma step_4 (M : ℝ) (hM : M = 
s.sup' hs (fun i => |x i|)) (S : ℝ) 
(hS : S = ∑ i ∈ s, |x i|) :|x j| ≤ 
S := by 
    proof_filled_in 
Complete proof
set M := s.sup' hs (fun i => |x i|)
with hx
obtain ⟨j, hj, hjeq⟩ := step_2 M hM
set S := ∑ i ∈ s, |x i| with hS
have h4 : |x j| ≤ S := step_4 M j 
hj S hS
rw [hjeq]
exact h4
Informalized NL proof
Let M = ||x||_∞
Since M = ||x||_∞, there 
exists some j ∈ s such that 
M = |x_j|.
Let S = ||x||_1
If S = Σ_{i ∈ s} |x_i|, 
then for every j ∈ s, |x_j| 
≤ S.
Informalizer
Figure 4: This figure shows the system pipeline. Student input (left) is auto-formalized into Lean through the pre-processor,
proof scaffolder and prover, which includes the lemma prover and proof assembler. The generated Lean code and error messages
are then informalized back into natural language. The mini-lemma library supports the lemma prover.
Lean 4 lemma statement mapped one-to-one to the student’s proof.
It does this through declaration scaffolding and assertion scaffold-
ing. Declaration scaffolding converts informative declarations, such
as introduced variables and stated proof goals, into Lean code,
while ignoring declarations that repeat known facts or restate the
final conclusion. Assertion scaffolding converts each assertion into
a Lean proposition, represented as prop in the lemma template
lemma name (hypotheses): prop := by sorry. Following the
proof order, each later assertion’s (hypotheses) includes all hy-
potheses from the problem and from the aforementioned declara-
tions. The scaffolder does not prove these propositions; it fills the
proof body with sorry, a placeholder that lets Lean provisionally
accept the proposition.
This design separates proposition generation from lemma prov-
ing to better preserve faithfulness to the student’s proof structure.
4.1.3
Prover. The prover receives Lean declarations and assertion
propositions in the order expressed by the student. It consists of
two components: a lemma prover, which attempts to prove each as-
sertion lemma, and a proof assembler, which combines the verified
lemmas to check whether they complete the proof. If any asser-
tion fails in the lemma prover, the proof assembler is not triggered;
instead, the error message is passed to the informalizer for student-
facing feedback. Both provers are LLM-based and use an iterative
loop: when generated code fails to compile, the prover retries using
the code and compiler error message until the proposition compiles
or the maximum number of attempts is reached.
Mini-lemma library. To satisfy the system requirement of re-
sponsiveness, we use faster LLMs as the prover backbone. However,
such models usually have weaker reasoning ability, we complement
them with a curated mini-lemma library. The library contains two
types of lemmas: rubric lemmas, which are mapped to the rubric
for each problem, and side-support lemmas, which capture smaller
pieces of reasoning that students are not expected to write in the
course context but that the prover cannot reliably generate.
We curated the mini-lemma library semi-automatically. Researchers
first used stronger LLM models to generate Lean proofs for rubric
lemmas, then tested the library on full-credit student proofs from
previous exams, and added side-support lemmas when the prover
failed on those proofs. This process helped the library support mul-
tiple student proof strategies. We also developed a fully automated
lemma-generation pipeline to improve generalizability, although
human inspection is still required to label rubric and side lemmas.
The mini-lemmas for Question 13 (Appendix A) were curated us-
ing this fully automated pipeline, with two researchers reviewing
the lemma quality to ensure the same standard as for the other
questions.
4.1.4
Informalizer. The informalizer generates student-facing feed-
back from the lemma propositions and compiler error messages. Its
outputs are shown in the informalization cells ( F2 ) and feedback
panel ( F4 ). For each step, the informalizer translates the Lean
proposition back into natural language using researcher-curated in-
structions design to aligned with the notation and terminology used
in the course. Note that the informalizer takes only the Lean code
and error message as input, but do not see the student’s proofs. We
specifically designed the system this way to use Lean’s verification
ability without relying on the LLM’s pedagogical ability.
For step-level feedback, a successfully verified step is marked
green . If the prover used more than one rubric lemma, the system
informalizes those lemmas and shows a large-jump warning. If the


LeanSide: A Formally Verified Co-Reasoning System for Natural-language Proofs
step cannot be verified, the Lean compiler error is informalized into
a step-wise error message.
For whole-proof feedback, the system considers two cases. If the
proof assembler fails to compile the problem statement using the
student’s steps, the proof is marked incomplete and the compiler
error is informalized into a continuation error message. If the proof
assembler succeeds, the system counts the rubric lemmas used in
the assembled proof. When more than two rubric lemmas are used,
the proof is still treated as incomplete and the system shows a
continuation hint. When two or fewer rubric lemmas are used, the
proof is treated as complete, and the system may show a suggestion
based on the supporting and rubric lemmas used.
