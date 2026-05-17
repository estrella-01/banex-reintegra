const { createHash } = require('crypto')

class Block {
  constructor(index, data, previousHash = '') {
    this.index        = index
    this.timestamp    = Date.now()
    this.data         = data
    this.previousHash = previousHash
    this.hash         = this._calcHash()
  }
  _calcHash() {
    return createHash('sha256')
      .update(this.index + this.timestamp + this.previousHash + JSON.stringify(this.data))
      .digest('hex')
  }
}

class Blockchain {
  constructor() {
    this.chain = [this._genesis()]
  }
  _genesis() {
    return new Block(0, { genesis: true }, '0')
  }
  _last() {
    return this.chain[this.chain.length - 1]
  }
  addBlock(data) {
    const block = new Block(this.chain.length, data, this._last().hash)
    this.chain.push(block)
    return block
  }
  isValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const cur  = this.chain[i]
      const prev = this.chain[i - 1]
      if (cur.hash !== cur._calcHash())       return false
      if (cur.previousHash !== prev.hash)     return false
    }
    return true
  }
}

module.exports = new Blockchain()
