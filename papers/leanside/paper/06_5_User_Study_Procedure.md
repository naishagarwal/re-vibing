# 5. User Study Procedure

User study procedure
This section describes the study context and procedure.
5.1
Context: classroom deployment
We deployed the system in an advanced undergraduate linear alge-
bra course at a university, where most students were computer sci-
ence majors, with a smaller portion from other engineering majors
or graduate programs. Across 13 weeks, we deployed 14 questions,
releasing one to five questions weekly or biweekly according to
the course curriculum. Before deployment, we conducted three
pilot studies with course teaching assistants or students who had
previously taken the course.
At the start of the semester, research team gave a 10-minute
in-class demonstration of how to use the system. As new questions
were released, we conducted one-on-one user study sessions with
students. Students participated by voluntarily signing up for open
slots. Participants received 1 point of extra credit, out of 100 total
course points, for attending the session; their performance and
whether they completed the proof during the session did not affect
this credit. The system logged all student actions.
5.2
Participants
In total, we conducted 27 user study sessions. Two sessions were
unusable for technical reasons, one for recording failure and one for
a student who was not following the class context and thus was not
able to understand and attempt to answer the question. Therefore,
the analyses presented in this paper are based on the remaining 23
sessions. Participants had a similar distribution of majors (14/23 are
Computer Science), class years (21/23 are undergraduate students),
and grades as the full class (details in Appendix C).
22 participants had used the system at least once before attending
the study session, while the remaining one knew how to use it from
the classroom demonstration. 6 participants reported that they had
heard of Lean, and 2 reported that they had tried Lean through an
introductory game [9], but none of the participants had sufficient
Lean knowledge to write a proof, even one simpler than the course
material, on their own.
5.3
One-on-one User study protocol
Each study session lasted two hours. We first spent 5 minutes es-
tablishing rapport and asking participants about their backgrounds
and experience. Then, during the first 1.5 hours, students wrote
proofs and iterated on them using the system’s feedback. In the
remaining half hour, we conducted a short interview about their
experience with the system.
In the first 1.5 hours, students were prompted to choose ques-
tions to complete during the study. They were told that there was no
time limit for any individual question and that the study included
no reward or penalty based on whether they answered questions
correctly. If a participant finished one question, they were asked
to start another until the allotted time was exhausted. We used
three criteria for selecting questions: (1) the student must not have
previously attempted the question using the system; (2) we encour-
aged students to choose questions for which they were less certain
about the solution, so that we could observe iterative progress; and
(3) when both criteria were satisfied, we preferred more recently
released questions that were closer to the material just taught in
class. No participant completed all questions correctly on the first
attempt without seeing system feedback.
Participants were allowed to consult course materials, their own
notes, and browser search results, but could not use AI tools. When
search engines displayed AI-generated overviews, we allowed par-
ticipants to read them as part of the search results, provided they
had not entered the proof question directly as a query.
Participants were instructed to think aloud while interacting
with the system. However, they were not required to think aloud
while writing proofs, to avoid disrupting their proof construction.
Instead, each time participants finished a proof and before they
submitted it for verification, we asked them to briefly walk through
their reasoning and rate their confidence in the proof’s correctness
on a 1–5 scale. Each time participants received system feedback,
we asked three questions: (1) whether each informalization accu-
rately represented what they meant (faithfulness); (2) whether the
system feedback was accurate; and (3) for error messages, whether
they were understandable, relevant, and useful. Participants were
prompted to comment on any of these topics and were also free to
raise other comments.
In the final half hour, participants were interviewed about their
experience using the system, including how it compared with using
an LLM or attending an in-person office hour. Participants who
had not previously opened the Lean code panel were also invited
to open it once. The researchers briefly explained how to read the
code, and participants were asked whether the code provided any
useful extra information not visible in the platform.
5.4
Analysis and Evaluation
We extracted five types of information from each user study session:
(1) expert-evaluated system performance: whether the system’s
feedback was faithful and accurate according to the definitions
in the implementation section; (2) perceived system performance:
whether the student thought the system had auto-formalized faith-
fully and provided accurate feedback; (3) proof progress: whether
each student modification was effective, incorrect, or unrelated;
(4) students’ open-ended comments after receiving each piece of
feedback; and (5) students’ answers to the predefined interview
questions.
Assessing (1) and (3) required mathematical knowledge of the
course material. We therefore recruited two researchers who had
taken or audited the course and were familiar with the course


Guo et al.
(1) P2 lacked a clear strategy and 
entered several tentative steps.
(2) P2 received an error message as he expected, and he 
commented this message as confusing.
LeanSide Compiler
LeanSide could not verify step 4, 5, 6. Check the compiler panel for details.
(3) P2 searched the browser for “Frobenius norm trace” to find hints for 
getting started.
LeanSide Compiler
(4) A search result gave P2 an insight, 
prompting him to write a new proof.
(5) P2 received an error message and he commented it 
as understandable and accurate.
(6) P2 revised the proof, and all steps were verified. After confirming 
that each step matched his intent, he submitted the assignment.
Figure 5: An usage example of how student iterates on one problem from start to end
material. The two researchers independently judged 20% of the
sessions (6 participants). When disagreements arose, we consult
the course instructor to make the final decision. We refer to these
two researchers and the instructor as the expert group. For (2),
we used think-aloud data; when students did not comment, we
prompted them with questions such as “Do you think this claim is
actually what you meant?” and “Do you think this error message is
correct?”. We then made a binary judgment for each informalization.
For (4) and (5), we followed a reflexive thematic analysis approach,
beginning with inductive coding of a subset of sessions, iteratively
refining candidate codes and themes, and then using the resulting
themes to guide analysis of the remaining data.
