# 5. Findings

5.1 Image Generation Strategies in 
StoryDiffusion 
5.1.1 User-directed vs. AI-directed Creative Strategies. In the con-
text of storyboard creation, we differentiated two main types of 
creation strategies based on the observed user interactions with Sto-
ryDiffusion co-creation, namely, user-directed and AI-directed sto-
ryboard generation. This classification was based on whether users’ 
initial ideas played a dominant role in the workflow of creating sto-
ryboards. Nine participants were observed to adopt a user-directed 
strategy. They had concrete scenarios, characters, and storylines 
in mind before using StoryDiffusion, so they diverged and created 
images that aligned with these concrete ideas. In contrast, three 
participants (P3, P6, P10) were observed to adopt an AI-directed 
strategy for both Concept Ideation and Concept Illustration tasks, 
who delegated the design of the specifics to the system. They tended 
to input a brief and abstract story to generate images directly, and 
then reviewed them while making minor adjustments to both the 
story and image illustration. In particular P10, who initially entered 
a story, then chose to rewrite the corresponding narrative based on 
the generated images. 
These two strategies resulted in distinct usage patterns of Sto-
ryDiffusion. User-directed generation demanded higher precision 
in image representation. They would proactively provide more in­
structions to align the images with their vision, such as composing 
long and comprehensive stories or even segmenting and numbering 
input stories to ensure that each image represents specific content 
(P5, P9). Additionally, P1 and P2 framed the generated image con­
tent by inputting elements rather than complete sentences in the 
story input box, such as "no man, glaciers and snowfields" (P1) 
and "a person in the office using a cell phone" (P2). Some of these 
participants exhibited usage patterns distinct from the workflow 
of StoryDiffusion (P1, P2, P7, P8), such as inputting only a single 
sentence in the Story panel and generating multiple images at once 
to select one of them for the storyboard. Then they moved on to 
input the next sentence for generating the next image. As shown in 
Figure 4, P8 employed this approach in both of the tasks, explaining 
it as follows: "Sometimes, I write a sentence and then choose to 
generate two images. These two images may have their respective 
emphases. I need one of the emphases more, so I select the one that 
represents it better." This highlighted the necessity of providing 
visual alternatives for each image. 
With an AI-directed generation strategy, the participants ex­
pressed their reliance on AI for various reasons, including its ability 
to generate different scenarios that facilitated the ideation (P3), the 
focus on story logic rather than detailed visual design (P6), and 
heavy usage of the captions to describe details rather than only 
using images (P10). This translated into a lower requirement for 
precision in image generation. For instance, P6, after initially gen­
erating storyboards using brief stories, relied almost exclusively on 
modifying individual images’ prompts to create the final storyboard. 
P3 initially modified images by adjusting the story but later relied 
solely on brief modifications to the parts of the story correspond­
ing to individual images. P10 made minimal modifications to the 
images and emphasized using the textual description in the cap­
tions to convey information, with images serving as supplementary 
elements. 
5.1.2 Concept Ideation vs. Concept Illustration. Due to the distinct 
purposes of storyboard creation in Concept Ideation and Concept 
Illustration, different usage strategies emerged among participants. 
Overall, participants perceived that StoryDiffusion primarily served 
as an inspiration catalyst for Concept Ideation (P1, P3, P5, P6, P8) 
and as a means to visualize ideas for Concept Illustration (P1, P2, 
P5, P8, P9). The differing roles attributed to StoryDiffusion led 
participants to place relatively more emphasis on story logic and 
image precision in Concept Illustration. For instance, P9 stated, 
“In Concept Ideation, I require that the images should reach a cer-
tain level of accuracy, and I don’t have very high overall demands. 
However, in Concept Illustration, my requirements become more 
complex. For example, I need the viewer to immediately perceive 
the characters’ psychological states or the ambiance.” 
We also asked each designer to rate the quality of the generated 
storyboards on a scale of 1 to 10 and provide reasons for their rat­
ings. The results showed that participants gave an average score 
of 6.67 for Concept Ideation and 6.88 for Concept Illustration. For 
Concept Ideation, the main reasons for the storyboard’s score were 
the provision of more creative ideas (P1, P7, P10), while deduction 
points were attributed to continuity issues (P3, P6, P11, P12) and 
lower image quality (P2, P9, P12). In the case of Concept Illustra­
tion, the primary factors contributing to the storyboard’s score 
were participants expressing that more detailed descriptions led to 
higher image quality (P3, P4, P11, P12) and precision (P1, P2, P12). 
Negative aspects were related to the difficulty of StoryDiffusion in 
understanding and presenting specific descriptions, as indicated by 
P3, "It seems like it doesn’t understand how to represent ‘shaking 
the phone,’ so I’m not very satisfied with this image." The results 
indicated that although participants demanded greater control over 


