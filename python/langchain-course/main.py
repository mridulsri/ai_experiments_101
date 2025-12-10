from dotenv import load_dotenv
import os
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI 

load_dotenv()


def main():
    print("Hello from langchain-course!")
    print(os.getenv("OPENAI_API_KEY"))
    
    information = """Python is a programming language that lets you work quickly and integrate systems more effectively."""
    
    summary_template = """Summarize the following information in a concise manner:
    {information}
    """
    
    summary_prompt_template = PromptTemplate(
        input_variables=["information"],
        template=summary_template
    )
    
    llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0)
    chain = summary_prompt_template | llm # LLMChain(llm=llm, prompt=summary_prompt_template)   
    response = chain.invoke(input={"information": information})
    
    print(response)
    
    


if __name__ == "__main__":
    main()
