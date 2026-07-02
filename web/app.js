const express = require('express');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const GenericMongoRepository = require('./repositories/GenericMongoRepository');

const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Product = require('./models/Product');
const { Order } = require('./models/Order');

class App {
  constructor() {
    this.app = express();
    this.router = express.Router();

    this.repositories = {
      users:       new GenericMongoRepository(User),
      restaurants: new GenericMongoRepository(Restaurant),
      products:    new GenericMongoRepository(Product),
      orders:      new GenericMongoRepository(Order),
    };

    this._setupMiddleware();
    this.controllers = {};
  }

  _setupMiddleware() {
    this.app.use((req, res, next) => {
      res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3001');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, access-control-request-private-network');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      
      if (req.headers['access-control-request-private-network']) {
        res.setHeader('Access-Control-Allow-Private-Network', 'true');
      }

      if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
      }
      next();
    });

    this.app.use((req, res, next) => {
      const isMultipart = req.path === '/api/restaurants' && req.method === 'POST';
      if (isMultipart) return next();
      express.json({ limit: '10mb' })(req, res, next);
    });

    this.app.use((req, res, next) => {
      const isMultipart = req.path === '/api/restaurants' && req.method === 'POST';
      if (isMultipart) return next();
      express.urlencoded({ extended: true, limit: '10mb' })(req, res, next);
    });

    this.app.use('/uploads', express.static('uploads'));
    this.app.use('/api', (req, res, next) => this.router(req, res, next));
    this.app.use('/uploads', express.static('uploads'));
  }

  registerRoutes(controllers) {
    this.controllers = controllers;
    Object.values(controllers).forEach(controller => {
      controller.registerRoutes(this.router);
    });

    this.app.use((req, res) => {
      res.status(404).json({ error: 'Not found' });
    });
  }

  listen(port) {
    this.app.listen(port, () => {
      console.log(`[Express] Web Server is running on port ${port}...`);
    });
  }
}

module.exports = App;