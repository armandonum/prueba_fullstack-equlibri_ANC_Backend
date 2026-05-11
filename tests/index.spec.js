import axios from 'axios'
import assert from 'assert'

const BASE_URL = 'http://127.0.0.1:5000'

describe('Testing server', () => {

  it('Accessing root url should return 200', async () => {
    const res = await axios.get(BASE_URL)
    assert.equal(200, res.status)
  })

  it('GET /api/years should return an array of years', async () => {
    const res = await axios.get(`${BASE_URL}/api/years`)
    assert.equal(200, res.status)
    assert.ok(Array.isArray(res.data.years))
    assert.ok(res.data.years.length > 0)
    assert.ok(res.data.years.every(y => typeof y === 'number'))
  })

  // ↓ timeout de 60s 
  it('GET /api/emissions?year=1967 should return countries and globalTotal', async function() {
    this.timeout(60000)
    const res = await axios.get(`${BASE_URL}/api/emissions?year=1967`)
    assert.equal(200, res.status)
    assert.equal(1967, res.data.year)
    assert.ok(typeof res.data.globalTotal === 'number')
    assert.ok(Array.isArray(res.data.countries))
  })

  it('Countries should be sorted by carbon descending', async function() {
    this.timeout(60000)
    const res = await axios.get(`${BASE_URL}/api/emissions?year=1967`)
    const countries = res.data.countries
    for (let i = 0; i < countries.length - 1; i++) {
      assert.ok(
        countries[i].carbon >= countries[i + 1].carbon,
        `${countries[i].country} debe ser >= ${countries[i+1].country}`
      )
    }
  })

  it('GET /api/emissions without year should return 400', async () => {
    try {
      await axios.get(`${BASE_URL}/api/emissions`)
      assert.fail('Debería haber lanzado error')
    } catch (err) {
      assert.equal(400, err.response.status)
    }
  })

})