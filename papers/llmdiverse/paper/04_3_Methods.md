# 3. Methods

3
Methods
We begin by discussing how we retrieved the human-
crowdsourced design solutions in Sec. 3.1. Following this, Sec.
3.2 details the prompt engineering techniques we utilized to gener-
ate the design solutions using an LLM. In that same section, we
outline the various parameter combinations and prompt engineering
methods we elected to test. We utilized GPT-4 (gpt-4-0613) for all
experiments. In Sec. 3.3, we describe the diversity metrics selected
for analyzing our study. For additional information along with
access to the code, we have made the GitHub repository publicly
available.2
3.1
Crowdsourcing Design Solutions From AmazonTurk
Workers. All the crowdsourced design solutions were extracted
from a previous study conducted in 2019, prior to any large-scale
use of LLMs, as reported by Goucher-Lambert and Cagan [5],
where Amazon Mechanical Turk was utilized to solicit design solu-
tions from Amazon Turk workers. The goal was to crowdsource a
minimum of 100 responses from the workers for a variety of
design problems, ﬁve of which were selected for this study and
shown in Table 1.
3.2
Engineering Zero- and Few-Shot Prompts. In this
section, we outline the zero- and few-shot prompt inputs into the
LLM.
3.2.1
Baseline Iterative Zero-Shot Prompting and Parameter
Sweeps. In the baseline zero-shot prompting approach, the initial
prompt is formulated as Generate 5 design solutions for followed
by the speciﬁc design problem as outlined in Table 1. For
example, a complete prompt input for a design problem would be
Generate 5 design solutions for a lightweight exercise device that
can be used while traveling. Upon receiving the initial prompt
input, the LLM generates ﬁve design solutions, and both the
initial prompt input and the output are recorded in a structured
data repository. Subsequently, the LLM receives the prompt input
Generate 5 more design solutions for followed by the same
design problem as the initial prompt (e.g., Generate 5 more
design solutions for a lightweight exercise device that can be
used while traveling). The responses from this prompt and the
prompt input are then added to the data repository. The initial
prompt input is conducted just once, but the subsequent prompt
inputs are conducted nine additional times, resulting in a cumulative
total of 50 design solutions for each problem. This iterative prompt-
ing strategy was selected to afford the LLM greater latitude in elab-
orating on each design solution (Fig. 2).
To address research question 1, we proceeded to use this
style of baseline zero-shot prompting for each design problem
across several combinations of top-P and temperature parameters.
As noted in the GPT-4 API [14], the temperature values can
vary from 0 to 2 and the top-P values can vary from 0 to 1. In
deciding which parameters to test, we divided the temperature and
top-P
values
into
low
(temperature = 0/top-P = 0),
medium
(temperature = 1/top-P = 0.5), and high (temperature = 2/top-P = 1).
We then tested the parameters on all possible combinations of low,
medium, and high, which are shown in Table 2. Note, additional
parameters for the GPT-4 model were set to the default parameters
by OpenAI (frequency penalty = 0 and presence penalty = 0). In
addition, the maximum tokens parameter was set to the maximum
possible length.
We excluded the high–high combination of temperature and
top-P due to the output being incoherent. For each combination,
we ran the baseline zero-shot prompting method as discussed in
this section. This led to the LLM generating a total of 50 design
solutions for each of the 8 different combinations of temperature
and top-P.
3.2.2
Prompt Engineered Baseline Zero-Shot Prompting. For
this prompt engineering method, we leveraged the zero-shot reason-
ing capabilities of LLMs [23]. Prior studies have demonstrated that
prefacing a query with phrases such as Let’s think step-by-step can
signiﬁcantly enhance the LLMs’ problem-solving process, yielding
results comparable to those achieved through sophisticated prompt
engineering methods [23]. We sought to determine whether subtle
reﬁnements to our baseline zero-shot prompts proposed in Sec.
3.2.1 could stimulate LLMs to produce a more diverse set of solu-
tions. To this end, we experimented with the addition of certain
phrases and adjectives to the original prompts. For instance, we
introduced statements like You are a design expert. or You are a
design expert who is excellent at ideating far-fetched design
ideas.. Additionally, we incorporated adjectives such as novel,
unique, creative, and diverse within the zero-shot prompts. An
example of these prompt modiﬁcations is shown in Table 3 for
design problem 1. We conducted this same process of prompt mod-
iﬁcation for all the other design problems listed in Table 1, starting
with design problem 1.
3.2.3
Critique Prompt Engineering. We borrowed from prior
literature that has shown there are beneﬁts in having LLMs critique
their initial answers to iterate on the solution and allow the LLM to
“reﬂect” on the answer, provide more rationale behind it, clarify any
points of confusion, and add detail to the answer [34,35]. From the
qualitative evaluations in our prior work, we found that the
LLM-generated design solutions tended to lack details compared
to the human-crowdsourced design solutions [7]. This lack of
detail made it difﬁcult for experts to evaluate the design solutions
for feasibility, novelty, and usefulness. Moreover, design is an iter-
ative process, and we suspected that allowing the LLM to iterate on
the solution might result in a more diverse set of solutions.
Table 1
Design problems selected from historical data
Design problems
1. A lightweight exercise device that can be used while traveling [30]
2. A device that disperses a light coating of powdered substance over a
surface [4]
3. A new way to measure the passage of time [31]
4. An innovative product to froth milk [32]
5. A device to fold washcloths, hand towels, and small bath towels [33]
2See the source code at GitHub Repository
Journal of Computing and Information Science in Engineering
FEBRUARY 2025, Vol. 25 / 024501-3
Downloaded from http://asmedigitalcollection.asme.org/computingengineering/article-pdf/25/2/024501/7419443/jcise_25_2_024501.pdf by University of California Library - Berkeley, Nicole Goridkov on 11 February 2025


