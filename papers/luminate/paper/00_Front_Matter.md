Luminate: Structured Generation and Exploration of Design 
Space with Large Language Models for Human-AI Co-Creation 
Sangho Suh∗ 
Meng Chen∗ 
Bryan Min 
University of California San Diego 
University of Notre Dame 
University of California San Diego 
La Jolla, CA, USA 
Notre Dame, IN, USA 
La Jolla, CA, USA 
sanghosuh@ucsd.edu 
mchen24@nd.edu 
bdmin@ucsd.edu 
Toby Jia-Jun Li 
Haijun Xia 
University of Notre Dame 
University of California San Diego 
Notre Dame, IN, USA 
La Jolla, CA, USA 
toby.j.li@nd.edu 
haijunxia@ucsd.edu 
Figure 1: Our approach, structured multi-output (C), is shown with two current interaction paradigms (A & B). We use structured 
to denote the presence of dimensions relevant to the task / domain in guiding the response generation and unstructured to 
denote their absence. Specifcally, in our approach, users’ prompt triggers (c1) generation of dimensions and subsequently the 
(c2) generation of responses using the dimensions from the previous step. Users can (c3) select dimension(s) to organize the 
responses in one- or two-dimensional space for exploration. The implementation and interaction details for each step are 
presented in the remainder of this paper.
