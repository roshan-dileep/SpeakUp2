import json
import os

from flask import Flask, request, jsonify
from flask_cors import CORS
import whisper
from pydub import AudioSegment
from openai import OpenAI

from speech_repository import load_reference_speeches

# ---- Setup ----
UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
CORS(app)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Load API key from environment variable
client = OpenAI(api_key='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')

# Load local Whisper model
model = whisper.load_model("base")


# ------------------------------------------
# Helper Functions
# ------------------------------------------

def estimate_pace(transcript, chunk_size=40):
    words = transcript.split()
    if not words:
        return []
    return [len(words[i:i + chunk_size]) for i in range(0, len(words), chunk_size)]


def build_prompt(transcript, context, references):
    references_block = "\n".join(
        [
            f"- {ref['title']} by {ref['speaker']} ({ref['year']}) — audience: {ref['audience']}; type: {ref['type']}; excerpt: {ref['excerpt']}"
            for ref in references
        ]
    )

    goals_text = context.get("objective") or "No specific objective provided."

    prompt = f'''
You are an expert speech coach. A student submitted the following transcript for review:
"""{transcript}"""

Context about the speech:
- Speech type: {context.get('speech_type')}
- Audience: {context.get('audience')}
- Tone: {context.get('tone')}
- Objective or goals: {goals_text}

Reference acclaimed speeches that match this scenario:
{references_block}

Provide JSON ONLY with the keys:
- "feedback": string
- "suggestions": list of strings
- "reference_notes": list of strings
- "metrics": object with numeric scores 0-10 for "clarity", "pacing", and "audience_alignment"
'''
    return prompt


# ------------------------------------------
# API Routes
# ------------------------------------------

@app.route('/upload', methods=['POST'])
def upload_audio():

    if 'audio_file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    if os.getenv("OPENAI_API_KEY") is None:
        return jsonify({"error": "Missing OPENAI_API_KEY in environment"}), 500

    file = request.files['audio_file']
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
    file.save(file_path)

    # Convert to wav if needed
    if not file.filename.lower().endswith('.wav'):
        audio = AudioSegment.from_file(file_path)
        file_path_wav = file_path.rsplit('.', 1)[0] + ".wav"
        audio.export(file_path_wav, format="wav")
        file_path = file_path_wav

    # Extract metadata from request
    speech_type = request.form.get('speech_type', 'General')
    audience = request.form.get('audience', 'General audience')
    objective = request.form.get('objective', '')
    tone = request.form.get('tone', 'neutral')

    # ---- Step 1: Transcription ----
    result = model.transcribe(file_path)
    transcript = result['text']

    # ---- Step 2: Build prompt + references ----
    references = load_reference_speeches(speech_type, audience, objective)
    prompt = build_prompt(
        transcript,
        {
            "speech_type": speech_type,
            "audience": audience,
            "objective": objective,
            "tone": tone
        },
        references
    )

    # ---- Step 3: GPT Analysis with JSON mode ----
    gpt_response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.55,
        response_format={"type": "json_object"}  # ← GUARANTEES valid JSON
    )

    message = gpt_response.choices[0].message
    raw_content = getattr(message, "content", None)

    # JSON parsing is now always safe
    try:
        feedback_json = json.loads(raw_content)
    except json.JSONDecodeError:
        feedback_json = {
            "feedback": "Could not parse GPT feedback.",
            "suggestions": [],
            "reference_notes": [],
            "metrics": {"clarity": None, "pacing": None, "audience_alignment": None}
        }

    # ---- Final Response ----
    return jsonify({
        "transcript": transcript,
        "feedback": feedback_json,
        "pace_over_time": estimate_pace(transcript),
        "context": {
            "speech_type": speech_type,
            "audience": audience,
            "objective": objective,
            "tone": tone,
        },
        "reference_speeches": references,
    })


# ------------------------------------------
# Run Server
# ------------------------------------------

if __name__ == "__main__":
    app.run(debug=True)
