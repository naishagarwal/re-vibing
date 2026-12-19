# 2. Background

2 BACKGROUND 
We present prior research and concepts relevant to our work, namely 
supporting creative process, co-creating with AI, and facilitating 
visuo-spatial exploration and sensemaking. 
2.1 Supporting Creative Process 
Divergent-convergent thinking. Creative thinking entails two modes 
of thought: divergent and convergent thinking [30, 66]. Divergent 
(lateral) thinking is the process of generating multiple, unique ideas 
or solutions to a problem or task, whereas convergent (vertical) 
thinking is the process of integrating, synthesizing, and evaluating 
ideas and possibilities to arrive at (dive into) a single (creative) 
outcome [21]. Because divergent thinking is responsible for the 
generation of ideas and convergent thinking the evaluation of these 
ideas, prior research established that the interplay between the 
1https://luminate-research.github.io/ 


Prompting for Design Space 
CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
two is imperative in creative processes and noted that creativity 
support tools should support the constant cycle of these two modes 
in creative processes [12, 31]. Despite the benefts of divergent 
thinking, such as avoiding fxation, leading to better and more 
diverse outcomes, and improved self-efcacy [24], studies found 
that even experts often converge prematurely during creative pro­
cesses [19, 37], suggesting the human tendency to converge and 
challenges to diverge. 
Design space. With divergent-convergent thinking, design space 
plays a critical role in creative processes [7, 10, 64]. The term design 
space is generally used to refer to a conceptual ‘space of possibilities’ 
— broadly construed as collections of ideas, designs, concepts, or 
solutions [32, 49]. Design spaces have commonly been represented 
with Cartesian spaces where possible variations reside within the 
dimensions of a design, and variations refect diferent values on 
those dimensions [7, 32, 45, 57]. For example, the design space of a 
narrative might include dimensions such as genre, seting, point of 
view, tone, and so on. Each narrative in the space would refect the 
values in those dimensions (e.g., fantasy for genre, modern times 
for seting, etc.) and positioned accordingly in the Cartesian space. 
Dimensional Reasoning. Since design space makes dimensions 
and their values explicit, it enables designers to refect on the prob­
lem space, desired direction and characteristics, and to system­
atically evaluate diferent possibilities [7]. Essentially, it enables 
dimensional reasoning, allowing people to step back from the in­
dividual idea, artifact, or solution and view the entire problem 
space at a conceptual, higher level. This ofers an all-encompassing 
view [34], which is why design space is frequently used in HCI 
and other design-related disciplines to classify new artifacts, as it 
makes it easy to compare them with existing artifacts or designs to 
understand what makes them diferent or novel (e.g., [65]). 
Simultaneously, design space plays a crucial role in generat­
ing new designs, ideas, and artifacts [6, 50]. While a design space 
“constrains design possibilities along some dimensions, it leaves 
others open for creative exploration” [7]. This can be seen, for 
example, in research that uses design cards to generate new de­
signs [29, 52, 58, 59]. For instance, Lomas et al. created design space 
cards for game designs where elements of game design theory 
(e.g., Action, Theme, Play Styles) were used as dimensions. They 
found that these design space cards can help a range of audiences — 
from children and design novices to experts — to efectively create 
new game designs [45]. Other similar research that created design 
cards to support design in their respective areas reported the same 
fndings [5, 52, 58, 59]. 
As such, while thinking with dimensions ofers many benefts, 
prior work found that dimensional reasoning does not happen nat­
urally and that even experts can have difculties answering the 
dimensions that characterize the problem space they work in [50]. 
This suggests that in order to encourage and enable dimensional rea­
soning, we need to explicitly surface dimensions to users’ attention 
and support the generation of these dimensions. 
Our work builds on these lines of work and extends it in several 
ways. First, our framework demonstrates how we can interweave 
the idea of design space (thinking) into the LLM-powered workfow 
to enhance the usefulness of LLMs in creative processes. Second, 
we show the use of LLMs to generate dimensions for dimensional 
reasoning in creative processes, which should bring the benefts of 
dimensional reasoning while solving the challenge users have with 
identifying or recalling key dimensions characterizing the problem 
space, task, and domain. (We showcase these interactions through 
our system in Section 4.) 
2.2 Co-Creating with AI 
Co-creation with AI is rapidly gaining traction as a prevalent ap­
proach in creative processes. This collaborative style of work has 
already found application in numerous domains, such as music 
composition [46], creative coding [39], writing [27, 40, 68, 69, 71], 
design [38, 42, 44, 47], and video authoring [63]. Indeed, much work 
focused on demonstrating how to co-create in these particular do­
mains, as well as understanding the challenges in co-creating with 
AI [28] and enabling users to more efectively control and steer AI’s 
output (e.g., prompt engineering [11, 40, 67]). 
Amidst the growing interest in this partnership, there has been a 
long-lasting theme of research to explore how AI can be efectively 
intertwined with humans so that AI augments — rather than fully 
automates — our productivity and creativity [4, 35, 43]. Licklider 
proposed human-AI symbiosis, where the human defnes the goals 
and criteria, and AI prepares the tasks for the human to perform 
more insightful work [43]. Furthermore, to build a comprehensive 
perspective on human-AI co-creation, eforts have been made to 
chart the design space in the context of text generation tasks [16, 22]. 
Cheng et al. conducted a systematic analysis of the design space, cul­
minating in the creation of a taxonomy featuring fve dimensions, 
including human actions, types of human control, model iterations, 
workfow initiation, and design of interfaces between human and 
AI [16]. Building on this taxonomy, Ding and Chan identifed a 
spectrum of human-AI co-creation tasks, each associated with spe­
cifc patterns of human-AI interaction [22]. Within this spectrum, 
they placed human-AI co-creation tasks according to the degree of 
required human intervention, from minimal to substantial. They 
concluded that complex and interdependent creative tasks, such as 
paper and fction writing, thrive in human-AI co-creation due to 
the iterative and interdependent nature of the interactions. 
Our work builds on the extensive exploration of human-AI col­
laboration research, where they leverage the understanding of the 
unique strengths and weaknesses of humans and AIs. Our perspec­
tive and goal are diferent from these prior research in that, instead 
of focusing on leveraging human-AI collaboration to accomplish 
a creation task, our primary goal is to leverage AI to support hu­
mans in developing a more comprehensive understanding of the 
design space so that the human can more efectively identify the 
requirements, criteria, and constraints of the creativity task, which 
was often assumed to be the responsibility and difculty that the 
human need to take on their own [43, 50]. 
2.3 Facilitating Exploration and Sensemaking 
While LLMs’ ability to generate a large number of responses presents 
an opportunity for creativity support, it also poses a challenge in 
how to visualize the responses without overwhelming users and 
help them navigate the design space. To address this challenge, we 
build upon visualization and interaction techniques that have been 
explored in information visualization and HCI. 


CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
Suh et al. 
Visualization techniques for multivariate data visualization — 
such as interactive scatter plots, linked axes [18], and small multi­
ples [9, 48] — enable users to inspect the distribution of data points 
across individual or pairs of dimensions. For example, with linked 
axes, each dimension of the data set forms an axis, and data points 
are visualized as links that connect the various axes [18]. Small mul­
tiples with scatter plots display a series of scatter plots showing the 
data distribution across pairs of data dimensions [9]. Such systems 
represent vast amounts of data in a compact 2-dimensional format 
and empower users with interactive features such as searching, 
fltering, and user-driven clustering of data points to enable fexible 
exploration and facilitate the understanding of the data set. 
While representing rich multivariate data points as dots on a 
scatter plot enables users to easily inspect the distribution of data 
points, such abstraction also makes it challenging to dive into the 
details of specifc data points. Semantic zooming is a technique that 
has been used to address this. It suggests visualizing diferent levels 
of details at various levels of zooming scales [8]. This technique 
enables users to fexibly switch between the overview of the space 
to the detailed view of specifc data points, facilitating the under­
standing of focused information in context [14], and has been used 
for a variety of sensemaking tasks [33, 53, 60]. Closely related to 
our context is Sensecape, which leverages semantic zoom to enable 
users to easily overview large amounts of text responses generated 
by LLMs, where text responses fexibly transition across three dif­
ferent levels of abstraction — keywords, summary sentences, and 
full text — at diferent zooming scales [60]. 
Our work builds on these well-known visualization and interac­
tion techniques formulated to facilitate the exploration and sense-
making for the large dataset of multivariate responses generated 
by LLMs. We leverage the interaction visualizations as graphical 
interfaces to enable users to request more responses with existing di­
mensions or re-evaluate existing responses with new dimensions to 
facilitate the iterative divergent and convergent creative processes 
— novel interaction techniques shown with Luminate (Section 4) 
that we believe can contribute to advancing Human-AI co-creation.
