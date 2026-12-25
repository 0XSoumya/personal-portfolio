## Project overview

The Medical Research Assistant is a conversational AI project for exploring medical research literature and responding to questions using retrieved context. Its documented design focuses on grounding answers in sources and retaining conversational context for follow-up questions.

It is a research-literature exploration tool, not a clinical decision system.

## Problem and goals

Medical research is large and specialized. The project explores whether natural-language retrieval and generation can help users locate relevant literature and understand its context without presenting unsupported conclusions.

The documented goals are to:

- Accept natural-language questions about research literature.
- Retrieve relevant material and connect generated responses to sources.
- Combine dense and sparse retrieval approaches.
- Retain conversational context between follow-up questions.

## System architecture

The application uses **LangGraph** for conversational workflow orchestration, **FastAPI** for application services, and **MongoDB Atlas** for stored application data. Its retrieval path combines **FAISS** vector search over **Voyage AI** embeddings with sparse retrieval and reranking.

The documented flow includes query expansion, hybrid retrieval, reranking, response generation, and conversational memory. Supported source collections, deployment topology, and service configuration have not been provided.

## Technical implementation

### Query and retrieval

Query expansion is used before retrieval. The design combines dense vector search and sparse retrieval, with reranking to reorder candidate results. These stages can improve coverage and relevance, but no evaluation results have been provided to quantify their effect.

### Conversational workflow

LangGraph coordinates the conversational flow and memory across follow-up questions. FastAPI provides the application service layer, and MongoDB Atlas is used for stored application data.

### Grounded responses

Responses are designed to remain connected to retrieved literature through citations. The available notes do not specify citation validation behavior or the supported publication sources.

## Engineering decisions and trade-offs

Combining query expansion, multiple retrieval methods, and reranking provides several points for improving search relevance, at the cost of additional processing and system complexity. Citation-aware generation is intended to make the evidence behind an answer visible; citations still need to be checked against the source material.

## Results, limitations, and next steps

Verified quality metrics, deployment status, supported literature sources, and source-freshness behavior have not been provided. No benchmark or clinical-use claim is made. This assistant is not a substitute for qualified medical advice or authoritative clinical guidance.

Potential next steps include:

- Document the supported literature sources and how they are updated.
- Evaluate retrieval quality, source coverage, and citation correctness.
- Assess faithfulness and uncertainty handling with a representative evaluation set.
- Define how the assistant responds when evidence is missing or conflicting.
