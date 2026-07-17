
# JSON Mode

from openai import OpenAI

client = OpenAI()
import json

json_string = """{"data": [1,2,3]}"""

parsed_json = json.loads(json_string)
print(parsed_json['data'])

def get_completion(prompt, model="gpt-4o"):
    response = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": prompt}],
        seed=42,
    )
    return response.choices[0].message.content

get_completion('Who won the world series in 2020? Please respond in JSON, with "winner" as the key and the winner as the value.')

def get_demo_json_completion(prompt):
    system_prompt = "You are a helpful assistant designed to output JSON. Do not include any markdown backticks in your response."
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": prompt}],
        seed=42,
        response_format={"type": "json_object"}
    )
    return response.choices[0].message.content

answer = get_demo_json_completion('Who won the world series in 2020? Please respond in JSON, with "winner" as the key and the winner as the value.')
json_answer = json.loads(answer)
print(json_answer['winner'])

def get_json_completion(prompt):
    system_prompt = "You're a helpful assistant that outputs JSON. Do not include any markdown backticks in your response."
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": prompt}], 
        seed=42,
        response_format={"type": "json_object"})
    
    return response.choices[0].message.content

answer = get_json_completion("""Output a JSON object with four keys: "name", "age", "city," and "book". 
Make their values the name, age, and city of a character from a book, and the book title.""")
json_output = json.loads(answer)
print("NAME: ", json_output['name'])
print("AGE: ", json_output['age'])
print("CITY: ", json_output['city'])
print("BOOK: ", json_output['book'])


ef generate_blog_ideas(topic):
    system_prompt = "You're a helpful assistant that outputs JSON. Do not include any markdown backticks in your response."
    prompt = f"""
    <instructions>Generate a list of 3 blog post ideas related to the topic of '{topic}'.</instructions>
    <format>Each idea should be a string in the JSON field `data`.</format>
    """
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": prompt}], 
        seed=42,
        response_format={"type": "json_object"})
    
    return response.choices[0].message.content

ideas = generate_blog_ideas("AI Agents")
json_ideas = json.loads(ideas)
ideas_list = json_ideas['data']

for idea in ideas_list:
    draft_prompt = f"""
    <instructions>Generate the opening "hook" paragraph for a blog post about the following idea:</instructions>
    <style>
    The hook should be a single paragraph that is no more than 100 words. It should be written in a way that is engaging and interesting to the reader.
    Write at an eighth grade reading level.
    </style>
    <idea>{idea}</idea>
    """
    print("Draft for idea: ", idea)
    draft = get_completion(draft_prompt)
    print(draft)
    print('---')


email_text = """
Subject: Urgent Issue with Recent Order #45789 and Website Navigation Problems

Dear Customer Support Team,

I hope this email finds you well. My name is Sarah Johnson, and I'm writing to express my frustration with several issues I've encountered with your company recently.

First, I placed order #45789 on March 15th for the Premium XL Blender (Model BX2000) in blue, but I received the standard model in red instead. This is particularly disappointing as I specifically needed the larger capacity for my small catering business, and the color was meant to match my kitchen appliances.

Second, I've been trying to access my account on your website for the past three days, but I keep getting an error message saying "Server timeout - please try again later." This is extremely inconvenient as I wanted to check if there were any shipping updates or if I could simply return the incorrect item through my account dashboard.

I also noticed that your company has charged my credit card twice for this single order. The original charge of $129.99 and then a second identical charge appeared on my statement yesterday. This is completely unacceptable and needs to be resolved immediately.

On a slightly more positive note, I did appreciate the quick email response from your automated system acknowledging my order. The tracking information was clear, even though the wrong item was delivered.

I've been a loyal customer for over five years and have recommended your products to many friends and family members. However, this experience has made me question whether I should continue shopping with your company.

Please address these issues as soon as possible. I expect either the correct product to be shipped within the next week or a full refund including shipping costs. Additionally, I need the duplicate charge reversed immediately.

If I don't hear back within 48 hours, I will unfortunately need to contact my credit card company to dispute the charges and file a complaint with the Better Business Bureau.

Thank you for your prompt attention to this matter.

Sincerely,
Sarah Johnson
Customer ID: SJ29875
Phone: (555) 123-4567
Email: sarah.johnson@email.com
"""

def get_json_completion(prompt):
    system_prompt = "You're a helpful assistant that outputs JSON. Do not include any markdown backticks in your response."
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": prompt}], 
        seed=42,
        response_format={"type": "json_object"})
    
    return response.choices[0].message.content

# Create a prompt that asks the LLM to extract structured data from the email
prompt = f"""
<instructions>
I need you to extract key information from this customer service email.
</instructions>
<format>
{{
    "customer_info": {{
        "name": "name from email here",
        "customer_id": "id from email here",
        "contact": {{
            "email": "email address from email here",
            "phone": "phone number from email here"
        }}
    }},
    "email_summary": "email summary here",
    "order_details": {{
        "order_number": "order number from email here",
        "issues": ["list", "of", "everything wrong with order here"]
    }}
}}
</format>

<email_text>
{email_text}
</email_text>
"""

# Get the JSON response from the LLM
json_response = get_json_completion(prompt)

# Parse the JSON string into a Python dictionary
email_data = json.loads(json_response)
print(email_data)

