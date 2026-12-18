# 1. Introduction

as an important tool for designers to visualize the user journey and 
empathize with users. In this context, the recent advances in gener­
ative artificial intelligence (GAI) present an opportunity to improve 
the storyboarding process [9, 35, 37, 40]. Thus, GAI provides a way 
to help designers co-create visual narratives [3, 12, 19, 20, 23, 30]. 
However, storyboarding is a task that involves both narrative and 
visual creation. Existing systems for AI-assisted storytelling either 
focus on script writing or frame-by-frame text-to-image generation 
[24, 28], with less explored in how to support designers through 
the entire creative process involving both aspects, as well as how 
designers would apply their system to various storyboard-related 
design activities [19, 23, 30]. To address these gaps, this work sets 
∗Both authors contributed equally to this research. 
†Corresponding Author. 
This work is licensed under a Creative Commons Attribution-NonCommercial 4.0 
International License. 
ICMI ’25, Canberra, ACT, Australia 
© 2025 Copyright held by the owner/author(s). 
ACM ISBN 979-8-4007-1499-3/25/10 
https://doi.org/10.1145/3716553.3750793 
out to explore how GenAI models can be used to support the entire 
storyboarding activity, as well as how they can be integrated into 
designers’ diverse workflows for different tasks. 
Building on existing work, we designed and developed StoryDif-
fusion, a system that harnesses the recent advancements in text-to-
text and text-to-image GAI models by integrating them within one 
system through a step-wise approach [7, 16]. It allows users to input 
an overarching narrative, either detailed or abstract, from which 
a sequence of storyboard frames is generated. Designers can then 
refine each frame by adjusting multiple prompt inputs, striking 
a balance between automation and user control. It is known that 
storyboards should be composed of coherent sequences of images 
representative of the user narrative [33]. Toward this goal, we used 
a novel system that involved prompting GPT-4 [25] to segment the 
designer-inputted storylines and translate them into parameterized 
prompts that work better as input for text-to-image models. These
