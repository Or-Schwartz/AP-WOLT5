class RestaurantService {
    constructor(restaurantRepository) {
        this.repo = restaurantRepository;
    }

    async getAll() {
        return await this.repo.findAll();
    }

    async getById(id) {
        return await this.repo.findById(id);
    }

    async create(restaurantDto) {
        return await this.repo.save({
            name: restaurantDto.name,
            description: restaurantDto.description,
            imageUrl: restaurantDto.imageUrl,
            category: restaurantDto.category,
            address: restaurantDto.address,
            ownerId: restaurantDto.ownerId
        });
    }

    async update(id, restaurantDto) {
        return await this.repo.update(id, restaurantDto);
    }

    async delete(id) {
        return await this.repo.delete(id);
    }
}

module.exports = RestaurantService;