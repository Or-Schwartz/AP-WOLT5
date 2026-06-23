const Product = require('../models/Product');

class ProductService {
    constructor(productRepo, tcpClient) {
        this.productRepo = productRepo;
        this.tcpClient = tcpClient;
    }

    /*
       Retrieves all products for a specific restaurant.
     */
    getAllByRestaurant(restaurantId) {
        // Fetching all products from the generic repository
        const allProducts = this.productRepo.findAll();
        
        // Filter and return only the ones belonging to the requested restaurant
        return allProducts.filter(product => product.restaurantId === restaurantId);
    }

    //Returns all products.
    getAll() {
        return this.productRepo.findAll(); 
    }

    /*
       Retrieves a single product's details and reports the view to the Cpp server.
     */
    async getProductDetails(userId, productId) {
        //Fetching the product from the database
        const product = this.productRepo.findById(productId);
        
        // If it doesn't exist, we return null
        if (!product) {
            return null; 
        }

        // Reporting to the Cpp server
        if (userId) {
            try {
                // We wait for the client's response. 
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

        //Return the product data back to the Controller
        return product;
    }

    createProduct(restaurantId, productData) {
     const newProduct = new Product(
         restaurantId, 
         productData.name, 
         productData.description, 
         productData.price,
         productData.image,
         productData.category
     );

     return this.productRepo.save(newProduct);
 }

    updateProduct(restaurantId, productId, updateData) {
        const product = this.productRepo.findById(productId);
        
        // Check if product exists and belongs to the specified restaurant
        if (!product || product.restaurantId !== restaurantId) {
            return null;
        }

        return this.productRepo.update(productId, updateData);
    }

    deleteProduct(restaurantId, productId) {
        const product = this.productRepo.findById(productId);
        
        // Check if product exists and belongs to the specified restaurant
        if (!product || product.restaurantId !== restaurantId) {
            return false;
        }

        return this.productRepo.delete(productId);
    }
}

module.exports = ProductService;