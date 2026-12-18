# 1. Introduction

Introduction
Large language models (LLMs) are being explored as collaborators
on deductive-reasoning tasks, where conclusions necessarily follow
from given premises or rules [91]. Such tasks arise across domains,
including mathematics [15, 30, 47, 52, 72, 99, 109], programming [30,
49], legal judgment [24, 39, 77], and clinical decision support [43,
68, 85, 86].
However, LLM-generated reasoning can contain hallucinations [35,
108]. One solution is to express reasoning in a machine-checkable
formal language such as Lean [18], Isabelle [74], and Rocq [6],
whose kernels mechanically checks formalized proofs and pro-
vides hallucination-free feedback. Such formal representations are
widely used in high-assurance domains, including hardware verifi-
cation [103], and increasingly in the formalization of mathematical
research [75, 83]. A successfully checked formal artifact provides
strong confidence in logical validity.
But these languages have a steep learning curve [81, 92] and
demand far more granular and rigorous reasoning than people con-
ventionally write [25, 73, 90]. A growing body of work has started
to use auto-formalization to automatically formalize informal rea-
soning into machine-checkable code, originating from and richest
in mathematics [4, 55, 58, 73, 106, 111], and extending to other rule-
based domains, such as legal and tax judgment [39, 77] and clinical
support [85].
Despite rapid progress in auto-formalization, prior systems have
primarily aimed to generate verified formal code for increasingly
advanced problems, rather than to faithfully follow a user’s rea-
soning trace. They have also paid less attention to interactive
settings where user input may be free-form, ambiguous, incom-
plete, or still in progress. Traditionally, formalization is a post-hoc
arXiv:2610.00760v2  [cs.HC]  6 Oct 2026


Guo et al.
check: a mathematician formalizes a finished proof into machine-
checkable code after the argument is complete [58, 106]. Existing
auto-formalization systems largely inherit this framing, typically
only support well-formed, textbook-style proofs as input [4, 55, 58].
As a result, they are not well suited to serving as interactive collab-
orators for proofs that are still being developed.
In human communication, partners continually build mutual
understanding [13, 14], thus a formally verified collaborative agent
must support an analogous grounding loop: users need to know
both whether the system has “understood” their reasoning and
what verification result it produced. We aim to build an informal-
reasoning collaborative agent that makes the power of formal
verification accessible to broader audiences who are trained
to reason in their own domains but have no knowledge of the
formal language. Users read and write as they would when com-
municating with another person, while a verified backend interprets
and checks their reasoning: auto-formalization maps informal input
to a formal representation, and informalization maps verifier output
back into everyday reasoning (Figure 1). This interaction allows
users to gain confidence in the validity of the system’s feedback.
We study student interactions with such a formally verified co-
reasoning system (FVCR) for undergraduate mathematics, a timely
setting as students increasingly use LLM-based tools for homework
feedback [11, 54, 98]. LLMs can produce convincing but at times
incorrect answers [35, 40, 96, 108] or distract students from their
original reasoning paths [54].
We call this tool LeanSide. LeanSide affords students to ex-
press their reasoning in familiar language and at their desired
granularity (i.e., the level of detail of a step), validate their
reasoning through formally verified feedback, and iterate
on mistakes in their proofs. Our goal is not to provide fully
“tutor-like” feedback: we do not optimize the system to behave like
a human tutor or to be maximally helpful pedagogically. Instead, we
investigate the possible role of formal verification in an interaction
loop where students work using familiar informal language, asking
how much Lean’s verification power can help students. We also
recognize that recent high-profile AI mathematics results do not
make formal verification obsolete; they often pair generative search
with formalization [23, 71], and our work asks how this pairing can
be brought into interactive settings for students and other users.
The main goals and affordances are shown in Fig. 2. We con-
tribute: (1) LeanSide, a system that uses formal language as a verifi-
cation backbone while supporting the design goals of low threshold,
high ceiling, wide walls, and transparency for non-expert interac-
tion. We describe the technical challenges of meeting these goals
and our implementation solutions. (2) A user study with 23 partic-
ipants, conducted alongside a classroom deployment, examining
whether and how students use system feedback to iterate on their
proofs. (3) Empirical findings on which system features helped stu-
dents make progress and which barriers limited progress, together
with design implications for how AI co-reasoning systems can use
formal verification to move beyond current limitations.
er
atural
anuae
o-reaoninaent
Auto-formalizer
ean
Informalizer
atural
anuae
Figure 1: User workflow in a co-reasoning system: users ex-
press input and receive output in natural or informal lan-
guage while the system auto-formalizes input into Lean, ver-
ifies it, and informalizes the result.
