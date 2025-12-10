from dotenv import load_dotenv
import getpass
import os
from langchain.chat_models import init_chat_model

load_dotenv()

def main():
    print("Hello from langchain-course!")     
    # Check if the OPENAI_API_KEY environment variable is set
    if not os.getenv("OPENAI_API_KEY"):
        os.getenv["OPENAI_API_KEY"] = getpass.getpass("Enter API key for OpenAI: ") 
    
    model = init_chat_model("gpt-4o-mini", model_provider="openai")