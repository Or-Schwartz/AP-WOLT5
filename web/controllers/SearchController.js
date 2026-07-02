class SearchController {
    constructor(restaurantService, productService) {
        this.restaurantService = restaurantService;
        this.productService = productService;
    }

    async searchRestaurantsAndProducts(req, res) {
        try {
            const query = req.params.query.toLowerCase();

            const allRestaurants = await this.restaurantService.getAll();
            const allProducts = await this.productService.getAll();

            const matchedRestaurants = allRestaurants.filter(restaurant => {
                const nameMatch = restaurant.name && restaurant.name.toLowerCase().includes(query);
                const descMatch = restaurant.description && restaurant.description.toLowerCase().includes(query);
                return nameMatch || descMatch;
            });

            const matchedProducts = allProducts.filter(product => {
                const nameMatch = product.name && product.name.toLowerCase().includes(query);
                const descMatch = product.description && product.description.toLowerCase().includes(query);
                return nameMatch || descMatch;
            });

            res.status(200).json({
                restaurants: matchedRestaurants,
                products: matchedProducts
            });

        } catch (error) {
            console.error('[SearchController] Search failed:', error);
            res.status(400).json({ error: 'Bad Request' });
        }
    }
}

module.exports = SearchController;