ICMI ’25, October 13–17, 2025, Canberra, ACT, Australia 
Zhaohui and Xiaoyu, et al. 
Figure 4: Usage records. We combined video recordings and system logs to summarize the timeline of content modifications 
and system operations by participants during the experiment. 
details in the Concept Illustration task in usage strategy, the result­
ing more precise storyboards also contributed to higher participant 
satisfaction. 
5.2 Image Editing Strategies 
In this section, we detailed the specific editing methods that partic­
ipants used to modify images with the current solutions provided 
by StoryDiffusion. 
5.2.1 Enhancing Precision and Continuity. The participants made 
targeted modifications primarily in terms of precision and continu­
ity when assessing image quality. Regarding precision requirements, 
participants’ visual demands are primarily related to the image com­
position (visual focal point, and the arrangement of elements), for 
gaining greater control over the positioning and angles of elements 
and camera shots (P5, P7). Some also adjusted style using color 
parameter, eg. changing to “Gloomy colors with the environment” 
to align better with the “unpleasant mood” story context (P1). Other 
modifications included image elements (completeness), characters 
(the number of characters, actions, facial expressions, and gaze), and 
scenes (background). Participants tended to modify the prompts 
and stories to adjust visual elements and characters, eg. describ­
ing the lake water as "clear and transparent" (P9) or changing the 
prompt from "Computer" to "Phone" (P5). 
Concerning continuity requirements, participants edited their 
work to address the following issues: 1) Continuity of characters, 
which includes uniformity in the appearance, clothing, and num­
ber of characters. 2) Continuity of scenes, including consistency in 
background items and the overall setting. The continuity of char­
acters and scenes was improved by modifying prompts and style. 
For example, P12 maintained the consistent appearance of char­
acters in a "blue shirt" by modifying the style. 3) The logical flow 
of the story, encompassing its coherence and logic. Participants 
made modifications directly to the images. For example, P1 and 
P12, when confronted with two images with minimal differences 
in story content, opted to delete one to streamline the narrative. 
P5 and P10 adjusted the sequence of images to enhance the overall 
coherence of the story. 
5.2.2 Post-processing of Images. For our participants, Figma served 
as a tool for storing images and adding textual descriptions. Some 
participants carried out additional editing of the images, such as 
P1, who performed cropping and added icons, and P5 and P12, 
who used Figma to adjust the sequence of images. Based on their 
post-processing ac, participants provided feedback about potential 
editing features that can be useful in tools like StoryDiffusion. These 
primarily include the addition of filters (P1, P4, P9) such as style-
adjustment filters including color tuning or line extraction. P4 and 
P5 wished for greater flexibility in image editing to facilitate partial 
redrawing. P5 suggested addressing continuity in backgrounds by 
enabling image layering, allowing for changes to characters and 
design elements while keeping the background unchanged. P12 
suggested adding character dialogue boxes. P1 and P3 additionally 
proposed image splicing functionality, where, for instance, P1 used 
more than one image in frames 2, 5, and 6 to convey more content 
within a single frame (See Figure 5) when creating storyboards. 


