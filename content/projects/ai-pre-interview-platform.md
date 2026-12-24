# AI Pre-Interview Preparation Platform

## Overview

The AI Pre-Interview Preparation Platform is a project focused on helping candidates prepare for interviews with company- and role-specific context. It combines resume understanding, retrieval, and LLM-powered workflows.

## Problem statement

General interview resources often do not reflect a candidate's resume or the specific requirements of a target role. This project explores how to organize relevant preparation material and turn it into a more structured workflow.

## Motivation and objectives

- Explore LLM-driven interview preparation workflows.
- Use resume and role context to structure preparation.
- Compare dense and sparse retrieval for relevant information.
- Generate organized preparation reports.

## Architecture and technical approach

The project uses LangGraph for workflow orchestration, FastAPI for application services, and MongoDB for application data. Retrieval combines FAISS with Voyage AI embeddings and BM25 for hybrid search.

The overall workflow is organized around resume parsing, context retrieval, preparation generation, and structured reporting.

## Key implementation areas

- Resume parsing and structured candidate context
- Company- and role-specific preparation prompts
- Hybrid retrieval using FAISS, BM25, and embeddings
- LangGraph workflow coordination
- FastAPI service endpoints
- MongoDB persistence
- Structured interview preparation reporting

## Engineering decisions

Hybrid retrieval is used to evaluate both semantic similarity and exact keyword matching. LangGraph provides explicit workflow state and orchestration for the multi-step preparation process.

## Results and current limitations

Verified project metrics and deployment status have not yet been provided. Retrieval quality, output consistency, and real-world performance should be measured before presenting benchmark claims.

## Future improvements

- Add an evaluation set for retrieval and answer quality
- Add source or evidence tracking
- Improve report consistency and schema validation
- Add verified usage, latency, and quality metrics

## Links

- GitHub repository: Not provided
- Live demo: Not provided
