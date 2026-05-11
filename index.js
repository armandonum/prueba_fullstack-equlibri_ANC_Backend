import 'dotenv/config'
import express from 'express'
import bodyParser from 'body-parser'
import cors from 'cors'
import footprintApi from './footprintApi.js'

const app = express()
app.use(bodyParser.json())
app.use(cors())

// 
// GET /api/emissions?year=1967
//  lista de países con cardon
app.get('/api/emissions', async (req, res) => {
  try {
    const year = parseInt(req.query.year)
    if (!year) {
      return res.status(400).json({ error: 'El parámetro year es requerido' })
    }

    const countries = await footprintApi.getCountries()

    const results = []
    const BATCH_SIZE = 1 // procesamos de a 5 países a la vez

    for (let i = 0; i < countries.length; i += BATCH_SIZE) {
      const batch = countries.slice(i, i + BATCH_SIZE)

      const batchResults = await Promise.allSettled(
        batch.map(async (country) => {
          const data = await footprintApi.getDataForCountry(country.countryCode)
          const yearData = data.find(d => d.year === year)
          return {
            country: country.countryName,
            countryCode: country.countryCode,
            carbon: yearData ? yearData.carbon : null
          }
        })
      )

      batchResults.forEach(result => {
        if (result.status === 'fulfilled' && result.value.carbon !== null) {
          results.push(result.value)
        }
      })

      if (i + BATCH_SIZE < countries.length) {
        await new Promise(resolve => setTimeout(resolve, 300))
      }
    }

    // Ordenamos de mayor a menor 
    results.sort((a, b) => b.carbon - a.carbon)

    const globalTotal = results.reduce((sum, c) => sum + c.carbon, 0)

    res.json({
      year,
      globalTotal: Math.round(globalTotal),
      countries: results
    })

  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error al obtener datos' })
  }
})


// GET /api/years

app.get('/api/years', async (req, res) => {
  try {
   
    const data = await footprintApi.getDataForCountry(229)
    const years = data
      .map(d => d.year)
      .filter(y => typeof y === 'number')
      .sort((a, b) => a - b)

    res.json({ years })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Error al obtener años' })
  }
})

app.get('/', (req, res) => {
  res.json({ message: 'Bienvenido a la API de Equilibri ' })
})

app.listen(5000, () => {
  console.log('Backend corriendo en http://localhost:5000')
})