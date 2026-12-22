Feasibility Study Report: Consensus AI Research Platform

Capstone Project: AI Medical and Research Assistant
Platform Evaluated: Consensus
Official Website: https://consensus.app/
Experiment URL: https://consensus.app/search/physical-activity-effects-diabetes/Z0Pf1LYDQ0KvqYTxMLdfkg/
Evaluation Date: December 22, 2026
Evaluation Type: Exploratory functional testing and documentation review

1. System Overview and Purpose

Consensus is an AI-powered academic research platform designed to help users discover, analyze, and summarize scientific literature.

According to its official documentation, Consensus searches a database of more than 400 million scholarly works and uses AI to synthesize findings from relevant research papers.

Its primary purposes include:

Answering research questions using scientific literature.
Retrieving relevant academic publications.
Summarizing findings across multiple studies.
Comparing research evidence.
Providing references to support generated answers.

The platform is designed primarily for academic research rather than individual medical diagnosis or treatment.

Source: https://consensus.app/

2. Major Features Actually Observed

The following functionality was visible during the evaluation.

Feature	Observation
Natural-language research questions	Questions were answered using AI-generated research summaries.
Research paper retrieval	Relevant academic papers were listed with titles and publication information.
Consensus Meter	Displayed Yes, No, Possibly, and Mixed classifications.
Research summaries	Generated structured explanations of findings.
Evidence comparison	Compared findings across different exercise interventions.
Citations	Included references to research papers within explanations.
Research visualizations	Displayed figures, tables, and descriptions of study results.
Research filters	Filter controls were visible, but their operation was not independently tested.
Export	Export controls were visible. Download functionality was not tested.
Research history	Multiple research questions and their responses were displayed within one thread.
Library and collections	Navigation options were visible. Functionality was not tested.

Additional features documented by Consensus include advanced search filters, document analysis, citation graphs, and API integrations.

These additional features were not tested during this evaluation.

Documentation: https://help.consensus.app/

3. Experiment 1: Medical Research Question Answering
Objective

Evaluate whether Consensus can answer a medical research question using relevant scientific literature.

Research Question

In adults with type 2 diabetes, what does clinical research say about the effect of regular physical activity on HbA1c levels?

Observations

The platform generated a structured research summary addressing the relationship between physical activity and HbA1c levels.

The displayed answer stated that regular physical activity was associated with reductions in HbA1c among adults with type 2 diabetes.

The platform reported an approximate reduction of 0.3–0.7 percentage points.

Additional information included:

Differences between exercise modalities.
Effects of exercise duration and intensity.
Influence of baseline HbA1c.
References supporting the summarized findings.
Limitations and variability across studies.

The Consensus Meter displayed:

Classification	Displayed Result
Yes	89%
Possibly	5%
Mixed	0%
No	5%
Papers classified	19

These values are platform-generated classifications, not independently verified scientific conclusions.

Evaluation

The experiment demonstrated that Consensus could generate a detailed, research-oriented response to a medical question.

However, the individual studies were not independently reviewed during this evaluation.

Result: Functional research question answering observed. Clinical accuracy not verified.

4. Experiment 2: Research Paper Retrieval
Objective

Evaluate whether Consensus can retrieve scientific publications relevant to a specific medical research topic.

Research Query

Randomized controlled trials physical activity HbA1c type 2 diabetes adults

Observations

The platform generated a research summary focused on randomized controlled trials investigating physical activity and HbA1c.

The response included:

References to randomized controlled trials.
Descriptions of study findings.
Comparisons of exercise interventions.
Information about study populations.
Numerical findings attributed to publications.

The platform displayed a references section containing 19 papers.

The Consensus Meter classified 17 papers, reporting:

Yes: 76%
Possibly: 6%
Mixed: 0%
No: 18%

The difference between the reference count and the Consensus Meter count was visible, but its cause was not independently investigated.

Evaluation

Consensus demonstrated the ability to identify and present research literature relevant to a medical topic.

