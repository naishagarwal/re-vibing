# 3. Framework for Design Space

3 PROMPTING FOR DESIGN SPACE: 
A FRAMEWORK FOR DESIGN SPACE 
THINKING IN HUMAN-AI CO-CREATION 
Motivated by the benefts of design space thinking in creative pro­
cesses — (1) avoiding fxation [36, 37] and (2) enabling systematic 
generation and evaluation of ideas [23, 50], we argue that genera­
tive AI models should assist in the generation of the design space 
rather than individual artifacts at the early stage of the creative 
process to empower users and harness the creative potential of AI. 
3.1 Current Interaction Paradigms (Figs. 1A & B) 
The way we interact with LLMs is designed to help users con­
verge rather than diverge. Fig. 1A and Fig. 1B — two prevalent 
interaction paradigms — illustrate this. In Fig. 1A (unstructured 
single-output), users iteratively engineer prompts to generate a 
new output or refne the previous output. For instance, this would 
be equivalent to people asking ChatGPT to write a story about 
a rabbit and it returns one particular story; if they are not satis­
fed and want to refne or tweak the story, they will change (or 
refne) the prompt (Fig. 1a1) to fnd another version of the story. 
On the other hand, Fig. 1B (unstructured multi-output) represents 
an interaction where people ask the system to generate multiple 
responses (e.g., give me five different stories about a rabbit , 
give me five different ideas on ... ) or the system generates 
multiple outputs for its users (e.g., [11, 26]). 
In either case, if users’ prompt is concise, missing enumeration 
of key details like seting, plot, character personality, tone, and 
so on, LLMs will fll in those missing details in their output. For 
example: 
Once upon a time, in a peaceful meadow [setting] nes­
tled between rolling hills, there lived a small and cu­
rious [personality] rabbit named Flora. Flora’s fufy, 
white fur and bright, inquisitive eyes made her stand 
out among her fellow rabbits. She was known for her 
adventurous spirit [personality] ... Flora shared her 
stories of the underground world and the Heartbloom. 
From that day on, the meadow [setting] became a place 
of wonder and adventure [tone] for all the rabbits ... 
Upon reading, users may realize they do not wish for the char­
acter to possess curious or adventurous traits, nor desire the story 
to center around an underground adventure. They recognize the 
need for further specifcation of essential story elements, such as 
the plot and character personality. They refne their prompt, pro­
viding additional details: ‘Write a story about a rabbit named Jim, 
renowned in his village for his reserved personality. The plot of 
the story should revolve around...’ As they iterate, they gradually 
uncover various aspects crucial to storytelling. However, as these 
aspects naturally emerge, they may not think to explore alternative 
ideas along those aspects and engage in divergent thinking. This 
constrained exploration can result in fxation on a single narrative 
direction, such as narratives that vary along certain dimensions 
(e.g, seting) but focus solely on a shy character. Consequently, 
this constrains the scope of creative exploration and leaves them 
stagnant in a small region of the design space. This highlights two 
issues: (1) unstructured generation: the outputs are generated 
in a haphazardous manner; (2) unstructured exploration: users’ 
exploration of the design space is analogous to rummaging through 
the dark without a clear sense of direction and comprehensive view 
of the design landscape they are treading. 
3.2 Structured Multi-Output Approach (Fig. 1C) 
3.2.1 Motivation. This framework is motivated and grounded in 
research that uncovered (1) the challenges associated with dimen­
sional reasoning despite its advantages and (2) the benefts of steer­
ing users toward parallel exploration of ideas in creative processes. 
First, people normally do not reason with dimensions, mainly 
due to the challenges associated with identifying (and remembering) 
the list of relevant dimensions. MacNeil et al. [50] found that even 
experts struggle when asked to compile a list of relevant dimensions 
within their domains of expertise. However, if available, they can 
serve as valuable tools for systematically comparing ideas and even 
catalyzing the generation of new ones. After all, dimensions serve 
as pathways for contemplating and exploring the design landscape. 
Since LLMs have shown an impressive capability, there are reasons 


