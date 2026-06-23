const Restaurant = require('../models/Restaurant');
class RestaurantService {
    constructor(restaurantRepository) {
        this.repo = restaurantRepository;
    }

    getAll() {
        return this.repo.findAll();
    }

    getById(id) {
        return this.repo.findById(id);
    }

    create(restaurantDto) {
        const newRestaurant = new Restaurant(
            restaurantDto.name,
            restaurantDto.description,
            restaurantDto.imageUrl,
            restaurantDto.category,
            restaurantDto.address,
            restaurantDto.ownerId
        );
        return this.repo.save(newRestaurant);
    }

    update(id, restaurantDto) {
        return this.repo.update(id, restaurantDto);
    }

    delete(id) {
        return this.repo.delete(id);
    }
}

module.exports = RestaurantService;