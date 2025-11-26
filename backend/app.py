from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import whisper
import openai
from pydub import AudioSegment

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
CORS(app)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# OpenAI API key (make sure to set it in your environment)
openai.api_key = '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'

# Load local Whisper model for transcription
model = whisper.load_model("base")

@app.route('/upload', methods=['POST'])
def upload_audio():
    if 'audio_file' not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files['audio_file']
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
    file.save(file_path)

    # Convert to WAV if needed
    if not file.filename.endswith('.wav'):
        audio = AudioSegment.from_file(file_path)
        file_path_wav = file_path.rsplit('.', 1)[0] + ".wav"
        audio.export(file_path_wav, format="wav")
        file_path = file_path_wav

    # --- Step 1: Transcribe audio ---
    result = model.transcribe(file_path)
    transcript = result['text']

    # --- Step 2: Ask OpenAI to generate feedback dynamically ---
    prompt = f"""
    You are an expert speech coach. Here is a transcript of a student's speech:

    \"\"\"{transcript}\"\"\"

    Provide:
    1. General feedback on clarity, pacing, and filler words.
    2. 3 actionable suggestions for improvement.
    3. Keep it concise and professional.

    Return the response as JSON with keys:
    'feedback' (string), 'suggestions' (list of strings)
    """

    gpt_response = openai.chat.completions.create(
        model="gpt-4",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7
    )

    import json
    try:
        feedback_json = json.loads(gpt_response.choices[0].message.content)
    except:
        # fallback if GPT response isn't valid JSON
        feedback_json = {
            "feedback": "Could not parse GPT feedback",
            "suggestions": []
        }

    return jsonify({
        "transcript": transcript,
        "feedback": feedback_json
    })

if __name__ == "__main__":
    app.run(debug=True)
