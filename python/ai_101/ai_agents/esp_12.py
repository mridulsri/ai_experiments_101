# Evaluative Routing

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

def route_customer(request):
    system_prompt = "You're a helpful assistant that outputs JSON. Do not include any markdown backticks in your response."
    prompt = f"""
    <instructions>Below you'll see a customer service request.
    Your job is to decide whether the request should be routed to a human or a chatbot.
    You should also provide a reason for your decision.
    The request is:
    {request}
    </instructions>
    <format>
    The JSON response should have two fields:
    - `decision`: "human" or "chatbot"
    - `reason`: a short explanation for your decision

    Route to a human if:
    - The request involves a complaint or dissatisfaction
    - The request requires account changes or financial transactions
    - The request mentions legal issues or threatens escalation
    
    Route to a chatbot if:
    - The request is for basic information or FAQs
    - The request is for simple status updates
    - The request is for general product information

    For instance:
    {{
        "decision": "human",
        "reason": "The request is a complex issue that requires a human touch."
    }}
    </format>
    """
    response = get_completion(prompt, system_prompt, json_mode=True)
    return response

request = "I need help with my account."
decision = route_customer(request)
json_decision = json.loads(decision)
decision = json_decision['decision']
reason = json_decision['reason']

print("Request:", request)
print("Decision: ", decision)
print("Reason: ", reason)


def handle_by_chatbot(request):
    print(f"Chatbot is handling: '{request}'")
    print(f"Reason: {reason}")
    print("Providing automated response...")
    print("Thank you for your inquiry. Here's the information you requested.")

def handle_by_human(request):
    print(f"Request escalated to human agent: '{request}'")
    print(f"Reason: {reason}")
    print("Sent to customer service human...")
    print("Your request has been assigned to a customer service representative who will contact you shortly.")

# Route the request based on the decision
print("\nRouting the request...")
if decision == "human":
    handle_by_human(request)
else: 
    handle_by_chatbot(request)

recipe_criteria = """
Please evaluate the following recipe for {dish} based on these criteria:
1. Completeness: Does it have all necessary ingredients and steps?
2. Clarity: Are the instructions clear and easy to follow?
3. Culinary Accuracy: Are the cooking techniques appropriate?
4. Feasibility: Can a home cook reasonably make this dish?
5. Flavor complexity: Does it have a good balance of flavors?
6. Texture contrast: Does it have a good texture contrast?
7. Regional authenticity: Does it respect the dish's culinary tradition (if applicable)?
"""

def get_recipe_evaluation_prompt(recipe, dish):
    return f"""You are a professional chef evaluating recipe quality for {dish}.
    
    <criteria>
    {recipe_criteria}
    </criteria>
    
    <recipe>
    {recipe}
    </recipe>
    
    <instructions>
    Respond with a JSON object containing:
    1. "decision": Either "good" (meets standards) or "needs_work" (requires revision)
    2. "reason": Brief explanation of your decision
    3. "feedback": Specific suggestions for improvement if needed. 
    (If the recipe is good, 3. should be an empty string.)
    </instructions>
    
    <format>
    {{
      "decision": "good or needs_work",
      "reason": "your reasoning here",
      "feedback": "your specific feedback here"
    }}
    </format>

    <output_rules>
    Output ONLY the JSON, nothing else.
    Do not include any markdown backticks in your response.
    </output_rules>
    """

def get_recipe_revision_prompt(recipe, dish, feedback):
    return f"""You are a professional chef. Use the following feedback to improve the recipe for {dish}.
    Return the revised recipe in the same format as the original recipe. Output ONLY the recipe with no other commentary.
    
    <recipe>
    {recipe}
    </recipe>

    <criteria>
    {recipe_criteria}
    </criteria>

    <feedback>
    {feedback}
    </feedback>
    
    Your improved recipe:"""

def route_recipe_request(recipe, dish):
    evaluation_prompt = get_recipe_evaluation_prompt(recipe, dish)
    evaluation_response = get_completion(evaluation_prompt, json_mode=True)
    
    # Parse the JSON response
    evaluation_data = json.loads(evaluation_response)
    decision = evaluation_data["decision"]
    
    print(f"Evaluation decision: {decision}")
    
    if decision == "good":
        print("Recipe meets quality standards! Returning to user.")
        print(f"Reason: {evaluation_data['reason']}")
        return recipe
    else:
        print(f"Recipe needs work. Sending to revision prompt.")
        print(f"Reason: {evaluation_data['reason']}")
        print(f"Feedback: {evaluation_data['feedback']}")
        
        revision_prompt = get_recipe_revision_prompt(recipe, dish, evaluation_data['feedback'])
        revised_recipe = get_completion(revision_prompt)
        print(f"Revised recipe: {revised_recipe}")
        return route_recipe_request(revised_recipe, dish)
        

# Test the routing function
test_recipe = """
Quick Spaghetti
Ingredients:
- Pasta
- Sauce
Instructions:
1. Cook pasta
2. Add sauce
"""
test_dish = "spaghetti bolognese"
result = route_recipe_request(test_recipe, test_dish)

def route_recipe_request(recipe, dish, max_tries=3, current_try=1):
    evaluation_prompt = get_recipe_evaluation_prompt(recipe, dish)
    evaluation_response = get_completion(evaluation_prompt, json_mode=True)
    
    # Parse the JSON response
    evaluation_data = json.loads(evaluation_response)
    decision = evaluation_data["decision"]
    
    print(f"Evaluation decision: {decision}")
    
    if decision == "good":
        print("Recipe meets quality standards! Returning to user.")
        print(f"Reason: {evaluation_data['reason']}")
        return recipe
    else:
        print(f"Recipe needs work. Sending to revision prompt.")
        print(f"Reason: {evaluation_data['reason']}")
        print(f"Feedback: {evaluation_data['feedback']}")
        
        # Check if we've reached the maximum number of tries
        if current_try >= max_tries:
            print(f"Reached maximum number of tries ({max_tries}). Returning current recipe.")
            return recipe
        
        revision_prompt = get_recipe_revision_prompt(recipe, dish, evaluation_data['feedback'])
        revised_recipe = get_completion(revision_prompt)
        print(f"Revised recipe: {revised_recipe}")
        return route_recipe_request(revised_recipe, dish, max_tries, current_try + 1)
        

test_recipe = """
Cinammon Bun Pancakes
Ingredients:
- Flour
- Milk
- Eggs
- Cinnamon sugar
Instructions:
1. Mix ingredients
2. Cook on pan
3. Top with cinammon sugar
"""
test_dish = "fluffy breakfast pancakes with a cinammon bun flavor"
result = route_recipe_request(test_recipe, test_dish)