However, the following were not tested:

Independent verification of every retrieved publication.
Completeness of retrieved research.
Accuracy of bibliographic metadata.
Comparison with PubMed or Google Scholar.
Search precision and recall.

Result: Relevant paper listings observed. Retrieval accuracy and completeness not verified.

5. Experiment 3: Evidence Comparison
Objective

Evaluate whether Consensus can compare findings across clinical studies investigating different interventions.

Research Question

Compare the findings of clinical studies investigating aerobic exercise versus resistance training for improving HbA1c in adults with type 2 diabetes.

Observations

The platform generated a comparative analysis of aerobic exercise and resistance training.

The displayed response discussed:

Differences in reported HbA1c reductions.
Findings from direct comparison studies.
Potential benefits of combined exercise training.
Effects of supervision and exercise intensity.
Differences associated with patient characteristics.
Limitations in the available evidence.

The Consensus Meter displayed:

Classification	Displayed Result
Yes	33%
Possibly	0%
Mixed	0%
No	67%
Papers classified	6

The platform's conclusion indicated that aerobic and resistance training generally produced similar HbA1c improvements, while some studies supported benefits from combined training.

The response also acknowledged conflicting findings and differences between study populations.

Evaluation

The experiment demonstrated that Consensus could organize evidence from multiple studies into a comparative research summary.

However, the interpretation of individual studies and the correctness of numerical comparisons were not independently verified.

Result: Evidence comparison functionality observed. Scientific correctness not independently established.

6. Experiment 4: Limitations and Usability
Objective

Evaluate the platform's usability, transparency regarding AI limitations, and availability of privacy information.

Observations
Usability

The interface provided:

A natural-language research workflow.
Organized answers with headings and sections.
Research references within generated explanations.
Tables and visual representations.
Follow-up research question suggestions.
Navigation options for additional research tools.

These features supported the presentation and exploration of research results.

However, no formal usability testing involving multiple participants was conducted.

AI Limitations

Consensus provides official documentation explaining limitations such as:

AI potentially misinterpreting scientific studies.
Incomplete coverage of published research.
Incorrect classification of research findings.
Loss of context or important study details.
Limitations of the Consensus Meter.

Source: https://help.consensus.app/en/articles/10046838-responsible-ai-limitations

Privacy Information

The official Privacy Policy describes:

Collection of account information and search queries.
Processing of user-submitted research content.
Encryption and data protection measures.
Data retention and account deletion.
Processing by external AI service providers.
Its commitment not to use user data for AI model training.

Source: https://consensus.app/home/privacy-policy/

Evaluation

The platform provides relevant documentation concerning responsible AI usage and privacy.

However, the visibility of these disclosures during normal research workflows was not systematically evaluated.

Result: Documentation reviewed. Formal usability testing not conducted.

7. Citation Quality and Source Verification
Observations

Consensus included citations throughout generated research summaries.

The evaluated responses displayed:

Author names.
Publication years.
Research paper titles.
Journal information for selected papers.
References associated with specific findings.

Examples of papers displayed during testing included:

The effect of exercise characteristics on HbA1c and other cardiovascular risk factors in adults with type 2 diabetes: a systematic review and meta-analysis of randomised controlled trials (2025).

Comparative effects of combined aerobic and resistance training versus high-intensity interval training on insulin resistance, glycaemic control, body composition and quality of life in type 2 diabetes: A 12-week randomised controlled trial (2025).

Exercise modalities for type 2 diabetes: A systematic review and network meta-analysis of randomized trials (2022).

These titles were displayed by the platform. Their bibliographic details were not independently verified.

Verification Status
Evaluation Criterion	Status
Citations included in generated answers	Observed
Research titles displayed	Observed
Author and publication information displayed	Observed
References associated with research claims	Observed
Original papers opened and reviewed	Not tested
Citation metadata independently verified	Not tested
Numerical findings checked against original papers	Not tested
Citation relevance independently assessed	Not tested
Evaluation

