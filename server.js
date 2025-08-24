const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory database for demo purposes
let shoes = [
  {
    id: 1,
    name: 'Air Max 270',
    brand: 'Nike',
    price: 129.99,
    size: [8, 9, 10, 11, 12],
    color: 'Black/White',
    category: 'Running',
    description: 'Comfortable running shoes with air cushioning',
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400',
    inStock: true
  },
  {
    id: 2,
    name: 'Chuck Taylor All Star',
    brand: 'Converse',
    price: 55.99,
    size: [7, 8, 9, 10, 11],
    color: 'Red',
    category: 'Casual',
    description: 'Classic canvas sneakers for everyday wear',
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400',
    inStock: true
  },
  {
    id: 3,
    name: 'Stan Smith',
    brand: 'Adidas',
    price: 89.99,
    size: [8, 9, 10, 11, 12, 13],
    color: 'White/Green',
    category: 'Casual',
    description: 'Iconic white leather tennis shoes',
    image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=400',
    inStock: true
  },
  {
    id: 4,
    name: 'Old Skool',
    brand: 'Vans',
    price: 65.99,
    size: [7, 8, 9, 10, 11, 12],
    color: 'Black/White',
    category: 'Skate',
    description: 'Classic skate shoes with waffle outsole',
    image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400',
    inStock: false
  }
];

let nextId = 5;

// API Routes

// GET /api/shoes - Get all shoes
app.get('/api/shoes', (req, res) => {
  const { brand, category, minPrice, maxPrice, inStock } = req.query;
  
  let filteredShoes = shoes;
  
  if (brand) {
    filteredShoes = filteredShoes.filter(shoe => 
      shoe.brand.toLowerCase().includes(brand.toLowerCase())
    );
  }
  
  if (category) {
    filteredShoes = filteredShoes.filter(shoe => 
      shoe.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  if (minPrice) {
    filteredShoes = filteredShoes.filter(shoe => shoe.price >= parseFloat(minPrice));
  }
  
  if (maxPrice) {
    filteredShoes = filteredShoes.filter(shoe => shoe.price <= parseFloat(maxPrice));
  }
  
  if (inStock !== undefined) {
    filteredShoes = filteredShoes.filter(shoe => shoe.inStock === (inStock === 'true'));
  }
  
  res.json({
    success: true,
    data: filteredShoes,
    count: filteredShoes.length
  });
});

// GET /api/shoes/:id - Get single shoe
app.get('/api/shoes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const shoe = shoes.find(s => s.id === id);
  
  if (!shoe) {
    return res.status(404).json({
      success: false,
      message: 'Shoe not found'
    });
  }
  
  res.json({
    success: true,
    data: shoe
  });
});

// POST /api/shoes - Create new shoe
app.post('/api/shoes', (req, res) => {
  const { name, brand, price, size, color, category, description, image, inStock } = req.body;
  
  // Validation
  if (!name || !brand || !price) {
    return res.status(400).json({
      success: false,
      message: 'Name, brand, and price are required'
    });
  }
  
  const newShoe = {
    id: nextId++,
    name,
    brand,
    price: parseFloat(price),
    size: size || [],
    color: color || 'N/A',
    category: category || 'Casual',
    description: description || '',
    image: image || 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400',
    inStock: inStock !== undefined ? inStock : true
  };
  
  shoes.push(newShoe);
  
  res.status(201).json({
    success: true,
    data: newShoe,
    message: 'Shoe created successfully'
  });
});

// PUT /api/shoes/:id - Update shoe
app.put('/api/shoes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const shoeIndex = shoes.findIndex(s => s.id === id);
  
  if (shoeIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Shoe not found'
    });
  }
  
  const { name, brand, price, size, color, category, description, image, inStock } = req.body;
  
  // Update shoe
  shoes[shoeIndex] = {
    ...shoes[shoeIndex],
    ...(name && { name }),
    ...(brand && { brand }),
    ...(price && { price: parseFloat(price) }),
    ...(size && { size }),
    ...(color && { color }),
    ...(category && { category }),
    ...(description && { description }),
    ...(image && { image }),
    ...(inStock !== undefined && { inStock })
  };
  
  res.json({
    success: true,
    data: shoes[shoeIndex],
    message: 'Shoe updated successfully'
  });
});

// DELETE /api/shoes/:id - Delete shoe
app.delete('/api/shoes/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const shoeIndex = shoes.findIndex(s => s.id === id);
  
  if (shoeIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Shoe not found'
    });
  }
  
  const deletedShoe = shoes.splice(shoeIndex, 1)[0];
  
  res.json({
    success: true,
    data: deletedShoe,
    message: 'Shoe deleted successfully'
  });
});

// GET /api/brands - Get all unique brands
app.get('/api/brands', (req, res) => {
  const brands = [...new Set(shoes.map(shoe => shoe.brand))];
  res.json({
    success: true,
    data: brands
  });
});

// GET /api/categories - Get all unique categories
app.get('/api/categories', (req, res) => {
  const categories = [...new Set(shoes.map(shoe => shoe.category))];
  res.json({
    success: true,
    data: categories
  });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Shoes API Server running on http://localhost:${PORT}`);
  console.log(`📱 Frontend available at http://localhost:${PORT}`);
  console.log(`🔗 API endpoints at http://localhost:${PORT}/api/shoes`);
});

