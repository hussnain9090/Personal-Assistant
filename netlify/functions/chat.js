// Fix: Implemented the full serverless function for chat.
const { GoogleGenAI } = require("@google/genai");
const { createClient } = require('@supabase/supabase-js');

// Supabase client initialization
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY; 
const supabase = createClient(supabaseUrl, supabaseKey);

// Gemini AI client initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { message, user_id } = JSON.parse(event.body);

    if (!message || !user_id) {
      return { statusCode: 400, body: 'Missing message or user_id' };
    }

    // Save user message to database
    const { error: insertUserError } = await supabase.from('messages').insert([{ role: 'user', content: message, user_id: user_id }]);
    if (insertUserError) throw insertUserError;


    // Fetch chat history for context
    const { data: history, error: historyError } = await supabase
      .from('messages')
      .select('role, content')
      .eq('user_id', user_id)
      .order('created_at', { ascending: true })
      .limit(20);

    if (historyError) {
      throw historyError;
    }
    
    const contents = history.map(msg => {
        return { role: msg.role, parts: [{ text: msg.content }] };
    });
    
    const systemInstruction = "You are a helpful assistant. If the user's latest message is in Urdu, reply in Urdu. If it's in English, reply in English. Maintain the language of the user's last prompt for your response.";
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
            systemInstruction: systemInstruction
        }
    });

    const modelReply = response.text;
    
    if (!modelReply) {
        throw new Error("Gemini API returned an empty response.");
    }

    // Save model response to database
    const { error: insertModelError } = await supabase.from('messages').insert([{ role: 'model', content: modelReply, user_id: user_id }]);
    if (insertModelError) throw insertModelError;


    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reply: modelReply }),
    };
  } catch (error) {
    console.error('Error in chat function:', error);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: error.message || 'Failed to process chat message.' }),
    };
  }
};