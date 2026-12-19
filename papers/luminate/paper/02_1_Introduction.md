# 1. Introduction

1 INTRODUCTION 
A dictum from Linus Pauling, a two-time Nobel prize winner, states: 
“if you want to have good ideas, you must have lots of ideas and 
learn to throw away the bad ones” [41]. Indeed, creative processes 
typically begin with generating and exploring multiple ideas rather 
than refning a single one. Without frst exploring diverse ideas, one 
can hastily converge to a sub-optimal idea and spend time iterating 
on it without considering other options — a phenomenon called 
fxation that hinders creative processes [19, 24, 37]. Besides helping 
people avoid fxation, helping them understand the design space — 
the space of possible ideas and solutions to a task and problem — 
has been found to play an essential role in creative processes [23, 34, 
45, 57]. Thus, researchers have voiced the need to support design 
space thinking in creativity support tools, stating various benefts 
of ofering designers the ability to leverage an understanding of 
the design space in creative processes [7, 10, 23, 32, 55, 57]. 
On the other hand, large language models (LLMs) today ofer 
an unprecedented opportunity to empower creative processes. In 
addition to utilizing LLMs’ generative power to automate and accel­
erate creation tasks [27, 40, 69], the capacity to instantly produce 
tens to hundreds of outputs is especially conducive to assisting 
users in developing a comprehensive understanding of the design 
space [32, 39], a potential that current user interaction paradigms 
for LLMs (Fig. 1A & B) are not fully harnessing. Instead, the current 
interaction paradigms help users converge to an idea and refne the 
prompts (prompt engineering) to produce a more polished output 
from initial idea(s) they may have prematurely converged to. 
For example, recent text-to-image generation systems that gen­
erate multiple images for exploration focus on helping users refne 
their prompts to fnd the image that fts their desired quality or 
characteristics [11, 26]. Specifcally, they do not provide a design 
space for refection and exploration to facilitate and encourage 
design space thinking. Instead, after users add their prompt (e.g., 
subject), they are quickly presented with a set of similar results (e.g., 
images about the subject), confning them within a narrow design 
space. Although this approach, illustrated in Fig. 1B, allows users to 
explore alternative ideas, the generation of these outputs is unstruc­
tured (i.e., the method does not employ a systematic approach, such 
as structuring the generation of responses using key dimensions 
and values that make up the design space) and the exploration of 
these outputs encourages users to converge rather than diverge [24] 
— an argument we further elaborate on in Section 3.2.1. 
The goal of this work, therefore, is to explore a new interaction 
paradigm with LLMs that scafolds and encourages design space 
thinking in the human-AI co-creation process. To achieve this, we 
draw insights from prior work in exploratory search [3, 51, 56], 
creativity support [13, 24, 37], dimensional reasoning [23, 50], and 
information visualizations [25, 62]. These felds repeatedly demon­
strated that explicit enumeration of, visualizing data within, and 
interaction with the principle dimensions associated with the target 
domains or tasks can enhance understanding and exploration of 
the design space. Based on these insights, we propose a human-AI 
collaboration framework (Fig. 1C). Instead of generating responses 
directly based on the user’s prompt, we frst prompt LLMs to gener­
ate key dimensions associated with the topic or task in the original 
prompt, and then combine the derived dimensions with the original 
prompt to systematically generate responses to construct the design 
space. Users can then leverage these derived dimensions to explore 
the generated design space in a structured, systematic manner. 
To demonstrate the feasibility and usefulness of this framework, 
we instantiated it by developing Luminate, an interactive system 
that uses LLMs to frst generate key dimensions from a user’s 
prompt and then generates responses using these dimensions for 
structured exploration of LLM outputs. Our user study with 14 
professional writers specializing in creative writing shows that our 
approach has the potential to help users efectively explore the 
design space during their creative processes. Our work contributes 
a step towards improving the interaction and usefulness of LLMs in 
assisting creative processes. In summary, our contributions include: 
• A new interaction framework for human-AI collaboration in 
creative tasks that build on the premise that LLMs should allow 
users to explore a space of possible responses, rather than giving 
a single data point in response to user input. 
• Luminate,1 an interactive system that demonstrates this idea 
with novel interaction techniques and features for structured 
generation and exploration of LLM outputs. 
• A user study demonstrating that enabling dimensional explo­
ration of LLM output space has the potential to prevent fxation 
and nurture design space thinking.
