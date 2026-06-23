class InMemoryRepository {
  findAll()        { throw new Error('findAll() must be implemented'); }
  findById(id)     { throw new Error('findById() must be implemented'); }
  save(item)       { throw new Error('save() must be implemented'); }
  update(id, item) { throw new Error('update() must be implemented'); }
  delete(id)       { throw new Error('delete() must be implemented'); }
}

module.exports = InMemoryRepository;