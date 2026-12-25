## Project overview

The AI Pre-Interview Preparation Platform is designed to help candidates prepare for interviews with company- and role-specific context. It brings resume information, retrieval, and LLM-powered workflows together to produce an organized preparation report.

The project explores how interview preparation can move beyond generic question lists by taking a candidate's background and target role into account.

## Problem and goals

General interview resources may not reflect a particular candidate's resume or the requirements of a target role. This project focuses on structuring those inputs and using them to guide a more relevant preparation workflow.

The documented goals are to:

- Organize candidate context from a resume.
- Bring company and role context into preparation prompts.
- Retrieve useful information using both semantic and keyword search.
- Generate a structured preparation report.

## System architecture

The documented application uses **LangGraph** to coordinate workflow state, **FastAPI** for application services, and **MongoDB** for application data. Its retrieval design combines **FAISS** vector search over **Voyage AI** embeddings with **BM25** keyword retrieval.

At a high level, the preparation flow is organized around resume parsing, context retrieval, preparation generation, and structured reporting. Detailed deployment topology and external service configuration have not been provided.

## Technical implementation

### Candidate and role context

Resume parsing is used to form structured candidate context. Company- and role-specific details are used to shape preparation prompts, so the generated preparation can reflect the intended interview context.

### Hybrid retrieval

The retrieval design combines FAISS-based dense search with BM25 sparse search. This pairs semantic matching with exact term matching; the available project notes do not include a measured comparison or retrieval benchmark.

### Workflow and application services

LangGraph coordinates the multi-step preparation workflow, while FastAPI exposes application services and MongoDB provides persistence. The output is described as a structured preparation report.

## Engineering decisions and trade-offs

Hybrid retrieval was selected to cover both semantically related material and exact keywords. This introduces more components than using a single retrieval method and makes retrieval evaluation important.

Explicit workflow orchestration makes the multi-step process easier to represent, while also requiring clear state and validation boundaries between steps.

## Results, limitations, and next steps

The available project information does not provide verified usage, quality, latency, or deployment results, so no performance claims are made here. The exact data sources and supported resume formats also need further documentation.

Potential next steps include:

- Create a representative evaluation set for retrieval and generated preparation.
- Measure source relevance and answer grounding before making quality claims.
- Add source or evidence references to generated report sections.
- Validate the report structure and document supported input formats.
