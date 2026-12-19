# 4. Luminate

4 LUMINATE 
In this section, we frst present an overview of the Luminate inter­
face, detailing its individual features, and demonstrate its workfow 
with a creative story writing task. Finally, we provide a concise 
overview of its implementation. 
4.1 Interface & Features 
The Luminate interface has two main sections: text editor (Fig. 3A) 
and navigation canvas (Fig. 3B). In the text editor, users can type 
and format text. They can also use the chat input box (Fig. 3D) at 
the bottom to ask LLM for ideas. On the right side of the interface 
(Fig. 3B) is the exploration view that displays generated responses. 
As shown, the responses are initially presented as a single cluster 
(Fig. 3G). When users select a node ( ), this adds the full text to 
the text editor and highlights it in yellow, as shown (Fig. 3E). The 
selected node is also highlighted in yellow to indicate the mapping 
with text (Fig. 3J) and show which node is currently selected. To 
see other responses, users can click other nodes, replacing the text 
highlighted in yellow with the response the selected node matches. 
Once users edit this text, the yellow highlight disappears to indicate 
that it is now a part of the users’ writing. We explain each feature 
and corresponding interactions next. 
4.1.1 Dimension Generation (Fig. 4, DG1). Users can initiate struc­
tured exploration by leveraging dimension generation in Luminate. 
After users submit prompt (e.g., Give me a poem about ocean ) in 
the chat input box (Fig. 3D), Luminate takes that prompt and in­
structs an LLM to generate a pre-defned number (e.g., 5) of cate­
gorical dimensions and corresponding values (e.g., Wave Intensity: 
[rolling waves, gentle ripples]). To extract all possible dimensions, 
we instruct LLMs to generate ordinal and nominal dimensions for 
categorical dimensions. We exclude numerical dimensions such as 
word length, as our testing and pilot studies showed they do not 
deliver meaningful interactions and benefts. 
4.1.2 Dimension-Guided Response Generation (Fig. 4, DG2). After 
dimensions are generated, Luminate uses those dimensions and 
their values to guide the response generation. For example, suppose 
two of the generated dimensions and their [values] are: Narrative 
Perspective: [first-person, third-person] and Poetic Style: [haiku, 
sonnet, free verse]. Luminate randomly selects a value for each 
dimension to create a requirement — a list of dimensions and their 
corresponding values (e.g., Narrative Perspective: [first-person], 
Poetic Style: [haiku]) — and instructs the LLM to generate responses 
using these requirements, as illustrated in Fig. 4. Fig. 2 and Table 6 


Prompting for Design Space 
CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
Figure 4: Technical pipeline of Prompting for Design Space: The pipeline consists of two LLM prompting steps. (A) The frst 
LLM step feeds the inputs from the text editor into the LLM API call to generate dimensions and their values as a JSON object. 
(B) Luminate transforms the generated object to form a list of requirements per response by randomly selecting a value from 
each dimension. The second LLM step feeds each list into separate LLM API calls and generates all responses in parallel. (C) 
Generated responses are then visualized in Luminate’s response space. 
Figure 5: Dimension selection: upon (1) selecting a dimension (Mood) for the x-axis, responses (2) reposition to vertically 
align to their dimension values (Romantic, Somber, Cheerful, Vengeful). (3) Selecting a dimension for the y-axis (Tone) additionally 
repositions the responses to align horizontally to their dimension values (Motivating, Hopeful, Inspiring, Peaceful). 
in Appendix A show few examples of the dimensions and responses 
generated for diferent creative writing tasks. 
4.1.3 Dimension Selection (Fig. 5, DG5). Users can cluster and 
arrange generated responses by selecting dimensions. This allows 
them to quickly locate the right responses but also explore the 
design space in a structured manner. For example, as shown in 
Fig. 5, once users select a dimension (e.g., Mood) or two, the layout 
of the nodes changes, from (1) a cluster to (2) a one-dimensional or 
two-dimensional scatter plot. 
4.1.4 Generation of New Responses (Fig. 6 & 7, DG4). Luminate 
ofers three novel techniques for steering the generation of new 
responses. Specifcally, users can add additional responses or add 
additional attribute(s) to existing responses. The frst two support 
the generation of responses with specifc attributes within existing 
dimension(s). Users can select the 
button on the node 
to generate responses containing the same attributes (Fig. 6A). Or 
they can frst select label(s) to specify a subspace in the design 
space and then the 
button to generate new responses in 
the subspace, as shown in Fig. 6B-C. The last technique is adding a 
user-defned dimension. As shown in Fig. 7, after users add a new 
dimension, Luminate generates its values and then updates existing 
responses with new requirements (Fig. 4B) containing these values. 
4.1.5 Semantic Zoom (Fig. 8, DG5). Motivated by recent work that 
demonstrated the benefts of ofering users the ability to control 
the level of detail for LLM-generated text [8, 20, 60], Luminate uses 
semantic zoom to give users control over the granularity of detail, 
facilitating their navigation within the subspace. As shown in Fig. 8, 
there are fve levels of detail: 
dot, 
title, 
keyword, 
summary, and 
full text. Users can manually zoom in and out 
(by scrolling on the mouse or pinch-to-zoom) or click the semantic 
level icons (Fig. 3K) to adjust the view to the right level of detail. 
Users can also double-click on an empty space in the canvas to 
fully zoom in to view the full response. Double-clicking from the 
full text level brings them back to the 
dot level. 


CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
Suh et al. 
Figure 6: Two methods for generating similar responses: Method#1: (A) Users can click the 
button on the node 
to generate similar responses. Method#2: (B) When nodes are fltered on the canvas, the user can click the 
button to 
generate more nodes to be added to the fltered subspace; (C) newly generated nodes join the canvas and align themselves to 
their dimension values. 
Figure 7: Generating new responses via user-defned dimen­
sion: Users can generate new responses by (A) adding new 
dimensions to their exploration space. Upon entering their 
desired dimension in the flter bar, Luminate generates (B) 
values (e.g., Victorian, Medieval, Colonial, Apocalyptic) for the 
desired dimension ( Time Period ) and revises all existing 
responses to include one of the value for that response. Once 
complete, users can use the new dimension to search, flter, 
and cluster the revised responses. 
4.1.6 Search & Filter (Fig. 9, DG5). Users can use the search box 
to search for responses containing certain keywords. Once users 
type a keyword into the search box, Luminate hides responses that 
do not contain those keywords by lowering their opacity. Users can 
also use the flter bar to flter responses by dimension values. These 
search features help users quickly fnd responses of interest. 
4.1.7 Contextual Generation (Fig. 10, DG3-4). During our pilot 
studies, we found participants desired to generate responses that 
align with the writing they had added. To support this, Luminate 
provides the LLM with the content present in the text editor as 
background context. However, there can be cases where users may 
want a more targeted generation — e.g., expand on specifc parts 
of the content as opposed to follow up on the entire content. Thus 
Luminate allows users to highlight text in the editor when prompt­
ing for responses. We add the highlighted content into the prompt 
along with any other content present in the text editor (see Table 5). 
This provides users with more contextualized responses and a way 
to precisely steer the generation of responses. 
4.1.8 Design Space Exploration (Fig. 11, DG4). When users engage 
in creative tasks, it is natural for them to go back and forth between 
a set of ideas. Thus, Luminate supports a space-switching feature 
that enables users to change their selected text and explore diferent 
design spaces, which are sets of responses from diferent prompts, 
at anytime they want. As shown in Fig. 11, for example, a user has 
recently added a new stanza to the ocean-themed poem. In order 
to enhance the alignment of length and lexical level between the 
previously generated stanza and the newly added one, the user 
clicks the show space ( 
) button and searches for an alternative 
stanza. 
4.2 Example Workfow: Writing Short Story 
Below we present an example workfow to demonstrate some of 
the features described above. Chris is a professional writer who 
writes children’s books. He is attending a workshop for writers 
interested in learning about ways AI tools can help them in their 
creative writing process. The workshop provides Chris access to 
Luminate and suggests he write a short story over the weekend 
and share it with other writers on Monday. 
4.2.1 Divergent Thinking Phase (Exploration). Chris opens Lumi­
nate on the web browser. He is greeted by the Luminate interface 


