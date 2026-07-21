
# Hypothetical Document Embeddings
from helpers import get_completion, populate_rag_query, make_rag_prompt, client_chroma, collection

def make_hyde_prompt(query):
    return f"""<INSTRUCTIONS>
Your task is to create a hypothetical document that answers the QUERY shared below.

If you know the answer, then provide it.
If you don't know the answer, try to sound like you do. Use language that would likely be *in* the answer, to the best of your ability.
Use as much language that would likely be in the answer as possible.
Make the answer about a paragraph long.
Output ONLY the hypothetical answer.
</INSTRUCTIONS>

<QUERY>{query}</QUERY>
"""


query = "How do we know what the mind is?"

hyde_query_prompt = make_hyde_prompt(query)  
hyde_query = get_completion(hyde_query_prompt) 

print(hyde_query)

results = collection.query(
    query_texts=[hyde_query], 
    n_results=3
)
print(results)

def answer_query_with_hyde(user_query: str) -> str:
    hyde_prompt = make_hyde_prompt(user_query)
    hyde_query = get_completion(hyde_prompt)
    result_str = populate_rag_query(hyde_query, n_results=3)
    rag_prompt = make_rag_prompt(user_query, result_str)
    rag_completion = get_completion(rag_prompt)
    
    return rag_completion

user_query = "How do we know what the mind is?"
answer = answer_query_with_hyde(user_query)
print(answer)