StoryDiffusion: How to Support UX Storyboarding With Generative-AI 
ICMI ’25, October 13–17, 2025, Canberra, ACT, Australia 
Figure 5: The Storyboard by P1. P1 aimed to display more 
information in the storyboard, hence performing cropping 
and stitching of images in Figma. 
5.2.3 Story Modification vs. Prompts Modification. Figure 4 indi-
cates that most participants employed a combination of overall 
modification and partial modification methods to enhance their 
storyboards. We also observed some participants adapting their tex-
tual narrative or captions in the storyboard based on or inspired by 
the generated images. Only a couple of participants solely modified 
the textual narrative or the image prompts. P6 solely edited the 
prompts, emphasizing the consistency of the story. He adjusted the 
prompts to ensure uniformity in scenes and object content among 
the images. P5 exclusively edited the story corresponding to each 
image. She mentioned that GPT-4’s segmentation and elaboration 
of the complete story aided her in adding richer details to each 
frame, making her prefer modifications to the natural language 
descriptions. 
5.3 User Feedback and Acceptance 
5.3.1 Compared with Existing Storyboarding Tools. When compar-
ing StoryDiffusion to participants’ usual storyboard creation tools, 
primarily hand-drawing applications, participants expressed that 
its overall advantages include enhancing design content (P9, P11), 
improving storytelling (P5, P9), reducing workload (P2, P3, P6, P10, 
P11, P12), sparking inspiration (P3, P7), and saving time (P1, P2, 
P4, P6, P8, P10, P11). Participants also indicated that the unique 
features provided by StoryDiffusion, which assists in organizing 
logic and content allocation, had altered their approach to creating 
storyboards. For instance, P12 stated, "The usual method to create 
a storyboard is to plan what content should be presented on each 
image. But with this tool, I can just jot down my ideas, and it auto-
matically assigns them to each image." P1 similarly appreciated the 
system’s automatic segmentation of story content. P5 expressed, 
"Before, when I used to create storyboards, I would first refer to 
other examples. With this tool, it provides me with a direction, 
so I don’t need to rely on other examples as much." Furthermore, 
the ability to make modifications based on individual images was 
considered quick and effective, as P6 mentioned, "The biggest ad-
vantage is that I can intuitively and instantly make adjustments to 
individual images." However, participants also expressed concerns 
about using StoryDiffusion, primarily related to the reliance on AI-
enabled tools leading to complacency. For example, P6 remarked, 
"While it can quickly provide a lot of materials, I believe it is not 
a very good thing if one rely on it for every aspect of creativity." 
Besides, P3 pointed out that the convergence in the design presenta­
tion of images could limit the generated images’ stylistic diversity, 
making it challenging to achieve greater creative breakthroughs. 
5.3.2 Feasibility of Practical Use. Regarding the practical value of 
StoryDiffusion, participants expressed their willingness to use it in 
real-world applications. Their reasons included time-saving (P11, 
P12), aiding ideation (P4, P5, P6, P7), conveying inspiration (P2, P9), 
providing references (P6), and integrating it into the design process 
(P3). Notably, 8 out of 12 designers showed a preference for using 
StoryDiffusion in Concept Ideation tasks, driven by two primary 
reasons. Firstly, StoryDiffusion can offer more inspirational possi-
bilities at this stage. For instance, P3 stated that this enabled him 
to "obtain random design outputs, which are more intriguing." P9 
believed it could "stimulate creative collisions." Also, it provides 
greater creative freedom. Participants found that in Concept Il-
lustration tasks they had more content to express, and it became 
challenging to articulate all their ideas clearly, such as participants 
spontaneously desiring more detailed descriptions and additional re-
visions to enhance image precision. For example, P8 remarked that 
in Concept Illustration tasks, there is "a lot of content to describe." 
The primary reason designers favored the Concept Illustration task 
cited was their inclination towards using StoryDiffusion solely as a 
drawing tool. For example, P12 stated, "After I have a clear idea in 
mind, providing specific instructions to generate images, using it 
solely to present my ideas would be better. Using it when I haven’t 
fully figured out my ideas can easily get lost in an excessive amount 
of image information." 
6 Discussion
