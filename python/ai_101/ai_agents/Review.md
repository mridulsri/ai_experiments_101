Build a RAG App

To summarize, we’ve covered:

- decoupling retrieval from prompt injection by prepending and appending nearby chunks
- creating hypothetical documents to embed as queries for better search results
- rewriting queries in embedded contexts such as chat histories to do RAG in context-dependent environments
- splitting questions into smaller subquestions and fusing them together for more complex problems

### Prompt Chaining
Prompt chaining involves connecting multiple prompts and their outputs together, such that the output of one prompt is part of the input of the next. Through this approach, we can programmatically prompt the model multiple times without needing to manually type and copy and paste each prompt out. In many ways, prompt chaining is the first building block of agentic systems.

In this lesson, you’ll implement prompt chains of increasing complexity and begin getting a feel for how to manage model output across numerous prompts via code.

### JSON Mode
When building AI applications, especially agentic systems, you often need the model to generate more than just free-form text responses. Much more capable systems are possible when you can generate data in a format that your application can parse, process, and act upon. This is where JSON Mode comes in - a simple yet powerful technique for getting structured outputs from language models.

In this lesson, you’ll learn how to enable JSON Mode in the OpenAI API, how to prompt models effectively to produce valid JSON, and how to process JSON lists and dictionaries to build more complex workflows. By the end, you’ll have practical experience with a fundamental technique used in many advanced AI applications.

### Orchestration

One sophisticated use of JSON mode is in breaking ambitious tasks into subtasks with JSON, then executing specific workflows for each subtask before fusing them together into a final result. We can call this pattern ‘orchestration’. Like a symphony composer conducting an orchestra, we can design an agentic system that plays a variety of sub-tasks like instruments, contributing to a beautiful whole.

In this notebook, we’ll explore how to use AI task orchestration to plan a 4-day trip to New York City. Breaking down complex tasks into smaller, manageable subtasks is a powerful technique that can help produce more detailed and coherent results.


### Evaluative Routing

One of the most interesting applications of JSON outputs in agentic development is routing the workflow to different actions depending on the LLM’s assessment.

Prompt a model with a collection of context and criteria and then ask it to create a decision. That decision can then be parsed as JSON and used to shape complex, versatile systems.

As routing becomes increasingly elaborate, we begin to see the border between workflows and agents grow clearer. Remember, we’ve defined ‘autonomous agents’ as AI systems that decide their own path (and the number of steps it will take) to accomplish a given task. A particularly sophisticated type of routing that leads to autonomous behavior is something we might call evaluative routing—where the model evaluates the output it produces and decides if it needs more work or is ready to be handed back to the user.

By making decisions based on its own qualitative evaluations, our agentic system can begin behaving like a totally unsupervised agent. Let’s see it in practice.

Read the dictionary below carefully to understand the format OpenAI expects.
{
        "type": "function",
        "function": {
            "name": "name_of_this_function",
            "description": "A description of what the function accepts and returns. Note that this is 'read' by the LLM and is a form of prompting! Make sure your explanation is clear and thorough so the LLM knows what to do.",
            "parameters": {
                "type": "object", # the parameters must *always* be of type 'object'
                "properties": {
                    "a_string": {
                        "type": "string",
                        "description": "Describe what information this string should contain here!"
                    },
                    "an_integer": {
                        "type": "integer",
                        "description": "Again, describe the purpose of the integer in the function here, remembering that it's read by the model."
                    }
                },
                "required": [], # here you can pass the names of arguments that should be required by the function
                "additionalProperties": False # False means the LLM can only use the properties explicitly defined in the schema; True would allow addiitional properties to be read
            },
            "strict": True # this setting is specific to OpenAI's SDK, and tries to force the LLM to adhere strictly to the schema format, reducing errors
        }
    }