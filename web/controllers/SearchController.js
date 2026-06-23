class SearchController {

    constructor(restaurantService, productService) {
        this.restaurantService = restaurantService;
        this.productService = productService;
    }

    /**
     * Handles: GET /api/search/:query
     * Searches for restaurants and products by name or description.
     */
    async searchRestaurantsAndProducts(req, res) {
        try {
            // Extract the search query from the URL and convert it to lowercase for case-insensitive search
            const query = req.params.query.toLowerCase();

            // Fetch all data from the services
            const allRestaurants = this.restaurantService.getAll();
            const allProducts = this.productService.getAll();

            // Filterin restaurants
            const matchedRestaurants = allRestaurants.filter(restaurant => {
                const nameMatch = restaurant.name && restaurant.name.toLowerCase().includes(query);
                const descMatch = restaurant.description && restaurant.description.toLowerCase().includes(query);
                return nameMatch || descMatch;
            });

            // Filtering products
            const matchedProducts = allProducts.filter(product => {
                const nameMatch = product.name && product.name.toLowerCase().includes(query);
                const descMatch = product.description && product.description.toLowerCase().includes(query);
                return nameMatch || descMatch;
            });

            // Return the results to the client
            res.status(200).json({
                restaurants: matchedRestaurants,
                products: matchedProducts
            });

        } catch (error) {
            console.error('[SearchController] Search failed:', error);
            // In case of an error, return 400 Bad Request
            res.status(400).json({ error: 'Bad Request' });
        }
    }
}

module.exports = SearchController;