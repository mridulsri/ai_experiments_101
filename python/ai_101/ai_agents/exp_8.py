# Prompt Chaining
from openai import OpenAI
import pprint

client = OpenAI()

# Helper function to get completions from the model
def get_completion(prompt):
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": prompt}]
    )
    return response.choices[0].message.content

# Make 3 ideas about an android short story
first_prompt = """<request>
Generate 3 interesting concepts for a short story about an AI android.
</request>

<guidelines>
- Each idea should be exactly one sentence long
- Make each concept unique and thought-provoking
- Number your ideas from 1-3
- Output only the numbered list with no additional text
- Write at an eighth grade reading level
</guidelines>
"""

# Get the response from the first prompt
first_response = get_completion(first_prompt)
print("First response:")
pprint.pprint(first_response)
print("\n")

# Create a second prompt that uses the output from the first prompt
second_prompt = f"""<context>
Below are three concept ideas for a short story about an AI android:

{first_response}
</context>

<request>
Select the concept you find most compelling and create a 4-point narrative outline for a short story based on it.
</request>

<guidelines>
- Each bullet point should be exactly one sentence
- Ensure the outline covers a complete narrative arc (setup, conflict, resolution)
- Focus on creative, original plot developments
- Format your response as a numbered list from 1-4
- Output only the numbered outline with no additional text
- Write at an eighth grade reading level
</guidelines>
"""

# Get the response from the second prompt
second_response = get_completion(second_prompt)
print("Second response:")
pprint.pprint(second_response)

first_prompt = """<request>
Recommend 3 science fiction books that explore themes of artificial intelligence and consciousness.
</request>

<guidelines>
- Each recommendation should include the title and author
- Focus on books with profound philosophical implications
- Include a mix of classic and contemporary works
- Briefly mention the key AI themes in each book
- List the recommendations in a numbered format
- Write at an eighth grade reading level
</guidelines>
"""

# Get the response from the first prompt
first_response = get_completion(first_prompt)
print("First response:")
print(first_response)
print("\n")

# Create a second prompt that uses the output from the first prompt
second_prompt = f"""<context>
Below are five science fiction book recommendations about artificial intelligence and consciousness:

{first_response}
</context>

<request>
Choose one book from this list and write a detailed, one-paragraph review.
</request>

<guidelines>
- Analyze the book's exploration of AI and consciousness themes
- Discuss the author's writing style and narrative techniques
- Explain why this book stands out in the science fiction genre
- Include thoughts on the philosophical questions it raises
- Keep the review informative yet engaging for potential readers
- Structure with clear paragraphs covering different aspects
- Write at an eighth grade reading level
- Only output one paragraph of content
</guidelines>
"""

# Get the response from the second prompt
second_response = get_completion(second_prompt)
print("Second response:")
print(second_response)

def draft_explanation():
    prompt = """<request>
Draft a simple explanation of how neural networks work. 
</request>

<guidelines>
- Write at an eighth grade reading level.
- Only write a single short paragraph.
</guidelines>"""
    return get_completion(prompt)

def enhance_with_style(draft, style):
    prompt = f"""<context>
Here is a draft explanation:

{draft}
</context>

<request>
Rewrite this explanation in a {style} style.
</request>

<guidelines>
- Make the explanation more engaging
- Preserve all the technical information
- Maintain accuracy while enhancing readability
- Adapt tone to match the requested style
- Keep it at a one-paragraph length
</guidelines>"""
    return get_completion(prompt)

# Use our functions to create a chain
draft = draft_explanation()
print("Initial draft:")
print(draft)
print("\n")

styled_explanation = enhance_with_style(draft, "like a Shakespearean poet")
print("Styled explanation:")
print(styled_explanation)

def draft_product_description(product_type):
    prompt = f"""
    <product>{product_type}</product>
    
    <instructions>
    Write a basic factual description of the product above, including key features and benefits.
    The description should be only a single paragraph long and written at an eighth grade reading level.
    </instructions>
    """
    return get_completion(prompt)
    
def enhance_description(draft, tone):
    prompt = f"""
    <draft>
    {draft}
    </draft>
    
    <tone>{tone}</tone>
    
    <instructions>
    Rewrite the draft description above to have the specified tone. Make it more persuasive and 
    engaging for potential customers while preserving all the key information.
    Add sensory details and emotional benefits where appropriate.
    The description should remain a single paragraph long and written at an eighth grade reading level.
    </instructions>
    """
    return get_completion(prompt)

# Test your functions with a product type and tone of your choice
product_type = "wireless noise-cancelling headphones"
tone = "luxury and premium"
draft = draft_product_description(product_type)
print("Initial draft description:")
print(draft)
print("\n")

enhanced = enhance_description(draft, tone)
print("Enhanced description:")
print(enhanced)

# I've provided the first function
def generate_initial_content(topic):
    prompt = f"""<request>
You're a talented blogger who excels at writing engaging, exciting internet copy.
Write a short explanation about {topic}.
Include key concepts and basic information that someone new to the topic would need to know.
Keep it under 250 words, one paragraph length.
</request>"""
    return get_completion(prompt)

# Create the second function to critique the content
def critique_content(content):
    prompt = f"""<context>
The following is content about a specific topic:

{content}
</context>

<request>
Critically evaluate this content and identify specific weaknesses.
</request>

<guidelines>
- Identify missing important concepts or information
- Point out unclear explanations or technical inaccuracies
- Assess structure or organization issues
- Note any lack of examples or analogies that would aid understanding
- Evaluate appropriateness of tone or complexity level
- Be specific and constructive in your critique
- Point out exactly what needs improvement
- Keep your feedback to one paragraph long
</guidelines>"""
    return get_completion(prompt)

# Create the third function to improve the content based on critique
def improve_content(content, critique):
    prompt = f"""<context>
Original content:

{content}

Critique of this content:

{critique}
</context>

<request>
Rewrite the content to address all the specific issues mentioned in the critique.
</request>

<guidelines>
- Create a significantly improved version that maintains the original topic
- Fix all weaknesses identified in the critique
- Add examples and clarify concepts
- Ensure the structure and tone are appropriate for someone new to the topic
- Maintain an engaging and informative style
- Keep the writing to one paragraph maximum
</guidelines>"""
    return get_completion(prompt)

# Now implement the complete chain
def create_improved_content(topic):
    print(f"Creating content about: {topic}")
    print("Step 1: Generating initial content...")
    initial_content = generate_initial_content(topic)
    
    print("\nStep 2: Critiquing the content...")
    critique = critique_content(initial_content)
    
    print("\nStep 3: Improving the content based on critique...")
    improved_content = improve_content(initial_content, critique)
    
    return {
        "initial_content": initial_content,
        "critique": critique,
        "improved_content": improved_content
    }
    
# Test your chain with a topic
topic = "How machine learning algorithms learn from data"
result = create_improved_content(topic)

print("\n=== INITIAL CONTENT ===")
print(result["initial_content"])

print("\n=== CRITIQUE ===")
print(result["critique"])

print("\n=== IMPROVED CONTENT ===")
print(result["improved_content"])