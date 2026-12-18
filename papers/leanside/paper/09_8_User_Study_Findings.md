# 8. User Study Findings

User study findings
This section examines how students unable to author Lean proofs
independently accessed Lean-backed verification through LeanSide.
We report on (1) how students assessed the system’s faithfulness
and accuracy, (2) when they progressed or got stuck, and (3) when
the interaction increased their confidence.
In each iteration, students fell into one of three outcomes: they
made progress, became stuck or diverted, or, when facing possi-
bly inaccurate feedback, they re-verified the same proof or added
more details to help the system understand their proof. Students
submitted 137 proofs across 50 problems. After excluding final
submissions that did not lead to another iteration, we coded 87
iterations (Figure 7): 52 (58%) led to effective progress, 25 (29%)
were not useful or involved getting stuck or diverted, and 11 (13%)
involved reverification or adding more granular details to support
the prover.
8.1
Could participants assess the system’s
accuracy and faithfulness?
To revise their proofs using system feedback, participants first
needed to judge whether the feedback faithfully represented their
reasoning and was mathematically accurate. We compared their
judgments with those of our expert group. Agreement was high:
participants matched the experts on 87% of faithful steps and 83%
of unfaithful steps, as well as 91% of accurate feedback and 99% of
inaccurate feedback.
8.1.1
How do participants judge a claim as inaccurate? We observed
two main ways students identified inaccurate step-level or contin-
uation error messages. Most commonly, students relied on their
own mathematical judgment, especially when the disputed step
was easy to verify from the local context — for example, when it
directly applied a theorem taught in class. Lean could nevertheless
fail to verify such steps when the required theorem was absent from
Mathlib or our mini lemma library (Section 4.1.3), or when a trivial
informal claim required a non-trivial formal proof. Thus, steps that
students considered easy were not always easy for Lean to verify.
P2, P11, P19 all encountered steps that they were confident were
correct despite receiving error messages. P11 explained this local
judgment process:
I might not be confident that the whole proof
is correct, but it’s much easier to decide if
one step is correct. When I first look at the
error, I will try to diagnose whether the error
is on my side or on the system’s side. The
error message is local to the claim, so if I can
confirm the claim is correct, then I will assume
it’s a system error.
Second, students recognized an error message as inaccurate
when it clearly fell outside the local mathematical context or oper-
ated at a finer granularity than their intended proof. One example is
the inaccurate continuation error message discussed in Section 8.3.2
and shown in Figure 11.
Without either cue, students had less basis for evaluating the
feedback and were more likely to pursue an incorrect direction.
When students judged an error message as inaccurate (11 itera-
tions), they either (1) re-verified the same input in the hope that
the prover would verify it, (2) added more detail to help the prover,
or (3) stopped once they had localized the issue to a step they were
confident was correct.
8.1.2
How do participants judge a claim is unfaithful? Students
primarily judged faithfulness by assessing whether their original


