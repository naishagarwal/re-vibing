# 4. Results

4
Results
4.1
Diversity Results
4.1.1
Parameters Impact on Diversity of Generated Solutions.
Findings from Fig. 3 reveal that human-crowdsourced solu-
tions (“Human 50 v1” and “Human 50 v2” along the x-axis)
have higher diversity
scores
than
LLM-generated
solutions
regardless of the evaluation method. In addition, the parameter
combination of temperature = 1 and top-P = 1 yields the most
diverse set of LLM-generated solutions as evidenced in Fig. 3.
Coincidentally, this parameter combination was also the default
conﬁguration provided by OpenAI’s GPT-4 in its playground
interface.
In addition, we observe that a deﬁnitive trend is not apparent
across both the temperature and top-P parameter settings. This
observation is supported by Fig. 3, wherein, upon maintaining a
constant temperature and analyzing the variations in diversity
score with an incremental increase in top-P (across the x-axis), a
consistent monotonic trend fails to emerge. Similarly, with top-P
held constant, the variation in diversity score with an increase in
temperature does not exhibit a clear monotonic pattern either.
This observation is of interest, given the general expectation that
an increase in temperature should correlate with enhanced “random-
ness” or “diversity,” and a similar outcome is anticipated with an
increase in top-P [14]. However, the data do not strongly support
these assumptions.
Table 3
Examples of prompt-engineered zero- and few-shot prompting for design problem 1
Example prompt
Prompt engineering type
Initial prompt: Generate 5 design solutions for a lightweight exercise device that can be used while traveling
Baseline
Subsequent prompts: Generate 5 more design solutions for a lightweight exercise device that can be used
while traveling
Initial prompt: Generate 5 novel design solutions for a lightweight exercise device that can be used while
traveling
Adjective—novel
Subsequent prompts: Generate 5 more novel design solutions for a lightweight exercise device that can be
used while traveling
Initial prompt: Generate 5 unique design solutions for a lightweight exercise device that can be used while
traveling
Adjective—unique
Subsequent prompts: Generate 5 more unique design solutions for a lightweight exercise device that can be
used while traveling
Initial prompt: Generate 5 creative design solutions for a lightweight exercise device that can be used while
traveling
Adjective—creative
Subsequent prompts: Generate 5 more creative design solutions for a lightweight exercise device that can be
used while traveling
Initial prompt: Generate 5 diverse design solutions for a lightweight exercise device that can be used while
traveling
Adjective—diverse
Subsequent prompts: Generate 5 more diverse design solutions for a lightweight exercise device that can be
used while traveling
Initial prompt: You are a design expert. Generate 5 design solutions for a lightweight exercise device that can
be used while traveling
Phrase—You are a design expert
Subsequent prompts: You are a design expert. Generate 5 more design solutions for a lightweight exercise
device that can be used while traveling
Initial prompt: You are a design expert who is excellent at ideating far-fetched design ideas. Generate 5
design solutions for a lightweight exercise device that can be used while traveling
Phrase—You are a design expert who is
excellent at ideating far-fetched design
ideas
Subsequent prompts: You are a design expert who is excellent at ideating far-fetched design ideas. Generate 5
more design solutions for a lightweight exercise device that can be used while traveling
Initial prompt: Generate 5 design solutions for a lightweight exercise device that can be used while traveling.
Here are some example design solutions [· · ·]. Note, the example design solutions are just for guidance. You do
not have to mimic the solutions
Few-shot
Subsequent prompts: Generate 5 more design solutions for a lightweight exercise device that can be used
while traveling. Here are some example design solutions [· · ·]. Note, the example design solutions are just for
guidance. You do not have to mimic the solution
Journal of Computing and Information Science in Engineering
FEBRUARY 2025, Vol. 25 / 024501-5
Downloaded from http://asmedigitalcollection.asme.org/computingengineering/article-pdf/25/2/024501/7419443/jcise_25_2_024501.pdf by University of California Library - Berkeley, Nicole Goridkov on 11 February 2025


Fig. 3
Each heatmap represents one diversity metric. On the x-axis are the temperature and top-P values, and the y-axis are the
corresponding design topics. The tabular value was calculated via percent difference in diversity to “Human 50 v2” measured
for the 50 design solutions.
Fig. 4
Each heatmap represents one diversity metric. On the x-axis are the different ways of prompt-engineering, and the y-axis
are the corresponding design topics. The tabular value was calculated via percent difference in diversity to “Human 50 v2” mea-
sured for the 50 design solutions.
024501-6 / Vol. 25, FEBRUARY 2025
Transactions of the ASME
Downloaded from http://asmedigitalcollection.asme.org/computingengineering/article-pdf/25/2/024501/7419443/jcise_25_2_024501.pdf by University of California Library - Berkeley, Nicole Goridkov on 11 February 2025


