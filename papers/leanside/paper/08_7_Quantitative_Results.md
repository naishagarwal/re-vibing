# 7. Quantitative Results

Prerequisites for natural-language access to
verification
We listed faithfulness and accuracy as the requirement for Lean to
be accessible through natural language, thus, in this section, we
evaluate the system’s performance on these two criteria. The expert
group manually reviewed all natural-language proofs produced in
the user studies and the generated Lean code from all study sessions.
This section reports the system’s performance. Figure 6 shows the
whole proof performance (left), and the step-wise performance
(right). In this figure and the following sections, we use correct and
incorrect to denote the expert assessment of a student step’s ground
truth correctness; accurate and inaccurate to denote whether the
system’s judgment matches that ground truth; and faithful and
unfaithful to denote whether the auto-formalization preserves the
student’s original input.
For whole-proof performance (Figure 6, left), we collected 137
proofs: 56 (41%) were fully correct, 57 (42%) contained at least
one erroneous step, and 24 (18%) had only correct steps but were
incomplete. The system maintained a very low false-positive rate
for detecting incorrect and incomplete proofs, while marking 11/56
(20%) fully correct proofs (according to the rubric) as containing an
error and 4/56 (7%)fully correct proofs as incomplete.


LeanSide: A Formally Verified Co-Reasoning System for Natural-language Proofs
137 proofs
1159 steps
Whole proof performance
Expert assessment 
of ground truth 
correctness
[correct, incorrect, 
incomplete]
System 
Performance on 
accuracy
[accurate, inaccurate]
57 proofs accurately 
marked as incorrect
57 proofs 
incorrect
11 proofs inaccurately 
marked as incorrect
56 proofs
fully correct
41 proofs accurately 
marked as correct
4 proofs inaccurately 
marked as incomplete
24 proofs
incomplete
22 proofs accurately 
marked as incomplete
2 proofs inaccurately 
marked as complete
137 proofs
1159 steps
Step-wise performance
Expert assessment 
of ground truth 
correctness
[correct, incorrect, 
incomplete]
System 
Performance on 
faithfulness
[faithful, unfaithful]
System 
Performance on 
accuracy
[accurate, inaccurate]
22 incorrect 
& unfaithful 
117 incorrect 
steps
95 incorrect 
& faithful 
1020 correct steps 
are auto-formalized 
and informalized 
faithfully
1038 correct 
steps
18 correct & 
unfaithful steps
4 steps too 
ambiguous
2 incorrect steps are 
judged inaccurately
93 incorrect steps are 
judged accurately
40 correct steps are 
judged inaccuratly
980 correct steps are 
judged accurately
Figure 6: This figure shows the system’s faithfulness and accuracy performance: the left side shows whole-proof performance,
and the right side shows step-level performance. We use correct and incorrect for expert-assessed ground truth, accurate
and inaccurate for whether the system’s judgment matches that ground truth, and faithful and unfaithful for whether
auto-formalization preserves the student’s original input.
As the faithfulness and accuracy is measured by steps, we also
calculate the total number of steps1 demonstrated in Figure 6, right.
In total, serving as ground truth, we have 1038 expert evaluated
correct steps, 117 (11%) wrong steps and 4 steps which are too
ambiguous to judge correctness. The correct number is more than
incorrect ones as in an incorrect proof, there is often only one or a
few steps are wrong, while the rest steps are valid. The following
paragraphs evaluate step-level performance and explain the reasons
for unfaithfulness and inaccuracy.
7.1
System performance on faithfulness
Expert group judged that 18/1038 (2%) of correct steps and 22/117
(18%) of incorrect steps are unfaithful. Most unfaithful cases arose
during auto-formalization. Three cases involved errors in both
auto-formalization and informalization, and one edge case due to
informalization unfaithfulness alone.
Auto-formalization unfaithfulness had two main causes. One
common cause (12 cases) occurred when a student made a small
error in an incorrect step, such as omitting a transpose and therefore
multiplying matrices with incompatible dimensions. When the
proof scaffolder module (Section 4.1.2) tried to auto-formalize the
step, the Lean statement could not compile unless this error was
fixed, causing the scaffolder’s compiler-guided loop automatically
corrected it. Despite the scaffolder prompt’s instruction to preserve
the student’s meaning even when it is incorrect, these small formal
invalidities were the pipeline’s most likely source of unfaithful auto-
correction. Section 8.1.2 explains how does student judge whether
1the steps used here is measured by minimal independent step defined in the Section
4.1.1, as the student divided step do not have a fix size, some student put all reasoning
in one cell, while some put each one equation in one cell, so to avoid inconsistency,
the system performance is measured using the minimal independent step.
the auto-formalization of one step is unfaithful and Section 8.2.4
further explains what does the student do when facing unfaithful
auto-formalized steps.
The second cause occurred when students wrote steps that were
vague or ambiguous along one of the three ambiguity types, math-
ematically trivial, or not intrinsically propositional, and the auto-
formalization produced a stronger claim that human evaluators
judged inconsistent with the student’s intended meaning. Section
8.2.2 explains how student make use of these stronger claims to
progress on their proofs.
7.2
System performance on accuracy
7.2.1
Step-wise accuracy. Measuring accuracy for unfaithful steps
is not reasonable, so the accuracy is only measured within the
faithful steps. Expert judge that for 40/1020 (4%) of correct steps,
the system is being extra stingy or not accurate and judged correct
step as wrong. The expert group judged step-level accuracy with
respect to each question’s rubric: if a student step was more granular
than a rubric item, the step was judged incorrect even when it was
mathematically valid.
Inaccuracy had two main causes. First, the prover (Section 4.1.3)
sometimes failed to prove a mathematically valid proposition at the
expected granularity, either because the step followed an uncom-
mon proof strategy that had not been tested when constructing the
mini-lemma library, or because the step was mathematically valid
but not relevant to any solution strategy. In both cases, because
the mini-lemma library was built around expected solution paths,
it did not contain the lemmas needed to prove the step. Since our
prover prioritizes responsiveness over proving arbitrary mathemat-
ical propositions, these steps failed to verify.


