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
    router.delete('/restaurants/:id', this.delete.bind(this));
  }

  getAll(req, res) {
    const restaurants = this.restaurantService.getAll();
    return res.status(200).json(restaurants);
  }

  getById(req, res) {
    const id = req.params.id;
    const restaurant = this.restaurantService.getById(id);
    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }
    return res.status(200).json(restaurant);
  }

  create(req, res) {
    const restaurantDto = { ...req.body };

    if (!restaurantDto || typeof restaurantDto.name !== 'string' || restaurantDto.name.trim() === '') {
      return res.status(400).json({ error: "Name is required" });
    }

    if (req.file) {
      restaurantDto.imageUrl = `/uploads/${req.file.filename}`;
    }
    restaurantDto.ownerId = req.user.id;

    const newRestaurant = this.restaurantService.create(restaurantDto);

    res.setHeader('Location', `/api/restaurants/${newRestaurant.id}`);
    return res.status(201).send();
  }

  update(req, res) {
    const id = req.params.id;
    const restaurantDto = req.body;
    if (!restaurantDto || Object.keys(restaurantDto).length === 0) {
      return res.status(400).json({ error: 'Request body is required' });
    }
    if (restaurantDto.name !== undefined &&
    (typeof restaurantDto.name !== 'string' || restaurantDto.name.trim() === '')) {
      return res.status(400).json({ error: 'Name must be a non-empty string' });
    }

    const updatedRestaurant = this.restaurantService.update(id, restaurantDto);

    if (!updatedRestaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    return res.status(204).send();
  }

  delete(req, res) {
    const id = req.params.id;
    const isDeleted = this.restaurantService.delete(id);

    if (!isDeleted) {
      return res.status(404).json({ error: "Restaurant not found" });
    }

    return res.status(204).send();
  }
}

module.exports = RestaurantController;