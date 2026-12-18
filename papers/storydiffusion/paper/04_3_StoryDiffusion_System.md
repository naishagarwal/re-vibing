# 3. StoryDiffusion System



StoryDiffusion: How to Support UX Storyboarding With Generative-AI 
ICMI ’25, October 13–17, 2025, Canberra, ACT, Australia 
Figure 2: Parameters and Co-creation Pipeline. GPT-4 first processes the designer’s story description to determine style 
parameters (e.g., characters, environment). It then segments the narrative into the desired number of scenes, creating prompts 
for each. Prompt-level details are added before rendering in StableDiffusion. Designers can pause to edit or regenerate at any 
step. 
GAI to better understand design problems, thereby improving cre­
ative output. Previous studies show that GAI-based tools enhance 
design quality [35, 37, 40], and many propose a co-creative relation­
ship where AI and designers combine strengths [8, 14, 38]. AI can 
handle tasks impractical for humans, such as providing detailed art­
work and stories in seconds, allowing humans to direct and refine 
these ideas [5, 15]. Literature indicates that AI excels at generating 
many customized outputs, allowing humans to focus on higher-
level decisions [38]. Designers can treat AI outputs as sources of 
inspiration to aid ideation [11, 17], which aligns with the concept of 
“design inspiration search,” where AI facilitates divergent thinking 
[21]. AI can also support convergent thinking, requiring precise 
decision-making [14]. This paper examines StoryDiffusion for con­
cept ideation and illustration, extending earlier work by observing 
how designers employ GAI storyboarding tools in similar tasks. 
3 The Design of StoryDiffusion 
In a preliminary study with six UX design students, we investigated 
how generative AI (GAI) tools such as ChatGPT and Stable Diffusion 
might support storyboard creation. Storyboards help designers illus­
trate user-product interactions and communicate design concepts. 
Participants valued the assistance with idea generation and visual 
expression, especially for details like character emotions or envi­
ronments that can be challenging to draw manually. However, they 
also faced mismatches between intended messages and AI outputs, 
which required iterative refinement of prompts to maintain clarity 
and consistency. Based on these findings, we developed StoryDif-
fusion (Figure 2), a system that uses GPT-4 to parse a designer’s 
high-level story description and generate the prompts needed by 
StableDiffusion. 
3.1 Interface Design 
StoryDiffusion features a web-based interface that resembles stan­
dard storyboard templates. As shown in Figure 1, users begin by 
typing a textual narrative in the “Story” panel (A). GPT-4 generates 
style elements in the “Style” panel (C), reflecting artistic preferences 
or required settings. If these style outputs do not satisfy the de­
signer, the user can modify or regenerate them. Once the designer 
confirms the style, the system creates a specified number of sto­
ryboard frames (D) by converting each segment of the story into 
prompts for StableDiffusion. 
Users can then see both images and corresponding prompts 
(E). Prompt parameters can be edited either in a natural language 
format or in a parameterized format (e.g., specifying background, 
emotions). Clicking “Regenerate” produces updated images. This 
process supports iterative refinement, letting designers guide the 
final storyboard appearance. 
3.2 Prompting Pipeline and Parameterization 
Figure 2 illustrates how GPT-4 processes a user’s story through 
three steps. First, GPT-4 analyzes the textual narrative to identify 
core style elements, such as characters, contexts, and visual at­
tributes (the “style identification”). Second, the system segments 
the story into as many parts as there are frames. GPT-4 then creates 
intermediate prompts that specify scene-level details (e.g., objects 
and required emotions). Finally, individual prompts are consoli­
dated for StableDiffusion, ensuring consistency of style across all 
frames. This staged approach was inspired by prior work show­
ing that multi-step prompts often produce more coherent outputs 
[7, 16]. 
For parameterization, we ask GPT-4 to divide each scene’s de­
scription into seven essential parameters: (1) general description 
(brief summary), (2) objects (notable items), (3) person, (4) emo­
tions, (5) background, (6) style, (7) shot (camera angle or perspec­
tive). In the interface, users can edit these parameters before image 
generation. This structure helps preserve continuity of characters 
and important items, addressing the need for clear narrative flow 
that participants emphasized in the formative study. 
3.3 System Implementation 
We developed StoryDiffusion with Python Flask and a Vue-based 
front end [1]. The system runs on a Windows machine with an 


ICMI ’25, October 13–17, 2025, Canberra, ACT, Australia 
Zhaohui and Xiaoyu, et al. 
Concept 
Ideation
Concept 
Illustration
Figure 3: Figma template of storyboard. In each task, participants first read the task requirements, then used our system for 
creation, and finally copied the images into Figma and completed the captions. 
Nvidia GeForce RTX 4070 GPU. StableDiffusion (using Deliberate-
v2 [4, 39]) generates a 512×512 image in about one second. GPT-4 
is accessed via the OpenAI API [26]. In our prototype, we fixed 
the temperature at 1.0 to keep the model generation relatively 
consistent in our user study. After the user inputs a story, GPT-
4 processes it to yield style parameters, scene segmentation, and 
final prompts, which are automatically passed to StableDiffusion. 
Designers can refine prompts at any point to align outputs with 
their original intentions. 
4 User Study 
To understand the effectiveness of StoryDiffusion and how it can 
be integrated into designers’ workflows, we conducted a within-
subject study with one independent variable: TASK TYPE [Concept 
Ideation, Concept Illustration]. In a standard UX design process, 
storyboards are prominently used during the early ideation and 
design exposition stages. This experiment factor was created based 
on these two design stages. Our goal is to explore the designer’s 
strategies and experiences in these two tasks.