LeanSide: A Formally Verified Co-Reasoning System for Natural-language Proofs
Figure 7: Distribution of coded revision outcomes. Most iterations led to progress (52 iterations, 58.6%), while 25 iterations
(28.7%) were not useful, involved getting stuck, or diverted students from productive proof paths, and 11 iterations (12.6%)
involved reverifying or adding under-granular details. The labels show the progress and breakdown types analyzed in this
section.
LeanSide could not verify step 3, 4. Check the compiler panel for details.
LeanSide Compiler
Figure 8: This figure shows an understandable and accurate
error message output by the system.
idea and the informalization were mathematically equivalent or
could be trivially converted into each other. In practice, this often
began with noticing that the informalization “looked different”
from their original input. However, informalizations rarely looked
exactly the same as the input, even when they were faithful. Thus,
judging faithfulness required students to use their mathematical
knowledge to decide whether the input and output were equivalent.
We observed three cases in which students did not notice that a
claim was unfaithful, all of which led to unproductive iterations.
This usually occurred when the system proved an unfaithful claim
and marked the step as correct, causing the indicator beside the
step to appear green . Students typically paid more attention to
gray steps with error messages and revised those steps first, as
a result, they sometimes missed the unfaithful claims. In Section
9.4, we discuss the design challenge of prompting users to check
faithfulness, as well as the design decisions we explored and their
effects on users’ attention to faithfulness.
8.2
How do participants make progress?
8.2.1
Progress type 1: Repairing proofs with accurate, understand-
able step-wise or continuation error message (23 iterations). A com-
mon starting point was a proof containing error(s) the student had
not recognized. Step-level error messages, when accurate and un-
derstandable, helped students repair both major misconceptions
and subtle mistakes. For Q13, P12 overlooked a key constraint (Fig-
ure 8. The error message drew attention to this omission: “Oh right!
Because 𝑥⊤is also supposed to be orthogonal to the first eigenvector,
it actually can’t be 𝜆0.” P12 then revised the proof strategy. The
system also caught subtle errors, of which we include an example
in Appendix B.
Understandable continuation error messages could similarly help
students complete unfinished proofs. These messages were gener-
ally effective when students had already made valid progress and
needed only one or two additional rubric items. For Q8, P2 recog-
nized that the Cauchy–Schwarz inequality was relevant but did not
know how to apply it. The continuation error message explained
its role, allowing P2 to close the logical gap and continue the proof
(More details about this example is explained in Appendix B).
8.2.2
Progress type 2: Making high-level ideas more rigorous through
informalization and ambiguity resolution (9 iterations). Students also
began with a conceptual intuition but were unsure how to express
it mathematically. After first reading a problem, P27 explained, It’s
hard for me to translate an expression before I have fully formulated
my thinking.” Students therefore submitted descriptive or tentative
reasoning and used the system’s interpretation to develop it. P14
described a proof as fairly conceptual,” adding, Even in the exam,
maybe the grader would not accept that, but maybe a mathematician
will say this looks good. Maybe demonstrate this part more clearly.”
Similarly, P12 wrote, This proof is hand-wavy and I yap a lot. Let’s
see what the system says and we could iterate.” The system helped
students turn such ambiguous expressions into rigorous arguments
in two ways.
First, when an expression matched one of the three ambiguity
types described in Section 4.1.1, the interface displayed the system’s
predicted interpretation for students to inspect. Even incorrect pre-
dictions were useful because they revealed where an expression
had confused the system. For example, in several cases (P2, P22,
P24, and P26), action labels in the informalization cells helped stu-
dents assess whether their intent had been captured. P26 initially
wondered, I am not sure whether the system could understand I’m
repeating the definition, or should I delete these steps?” Seeing the


Guo et al.
LeanSide could not verify step 2, 3, 4, 5. Check the compiler panel for details.
LeanSide Compiler
LeanSide Compiler
Figure 9: This figure shows an accurate but less understand-
able error messages of step 2 and 3.
“Repeat Known” label confirmed that the system had understood
the step. In two cases, antecedent, consequent and evidence ambigu-
ity resolution also helped (P19, P4). For example, P19 used “Hence”
twice in one step, but the first instance referred to earlier reasoning
rather than the immediately preceding step. The generated proposi-
tion did not match his intent, revealing the ambiguous antecedent.
P19 therefore noticed and resolved this ambiguity.
Second, informalization helped students develop conceptual
ideas that fell outside these predefined ambiguity types. For Q13
(Appendix A), P18 input an ambiguous, high level proof idea into
the system with some missed cases:
Since the quadratic form 𝑦𝑇𝐴𝑦= Í𝑛−1
𝑖=0 𝜆𝑖(𝑦·
𝑒𝑖)2, we know that the weight assigned to
each eigenvalue is the dot product between
𝑦and the corresponding eigenvector. When
𝑦= 𝑣1, this means all the weight is assigned
to 𝜆1. In other scenarios, the weight is dis-
tributed across the other eigenvectors. How-
ever, in these other cases, it is strictly better to
allocate more weight to the largest eigenvec-
tor since doing so yields the largest weighted
sum.
These steps were not mathematically precise statements, but were
along a path that could get to a rigorous proof. The informalization
solidified the student intuition through propositions propositions
representing the weight allocation process and normalization con-
straint on the weights, and suggested a rigorous approach to the
proof. P18 commented that this “makes the proof more robust.”
8.2.3
Progress type 3: Advancing with continuation hints and large-
jump warnings (6 iterations). Students sometimes became stuck
midway through an argument or did not know how to begin. They
therefore entered given conditions or potentially relevant theorems
as tentative starting points. When these preliminary steps were
correct, the system could return informalized future proof steps as
a continuation hint. As reported in Section 7.2.2, these hints were
generally understandable, and six students used them to make valid
progress (Appendix B).
Unexpectedly, students also used large-jump warnings to ad-
vance incomplete proofs. This occurred when a student included
the conclusion as the final step without providing a complete argu-
ment. Particularly for simpler problems, the prover could justify the
LeanSide could not verify step 3, 4. Check the compiler panel for 
details.
LeanSide Compiler
Figure 10: This figure shows a comparison between the Lean-
Side error message and an LLM output with the same problem
and answer.
conclusion within that step and return a large-jump warning expos-
ing the missing intermediate reasoning. These warnings therefore
functioned similarly to continuation hints. Appendix B display one
such example.
Overall, students described next-step hints, including those pre-
sented as warnings, more understandable and helpful than contin-
uation error messages. They described it as directly actionable: “It
tells me how to do it” (P4), “It’s kind of funny that this seems a lot of
help, seems like these are alternatives, not do all of them” (P11), and
“This is definitely very helpful” (P18).
8.2.4
Progress type 4: Discovering mistakes through unfaithful auto-
corrections (11 iterations). As described in Section 7.1, the autofor-
malizer sometimes unfaithfully corrected local mistakes. Students
discovered their error by noticing that the informalized verified
proposition differed from their input step. These errors were typi-
cally small, such as omitting a transpose and thereby multiplying
matrices with incompatible dimensions.
8.2.5
Progress type 5: Resolving difficult feedback with external
resources (11 iterations). Students could still progress when feedback
was accurate but less understandable than human-tutor feedback
(Section 7.2.2), although doing so required more time and greater
reliance on external resources such as browsers and textbooks. For
Q12 (Figure 9, P20 was confident that a matrix has a positive norm
and therefore rejected the step 2 message with comments “∥𝑄∥
is not a defined operation.” P20 searched, “Can you take the norm
of a non-square matrix?” and treated an AI-generated overview
beginning with “Yes, you can...” as confirmation without reading
further. However, the step 3 message—“a matrix and a single number
cannot be equal”—prompted P20 to reconsider. Returning to the
search results, P20 read that the answer referred to specific norms,
“...such as the Frobenius and induced operator norms,” and recognized
that the step 2 message was correct.
8.3
When do students get stuck or divert from
correct directions?
8.3.1
Stuck type 1: Struggling with accurate but hard-to-understand
feedback (16 cases). One common source of not understandable
feedback, discussed in Section 7.2.2, was a mismatch in granularity:
Lean exposed low-level proof obligations for steps that students
considered sufficiently explained. Students then struggled to con-
nect the feedback to the higher-level flaw. For example, Figure 10
shows such an error message. P12 spent additional time searching
lecture notes to understand the issue. By contrast, when given the


LeanSide: A Formally Verified Co-Reasoning System for Natural-language Proofs
Iteration 1: output a continuation error message
LeanSide Compiler
Iteration 2: output a continuation hint
Figure 11: This figure shows a comparison between an unhelp-
ful continuation error message and a useful continuation
hint. In the first iteration, the system generated a confusing
continuation error message; after the student re-verified the
same proof, the system produced a useful continuation hint.
same problem and solution, ChatGPT-4.0 identified the issue at a
higher level.
In contrast, human tutors can draw on pedagogical strategies
that our Lean-backed pipeline did not support, such as refuting
an invalid claim with a counterexample [22], diagnosing an issue
in the overall proof strategy rather than only the current step [3],
or explaining an unfamiliar idea through an analogy to familiar
knowledge [59].
8.3.2
Stuck type 2: Lacking a high-level proof strategy (7 cases).
Earlier, we showed that continuation hints and, less often, under-
standable continuation error messages could suggest plausible next
steps. This support was less effective when students had no devel-
oped proof strategy and submitted reasoning far from a complete
proof. In these cases, the proof assembler usually failed at an in-
cidental proof obligation, producing a low-level error rather than
the high-level strategy the student needed. P16’s attempt on Q12
illustrates the contrast (Figure 11). After restating several given
conditions, P16 became stuck. On the first run, the proof assembler
failed and produced a continuation error mentioning a “conjugate
transpose.” P16 rejected this message because the course considered
only real numbers and reran the same partial proof. On the sec-
ond run, the assembler completed the proof and returned a useful
continuation hint, which enabled P16 to progress.
Additionally, the system could not distinguish strategically useful
steps from all mathematically correct steps. Consequently, listing
every potentially relevant fact was ineffective. This problem was
compounded when a correct but irrelevant textbook fact fell outside
the mini lemma library and was marked unverified, misleading
students into thinking that the fact itself was incorrect.
8.3.3
Diversion: Struggling to evaluate or act on local feedback (2
cases). The reason for students to drive into wrong direction is
insufficient math knowledge to react on a step-wise error message
no matter whether the message is accurate. For both cases where (1)
the student’s step is correct, however the system is inaccurate and
failed to prove the step thus generate an error message, or (2) the
student’s step is indeed incorrect and thus the system generate an
error message, it would requires student’s knowledge to understand
and act upon the error message. In two cases, Students followed
the misleading feedback or misunderstand an accurate feedback.
8.4
Participants gained confidence from the
verified results
A central motivation for formal verification is confidence in logical
validity. We therefore assessed whether the system could carry this
benefit into a natural-language interface by asking students to rate
their confidence in each proof on a 1–5 scale and explain their rea-
sons. We observed that when the system displayed a whole proof
as verified for a proof that students were not confident in, their con-
fidence did not immediately increase. Instead, confidence increased
substantially as students checked whether each step matched their
intended meaning, especially for steps they judged to be both faith-
fully translated and verified (P2, P4, P9, P11, P26). P4 commented,
“I feel extremely confident that this is correct because it is verified,”,
P2 and P11 said they trusted the system when it marked a step as
correct. P26 added, “I trust that my steps are rigorous for the verified
claims more than LLM.”
Students gradually gained trust through the process of check-
ing that each informalized claim faithfully represented what they
meant. Confidence increased especially when a step they had sus-
pected might contain a gap was verified but accompanied by a
large-jump warning or a continuation suggestion that clarified the
missing details. For example, before verification, P9 rated their con-
fidence as 2. Seeing that the proof was verified did not immediately
increase this confidence: “Oh, it says it’s correct, that’s surprising.”
However, after checking that each step matched their intent and
seeing that the uncertain step had a large-jump warning explaining
the missing details, P9 became more confident in the proof. We also
observed that P6, P9, and P13 became gradually more confident
as they corrected mistakes or resolved ambiguous parts of their
proofs.
8.5
Could students obtain extra information
from reading Lean code?
To evaluate whether Lean code provided useful information beyond
the interface, we invited students during the post-interview to read
the generated Lean code. After a five-minute introduction to basic
syntax, students read one proof lemma corresponding to one of
their steps and could ask clarification to any part of the code. We
then asked whether the code provided any helpful information not
already shown in the interface.
Overall, 20 of 23 students said it was useful to know that code
existed behind the feedback, but that reading the code did not give
them additional information they needed. P4 commented that the
Lean code felt unfamiliar and that “if it were just me, I would never
open the panel and try to read the code.” P11 said the language was
daunting and that, even with instructions, they could mostly read
only the comments. P14 similarly commented, “I trust the system
more because I know there is code behind, but for now, I did not get
much extra information from it.”
The remaining three students found the comments inside the
Lean lemmas useful. In all three cases, students had written steps


Guo et al.
that were verified but were not fully sure why the steps were correct.
For P6, the system verified all steps, but P6 remained unsure about
the evidence supporting one of the steps. P6 commented that the
feedback “tells me it is correct, but I don’t know how it is correct.” After
opening the Lean code panel, the comments helped P6 understand
the evidence and gain confidence. P24 used the comments in the
Lean Code to discover that a verified step was true only for a trivial
reason: both sides reduced to 0 = 0, rather than for the reason the
student intended. P7 used the comments to interpret a confusing
large-jump warning: the step was circular because the prover had
used the final conclusion to prove it. After reading the comments,
the warning became understandable. The comments in the Lean
code represent a detailed logic trace below the user’s granularity.
These three cases show the potential usefulness of such traces and
students’ trust in them.
