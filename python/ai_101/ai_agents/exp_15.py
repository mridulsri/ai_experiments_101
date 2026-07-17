# Function Calling with OpenAI
from openai import OpenAI
import json
import random

client = OpenAI()

# Define functions that we'll expose to the LLM
def roll_dice(sides=6, count=1):
    """Simulates rolling dice with the specified number of sides and count."""
    results = [random.randint(1, sides) for _ in range(count)]
    return {
        "rolls": results,
        "total": sum(results)
    }

dice_tool_definition = {
  "type": "function",
  "function": {
    "name": "roll_dice",
    "description": "Simulates rolling dice with the specified number of sides and count.",
    "parameters": {
      "type": "object",
      "properties": {
        "sides": {"type": "integer", "description": "Number of sides on each die."},
        "count": {"type": "integer", "description": "Number of dice to roll."}
      }
    },
    "required": [],
    "additionalProperties": False
  },
  "strict": True
}

print(json.dumps(dice_tool_definition, indent=2))


def process_tool_calls(response):
    """
    Extract function call details from the API response.
    """
    message = response.choices[0].message
    
    if not hasattr(message, "tool_calls") or not message.tool_calls:
        return None
    
    # Get the first tool call
    tool_call = message.tool_calls[0]
    function_name = tool_call.function.name
    function_args = json.loads(tool_call.function.arguments)
    return {
        "id": tool_call.id,
        "function_name": function_name,
        "function_args": function_args
    }

def call_LLM_with_tools(prompt):
    tools = [dice_tool_definition]

    messages = [{"role": "user", "content": prompt}]
    # Send a request to the model
    response = client.chat.completions.create(
        model="gpt-4.1",
        messages=messages,
        tools=tools
    )
    return response, messages

response, _ = call_LLM_with_tools("Roll two six-sided dice for me.")

# Process the response
tool_call = process_tool_calls(response)
if tool_call:
    print("Tool call ID:", tool_call["id"])
    print("Function name:", tool_call["function_name"])
    print("Function arguments:", tool_call["function_args"])
else:
    print("No function call in the response")

def function_executor(tool_call):
    tool_call_id = tool_call["id"]
    function_name = tool_call["function_name"]
    function_args = tool_call["function_args"]

    if function_name == "roll_dice":
        sides = function_args['sides']
        count = function_args['count']
        result = roll_dice(sides=sides, count=count)
    else:
        result = {"error": f"Unknown function: {function_name}"}
    
    print(f"Function result: {result}")
    return tool_call_id, result

function_executor(tool_call)

def complete_function_workflow(prompt):
    """Complete end-to-end function calling workflow with multiple tools."""
    response, messages = call_LLM_with_tools(prompt)

    tool_call = process_tool_calls(response)
    if not tool_call:
        return response.choices[0].message.content
    
    tool_call_id, result = function_executor(tool_call)
    
    messages.append(response.choices[0].message)
    messages.append({
        "role": "tool",
        "tool_call_id": tool_call_id,
        "content": json.dumps(result)
    })

    final_response = client.chat.completions.create(
        model="gpt-4.1",
        messages=messages
    )
    
    return final_response.choices[0].message.content

dice_prompt = "Roll two six-sided dice and then tell me a fun fact about the numbers rolled."
dice_response = complete_function_workflow(dice_prompt)
print(f"Final response: {dice_response}\n")

