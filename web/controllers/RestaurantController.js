const multer = require('multer');
const path = require('path');
const authMiddleware = require('../middlewares/authMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

class RestaurantController {
  constructor(restaurantService) {
    this.restaurantService = restaurantService;
  }

  registerRoutes(router) {
    router.get('/restaurants', this.getAll.bind(this));
    router.get('/restaurants/:id', this.getById.bind(this));
    router.post('/restaurants', authMiddleware, upload.single('image'), this.create.bind(this));
    router.patch('/restaurants/:id', this.update.bind(this));
    router.delete('/restaurants/:id', this.delete.bind(this));router.get('/restaurants/owner/my-restaurants', authMiddleware, this.getMyRestaurants.bind(this));
  }

  async getAll(req, res) {
    try {
        const restaurants = await this.restaurantService.getAll();
        return res.status(200).json(restaurants);
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
  }

  async getById(req, res) {
    try {
        const id = req.params.id;
        const restaurant = await this.restaurantService.getById(id);
        if (!restaurant) {
          return res.status(404).json({ error: "Restaurant not found" });
        }
        return res.status(200).json(restaurant);
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
  }

  async create(req, res) {
    try {
        const restaurantDto = { ...req.body };

        if (!restaurantDto || typeof restaurantDto.name !== 'string' || restaurantDto.name.trim() === '') {
          return res.status(400).json({ error: "Name is required" });
        }

        if (req.file) {
          restaurantDto.image = `/uploads/${req.file.filename}`;
        }
        restaurantDto.ownerId = req.user.id;

        const newRestaurant = await this.restaurantService.create(restaurantDto);

        res.setHeader('Location', `/api/restaurants/${newRestaurant.id}`);
        return res.status(201).send();
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
  }

  async getMyRestaurants(req, res) {
    try {
        const ownerId = req.user.id;
        const restaurants = await this.restaurantService.findByOwnerId(ownerId);
        return res.status(200).json(restaurants);
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
  }
  
  async update(req, res) {
    try {
        const id = req.params.id;
        const restaurantDto = req.body;
        if (!restaurantDto || Object.keys(restaurantDto).length === 0) {
          return res.status(400).json({ error: 'Request body is required' });
        }
        if (restaurantDto.name !== undefined &&
        (typeof restaurantDto.name !== 'string' || restaurantDto.name.trim() === '')) {
          return res.status(400).json({ error: 'Name must be a non-empty string' });
        }

        const updatedRestaurant = await this.restaurantService.update(id, restaurantDto);

        if (!updatedRestaurant) {
          return res.status(404).json({ error: "Restaurant not found" });
        }

        return res.status(204).send();
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
  }

  async delete(req, res) {
    try {
        const id = req.params.id;
        const isDeleted = await this.restaurantService.delete(id);

        if (!isDeleted) {
          return res.status(404).json({ error: "Restaurant not found" });
        }

        return res.status(204).send();
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
  }
}

module.exports = RestaurantController;