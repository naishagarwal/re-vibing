# 2. Background

2
Background
2.1
Generating Design Examples for Inspirational Stimuli.
During the early stages of design, overcoming design ﬁxation and
enhancing creative outcomes are critical, leading to a large body
of research on generating design solutions to be used as inspira-
tional stimuli [10]. In particular, crowdsourcing has emerged as a
relevant method for gathering diverse design ideas by leveraging
the collective creativity of a distributed group of individuals [11].
Tools have been developed to harness crowdsourcing for retrieving
analogical ideas, with empirical evidence suggesting a positive
impact on creativity and ideation [6,12]. In addition, platforms
like Amazon Mechanical Turk have proven effective in quickly
generating large arrays of design solutions for inspiration [5].
However, crowdsourcing faces challenges, such as the lack of spe-
cialized skills among crowd workers, which can lead to impractical
solutions being suggested [5]. Recent advancements in LLMs, par-
ticularly those using transformer architectures, have shown promise
in generating high-quality design solutions for inspirational stimuli
[13]. Our article focuses on using GPT-4, a model by OpenAI,
which has demonstrated human-level performance across various
benchmarks, exploring its applications within the design domain
[14].
Initial studies employing generative transformers, such as
GPT-3.5 and GPT-2, have shown that these models are capable
of generating novel and useful design concepts [15]. The potential
of LLMs has also been extended to the generation of biologically
inspired design concepts, and recent studies have begun integrating
established design frameworks, such as the function–behavior–
structure framework, into LLMs [8,16]. In addition, our compara-
tive study between human-crowdsourced and LLM-generated solu-
tions found that while LLMs can mimic human-like solutions,
human participants often provide more novel and diverse ideas
[7]. This highlights a limitation in LLMs because, in general, we
strive for design examples that are diverse and novel to support
designers during the ideation process [17]. Our study builds on
insights from prior work on LLMs by exploring the impact a
large range of prompt engineering methods and LLM parameters
has on the quality of generated solutions.
2.2
Large Language Models. In this section, we present a
short
background regarding LLMs, prompt engineering
for
LLMs, and its associated parameters that can be ﬁne-tuned.
2.2.1
Pretrained Large Language Models. The development
of transformer-based architectures and advancements in computa-
tional power have enabled LLMs to be trained on large datasets,
allowing them to emulate human-like responses and reasoning
ability [13,18,19]. Numerous pretrained LLMs exist, each with
varying text generation capabilities [14,20,21]. Generally, there is
a positive correlation between a model’s size, measured by its
parameters, and the accuracy of its output [13]. Thus, we selected
GPT-4, a language model developed by OpenAI with a purported
model size of over 1 trillion parameters, for our experimental frame-
work. We chose GPT-4 primarily for this reason, as well as the
model’s popularity and its reported accuracy and performance at
the time of writing [14].
2.2.2
Prompt
Engineering
and
Fine-Tuning
Parameters.
Recent advancements in LLMs have led to the emergence of
prompt engineering as a technique, which involves manipulating
LLM input prompts to enhance the accuracy and quality of the
output. Within this ﬁeld, there exists few-shot prompting, which
involves providing examples to LLMs as inputs to improve the
content accuracy, which is in contrast to zero-shot prompting
whereby the LLM is queried without examples [22]. Likewise,
research has shown that minor modiﬁcations to zero-shot prompts
like adding the text You are an expert can enhance outputs
similar to few-shot prompting [23]. Our study explores various
prompt engineering strategies and their effects on the diversity of
generated design solutions. In addition to prompt engineering, we
also investigated other parameters directly linked to the LLMs,
which in our model of choice, GPT-4, include temperature and
top-P.
Temperature in GPT-4 controls the randomness of text genera-
tion, with lower settings favoring highly probable text and higher
settings increasing variability [14]. Likewise, top-P determines
the breadth of text consideration based on cumulative probability,
with lower values restricting selection to highly probable text and
higher values allowing more variability [14]. Despite being speciﬁc
to GPT-4, we argue that studying the impact of these parameters on
the generated output diversity is nonetheless crucial. One of the less
explored areas in current research surrounding LLMs is the impact
that ﬁne-tuning such parameters can have on the LLM’s generated
output. Our article contributes to this ﬁeld by assessing whether
adjustments to these parameters signiﬁcantly inﬂuence output gen-
eration. We argue that a comprehensive understanding of these
effects is essential for designers, particularly when calibrating
LLMs to support them during the design process.
2.3
Measuring Diversity for a Set of Designs. In our article,
we aimed to quantify the diversity of design solutions generated by
both crowdsourcing human workers and LLMs. Quantifying these
metrics is important because past research has indicated that inspi-
rational stimuli comprising a mix of near and far analogies are most
conducive to supporting designers in the early stage design process
Fig. 1
Our overall objective is to better understand LLMs’ ability to generate diverse design solutions—tested across a range of
design problems and LLM input parameters. For each design topic, we generated 800 total design solutions using GPT-4 across
different generative parameters and different prompt engineering techniques. For each design topic, we retrieved 100 design
solutions via crowdsourcing. All the solutions were then converted into vector embeddings, which were used to measure diver-
sity for quantitative comparisons. This was conducted 5 times across 5 different design problems, leading to a total of 4000
design solutions generated by an LLM and 500 design solutions retrieved via crowdsourcing.
024501-2 / Vol. 25, FEBRUARY 2025
Transactions of the ASME
Downloaded from http://asmedigitalcollection.asme.org/computingengineering/article-pdf/25/2/024501/7419443/jcise_25_2_024501.pdf by University of California Library - Berkeley, Nicole Goridkov on 11 February 2025


[24,25]. Therefore, to assess how broad of a spectrum the generated
design solutions cover, we must measure their diversity.
To computationally measure diversity within a collection of
design concepts, we focused on dataset coverage, so concepts that
span a wider conceptual space should have higher diversity
scores [26]. One straightforward method to evaluate this is by cal-
culating the average distance to the nearest neighbor, also called the
nearest generated sample [26]. This involves measuring the distance
from each original datapoint to its closest generated counterpart and
then averaging these distances across the dataset to gauge coverage.
Another metric for assessing diversity is the convex hull. This
method is predicated on the extent of the spread of the design solu-
tions by using the total hypervolume encapsulated by the convex
hull as an indicator of diversity [27]. Additionally, determinantal
point processes (DPPs) offer an alternative approach. DPPs have
been explored in prior research as a suitable metric for evaluating
diversity in engineering design and more general machine learning
contexts [28,29]. Lastly, we considered the average distance to the
centroid of all generated design solutions as an additional potential
measure of diversity [26]. In this article, we applied all these
methods to our dataset of design solutions to ensure methodological
rigor and consistency across our ﬁndings.
