// Next.js API route to proxy individual email requests to backend
export default async function handler(req, res) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Email ID is required' });
  }

  const backendUrl = `http://localhost:3001/api/emails/${id}`;

  try {
    let response;
    
    switch (req.method) {
      case 'GET':
        response = await fetch(backendUrl);
        break;
        
      case 'PUT':
        response = await fetch(backendUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(req.body),
        });
        break;
        
      case 'DELETE':
        response = await fetch(backendUrl, {
          method: 'DELETE',
        });
        break;
        
      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const data = await response.json();
    
    if (response.ok) {
      res.status(response.status).json(data);
    } else {
      res.status(response.status).json(data);
    }
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to connect to backend service' 
    });
  }
}
