# Orchestration

from openai import OpenAI
import json

client = OpenAI()

def get_completion(prompt, system_prompt="You are a helpful assistant.", json_mode=False):
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": prompt}],
        response_format={"type": "json_object"} if json_mode else None
    )
    return response.choices[0].message.content

def create_subtask_list(prompt):
    return get_completion(prompt, json_mode=True)

prompt = """<task>Your task is to help plan a four day vacation to New York City for a family of four (we live in California.)
You'll do so by providing a list of subtasks involved in the trip.
Try to cover everything we'll need to have great family memories.
Output your result as a JSON object with the key "data" containing a list of subtasks in the format specified below.
Each "content" field should be a description of everything we need to figure out to accomplish this subtask on our trip.
Make the content field about one paragraph long.
</task>

<specified_format>
{{"data": [
{"content": "Subtask description and instructions here",
"budget": "Portion of the budget that can be allocated to this subtask"
},
# and so on
]}}
</specified_format>

<budget>$5,000</budget>

Output ONLY valid JSON below. No markdown backticks.
"""

json_string = create_subtask_list(prompt)
result = json.loads(json_string)
subtasks = result["data"]
print(subtasks)

subtask_solutions = []
def execute_subtask(subtask):
    prompt = f"""<task>Your task is to help plan the specified aspect of a family of four's four day trip to New York City.
    We're coming from California.
    The task below is one aspect of our overall trip that we want you to plan out for us.
    Output a 2-3 short sentences using your innate knowledge to offer your final recommendation on what to do and purchase.
    We've attached a budget for this domain of our trip, out of a total budget of $5,000.
    Itemize what you'd spend this subsection of the budget on to the best of your knowledge.
    Being your output with a 1-3 word description of your domain, then the 2-3 short sentences and the itemized spending plan (if needed).
    </task>

    <subtask_content>
    {subtask['content']}
    </substask_content>

    <subtask_budget>
    {subtask['budget']}
    </subtask_budget>"""
    result = get_completion(prompt)
    subtask_solutions.append(result)

for subtask in subtasks:
    execute_subtask(subtask)

print(subtask_solutions)

def fuse_solutions(subtask_solutions):
    # Concatenate all subtask solutions with carriage returns between them
    combined_solutions = "\n\n".join(subtask_solutions)
    prompt = f"""<task>Your task is to condense a detailed list of plans for our upcoming trip to NYC into a single, short summary.
    Include only actionable information we can directly use to carry out our vacation.
    Output the following:
    - Offer a detailed, time-based itinerary
    - List out all purchases
    - Specify locations, times, and contingency plans
    - Use bullet point lists
    </task>

    <detailed_plans>
    {combined_solutions}
    </detailed_plans>"""
    return get_completion(prompt)

final_plan = fuse_solutions(subtask_solutions)
print(final_plan)