Prompting for Design Space 
CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
Figure 8: Semantic zoom: The amount of information users see changes with zoom scale. As shown, as users zoom in, the 
displayed information transitions from 
title to 
keyword, then to 
summary and to 
full text. Users can double 
click anywhere on canvas to zoom directly into the 
full text level or zoom out to the 
dot level from the 
full text 
level, for efcient navigation of the space. 
(a) Search by Keyword 
(b) Search by Filter 
Figure 9: Search features: To address the challenge of locating the desired response with specifc properties, Luminate ofers two 
search methods. With (a), users can search for responses containing specifc words such as ‘love and peace.’ As shown, instead 
of completely removing the non-corresponding responses, we reduce their opacity, to preserve their spatial information while 
making the corresponding responses stand out. With (b), users can flter for (A) bookmarked nodes or by (B) dimension values 
using the dropdown. Alternatively, as shown, users can also (C) click on the dimension value ( 
) to apply the flter. 
(Fig. 3), with text editor on one side and exploration view on the 
in yellow in the text editor and a cluster of dots in the exploration 
other side. The text editor and exploration view are both empty. He 
view. 
writes a header ‘My Story’ at the top of the text editor. Without any 
4.2.2 Convergent Thinking Phase (Evaluation). Chris selects several 
specifc idea on what he wants to write about, he frst recalls recent 
dots randomly, which updates the text in the text editor, showing 
events and encounters for inspiration. He remembers running into 
him the full text for each dot. After browsing a few and reading 
a rabbit outside his house in the morning. Unsure what interesting 
only the frst one or two sentences, he zooms in further, which
story he can write about, he decides to ask AI. He writes in the 
turns the dots into ellipses with titles of the story. They read: 
chat input box: write a story about a rabbit . Luminate starts to 
, True Love , Mystery Rabbit , and so on.
generate 30 stories. After about 5 seconds, Luminate shows several 
toast messages (e.g., Fig. 3G), with each specifying what dimensions 
Mystery Rabbit triggers his curiosity. He zooms in further to see 
Mystery Rabbit
Forest
LLMs found relevant: plot, seting, genre, character type, tone, and 
keywords of the 
Brave Young Squirrel
Uncover Secrets
story, which reads: 
, 
originality. Then after another 3 seconds, he sees a story highlighted 
, 
. Zooming in further re­
The Rabbit’s Journey
veals the summary of the story: ‘A Mysterious rabbit lurks in a 


CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
Suh et al. 
Figure 10: Contextual generation: Users can select text in the editor (1) to highlight a line or phrase (e.g., A tidal wave meets the 
crescent moon) to focus on as context. Users can then (2 & 3) prompt Luminate to generate responses given the focused context. 
This allows users to have a more fne-grained control over the generation of responses. 
Figure 11: Switching to other design space: (A) Clicking the Show Information ( 
) button displays the current design space 
prompt (‘add one more stanza about life in the ocean’) along with its unique space ID. (B) The Show Space ( 
) button allows 
users to switch back to the design space for prompt ‘write a poem about ocean’. (C) When the design space switches, the 
exploration view is updated, to show a cluster of responses, along with (c1) a node that corresponds to the (c2) text block in the 
editor highlighted, and (c3) dimensions in this design space (Space ID = 2). (D) Clicking on another node updates the content in 
the (d1) block to show its full text. 
forest, and a brave young squirrel sets of to uncover its secrets.’ 
He realizes the protagonist of this story may be a squirrel, and the 
antagonist a rabbit. He had not considered this but realizes this 
might be an interesting direction he can take as well. The attributes 
listed below the summary confrm this, as it shows the Character 
Type: Antagonist tag. The other attributes — Plot: Mystery, Seting: 
Forest, Genre: Fantasy, Tone: Mysterious/Suspenseful — inform 
him what this story is about but also make him think about what 
other genres or settings he could explore. Although he can select 


