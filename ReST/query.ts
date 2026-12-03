import { Database } from "bun:sqlite"

type SearchParams = {
  genres?: string
  releaseDate?: string
  title?: string

  fields?: string
  sort?: 'releaseDate'
  order?: 'ascending' | 'decending'

  page?: string
  size?: string
}

type Field = 
  'movieId'             |
  'imdbId'              |
  'title'               |
  'overview'            |
  'productionCompanies' |
  'releaseDate'         |
  'budget'              |
  'revenue'             |
  'runtime'             |
  'language'            |
  'genres'              |
  'status'

const FIELDS: Field[] = [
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
]

const location = (name: string) => `${__dirname}/../db/${name}.sqlite`
const options  = { readonly: true, strict: true, create: false }
const MOVIES   = new Database(location('movies'),  options)
const RATINGS  = new Database(location('ratings'), options)

const USD = new Intl.NumberFormat('en-US', {
  style:    'currency',
  currency: 'USD',
})

const columns_for = (fields: Field[]): string => {
  const columns: Field[] = []

  if (fields && fields.length > 0) {
    for (const f of fields)
      if (FIELDS.includes(f as Field)) columns.push(f)
  }
  else columns.push('*' as Field)

  return columns.join(', ')
}

const find_all = async (params: SearchParams): Promise<Record<Field, unknown>[]> => {
  let page = Number(params.page ?? "0")
  if (page > 0) page -= 1
  let size = Number(params.size ?? "50")
  if (size <  10) size =  10
  if (size > 100) size = 100

  const sort      = params.sort ?? 'movieId'
  let   direction = 'ASC'
  if (params.order) direction = params.order.toLocaleLowerCase() === 'ascending' ? 'ASC' : 'DESC'

  const fields = []
  for (const f of FIELDS) {
    const s = params[f as keyof SearchParams];
    if (s) switch(f) {
      case 'releaseDate': fields.push(`${f} LIKE '${s}%'`);  break
      case 'genres':      s.split(',').forEach(g => fields.push(`${f} LIKE '%${g}%'`)); break
      default: /* Ignore */
    }
  }

  const query     = fields.length  === 0 ? '' : `WHERE ${fields.join(' AND ')}`
  const columns   = columns_for((params.fields?.split(',') ?? []) as Field[])
  const statement = `SELECT ${columns} FROM movies ${query} ORDER BY ${sort} ${direction} LIMIT ${size} OFFSET ${page * size};`

  const movies = MOVIES.
    query(statement).
    all().
    map(a => {
      // @ts-expect-error This is tricky: budget is both a number (prior to the line below) *and* a string (because of the like below)
      if (a.budget) a.budget = USD.format(a.budget)
      return a
    }) as Record<Field, unknown>[]

  return movies
}

const find = async (title: string, fields: Field[]): Promise<Record<Field, unknown>[]> => {
  if (!fields.includes('movieId')) fields.push(('movieId'))

  const columns             = columns_for((fields ?? []) as Field[])
  const movie_statement     = `SELECT ${columns} FROM movies WHERE title = "${title}";`
  const movie               = MOVIES.query(movie_statement).get() as Record<Field | 'ratings', unknown>
  const ratings_statelement = `SELECT userId, rating, timestamp FROM ratings WHERE movieId = ${movie.movieId}`

  movie.ratings = JSON.stringify(RATINGS.query(ratings_statelement).all())

  return [movie]
}

const executeUsing = async (params: SearchParams): Promise<Record<Field, unknown>[]> => {
  if (params.title) return await find(params.title, params.fields?.split(',') as Field[])
  else return await find_all(params)
}

export const json = async (params: SearchParams) => await executeUsing(params)

export const csv = async (params: SearchParams) => {
  const results = await executeUsing(params)
  const fields  = (params.fields?.split(',') ?? []) as Field[]
  const output  = [fields.join('\t')]

  for (const r of results) {
    let row = ''
    for (const f of fields) {
      if (f === 'genres' || f === 'productionCompanies') {
        const value = (JSON.parse(r[f] as string) as {name: string}[]).
          map(v => v.name).
          sort().
          join(', ')
        row += `\t${value}`
      }
      else row += `\t${r[f]}`
    }
    output.push(row)
  }

  return output.join('\n')
}