Consensus demonstrated citation presentation and source attribution functionality.

However, citation presence does not establish citation accuracy.

Conclusion: Citation availability was observed, but citation correctness remains unverified.

8. Strengths Observed

The following strengths were identified during the experiments.

8.1 Natural-Language Question Answering

The platform accepted medical research questions written in ordinary language.

8.2 Structured Research Summaries

Responses were organized into sections covering findings, comparisons, and limitations.

8.3 Evidence Comparison

The platform compared different exercise interventions using information attributed to scientific studies.

8.4 Citation Integration

Generated explanations included references to supporting literature.

8.5 Research Visualizations

The platform displayed tables and figures accompanying research explanations.

8.6 Contextual Research Exploration

Multiple related research questions and answers were accessible within the same thread.

8.7 Transparency Documentation

Official documentation discusses AI limitations, privacy practices, and research verification.

9. Limitations Observed
9.1 Unverified Scientific Accuracy

Although responses contained citations, the underlying studies were not independently checked.

Therefore, scientific accuracy remains unverified.

9.2 Dependence on AI Interpretation

Research findings were summarized through AI-generated explanations.

Consensus itself acknowledges that AI can misinterpret scientific literature.

9.3 Limited Interpretation of Consensus Percentages

The Consensus Meter displayed percentages based on classified papers.

These percentages should not automatically be interpreted as the strength, quality, or completeness of the scientific evidence.

9.4 Incomplete Research Coverage

Official documentation acknowledges that Consensus does not cover every scientific publication.

Source: https://help.consensus.app/en/articles/10046838-responsible-ai-limitations

9.5 Subscription Restrictions

Consensus offers a free tier with limited usage.

Official pricing documentation identifies paid subscriptions offering expanded research functionality and usage allowances.

Saving research and building a personal library are associated with account registration.

Source: https://consensus.app/pricing/

The exact subscription requirements for every visible feature were not individually tested.

9.6 Unverified Clinical Applicability

The experiments involved academic research questions, not real patient cases.

Clinical decision-making, diagnosis, and treatment recommendation capabilities were not tested.

9.7 Performance Evaluation

The following were not tested:

Response time.
System reliability.
Scalability.
Concurrent users.
API performance.
Error handling under repeated requests.
10. Features That Could Be Useful for Our Project

The following features provide useful design references for the proposed AI Medical and Research Assistant.

Feature	Potential Application
Medical research question answering	Allow users to ask evidence-based medical research questions.
Research paper retrieval	Help users discover relevant medical publications.
AI-generated summaries	Summarize research findings in understandable language.
Citation integration	Attach supporting academic references to generated answers.
Evidence comparison	Compare findings across multiple medical studies.
Structured research output	Present research conclusions, evidence, and limitations separately.
Research filtering	Help users narrow results by study characteristics.
Research history	Support continued investigation of related medical topics.
Evidence visualization	Present research comparisons in tables and charts.
AI limitation disclosures	Inform users about uncertainty and verification requirements.

These are proposed applications inspired by the evaluated platform, not implemented features of the Capstone Project.

11. Potential Improvements Our Project Could Explore

The proposed project could investigate the following capabilities.

11.1 Separate Medical and Research Workflows

Provide distinct interfaces for:

General medical information.
Academic research assistance.
Research paper discovery.
Comparative evidence analysis.
11.2 Enhanced Citation Verification

Explore mechanisms for:

Checking publication metadata.
Verifying DOI identifiers.
Linking claims to supporting passages.
Flagging unavailable or unverified sources.
11.3 Evidence Quality Indicators

Consider displaying:

Study methodology.
Sample size.
Publication year.
Research limitations.
Evidence quality assessments.
11.4 Improved Explainability

Present:

Generated answers.
Supporting sources.
Conflicting evidence.
Relevant uncertainties.
Research limitations.
11.5 Medical Safety Measures

