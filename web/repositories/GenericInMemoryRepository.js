const InMemoryRepository = require('./InMemoryRepository');

class GenericInMemoryRepository extends InMemoryRepository {
  constructor() {
    super();
    this.items = [];
  }

  findAll() {
    return [...this.items];
  }

  findById(id) {
    return this.items.find(item => item.id === id);
  }

  save(item) {
    this.items.push(item);
    return item;
  }

  update(id, fields) {
    const item = this.findById(id);
    if (!item) return undefined;
    Object.keys(fields).forEach(key => {
      if (key !== 'id') item[key] = fields[key];
    });
    return item;
  }

  delete(id) {
    const index = this.items.findIndex(item => item.id === id);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return true;
  }

  filterBy(key, value) {
    return this.data.filter(item => item[key] === value);
  }
}

module.exports = GenericInMemoryRepository;