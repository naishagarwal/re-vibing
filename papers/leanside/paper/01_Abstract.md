# Abstract

Abstract
Large language models are increasingly used as collaborators on
deductive-reasoning tasks, but their outputs can hallucinate or pull
users away from intended reasoning. Formal proof assistants pro-
vide machine-checked verification, but have a steep learning curve
and require more granular reasoning than human written proofs.
We explore an interface that combines these strengths, allowing
users to write and revise free-form natural-language proofs while
a verified backend checks their reasoning and returns feedback
at the user’s granularity. We study this interface in the context
of undergraduate mathematics education by developing LeanSide,
a formally verified co-reasoning system, which auto-formalizes
student reasoning into Lean and informalizes verifier output into
understandable feedback. We conducted user studies through class-
room deployment and analyzed which system properties helped
students make progress and which caused them to get stuck. We
use these findings to derive design implications for using a formally
verified backend in human-AI co-reasoning systems.
CCS Concepts
• Human-centered computing →Natural language interfaces;
Interactive systems and tools.
Keywords
Human-AI collaborative reasoning, Large Language Models, Natural-
language theorem proving, Lean, Theorem proving, math education
∗These authors contributed equally to this work.
