class GenericMongoRepository {
  constructor(mongooseModel) {
    this.model = mongooseModel;
  }

  async findAll() {
    return await this.model.find({});
  }

  async findById(id) {
    return await this.model.findById(id);
  }

  async save(itemData) {
    return await this.model.create(itemData);
  }

  async update(id, fields) {
    return await this.model.findByIdAndUpdate(id, fields, { new: true });
  }

  async delete(id) {
    const result = await this.model.findByIdAndDelete(id);
    return result !== null;
  }

  async filterBy(key, value) {
    const query = {};
    query[key] = value;
    return await this.model.find(query);
  }
}

module.exports = GenericMongoRepository;