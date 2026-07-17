from dotenv import load_dotenv

load_dotenv()

from langchain.agents import create_agent
from langchain.tools import tool
from langchain_core.messages import HumanMessage 
from langchain_openai import ChatOpenAI




@tool
def search(query: str) -> str:
    """
    Tool that searches the web. 

    Args:
        query (str): the search query

    Returns:
        str: the search results
    """
    return f"Search results for {query}"

llm = ChatOpenAI()
tools = [search]
agent = create_agent(model=llm, tools=tools)

def main():
    print("Hello from langchain-course!")
    result = agent.invoke({"messages":HumanMessage(content="What is LangChain?")})
    print(result.content)
    

if __name__ == "__main__":
    main()
