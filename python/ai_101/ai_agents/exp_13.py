# Agentic Meal Planner

import json
from openai import OpenAI

# -----------------------------------
# OpenAI Setup
# -----------------------------------

client = OpenAI()

def get_completion(prompt,
                   system_prompt="You are a helpful assistant.",
                   json_mode=False):

    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        response_format={"type": "json_object"} if json_mode else None
    )

    return response.choices[0].message.content


# -----------------------------------
# User Input
# -----------------------------------

user_inputs = {
    "people": 2,
    "days": 7,
    "daily_calories": 2000,
    "allergens": ["peanuts", "shellfish"],
    "budget_usd": 110,
    "pantry": ["rice", "lentils", "frozen spinach"]
}

# -----------------------------------
# Output Schema
# -----------------------------------

schema_string = """
{
  "menu": [
    {
      "day": "",
      "dish": "",
      "ingredients": [],
      "calories": 0,
      "est_cost_usd": 0
    }
  ],
  "total_cost": 0
}
"""


# -----------------------------------
# Draft Plan Agent
# -----------------------------------

def draft_plan(params):

    system_prompt = """
    You are a registered dietician who writes weekly dinner plans.
    """

    user_prompt = f"""
<instructions>

Create a {params["days"]}-day dinner plan for a family of
{params["people"]} people.

Requirements:

- Around {params["daily_calories"]} calories per person per day
- Total weekly cost <= ${params["budget_usd"]}
- Avoid allergens:
  {", ".join(params["allergens"])}

IMPORTANT:
Use as many pantry ingredients as possible:

{", ".join(params["pantry"])}

</instructions>

<schema>

Return pure JSON matching exactly:

{schema_string}

</schema>
"""

    raw_json = get_completion(
        user_prompt,
        system_prompt,
        json_mode=True
    )

    return json.loads(raw_json)


# -----------------------------------
# Critique Agent
# -----------------------------------

def critique_plan(plan, params):

    system_prompt = """
    You are a stern dietary QA inspector.
    """

    user_prompt = f"""
<instructions>

Here is the proposed meal plan:

{json.dumps(plan)}

Check for violations:

1. Total cost <= {params["budget_usd"]}

2. Calories within ±15% of
{params["daily_calories"]}

3. Allergens forbidden:
{", ".join(params["allergens"])}

4. Every pantry item must appear:

{", ".join(params["pantry"])}

Return:

{{
  "fixes": [],
  "suggestions": []
}}

Only place mandatory issues inside fixes.

</instructions>
"""

    raw = get_completion(
        user_prompt,
        system_prompt,
        json_mode=True
    )

    return json.loads(raw)


# -----------------------------------
# Revision Agent
# -----------------------------------

def revise_plan(plan,
                fixes,
                suggestions,
                params):

    system_prompt = """
    You are a senior meal planner applying corrections.
    """

    user_prompt = f"""
<instructions>

Current Plan:

{json.dumps(plan)}

Mandatory Fixes:

{json.dumps(fixes)}

Suggestions:

{json.dumps(suggestions)}

Apply ALL fixes.

Return the updated plan.

</instructions>

<schema>

{schema_string}

</schema>
"""

    raw = get_completion(
        user_prompt,
        system_prompt,
        json_mode=True
    )

    return json.loads(raw)


# -----------------------------------
# Grocery List Agent
# -----------------------------------

def build_grocery_list(plan, pantry):

    system_prompt = """
    You are a helpful kitchen assistant.
    """

    user_prompt = f"""
<instructions>

Generate a grocery list for this meal plan.

Do NOT include pantry items:

{", ".join(pantry)}

Meal Plan:

{json.dumps(plan)}

Return:

{{
  "shopping_list": [
    {{
      "item": "",
      "estimated_qty": ""
    }}
  ]
}}

</instructions>
"""

    raw = get_completion(
        user_prompt,
        system_prompt,
        json_mode=True
    )

    return json.loads(raw)


# -----------------------------------
# Orchestrator
# -----------------------------------

MAX_PASSES = 3

def build_plan(params):

    plan = draft_plan(params)

    for i in range(MAX_PASSES):

        print(f"\n--- Review Pass {i + 1} ---")

        critique = critique_plan(
            plan,
            params
        )

        fixes = critique.get("fixes", [])
        suggestions = critique.get("suggestions", [])

        print("Fixes:")
        print(fixes)

        print("Suggestions:")
        print(suggestions)

        if not fixes and not suggestions:
            print("Plan approved.")
            break

        plan = revise_plan(
            plan,
            fixes,
            suggestions,
            params
        )

    return plan


# -----------------------------------
# Main
# -----------------------------------

if __name__ == "__main__":

    final_plan = build_plan(user_inputs)

    print("\n========================")
    print("FINAL PLAN")
    print("========================")
    print(json.dumps(final_plan, indent=2))

    grocery_list = build_grocery_list(
        final_plan,
        user_inputs["pantry"]
    )

    print("\n========================")
    print("GROCERY LIST")
    print("========================")
    print(json.dumps(grocery_list, indent=2))