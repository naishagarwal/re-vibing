# 3. System Design

System design
This system targets undergraduate students with no knowledge of
Lean, and it is designed for deployment in undergraduate math-
ematics courses. To afford expressing reasoning through natural
language, validating and iterating on proofs, we adopt three corre-
sponding design goals: (1) expressiveness via wide walls [79], (2)
low-threshold and high-ceiling feedback [64], and (3) transparency
of system representation.
A user’s workflow is as follows: (1) the user enters free-form
reasoning by uploading handwriting, or typing directly; (2) The
system auto-formalizes the input into verified Lean code (3) the
resulting code and compiler output are informalized into natural-
language feedback; and (4) the user revises their proof based on
the feedback. Users can iterate on their proof without reading or
writing Lean, but can open a Lean code panel to see how their steps
map to Lean if interested.
3.1
Expressiveness via wide walls
Creative-support tools should have “wide walls,” supporting vari-
ous forms of exploration beyond predefined actions [79]. We treat
proof-solving as a creative activity—students use different strate-
gies, write at different granularity, and rely on various informal or
ambiguous representations. Our system therefore supports reason-
ing in whichever form users find most natural. Users can upload
a photo of handwritten work
F1 (see Fig. 3 for this and all fea-
ture refs) or type directly in LATEX on central panel. These methods
covers two primary ways our target users write proofs. Unlike
many auto-formalization settings, where natural-language proofs
are textbook-like, complete, and close to formal structure, input
modes in our system support proofs as they are produced, not only
after they are polished, even when they are ambiguous, exploratory,
incorrect, or incomplete.
3.2
Low Threshold and High Ceiling
Effective tools should be easy for novices to start with while sup-
porting advanced work [64]. Our system aims to make Lean’s veri-
fication power accessible without requiring Lean expertise.
First, the interface helps users connect their written reasoning to
the system’s formalization: clicking a user-written proof-step cell
in the central panel displays the corresponding informalized Lean
interpretation in the right panel
F2 . A natural-language step may
map to multiple informalization cells when it contains multiple
smallest progression units (further explained in Section 4.1.1), as
in
F2.1 where step 2 maps to two assertions. Each smallest pro-
gression unit is classified as either a declaration or an assertion.
Declarations, such as assumption introductions
F2.2 , are always
marked green
because users may introduce assumptions freely.
Assertions are marked green
when verified, or yellow
with
an error message when verification fails
F2.3 . The informaliza-
tion visualization keeps feedback at the user’s granularity: specific
enough to localize errors, but not so fine-grained that low-level
formal details create information overload.
Second, the interface makes errors understandable without re-
quiring users to inspect Lean code. Step-wise errors are shown di-
rectly inside the informalization cell for the incorrect claim
F2.3 ;
when all written steps are correct but the proof remains incomplete,
the system shows a continuation feedback at the end of the user’s
proof
F4 .
Advanced users who know Lean or want to learn it can click
“See Lean code” to view the highlighted Lean block correspond to
each step
F3 .
Here is an overview of five possible feedback types. Appendix B
shows examples for each type of feedback.
• Step-level error messages appear when some steps are
faulty; each unverified step shows an informalized proposi-
tion and an error message.
• Continuation error messages appear when all steps are
verified but the proof remains incomplete, under the condi-
tions described in Section 4.1.3.
• Continuation hints also appear when all steps are verified
but the proof remains incomplete, under the conditions
described in Section 4.1.3.
• Large-jump warnings provide optional guidance on veri-
fied steps that could be further justified.
• Suggestions provide optional guidance for fully verified,
correct, and complete proofs, helping make the proof more
rigorous.
3.3
Transparency
Free-form input alone is insufficient: the system must make its
interpretation transparent. Users can trust verification feedback
only after confirming that the system formalized the reasoning they
intended. We do this at two levels. First, users are able to assess
the faithfulness of auto-formalization through Feature
F2 , which
maps each user-written proof step to its informalized Lean inter-
pretation. Second, to support free-form input, the system surfaces
how it resolves underspecified language: ambiguous references are
highlighted with predicted meanings
F5 , and each sentence is
labeled with its predicted action type, such as an assertion or decla-
ration
F2.2 . We describe the pre-processing module behind these
predictions in Section 4.1.1.
