import json, os
from openai import OpenAI

def research(prompt):
    response = OpenAI().responses.create(model=os.getenv('OPENAI_MODEL','gpt-5-mini'), tools=[{'type':'web_search'}], tool_choice='required', input=prompt)
    text = response.output_text.strip()
    if text.startswith('```'):
        text = text.split('\n',1)[1].rsplit('```',1)[0]
    return json.loads(text)
