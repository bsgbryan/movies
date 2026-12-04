const FIELDS = [
  'movieId',
  'imdbId',
  'title',
  'overview',
  'productionCompanies',
  'releaseDate',
  'budget',
  'revenue',
  'runtime',
  'language',
  'genres',
  'status',
  'ratings'
]

const open = () => ws.send(JSON.stringify({ madul: "ws:released" }))

const message = (event) => {
  const years = JSON.parse(JSON.parse(event.data)).content
  document.querySelector('select[name=year]').innerHTML = `<options>${years.join('</option><option>')}</option>`
}

let ws = new WebSocket('http://localhost:1138')

ws.addEventListener("open", open)
ws.addEventListener("message", message)

const form = (selector) => {
  const elem = document.querySelector(selector)
  const form = new FormData(elem)
  return Object.fromEntries(form.entries())
}

const fields = () => {
  const fields = document.querySelector('form[name=fields]')
  const form   = new FormData(fields)
  return Object.values(Object.fromEntries(form.entries()))
}

document.
  querySelector('form[name=find-by-title]').
  addEventListener('submit', async event => {
    event.preventDefault()
    const data = form('form[name=find-by-title]')
    await find({
      title:  data.title,
      fields: fields(),
    })
  })

let params = { fields: FIELDS.filter(f => f !== 'ratings') }

document.
  querySelector('form[name=find-by-year]').
  addEventListener('submit', async event => {
    event.preventDefault()
    const data  = form('form[name=find-by-year]')
    const pager = form('form[name=paginator]')

    document.getElementById('current').innerHTML = 1

    params = {
      year: data.year,
      fields: fields(),
      sort: 'releaseDate',
      order: data['year-sort'],
      page: 1,
      size: pager.size,
    }

    await find(params)
  })

document.
  querySelector('form[name=find-by-genres]').
  addEventListener('submit', async event => {
    event.preventDefault()
    const data  = form('form[name=find-by-genres]')
    const pager = form('form[name=paginator]')

    document.getElementById('current').innerHTML = 1

    params = {
      genres: data.genres.split(',').map(g => g.trim()),
      fields: fields(),
      page: 1,
      size: pager.size,
    }

    await find(params)
  })

document.
  getElementById('previous').
  addEventListener('click', async event => {
    event.preventDefault()

    const elem    = document.getElementById('current')
    const current = Number(elem.innerText)

    if (current > 1) {
      params.page    = current - 1
      elem.innerHTML = params.page
  
      await find(params)
    }
  })

document.
  getElementById('next').
  addEventListener('click', async event => {
    event.preventDefault()

    const elem    = document.getElementById('current')
    const current = Number(elem.innerText)

    if (current > 0) {
      params.page    = current + 1
      elem.innerHTML = params.page
  
      await find(params)
    }
  })

document.
  querySelector('form[name=paginator]').
  addEventListener('submit', async event => {
    event.preventDefault()

    document.getElementById('current').innerHTML = 1
    
    params = {
      title:  null,
      year:   null,
      genres: null,
      fields: fields(),
      page:   1,
      size:   form('form[name=paginator]').size,
    }

    await find(params)
  })

const find = async ({title, year, genres, fields, page, size, sort, order}) => {
  const params = []

  if (title)  params.push(`title=${encodeURIComponent(title)}`)
  if (year)   params.push(`releaseDate=${year}`)
  if (genres) params.push(`genres=${genres.join(',')}`)
  if (fields) params.push(`fields=${fields.join(',')}`)
  if (page)   params.push(`page=${page}`)
  if (size)   params.push(`size=${size}`)
  if (sort)   params.push(`sort=${sort}`)
  if (order)  params.push(`order=${order}`)

  const result = await fetch(`/movies.json?${params.join(('&'))}`, { method: 'QUERY' })
  const movies = await result.json()
  const list   = document.getElementById('results')

  list.innerHTML = ''

  for (const m of movies) {
    const li = document.createElement('li')
    const items = FIELDS.reduce((out, field) => {
      let value = m[field]        
      if (value !== undefined) {
        if (field === 'genres' || field === 'productionCompanies') {
          try {
            const parsed = JSON.parse(value).map(v => v.name).sort().join('</li><li>')
            value = `<ul class="${field}"><li>${parsed}</li></ul>`
          }
          catch (e) { console.warn("Could not parse JSON field data") }
        }
        if (field === 'ratings') {
          const parsed = JSON.
            parse(value).
            map(v => {
              const user_id   = `<dt>user id</dt><dd>${v.userId}</dd>`
              const rating    = `<dt>rating</dt><dd>${v.rating}</dd>`
              const timestamp = `<dt>timestamp</dt><dd>${v.timestamp}</dd>`
              return `<dl>${user_id}${rating}${timestamp}</dl>`
            }).
            sort().
            join('</li><li>')
          value = `<ul><li>${parsed}</li></ul>`
        }
        out += `<dt>${field}</dt><dd class="${value === null ? 'null' : 'populated'}">${value || 'unknown'}</dd>`
      }
      return out
    }, '')
    li.innerHTML = `<dl>${items}</dl>`
    list.append(li)
  }
}

find(params)