Investigate safeguards such as:

Clearly separating educational information from clinical advice.
Avoiding unsupported diagnostic conclusions.
Communicating uncertainty.
Encouraging qualified medical consultation when appropriate.
11.6 Privacy-Focused Design

Explore:

Data minimization.
User-controlled research history.
Secure document handling.
Transparent third-party AI processing.
Clear data deletion options.
11.7 Research Management

Consider functionality for:

Saving research queries.
Organizing papers.
Creating research collections.
Exporting citations.
Comparing previously retrieved studies.

Implementation status: Not tested. These are proposed project directions requiring separate feasibility assessment.

12. Overall Evaluation

Consensus demonstrated functionality relevant to the proposed AI Medical and Research Assistant Capstone Project.

The experiments confirmed that the platform could:

Generate research-oriented answers to medical questions.
Display academic publications associated with a research query.
Compare findings from multiple studies.
Present citations alongside generated explanations.
Organize research findings using tables and structured summaries.

The evaluation also identified important limitations.

Most notably, none of the cited papers were independently verified against their original publications. Consequently, the experiments do not establish the scientific accuracy or clinical reliability of the generated answers.

Furthermore, formal testing of usability, performance, security, and clinical applicability was not conducted.

Feasibility Assessment
Evaluation Area	Finding
Medical research question answering	Functionality observed
Research paper discovery	Functionality observed
Evidence comparison	Functionality observed
Citation presentation	Functionality observed
Citation accuracy	Not tested
Clinical validity	Not tested
Privacy documentation	Available and reviewed
AI limitation documentation	Available and reviewed
Accessibility of advanced features	Subscription restrictions documented
Performance and scalability	Not tested
API integration	Not tested
Suitability as a design reference	Supported by observed functionality
Final Conclusion

Consensus provides a useful reference platform for evaluating the research-oriented features of the proposed AI Medical and Research Assistant.

The experiments demonstrate the practical feasibility of combining natural-language research queries, scientific literature retrieval, AI-generated summaries, evidence comparison, and citation presentation within a single interface.

However, the evaluation does not establish clinical validity, citation accuracy, or production readiness.

For the Capstone Project, priority should be given to developing research-grounded responses, transparent source attribution, citation verification, clear uncertainty communication, and appropriate medical safety safeguards.

The proposed system should be independently evaluated before making claims regarding medical accuracy, reliability, or suitability for clinical use.

References

The following sources were used for the platform evaluation and documentation review.

Consensus. Official platform website.
https://consensus.app/

Consensus. Physical Activity Effects Diabetes, experimental research thread.
https://consensus.app/search/physical-activity-effects-diabetes/Z0Pf1LYDQ0KvqYTxMLdfkg/

Consensus Help Center. Responsible AI & Limitations.
https://help.consensus.app/en/articles/10046838-responsible-ai-limitations

Consensus Help Center. The Consensus Meter.
https://help.consensus.app/en/articles/10069920-the-consensus-meter

Consensus. Privacy Policy.
https://consensus.app/home/privacy-policy/

Consensus Help Center. Security.
https://help.consensus.app/en/articles/10093291-security

Consensus. Subscription Plans and Pricing.
https://consensus.app/pricing/

Consensus Help Center. Advanced Search Filters.
https://help.consensus.app/en/articles/9922799-advanced-search-filters

Consensus Help Center. How to Search & Best Practices.
https://help.consensus.app/en/articles/9922660-how-to-search-best-practices

Evaluation Scope and Research Integrity Statement

This report is based on the accessible Consensus research thread, its displayed outputs, and publicly available official documentation.

The report distinguishes observed functionality from documented platform capabilities and proposed features for the Capstone Project.

No independent clinical validation, full-text citation audit, controlled usability experiment, or performance benchmark was performed.

All reported experimental percentages and numerical findings represent information displayed by Consensus, not independently validated scientific results.

Report status: Preliminary feasibility evaluation.
