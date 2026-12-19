# 7. Discussion

7 DISCUSSION 
In addition to contributing a framework for systematically generat­
ing and exploring the design space constructed by LLMs, our work 
demonstrates how humans and LLMs can complement each other 
during creative exploration. As generative models, LLMs excel at 
quickly generating information. Humans, on the other hand, are 
slower in producing a variety of responses (that vary in tone, com­
position, etc.) but excel at comprehending a broader context and the 
requirements of the tasks at hand. They can judge which response 
is best suited for a given task. Additionally, the black-box nature 
of LLMs presents a major challenge for users when it comes to in­
structing the model to produce the desired output. In our approach, 
users gain an enhanced ability to navigate the design space and eval­
uate AI-generated responses using dimensions. These dimensions 
— along with novel features for seamlessly adding user-defned di­
mensions and their values to generate additional responses (and 
update existing responses) — provide a structured framework for 
users to fexibly express their preferences and guide AI towards 
generating responses that are not only creative but also well-suited 
to their task and creative goals. 
7.1 Limitations 
We describe several limitations in the study, to clearly defne the 
scope of our study fndings and motivate future work. 
Lack of control over the length and number of responses. As ex­
plained in Section 5.2, we intentionally fxed the number of words 
in each response to 150 words and number of responses to 40 to 
support wide exploration in their writing. But we found some par­
ticipants expressed a desire for longer responses, and some even 
wanted fewer responses. This may have afected Luminate’s per­
ceived value in supporting writing tasks, causing participants to 
favor conventional AI tools such as ChatGPT for longer and more 
detailed outputs. Enabling users to adjust the number and length 
of responses could change participants to view Luminate as more 
versatile and broadly adoptable than shown in our studies. 
Lack of testing with diverse user groups. Our study focused on 
creative writers with experience in using AI for their writing. Test­
ing with diverse groups of participants such as non-professional 
writers would provide a more comprehensive understanding of the 
usefulness and scalability of our structured multi-output approach. 
Lack of comparison with existing AI tools. Finally, our attempt to 
compare Luminate with other AI tools ended up being a comparison 
with ChatGPT based on participants’ self-reports. A rigorous study 
comparing the two with specifc measures would provide deeper 
insights to where Luminate stands in the landscape of AI writing 
tools. Admittedly, given the ever-increasing number of AI tools in 
the market [1], a rigorous comparison with other AI tools may, in 
practice, be infeasible. Regardless, it is worth acknowledging that 
our study does not provide an answer to this question. 
7.2 Future Work 
7.2.1 Addressing Study Limitations. As noted above, there are sev­
eral limitations that should be addressed through: a study with 
a more adjustable interface, tests with diverse user groups, and 
comparing our approach, to the extent possible, with alternative 
approaches found in other AI tools. 
7.2.2 Exploring New Interaction Paradigms Beyond Prompt Engi­
neering. In light of recent research, which has predominantly fo­
cused on exploring ways to support and enhance prompt engineer­
ing, our work raises an interesting question: “Can we extend our 
interactions with LLMs beyond prompt engineering?” While our 
Prompting for Design Space framework was designed to enhance 
interactions with LLMs in creative processes, we believe this work 
can serve as a source of inspiration, stimulating new lines of re­
search aimed at envisioning novel interaction paradigms across 
various workfows and contexts. Although LLMs have enabled users 
to execute complex actions through natural language, prompt en­
gineering does not always provide intuitive or efcient means to 
perform complex actions [70]. This work shows that there could 
be a rich opportunity for future research in this direction. 
7.2.3 Extending the Framework and Interaction Techniques to Other 
Domains and Tasks. In this work, we have demonstrated a frame­
work for supporting structured generation and exploration of de­
sign space in the domain of writing support. However, we believe 
the proposed framework can be broadly applied to a wide range 
of domains and tasks, as the idea of generating multiple, diverse 
ideas that serves as motivation of this work can generalize [24]. 
For instance, our framework could go beyond text input and out­
put to other types of media such as image and video as input and 
output. For example, we could have a system that takes image as 
an input, generates dimensions relevant to the subject or setting 
in the image, and use their attributes to generate diverse images 
for users to explore. At the same time, the interaction techniques 
used in the framework could also be applicable (and necessary) in 
other domains and tasks. For example, irrespective of the output 
format, semantic zoom may be essential for efcient exploration 
and analysis of generated responses. 
7.2.4 Implementing Design and Features to Address Cognitive Over­
load. As mentioned, some participants found the multitude of out­
puts overwhelming, and suggested interaction techniques, such as 
initially revealing a limited number of outputs (e.g., 1-3 responses) 
and then allowing users to easily generate more as they move 
around the space. They also suggested ofering basic and advanced 
modes, with the basic mode providing fewer outputs and the ad­
vanced mode ofering more outputs, along with the ability to steer 
responses and explore the design space, as seen in the current 
version of Luminate. Another suggestion for improving the navi­
gation and organization was to allow users to dismiss or mark the 
responses they no longer needed. Taking these into account, we 


Prompting for Design Space 
CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
envision that the re-design of Luminate would involve enabling 
fexible transition between simpler and more complex interfaces, 
which is in line with prior work where they also concluded the need 
to support fexible transition between a simpler, familiar interface 
and a more complex interface to accommodate various user needs 
and tasks that vary in complexity during diferent stages of the 
workfow [60]. 
7.2.5 Generating Meaningful Dimensions. Luminate currently gen­
erates a set of categorical dimensions — ordinal and nominal di­
mensions. While they are useful in most cases, our own testing 
and user study revealed that these dimensions can vary in use­
fulness. For instance, creativity always appeared as an ordinal di­
mension with labels [least, less, neutral, more, most]. Yet, creative 
writers rarely, if at all, need or want a less creative artifact. Sim­
ilarly, nominal dimensions occasionally demonstrated instances 
suggesting the need for calibration. In response to P1’s prompt 
What does the world think about Peruvian food , Luminate gen­
erated [gender] as one of nominal dimensions. Though it was not 
irrelevant to the prompt, the user did not fnd it useful for explor­
ing the design space. While fnding the set of dimensions that can 
satisfy everyone in every task may be impossible due to subtle vari­
ations in how one interprets the relevance of generated dimensions, 
the issue still afects the user experience and therefore should be 
tackled. A simple, quick solution would be, e.g., to provide users 
with the ability to easily delete irrelevant dimension(s) and use the 
option panel where they can specify dimension(s) to flter or check 
which dimension(s) were fltered out.