To implement this critique method, we ﬁrst prompted the LLM to
Generate 50 design solutions for [design problem], where [design
problem] was replaced by each of the ﬁve design problems in
Table 1. Then, for each of the 50 design solutions, we prompted
the LLM to please expand the design solution to add more detail
and explain the reasoning and assumptions behind the solution.
This yielded 50 critiqued design solutions for each of the design
problems.
3.2.4
Few-Shot Prompting. In past literature, results showed
that the accuracy and quality of the LLM response could be
improved by providing examples within the input prompt prior to
requesting a speciﬁc output from the LLM [22]. This technique
was also referred to as “few-shot learning.” Our research sought
to empirically evaluate this approach for the task of generating a
diverse set of design examples, so we employed a similar method-
ology where we added examples to the initial baseline zero-shot
prompt
with
some
modiﬁcations
(see
Table
3
under
the
“Few-Shot” category for a speciﬁc example). For the selection of
the design examples, we opted to randomly sample three design
solutions from the human-crowdsourced solutions corresponding
to its respective design problem. The LLM generated a total of 50
design solutions via this method, and these solutions were then
subject to comparative analysis against other prompt engineering
strategies discussed in previous sections.
3.3
Computationally Measuring Diversity. We explored the
diversity of design solutions generated through human crowdsourc-
ing and LLM through a variety of prompt engineering techniques.
We ﬁrst converted the textual design solutions into vector embed-
dings using SentenceBERT [36], a model that had been used in
past research to capture semantic similarity [37,38]. Through this
embedding model, each design solution was represented as a
384-dimensional vector, resulting in a 50 x 384 dimensional embed-
ding space for a set of 50 design solutions.
Our primary objective was to quantify the diversity within this set
of solutions. Because there is no standardized way of measuring
diversity, we employed a variety of computational metrics, includ-
ing DPPs, nearest generated sample, convex hull volume, and
average distance to centroid to ensure a holistic assessment of diver-
sity for the generated design solutions. Thus, each of these metrics
provides a unique perspective on “space coverage’” [26]: the
nearest generated sample focuses on local density, the convex
hull volume assesses the overall extent of the design coverage,
the average distance to the centroid evaluates coverage relative to
the geometric central point, and DPP examines density through
the determinant of the kernel matrix. While DPP and nearest gener-
ated sample calculations can be performed directly on high-
dimensional data, other diversity metrics that we used, such as
convex hull volume and average distance to the centroid, required
dimensionality reduction to facilitate computation. As a result, we
used principal component analysis to dimensionally reduce the
embeddings to 20 dimensions for average distance to centroid cal-
culations and to 13 dimensions for convex hull volume calculations.
We chose this dimensionality because higher dimensions had
Fig. 2
Methodology for zero-shot baseline prompting. To generate a total of 50 design solu-
tions, there was an initial input of Generate 5 design solutions for [design problem] (see
Table 1 for list of design problems input and Table 3 for an example of how the prompts
were input). After the LLM (GPT-4 in our case) generated ﬁve design solutions, they were
stored in a data structure. Using the stored data structure, we conditioned the next generation
of ﬁve more design solutions subject to the design solutions already generated as seen in the
ﬁgure. We performed this loop nine times until there was a total of 50 design solutions
generated.
Table 2
Temperature and top-P combination
Temperature
Top-P
0
0
0
0.5
0
1
1
0
1
0.5
1
1
2
0
2
0.5
024501-4 / Vol. 25, FEBRUARY 2025
Transactions of the ASME
Downloaded from http://asmedigitalcollection.asme.org/computingengineering/article-pdf/25/2/024501/7419443/jcise_25_2_024501.pdf by University of California Library - Berkeley, Nicole Goridkov on 11 February 2025


presented computational limitations for running the convex hull and
average distance to centroid calculations.
We used percentage change to compare the diversity of each set
of parameters for generating design solutions relative to a baseline.
Speciﬁcally, for each design topic and across all diversity metrics,
we calculated the percentage change for each set of LLM-generated
design solutions relative to the second set of human-crowdsourced
solutions, referred to as “Human 50 v2” in Figs. 3 and 4. It is impor-
tant to note that we divided the 100 total human-crowdsourced solu-
tions for each design topic into two groups of 50, which are labeled
as “Human 50 v1” and “Human 50 v2” in the heatmaps, respec-
tively. This division was done to ensure a fair comparison
between each generated set of LLM-generated design solutions
and human-crowdsourced solutions. Thus, we used the following
equation to calculate the percentage change:
Δx1tox2 = x1 −x2
|x2|
× 100%
(1)
where x2 is the score of the second set of the human-crowdsourced
solution (referred to as “Human 50 v2” in Figs. 3 and 4) and x1 is
the diversity score for a speciﬁc design solution generation
method. We opted to use the absolute value of x2 in the denomi-
nator because we wanted to avoid instances where the result of the
relationship between x1 and x2 is negative due to a negative
denominator.
