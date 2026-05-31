import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { JSDOM } from 'jsdom';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Search images from Bing
app.post('/api/search-images', async (req, res) => {
  try {
    const { query, count = 12 } = req.body;
    if (!query) return res.status(400).json({ error: 'Query is required' });

    const images = await searchBingImages(query, count);
    res.json({ images, query });
  } catch (error) {
    console.error('Search error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Get image suggestions (autocorrect)
app.post('/api/suggest-terms', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'Query is required' });

    const suggestions = await getSuggestions(query);
    res.json({ suggestions });
  } catch (error) {
    console.error('Suggestion error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

async function searchBingImages(query, count) {
  try {
    const encoded = encodeURIComponent(query);
    const url = `https://www.bing.com/images/search?q=${encoded}&count=${count}`;

    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      timeout: 5000
    });

    const images = [];
    const regex = /"murl":"([^"]+)"/g;
    let match;

    while ((match = regex.exec(data)) && images.length < count) {
      const url = match[1].replace(/\\/g, '');
      if (url.startsWith('http')) {
        images.push({
          url,
          thumbnail: url,
          title: query
        });
      }
    }

    return images.slice(0, count);
  } catch (error) {
    console.error('Bing search error:', error.message);
    return [];
  }
}

async function getSuggestions(query) {
  try {
    const suggestions = [
      `${query}s`,
      `${query} photo`,
      `${query} image`,
      `${query} stock`,
      `beautiful ${query}`,
      `${query} wallpaper`,
      `${query} hd`,
      `${query} 4k`
    ];
    return suggestions;
  } catch (error) {
    return [];
  }
}

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
