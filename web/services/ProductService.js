class ProductService {
    constructor(productRepo, tcpClient) {
        this.productRepo = productRepo;
        this.tcpClient = tcpClient;
    }

    async getAllByRestaurant(restaurantId) {
        return await this.productRepo.filterBy('restaurantId', restaurantId);
    }

    async getAll() {
        return await this.productRepo.findAll(); 
    }

    async getProductDetails(userId, productId) {
        const product = await this.productRepo.findById(productId);
        
        if (!product) {
            return null; 
        }

        if (userId) {
            try {
                const success = await this.tcpClient.sendPostRequest(userId, productId);
                if (success) {
                    console.log(`[ProductService] Successfully reported view: User ${userId} -> Product ${productId}`);
                } else {
                    console.warn(`[ProductService] C++ server did not return a success status.`);
                }
            } catch (error) {
                console.error(`[ProductService] Failed to reach C++ server: ${error.message}`);
            }
        }

        return product;
    }

    async createProduct(restaurantId, productData) {
        return await this.productRepo.save({
            restaurantId: restaurantId, 
            name: productData.name, 
            description: productData.description, 
            price: productData.price,
            image: productData.image,
            category: productData.category
        });
    }

    async updateProduct(restaurantId, productId, updateData) {
        const product = await this.productRepo.findById(productId);
        
        if (!product || product.restaurantId !== restaurantId) {
            return null;
        }

        return await this.productRepo.update(productId, updateData);
    }

    async deleteProduct(restaurantId, productId) {
        const product = await this.productRepo.findById(productId);
        
        if (!product || product.restaurantId !== restaurantId) {
            return false;
        }

        return await this.productRepo.delete(productId);
    }
}

module.exports = ProductService;