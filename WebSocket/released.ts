import { Database } from "bun:sqlite"

const options = { readonly: true, strict: true, create: false }
const MOVIES  = new Database(`${__dirname}/../db/movies.sqlite`, options)

type Param = { session_id: string }

export default ({ session_id }: Param) => {
  const statement = 'SELECT DISTINCT SUBSTR(releaseDate, 1, 4) AS release_year FROM movies WHERE LENGTH(releaseDate) >= 4;'
  const years     = MOVIES.query(statement).all()

  postMessage({
		content: years.map(y => Number((y as { release_year: string }).release_year)).sort().reverse(),
		session_id,
		format: 'JSON',
	})
}