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

const main = async () => {
  const result = await fetch('/movies.json?sort=releaseDate&order=ascending&genres=Crime,DRAMA&fields=imdbId,title,genres,releaseDate,language,productionCompanies', { method: 'QUERY' })
  const movies = await result.json()
  const list   = document.getElementById('results')

  for (const m of movies) {
    const li = document.createElement('li')
    const items = FIELDS.reduce((out, field) => {
      let value = m[field]        
      if (value !== undefined) {
        if (field === 'genres' || field === 'productionCompanies') {
          const parsed = JSON.parse(value).map(v => v.name).sort().join('</li><li>')
          value = `<li>${parsed}</li>`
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
    li.innerHTML = `<li><dl>${items}</dl></li>`
    list.append(li)
  }
}

main()