Prompting for Design Space 
CHI ’24, May 11–16, 2024, Honolulu, HI, USA 
the node and read the full text in the editor, he decides to zoom in 
to reveal the full text in the node. It reads: 
Once upon a time, in a mystical forest, there lived a 
mysterious rabbit... The rabbit seemed to be up to no 
good, and his motives were unclear... One day, a brave 
young squirrel decided to confront him and ask what his 
mission was. Before she could get her answer, however, 
the rabbit disappeared into thin air! The squirrel decided 
to fnd out more about this mysterious creature and set 
of on an adventure to uncover his secrets... 
Chris thinks this could be one starting point, but he is also curious 
if he can explore more stories like this one. He clicks a 
button. Luminate shows 
and after 3 sec­
onds, adds 5 more stories into the space. 
4.2.3 Divergent Thinking Phase (Exploration). He zooms out to 
the title level to quickly grasp what the stories are about. He 
reads the titles of these new stories. The title for one of them 
reads, Mystery Quest , and the summary goes: ‘A white rabbit 
embarks on a journey to uncover the truth behind mysterious dis­
appearances in the forest.’ While interesting, he is not ready to 
commit to this direction, because he knows he has not yet explored 
all the dimensions. So he clicks the bookmark icon ( ) to save 
the story. Then he decides to explore more broadly by manipu­
lating dimensions. He clicks the 
button and selects 
Genre. The labels representing values along the Genre dimension — 
Mystery, Fairytale/Folklore, Romance, Sci-fi/fantasy, Horror, and 
Adventure — are added to the x-axis. The nodes that were in a single 
cluster moved to align with the corresponding labels. Intrigued 
by how he can think and explore in terms of dimensions, he se­
lects another dimension, Seting, which replaces previous labels in 
the x-axis with labels such as forest, urban area, underground, and 
underwater . He is surprised to see underwater and zooms into the 
summary level to see some interesting stories about a rabbit named 
Tony in an underwater kingdom. He bookmarks the story, zooms 
out, and explores a few other dimensions as well. 
4.2.4 Convergent Thinking (Synthesis). Eventually, he feels he has 
collected enough ideas to write a story. He clicks a bookmark icon 
( ) to fnd the stories he saved — some for the phrases or sentences 
he particularly liked and others he wanted to use as potential ideas 
for aspects of his story such as setting, confict, and tone. He clicks 
the nodes to display the text in the text editor and edits it, which 
embeds that text block into the text editor. When he selects another 
node, it appends the text under the previously embedded text. Chris 
goes on to edit the text to write a draft of his story. 
The scenario above demonstrates a fexible and iterative inter­
play between divergent and convergent thinking. This workfow, 
however, is one of numerous potential workfows and does not 
encompass all the features within Luminate. 
4.3 Implementation & Prompt Engineering 
Luminate was implemented using React, Editor.js, and d3.js. The 
text editor was implemented using Editor.js, and the exploration 
view and animation efects (clustering and positioning of points) 
with d3.js. Specifcally, we used the force layout mechanism in d3.js 
for the clustering of points. 
We used OpenAI’s text-davinci-003 API to generate dimensions, 
dimension values, and responses. Given the user’s prompt and con­
text (Fig. 10), Luminate frst prompts the LLM to generate a set 
of categorical (ordinal and nominal) dimensions followed by their 
dimensional values (see Table 6). Once dimensions and their values 
are generated, Luminate then forms requirement lists (e.g., [40]) 
with one random value from each dimension, and for each require­
ment list, prompts the LLM to generate responses that fall under 
those requirements. Once each response is generated, Luminate ad­
ditionally prompts the LLM to generate abstractions of the response 
for each semantic level (Fig. 8). All subsequent generations of new 
responses repeat the process of generating new responses but form 
requirement lists from the fltered dimension values instead. All 
prompts used in this pipeline are listed in Table 4 - 6 in Appendix A.