Guo et al.
Second, students sometimes did not explicitly declare the types
or dimensions of new variables. For example, in a problem involving
singular value decomposition, a student might write 𝑃= 𝑈Σ𝑉with-
out specifying the types and dimensions of 𝑈, Σ, and 𝑉; the proof
scaffolder could then formalize them as arbitrary variables, such as
real numbers. Although humans often omit these details as unspo-
ken conventions, the system may fail under this under-specification.
This case could be classified as either unfaithful or inaccurate; here,
we label it inaccurate. For both causes, we expect the inaccuracy
rate to decrease as the underlying technology improves. Section
8.1.1 further explains how the student judge whether the system
accurately judged their step.
In theory, the system would never judge an faithfully auto-
formalized incorrect step as correct, as lean would never able to
compile it, however, in real usage, there is one edge case which
judged incorrect step as correct, because that step has been wrongly
classified as an assumption—repeat known, as mentioned in Section
4.1.2, the repeat known assumptions are not formally verified.
7.2.2
Error-message understandability. Even when the system accu-
rately judged a step’s correctness, its error message did not always
explain the mistake in an understandable way. The expert group
therefore separately evaluated whether each error message iden-
tified the step’s mistake in the way a human collaborator would.
To isolate the usefulness of the Lean error itself from the pedagog-
ical value of an LLM, the informalizer prompt included only the
Lean error message and Lean lemma declaration, not the student’s
original proof.
We evaluated the understandability of each feedback types. Ex-
pert judges found that 61/97 (63%) of step-level error messages
accurately reflected what was wrong in the step, compared with
3/13 (23%) of continuation error messages and (11/13)85% of con-
tinuation next-step hints.
Step-level error messages were difficult to understand mainly
because of a granularity mismatch. When students wrote a state-
ment as a single assertion, they often treated it as not needing
further explanation in the course context. Lean errors, however,
often reflected failures in lower-level proof obligations, making the
feedback more granular than the student’s step, thus not under-
standable.
Continuation error messages had a similar limitation: when the
proof assembler failed to complete the Lean code for the proof, it
returned a reason why the whole proof was not closed, but this
reason was not necessarily at the user’s granularity. By contrast,
continuation next-step hints were more understandable because
they were informalized from the mini-lemma library, which was
mapped to rubric items and designed to stay within the course
context.