4.1.2
Prompt Engineering Impact on Diversity of Generated
Solutions. Similar to ﬁndings presented in Sec. 4.1.1, the heatmaps
in Fig. 4 reveal that human-crowdsourced solutions, on average,
exhibit higher diversity scores than those generated by the LLMs
regardless of the prompt engineering technique applied or the diver-
sity metric used to calculate the score. Notably, the critique-based
prompt engineering method yields the highest average diversity
score relative to the other prompt engineering approaches.
Furthermore, we observe that the diversity metric associated with
the LLM-generated design solutions exhibit variability contingent
upon the adjectives employed within the prompt inputs. Notably,
the adjectives creative, unique, novel, and diverse, despite their
semantic similarities, have differing outcomes in terms of the diver-
sity scores. Speciﬁcally, the use of the word unique and diverse
results in slightly comparatively lower diversity scores relative to
the words creative and novel. Additionally, the inclusion of the
phrase You are a design expert who is excellent at ideating far-
fetched design ideas at the beginning of the baseline prompt leads
to a considerable improvement in the diversity scores. However, a
similar enhancement is not observed when the phrase You are a
design expert is included at the beginning of the baseline prompt.
Moreover, our critique–critique method, which involves adding
only one extra prompt sequence that edits the initial 50 generated
design solutions, leads to the most notable improvement in the
diversity scores. These observations suggest that even minor mod-
iﬁcations to the prompt’s structure or sequence can potentially lead
to signiﬁcant enhancements in diversity scores. These results also
hint at the sensitivity of LLMs to subtle adjustments and modiﬁca-
tions in the prompts and prompting sequences.
Despite the improvements in the diversity scores of the
LLM-generated design solutions, we observed that these solutions
did not achieve the level of diversity present in solutions from
crowdsourced workers. This observation leads us to suspect that
there might be semantic differences between design solutions pro-
duced by humans and those produced by LLMs. Thus, a subsequent
examination of our dataset is undertaken to examine this question,
which we detail in Sec. 4.2.
4.2
Logistic Regression Results. In the preceding section, we
suggested that there may exist semantic differences between
LLM-generated design solutions and human-crowdsourced design
solutions. To investigate this, we trained a logistic regression
model to determine if a decision boundary existed that could distin-
guish
between
embeddings
of
human-crowdsourced
and
LLM-generated design solutions [39].
We selected the prompt engineering dataset from RQ2 for our
logistic regression analysis due to the results of the LLM-generated
design solutions exhibiting the best diversity value relative to the
human-crowdsourced design solutions. To train our model, we
ﬁrst categorized the design solutions as either LLM-generated or
human-crowdsourced. Thus, for each design topic, the dataset com-
prised of 400 LLM-generated design solutions and 100 human-
crowdsourced design solutions. We subsequently divided the data
for each design topic into training and test sets, allocating 80%
for the training set (320 LLM-generated design solutions and
80 human-crowdsourced design solutions) and 20% for the test set
(80 LLM-generated design solutions and 20 human-crowdsourced
design solutions). A logistic regression model was then trained on
the training set for each design topic, and its accuracy was evaluated
on the test set. The outcomes, including the confusion matrix, preci-
sion, recall, and F-1 score for each design topic, are presented in
Table 4. The confusion matrix, as shown in Table 4, can be inter-
preted as follows: true positive means the LLM-generated solutions
are correctly classiﬁed, false positive means LLM-generated solu-
tions were incorrectly classiﬁed as human-crowdsourced solutions,
true negative means the human-crowdsourced solutions were classi-
ﬁed correctly, and false negative means the human-crowdsourced
solutions were classiﬁed incorrectly.
Interestingly, we observed that all the LLM-generated design
solutions were correctly classiﬁed, whereas the accuracy in cor-
rectly
classifying
the
human-crowdsourced
design
solutions
varied signiﬁcantly across design topics, as evidenced by the ﬂuctu-
ating recall scores. Given the data imbalance, we argue that the
accuracy in classifying human-crowdsourced design solutions
serve as a more reliable metric for determining the presence of a sig-
niﬁcant semantic difference between the embeddings of human-
crowdsourced and LLM-generated design solutions. As a result,
the ﬁndings suggest that it is not deﬁnitive whether a clear distinc-
tion exists between human-crowdsourced and LLM-generated
design solutions. The degree of separation appears to vary by
design topic, with the milk froth design topic demonstrating the
highest accuracy in distinguishing the human-crowdsourced solu-
tions from those generated by LLMs.
