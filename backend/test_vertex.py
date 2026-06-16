from google import genai

client = genai.Client(
    vertexai=True,
    project="multilingual-document-copilot",
    location="us-central1",
)

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Say hello"
)

print(response.text)