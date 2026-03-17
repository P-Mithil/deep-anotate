const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { createClient } = require('@supabase/supabase-js');
const { v4: uuidv4 } = require('uuid');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Set up multer for handling file uploads (in memory)
const upload = multer({ storage: multer.memoryStorage() });

// Initialize Supabase client
let supabase = null;
if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  console.log('Supabase client initialized successfully.');
} else {
  console.warn('WARNING: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set. Please update your .env file.');
}

// Routes

// 1. POST /task
app.post('/task', async (req, res) => {
  try {
    const { title, description, type } = req.body;

    if (!title || !description || !type) {
      return res.status(400).json({ error: 'Missing required fields (title, description, type)' });
    }

    if (!['video', 'audio', 'image', 'text'].includes(type)) {
      return res.status(400).json({ error: 'Type must be video, audio, image, or text' });
    }

    if (!supabase) {
      return res.status(500).json({ error: 'Supabase not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env' });
    }

    const newTask = {
      id: uuidv4(),
      title,
      description,
      type,
      created_at: new Date().toISOString()
    };

    const { error } = await supabase.from('tasks').insert(newTask);
    if (error) throw error;

    return res.status(201).json(newTask);
  } catch (error) {
    console.error('Error creating task:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2. GET /tasks
app.get('/tasks', async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({ error: 'Supabase not configured yet' });
    }

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2.5 POST /submission/text — no Storage required, saves directly to DB
app.post('/submission/text', async (req, res) => {
  try {
    const { task_id, text_content } = req.body;

    if (!task_id || !text_content) {
      return res.status(400).json({ error: 'Missing task_id or text_content' });
    }

    if (!supabase) {
      return res.status(500).json({ error: 'Supabase not configured yet' });
    }

    const newSubmission = {
      id: uuidv4(),
      task_id,
      text_content,
      created_at: new Date().toISOString()
    };

    const { error } = await supabase.from('submissions').insert(newSubmission);
    if (error) throw error;

    return res.status(201).json({ message: 'Text submission created', submission: newSubmission });
  } catch (error) {
    console.error('Error handling text submission:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3. POST /submission — file upload to Supabase Storage bucket named 'submissions'
app.post('/submission', upload.single('file'), async (req, res) => {
  try {
    const { task_id, text_content } = req.body;  // text_content is optional
    const file = req.file;

    if (!task_id || !file) {
      return res.status(400).json({ error: 'Missing task_id or file' });
    }

    if (!supabase) {
      return res.status(500).json({ error: 'Supabase not configured yet' });
    }

    const fileExt = path.extname(file.originalname);
    const fileName = `${task_id}/${uuidv4()}${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('submissions')
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from('submissions')
      .getPublicUrl(fileName);

    const file_url = urlData.publicUrl;

    const newSubmission = {
      id: uuidv4(),
      task_id,
      file_url,
      text_content: text_content || null,   // optional description
      created_at: new Date().toISOString()
    };

    const { error: dbError } = await supabase.from('submissions').insert(newSubmission);
    if (dbError) throw dbError;

    return res.status(201).json({ message: 'Submission created', submission: newSubmission });
  } catch (error) {
    console.error('Error handling submission:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 4. GET /submissions — fetch all submissions with joined task info
app.get('/submissions', async (req, res) => {
  try {
    if (!supabase) {
      return res.status(500).json({ error: 'Supabase not configured yet' });
    }

    const { data, error } = await supabase
      .from('submissions')
      .select('*, tasks(title, type, description)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
