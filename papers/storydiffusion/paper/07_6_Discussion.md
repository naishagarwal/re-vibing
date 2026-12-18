# 6. Discussion

6.1 How to Support Participants’ Strategies for 
GAI-Based UX Storyboarding? 
From our user study, we identified distinct strategies employed 
by participants while using StoryDiffusion: User-directed and AI-
directed. Participants adopting a user-directed approach exhibited 
a preference for high precision in the generated images, seeking to 
closely align the AI generation with their own preferences. Con­
versely, participants adopting an AI-directed approach were more 
flexible with what StoryDiffusion generated and appropriated them 
creatively for their use. It is important to acknowledge that there is a 
spectrum of desired levels of user control, and they are coupled with 
different user strategies. Although the majority of our participants 
(9 out of 12) adopted a user-directed strategy, we believe it is impor­
tant to support both when designing such systems. Recent works 
have made many contributions to support user-directed strategy, 
including enhancing prompt recommendations [2] and improving 
the precision of user control. Recent works like Paratrouper [18] 
provide multiple input methods, including text, sketches, and image 
references, to support more precise image generation and localized 
modification. Yet less effort is seen in supporting the AI-directed 
strategy. Such a strategy tends to emerge when users do not have 
concrete ideas, thus the randomness of GenAI could spark unex­
pected ideas. Could a “go with the flow” strategy be scaffolded or 
influenced to be constructive for ideation? Could such an activity 
serve as AI-assisted thought experiments, with its output recorded 
in an idea reservoir for easy retrieval? We hope our findings shed 


ICMI ’25, October 13–17, 2025, Canberra, ACT, Australia 
Zhaohui and Xiaoyu, et al. 
some light on future explorations in supporting diverse creative 
strategies of designers. 
6.2 How to Adapt GAI-based UX Storyboarding 
in Different UX Design Stages? 
Our user study revealed a preference among participants for em­
ploying StoryDiffusion in concept ideation tasks rather than for 
concept illustration purposes. Previous research on utilizing GAI 
for design tasks has demonstrated the utility of GAI in supporting 
designers across both result-oriented and process-oriented tasks, 
with concept ideation aligning more closely with process-oriented 
tasks and concept illustration with result-oriented tasks [37]. They 
found that results-oriented creation may impose greater demands 
on image content, in contrast to process-oriented ideation, which 
primarily emphasizes creative stimulation. Our findings resonate 
with this body of work, while illustrating a general preference 
among designers for leveraging GAI in tasks that are more process-
oriented rather than result-oriented. StoryDiffusion has capabilities 
to create an entire storyboard based on one narrative, which can be 
repeatedly regenerated, giving designers more freedom to explore 
different ideas. Recognizing these task-specific user requirements 
for GAI helps us develop future systems to support them differently. 
6.3 How did StoryDiffusion Change the Way 
Designers Create Storyboards? 
Compared with the traditional manual process of drawing sto­
ryboards, StoryDiffusion has led to different creative processes. 
Designers start by inputting a textual narrative of the user experi­
ence. StoryDiffusion then generates a complete visual storyboard 
based on this narrative. Designers then have the flexibility to either 
regenerate the entire storyboard or iterate on individual frames 
to produce new images. Moreover, they can also opt to revise the 
entire narrative for the whole storyboard if they disagree with the 
outputted content. This highlights a unique feature of our system: 
integrating narrative development and image generation into a sin­
gle pipeline. Our findings show that most of our participants went 
back and forth between narrative development and image iteration, 
and that the generated images helped them revise their story. This 
confirms that the processes of narrative and visual development 
for storyboards are intertwined, thus should be integrated together 
into one tool. One potential implication for future design is to even 
support the reverse AI generation from user-selected images to tex­
tual narrative, thus realizing a bi-directional cross-modality story 
generation process. 
7 Conclusion and Future Work 
We developed StoryDiffusion, a system that integrated text-to-text 
and text-to-image generation models to assist designers create sto­
ryboards. Different from prior works focusing on the alignment be­
tween scripts and generated images, it provides AI support for both 
narrative development and image creation in one tool thus allowing 
users to smoothly transition between them. Our user study revealed 
user-directed and AI-directed strategies and provided insights into 
users’ resourcefulness in incorporating StoryDiffusion in their di­
verse workflows. While precision in text and image alignment is 
indeed important for GAI applications, we argue that supporting 
the entire creative process unleashes users’ ability to adapt their 
work and make use of imperfect image generation. In addition, 
the findings indicated a slight preference for designers using our 
system in concept ideation tasks over illustration tasks because our 
system afforded them the capability to explore diverse ideas and 
design alternatives. These insights help pave the way for future de­
velopment of GAI storyboarding tools that more effectively support 
designers’ creative processes. 
It is pertinent to note that our user study predominantly involved 
design students as participants. While these individuals may have 
a foundational understanding of design principles and technical 
competencies, their expertise does not equate to that of profes­
sional designers. Future work will improve the system based on the 
insights gained and evaluate it with professional designers. 
8 Safe and Responsible Innovation Statement 
This study was approved by the Ethics Committee of the Beijing 
Institute of Technology. Participants were gender- and experience-
balanced for inclusivity. Basic demographics, screen recordings, 
audio, system logs, and self-reports were collected with informed 
consent. All data is anonymized and securely stored for academic 
use only. The research aims to support responsible system and 
interaction design by reflecting real-world user contexts while min­
imizing risks of misuse or exclusion in downstream applications. 
Acknowledgments 
This work was funded by the National Natural Science Foundation 
of China - Young Scientists Fund (CityU 62202397). We thank our 
reviewers for their thoughtful feedback and our participants for 
their time and effort.