Prompting for Design Space 
CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
Figure 2: An example showing the benefts of exposing design space to users. By generating relevant dimensions for a task or 
topic, we can inform users about many dimensions and [values] they can consider — e.g., plot complexity: [linear, twisting, ...], 
genre: [fantasy, adventure, ...]. If all the possible dimensions and values are used to generate responses, the responses will cover 
many sub-spaces within the overall design space and reveal to users a space of possible responses they can generate with LLMs. 
to believe that they are also capable of recognizing and generating 
relevant dimensions for constructing appropriate design spaces. 
Second, the literature on creativity consistently underscores our 
tendency to prematurely converge [19, 24, 36, 37], unless interven­
tions are employed, such as explicitly requiring the generation of 
multiple ideas at the start of the creative process [24, 54]. For in­
stance, prior work compared the efect of mandating the generation 
of multiple ideas before providing feedback with providing instant 
feedback on a single idea. They found that divergent ideation pro­
moted comparison and exploration, and led to better results and 
self-efcacy [24]. This comparison between divergent and serial 
methods, drawn from prior work, bears a resemblance to the con­
trast between current interaction paradigms and our framework, as 
depicted in Fig. 1. The current interaction paradigms (Fig. 1A & B) 
resemble the serial method, where users are encouraged to promptly 
evaluate the response. In contrast, our framework (Fig. 1C) initiates 
by generating dimensions and responses, thereby engaging users 
in refective exploration of the design space before evaluation. 
3.2.2 Design Goals. Motivated by the challenges hindering dimen­
sional thinking and creative processes, we propose the following 
design goals (DGs): 
• DG1. Reduce the difculty of generating dimensions by 
harnessing LLMs. Although challenging even for experts, gen­
erating relevant dimensions for a specifc topic, task, and domain 
can be efortlessly accomplished by LLMs, thanks to their exten­
sive training on terabytes of data. Thus LLMs should be leveraged 
to ease the process of generating dimensions. 
• DG2. Leverage dimensions to support structured genera­
tion of responses. The goal of our framework is to not only 
help generate responses that reside in many sub-spaces within 
the design space but also do so in a structured, less haphazardous 
manner. By using dimensions, users can gain a better under­
standing of why and how certain responses were generated and 
what additional responses can be generated. Users should be able 
to use dimensions and their corresponding values to generate 
responses with those specifc values. 
• DG3. Support fexible transition between divergent and 
convergent thinking. While our framework places signifcant 
emphasis on the divergent phase of the creative process, it was 
developed with the understanding that it should seamlessly inte­
grate into the entire creative process. Therefore, its implementa­
tion should enable a fexible and iterative interplay between di­
vergent and convergent thinking. Users should be able to quickly 
transition from exploring ideas to evaluating specifc ideas and 
vice versa, as needed. 
• DG4. Enable users to engage in parallel exploration of ideas 
at every opportunity. As previously mentioned, parallel explo­
ration of ideas can reduce fxation, lead to better and more diverse 
outcomes, and enhance self-efcacy [24]. Even when user is in 
the convergent phase, there should be no friction for users to 
switch to divergent phase and initiate parallel exploration of 
ideas. In fact, the system should encourage users to engage in cre­
ative exploration by initiating parallel idea exploration whenever 
users prompt it. 
• DG5. Support efcient and structured navigation of the 
design space. Nonlinear canvases are more challenging to nav­
igate than linear conversational interfaces [60], as users have 
a greater degree of freedom in their movement — i.e., they can 
move not only vertically but also horizontally. However, given 
that the design space is represented as 2-dimensional, nonlinear 
space with ideas positioned within it, we should make it easy for 
users to locate, navigate to, and examine responses of interest. 


CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
Suh et al. 
Figure 3: Luminate interface consists of two main sections: (A) text editor and (F) exploration view. Users can (B) type and use 
various (C) text styles (e.g., Title, normal text). They have the option to (D) input a prompt (e.g., 
LLM and view (E) one of the generated responses in the text editor. (F) In the exploration view, users can observe (J) a cluster of 
responses and (H) dimensions. At frst, no dimension is selected, to invite users to explore the design space. Users can add 
dimensions to the axes (I) and arrange responses by their dimension values (see Fig. 5). For optimal experience, we promptly 
display (G) dimensions as soon as they are generated, allowing users to examine them while responses are being generated. 
Users can click (K) semantic level icons to adjust the zoom scale and view responses at diferent levels of detail (see Fig. 8). 
Give me a poem about ocean ) to
