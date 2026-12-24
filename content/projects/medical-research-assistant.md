# Medical Research Assistant

## Overview

The Medical Research Assistant is a conversational AI project for exploring medical research literature and answering questions with retrieved context. It is designed around grounded, citation-aware responses.

## Problem statement

Medical literature is large and specialized. This project explores how retrieval and generation can help users find relevant evidence and understand its context without presenting unsupported conclusions.

## Motivation and objectives

- Support natural-language questions about research literature.
- Ground responses in retrieved sources.
- Compare dense and sparse retrieval methods.
- Preserve conversational context across follow-up questions.

## Architecture and technical approach

The project uses LangGraph for workflow orchestration, FastAPI for application services, and MongoDB Atlas for stored application data. Retrieval uses FAISS with Voyage AI embeddings and includes query expansion, hybrid retrieval, and reranking.

The assistant combines conversational memory with retrieval and response generation. Citations are intended to keep answers connected to the supporting literature.

## Key implementation areas

- LangGraph-based conversational workflows
- Query expansion
- Hybrid dense and sparse retrieval
- FAISS vector search
- Voyage AI embeddings
- Reranking
- MongoDB Atlas integration
- Citation-grounded response generation
- Conversational memory

## Engineering decisions

The system uses a retrieval-first approach so generated answers can remain tied to source material. Query expansion and reranking are intended to improve coverage and relevance, with the tradeoff of additional retrieval and processing complexity.

## Results and current limitations

Verified quality metrics, deployment status, and supported literature sources have not yet been provided. This system is not presented as a clinical decision tool, and final medical conclusions should be verified with authoritative sources and qualified professionals.

## Future improvements

- Add a retrieval and citation evaluation set
- Measure answer faithfulness and source coverage
- Document supported data sources
- Add verification for source availability and freshness
- Improve unsupported-answer and uncertainty handling

## Links

- GitHub repository: Not provided
- Live demo: Not provided
